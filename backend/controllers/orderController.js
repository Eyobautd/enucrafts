import crypto from 'crypto'
import fs from 'fs'
import mongoose from 'mongoose'
import Order from '../models/Order.js'
import Product from '../models/Product.js'
import { AppError } from '../utils/AppError.js'
import { createAccessToken, hashAccessToken } from '../utils/accessToken.js'
import { fromCents, split50, toCents } from '../utils/money.js'

function parseItems(value) {
  try {
    const parsed = typeof value === 'string' ? JSON.parse(value) : value
    if (!Array.isArray(parsed) || !parsed.length) throw new Error()
    return parsed
  } catch {
    throw new AppError('Items must be a valid non-empty array', 400)
  }
}

function safeOrder(order) {
  const obj = order.toObject ? order.toObject() : order
  delete obj.accessTokenHash
  return obj
}

export async function previewOrder(req, res, next) {
  try {
    const items = parseItems(req.body.items)
    let subtotalCents = 0
    for (const item of items) {
      const quantity = Number(item.quantity)
      if (!Number.isInteger(quantity) || quantity < 1) throw new AppError('Quantities must be positive whole numbers', 400)
      const product = await Product.findOne({ _id: item.productId, isActive: true })
      if (!product) throw new AppError('One or more products are unavailable', 400)
      if (product.stock < quantity) throw new AppError(`Only ${product.stock} units available for ${product.name}`, 400)
      subtotalCents += toCents(product.price) * quantity
    }
    const deliveryFeeCents = toCents(req.body.deliveryFee || 180)
    const totalCents = subtotalCents + deliveryFeeCents
    const { deposit, remaining } = split50(totalCents)
    res.status(200).json({
      success: true,
      data: {
        subtotal: fromCents(subtotalCents),
        deliveryFee: fromCents(deliveryFeeCents),
        totalAmount: fromCents(totalCents),
        depositAmount: fromCents(deposit),
        remainingBalance: fromCents(remaining),
      },
    })
  } catch (error) {
    next(error)
  }
}

function canAccessOrder(req, order) {
  if (req.session?.role === 'admin') return true
  if (req.session?.userId && order.customer?.toString() === req.session.userId) return true
  const token = req.get('x-order-access-token') || req.query.accessToken
  return Boolean(token && order.accessTokenHash && crypto.timingSafeEqual(
    Buffer.from(hashAccessToken(token)),
    Buffer.from(order.accessTokenHash),
  ))
}

async function findOrderForAccess(req, id) {
  const order = await Order.findById(id).select('+accessTokenHash')
  if (!order) throw new AppError('Order not found', 404)
  if (!canAccessOrder(req, order)) throw new AppError('Order access denied', 403)
  return order
}

