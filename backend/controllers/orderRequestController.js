import OrderRequest from '../models/OrderRequest.js'
import Product from '../models/Product.js'
import { AppError } from '../utils/AppError.js'
import { fromCents, toCents } from '../utils/money.js'

function parseItems(value) {
  try {
    const parsed = typeof value === 'string' ? JSON.parse(value) : value
    if (!Array.isArray(parsed) || !parsed.length) throw new Error()
    return parsed
  } catch {
    throw new AppError('Items must be a valid non-empty array', 400)
  }
}

export async function createOrderRequest(req, res, next) {
  try {
    const items = parseItems(req.body.items)
    const customerName = req.body.customerName?.trim()
    const email = req.body.email?.trim().toLowerCase()
    const phone = req.body.phone?.trim()
    const deliveryAddress = req.body.deliveryAddress?.trim()
    if (!customerName || !email || !phone || !deliveryAddress) {
      throw new AppError('Customer name, email, phone, and delivery address are required', 400)
    }
    const productIds = items.map((item) => item.productId)
    const recentDuplicate = await OrderRequest.findOne({
      email,
      phone,
      createdAt: { $gte: new Date(Date.now() - 5 * 60 * 1000) },
      items: {
        $all: items.map((item) => ({
          $elemMatch: {
            product: item.productId,
            quantity: Number(item.quantity),
          },
        })),
      },
    })
    if (recentDuplicate) throw new AppError('A similar request was submitted recently', 409)
    const products = await Product.find({ _id: { $in: productIds } })
    const productMap = new Map(products.map((product) => [product._id.toString(), product]))
    let subtotalCents = 0
    const snapshots = []
    for (const item of items) {
      const quantity = Number(item.quantity)
      if (!Number.isInteger(quantity) || quantity < 1) throw new AppError('Quantities must be positive whole numbers', 400)
      const product = productMap.get(String(item.productId))
      if (!product) throw new AppError('One or more products are unavailable', 400)
      subtotalCents += toCents(product.price) * quantity
      snapshots.push({ product: product._id, name: product.name, price: product.price, quantity })
    }
    const deliveryFeeCents = toCents(req.body.deliveryFee || 180)
    const totalCents = subtotalCents + deliveryFeeCents
    const request = await OrderRequest.create({
      customer: req.session?.userId || undefined,
      customerName,
      email,
      phone,
      deliveryAddress,
      deliveryInstructions: req.body.deliveryInstructions?.trim(),
      items: snapshots,
      subtotal: fromCents(subtotalCents),
      deliveryFee: fromCents(deliveryFeeCents),
      totalAmount: fromCents(totalCents),
      status: 'pending',
    })
    res.status(201).json({
      success: true,
      data: {
        request,
        message: 'Your order request has been submitted. The owner will call you to verify your order and confirm it.',
      },
    })
  } catch (error) {
    next(error)
  }
}

export async function getOrderRequests(req, res, next) {
  try {
    const requests = await OrderRequest.find({ status: { $in: ['pending', 'contacted'] } })
      .sort({ createdAt: -1 })
      .populate('handledBy', 'name email')
    res.status(200).json({ success: true, data: requests })
  } catch (error) {
    next(error)
  }
}

export async function getAcceptedOrderRequests(req, res, next) {
  try {
    const requests = await OrderRequest.find({ status: 'accepted' })
      .sort({ acceptedAt: -1 })
      .populate('customer', 'name email')
    res.status(200).json({ success: true, data: requests })
  } catch (error) {
    next(error)
  }
}

export async function getMyOrderRequests(req, res, next) {
  try {
    const requests = await OrderRequest.find({ customer: req.session.userId }).sort({ createdAt: -1 })
    res.status(200).json({ success: true, data: requests })
  } catch (error) {
    next(error)
  }
}

export async function getOrderRequestStatus(req, res, next) {
  try {
    const phone = req.query.phone?.trim()
    if (!phone) throw new AppError('Phone number is required', 400)
    const request = await OrderRequest.findOne({ requestNumber: req.params.requestNumber })
    if (!request) throw new AppError('Order request not found', 404)
    if (request.phone !== phone) throw new AppError('Request verification failed', 403)
    res.status(200).json({ success: true, data: {
      requestNumber: request.requestNumber,
      requestType: 'purchase',
      status: request.status,
      createdAt: request.createdAt,
      statusHistory: request.statusHistory,
    } })
  } catch (error) {
    next(error)
  }
}

export async function updateOrderRequestStatus(req, res, next) {
  try {
    const { status, adminNotes } = req.body
    if (!['pending', 'contacted', 'accepted', 'rejected'].includes(status)) {
      throw new AppError('Invalid request status', 400)
    }
    const request = await OrderRequest.findById(req.params.id)
    if (!request) throw new AppError('Order request not found', 404)
    request.status = status
    request.adminNotes = adminNotes?.trim() || request.adminNotes
    request.handledBy = req.session.userId
    if (status === 'contacted') request.contactedAt = new Date()
    if (status === 'accepted') request.acceptedAt = new Date()
    if (status === 'rejected') request.rejectedAt = new Date()
    await request.save()
    res.status(200).json({ success: true, data: request })
  } catch (error) {
    next(error)
  }
}