export async function createOrder(req, res, next) {
  const session = await mongoose.startSession()
  const topologyType = mongoose.connection.client.topology?.description?.type
  const useTransaction = topologyType !== 'Single'
  let createdOrder
  const decremented = []
  try {
    const items = parseItems(req.body.items)
    const fullName = req.body.fullName?.trim()
    const email = req.body.email?.trim().toLowerCase()
    const phone = req.body.phone?.trim()
    const deliveryAddress = req.body.deliveryAddress?.trim()
    const transactionReference = req.body.transactionReference?.trim()
    if (!fullName || !phone || !deliveryAddress || !transactionReference || !req.file) {
      throw new AppError('Customer information, delivery address, receipt, and transaction reference are required', 400)
    }
    if (!req.session?.userId && !email) {
      throw new AppError('Email is required for guest checkout', 400)
    }
    const duplicate = await Order.exists({ 'paymentReceipts.transactionReference': transactionReference })
    if (duplicate) throw new AppError('This transaction reference has already been submitted', 409)

    if (useTransaction) session.startTransaction()
    const productIds = items.map((item) => item.productId)
    const productQuery = Product.find({ _id: { $in: productIds }, isActive: true })
    const products = useTransaction
      ? await productQuery.session(session)
      : await productQuery
    if (products.length !== new Set(productIds).size) throw new AppError('One or more products are unavailable', 400)
    const productMap = new Map(products.map((product) => [product._id.toString(), product]))
    let subtotalCents = 0
    const snapshots = []
    for (const item of items) {
      const quantity = Number(item.quantity)
      if (!Number.isInteger(quantity) || quantity < 1) throw new AppError('Quantities must be positive whole numbers', 400)
      const product = productMap.get(String(item.productId))
      if (!product || product.stock < quantity) throw new AppError(`Only ${product?.stock || 0} units available for ${product?.name || 'a product'}`, 400)
      subtotalCents += toCents(product.price) * quantity
      snapshots.push({ product: product._id, name: product.name, price: product.price, quantity })
    }
    const deliveryFeeCents = toCents(req.body.deliveryFee || 180)
    const totalCents = subtotalCents + deliveryFeeCents
    const { deposit, remaining } = split50(totalCents)
    const accessToken = createAccessToken()
    const orderPayload = {
      customer: req.session?.userId || undefined,
      guestInformation: req.session?.userId ? undefined : { fullName, email, phone },
      accessTokenHash: hashAccessToken(accessToken),
      items: snapshots,
      deliveryAddress,
      deliveryInstructions: req.body.deliveryInstructions?.trim(),
      deliveryFee: fromCents(deliveryFeeCents),
      subtotal: fromCents(subtotalCents),
      totalAmount: fromCents(totalCents),
      depositAmount: fromCents(deposit),
      remainingBalance: fromCents(remaining),
      totalPaid: 0,
      total: fromCents(totalCents),
      paymentMethod: 'manual',
      paymentStatus: 'pending_verification',
      orderStatus: 'pending_verification',
      paymentReceipts: [{
        paymentStage: 'deposit',
        transactionReference,
        receiptImage: `/uploads/receipts/${req.file.filename}`,
        submittedAmount: fromCents(deposit),
        verificationStatus: 'pending_verification',
      }],
      auditTrail: [{ action: 'order_submitted', details: 'Deposit receipt submitted for verification' }],
    }
    const order = useTransaction
      ? await Order.create([orderPayload], { session })
      : await Order.create(orderPayload)
    createdOrder = useTransaction ? order[0] : order
    for (const item of snapshots) {
      const update = await Product.updateOne(
        { _id: item.product, stock: { $gte: item.quantity }, isActive: true },
        { $inc: { stock: -item.quantity } },
        useTransaction ? { session } : undefined,
      )
      if (update.modifiedCount !== 1) {
        throw new AppError(`Stock changed while submitting ${item.name}`, 409)
      }
      decremented.push(item)
    }
    if (useTransaction) await session.commitTransaction()
    res.status(201).json({
      success: true,
      data: {
        order: safeOrder(createdOrder),
        accessToken: req.session?.userId ? undefined : accessToken,
        message: 'Your order has been submitted successfully. Your payment is awaiting verification. We will confirm your order after reviewing your payment.',
      },
    })
  } catch (error) {
    if (useTransaction) await session.abortTransaction().catch(() => {})
    if (createdOrder && !useTransaction) {
      await Order.deleteOne({ _id: createdOrder._id }).catch(() => {})
      await Promise.all(decremented.map((item) =>
        Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } }),
      ))
    }
    if (req.file) fs.unlink(req.file.path, () => {})
    next(error)
  } finally {
    session.endSession()
  }
}

export async function getMyOrders(req, res, next) {
  try {
    const orders = await Order.find({ customer: req.session.userId }).sort({ createdAt: -1 })
    res.status(200).json({ success: true, data: orders })
  } catch (error) {
    next(error)
  }
}

export async function getOrderById(req, res, next) {
  try {
    const order = await findOrderForAccess(req, req.params.id)
    res.status(200).json({ success: true, data: safeOrder(order) })
  } catch (error) {
    next(error)
  }
}

export async function getAllOrders(req, res, next) {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).populate('customer', 'name email')
    res.status(200).json({ success: true, data: orders })
  } catch (error) {
    next(error)
  }
}

export async function submitBalanceProof(req, res, next) {
  try {
    const order = await findOrderForAccess(req, req.params.id)
    const reference = req.body.transactionReference?.trim()
    if (!reference || !req.file) throw new AppError('Transaction reference and receipt are required', 400)
    const rejectedDeposit = order.paymentStatus === 'rejected'
      && order.paymentReceipts.some((receipt) =>
        receipt.paymentStage === 'deposit' && receipt.verificationStatus === 'rejected')
    const canSubmitBalance = order.paymentStatus === 'deposit_verified'
      || order.paymentStatus === 'partially_paid'
    if (!rejectedDeposit && !canSubmitBalance) {
      throw new AppError('The deposit must be verified before submitting the remaining balance', 400)
    }
    const stage = rejectedDeposit ? 'deposit' : 'balance'
    const submittedAmount = rejectedDeposit ? order.depositAmount : order.remainingBalance
    const duplicate = await Order.exists({ 'paymentReceipts.transactionReference': reference })
    if (duplicate) throw new AppError('This transaction reference has already been submitted', 409)
    order.paymentReceipts.push({
      paymentStage: stage,
      transactionReference: reference,
      receiptImage: `/uploads/receipts/${req.file.filename}`,
      submittedAmount,
      verificationStatus: 'pending_verification',
    })
    order.paymentStatus = 'pending_verification'
    order.orderStatus = 'pending_verification'
    order.auditTrail.push({
      action: stage === 'deposit' ? 'corrected_deposit_submitted' : 'balance_receipt_submitted',
      details: stage === 'deposit' ? 'Corrected deposit receipt submitted' : 'Balance receipt submitted for verification',
    })
    await order.save()
    res.status(201).json({ success: true, data: safeOrder(order) })
  } catch (error) {
    if (req.file) fs.unlink(req.file.path, () => {})
    next(error)
  }
}

export async function updateOrderStatus(req, res, next) {
  try {
    const status = req.body.orderStatus
    if (!['pending_verification', 'confirmed', 'processing', 'ready', 'delivered', 'cancelled'].includes(status)) {
      throw new AppError('Invalid order status', 400)
    }
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      {
        orderStatus: status,
        $push: {
          auditTrail: {
            action: 'order_status_updated',
            actor: req.session.userId,
            details: `Order status changed to ${status}`,
          },
        },
      },
      { new: true },
    )
    if (!order) throw new AppError('Order not found', 404)
    res.status(200).json({ success: true, data: safeOrder(order) })
  } catch (error) {
    next(error)
  }
}

export async function verifyPayment(req, res, next) {
  try {
    const { action, rejectionReason } = req.body
    if (!['approve', 'reject'].includes(action)) throw new AppError('Action must be approve or reject', 400)
    if (action === 'reject' && !rejectionReason?.trim()) throw new AppError('Rejection reason is required', 400)
    const order = await Order.findById(req.params.id)
    if (!order) throw new AppError('Order not found', 404)
    const receipt = order.paymentReceipts.id(req.params.receiptId)
    if (!receipt) throw new AppError('Payment receipt not found', 404)
    if (receipt.verificationStatus !== 'pending_verification') throw new AppError('Receipt has already been reviewed', 409)
    const claim = await Order.findOneAndUpdate(
      {
        _id: req.params.id,
        paymentReceipts: {
          $elemMatch: {
            _id: new mongoose.Types.ObjectId(req.params.receiptId),
            verificationStatus: 'pending_verification',
          },
        },
      },
      {
        $set: {
          'paymentReceipts.$[receipt].verificationStatus': action === 'approve' ? 'verified' : 'rejected',
          'paymentReceipts.$[receipt].verifiedBy': req.session.userId,
          'paymentReceipts.$[receipt].verifiedAt': new Date(),
          ...(action === 'reject' ? { 'paymentReceipts.$[receipt].rejectionReason': rejectionReason.trim() } : {}),
        },
      },
      {
        new: true,
        arrayFilters: [{ 'receipt._id': new mongoose.Types.ObjectId(req.params.receiptId) }],
      },
    )
    if (!claim) throw new AppError('Receipt has already been reviewed', 409)
    const current = await Order.findById(req.params.id)
    const currentReceipt = current.paymentReceipts.id(req.params.receiptId)
    if (action === 'approve') {
      const totalPaid = Math.round((current.totalPaid + currentReceipt.submittedAmount) * 100) / 100
      const remainingBalance = Math.max(0, Math.round((current.totalAmount - totalPaid) * 100) / 100)
      let paymentStatus
      let orderStatus = current.orderStatus
      if (currentReceipt.paymentStage === 'deposit') {
        paymentStatus = remainingBalance === 0 ? 'fully_paid' : 'deposit_verified'
        orderStatus = 'confirmed'
      } else {
        paymentStatus = remainingBalance === 0 ? 'fully_paid' : 'partially_paid'
      }
      await Order.updateOne({ _id: req.params.id }, {
        $set: { totalPaid, remainingBalance, paymentStatus, orderStatus },
        $push: { auditTrail: {
          action: 'payment_approved',
          actor: req.session.userId,
          details: `${currentReceipt.paymentStage} payment verified`,
        } },
      })
    } else {
      await Order.updateOne({ _id: req.params.id }, {
        $set: { paymentStatus: 'rejected', orderStatus: 'pending_verification' },
        $push: { auditTrail: {
          action: 'payment_rejected',
          actor: req.session.userId,
          details: rejectionReason.trim(),
        } },
      })
    }
    const updated = await Order.findById(req.params.id)
    res.status(200).json({ success: true, data: safeOrder(updated) })
  } catch (error) {
    next(error)
  }
}

export async function getReceipt(req, res, next) {
  try {
    const order = await findOrderForAccess(req, req.params.id)
    const receipt = order.paymentReceipts.id(req.params.receiptId)
    if (!receipt) throw new AppError('Payment receipt not found', 404)
    const filename = receipt.receiptImage.split('/').pop()
    res.sendFile(filename, { root: 'uploads/receipts' })
  } catch (error) {
    next(error)
  }
}
