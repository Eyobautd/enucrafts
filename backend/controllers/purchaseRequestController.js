import CustomRequest from '../models/CustomRequest.js'
import OrderRequest from '../models/OrderRequest.js'
import { AppError } from '../utils/AppError.js'

const finalStatuses = ['accepted', 'rejected', 'cancelled']
const activeStatuses = ['pending', 'contacted']
const allStatuses = ['pending', 'contacted', 'accepted', 'rejected', 'cancelled']
const transitions = {
  pending: ['contacted', 'accepted', 'rejected', 'cancelled'],
  contacted: ['accepted', 'rejected', 'cancelled'],
  accepted: [],
  rejected: [],
  cancelled: [],
}

function normalizeRegular(request) {
  return {
    ...request.toObject(),
    requestType: 'purchase',
    customerName: request.customerName,
    customerPhone: request.phone,
    customerEmail: request.email,
    details: request.items,
  }
}

function normalizeCustom(request) {
  return {
    ...request.toObject(),
    requestType: 'custom',
    customerPhone: request.phone,
    customerEmail: request.email,
    details: {
      craftType: request.productType,
      description: request.description,
      preferredColors: request.preferredColors,
      size: request.size,
      budget: request.budget,
      referenceImages: request.referenceImages,
      additionalInstructions: request.additionalInstructions,
    },
  }
}

export async function getUnifiedActive(req, res, next) {
  try {
    const type = req.query.type
    const status = req.query.status
    const regularFilter = { status: { $in: activeStatuses } }
    const customFilter = { status: { $in: activeStatuses } }
    if (status && status !== 'all') {
      regularFilter.status = status
      customFilter.status = status
    }
    const regular = type === 'custom' ? [] : await OrderRequest.find(regularFilter).sort({ createdAt: -1 })
    const custom = type === 'purchase' ? [] : await CustomRequest.find(customFilter).sort({ createdAt: -1 })
    const data = [
      ...regular.map(normalizeRegular),
      ...custom.map(normalizeCustom),
    ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    res.status(200).json({ success: true, data })
  } catch (error) {
    next(error)
  }
}

export async function getUnifiedHistory(req, res, next) {
  try {
    const regular = await OrderRequest.find({ status: { $in: finalStatuses } }).sort({ finalizedAt: -1 })
    const custom = await CustomRequest.find({ status: { $in: finalStatuses } }).sort({ finalizedAt: -1 })
    const data = [
      ...regular.map(normalizeRegular),
      ...custom.map(normalizeCustom),
    ].sort((a, b) => new Date(b.finalizedAt || b.updatedAt) - new Date(a.finalizedAt || a.updatedAt))
    res.status(200).json({ success: true, data })
  } catch (error) {
    next(error)
  }
}

export async function updateUnifiedStatus(req, res, next) {
  try {
    const { requestType, id } = req.params
    const { status, adminNotes, expectedStatus } = req.body
    if (!['purchase', 'custom'].includes(requestType)) throw new AppError('Invalid request type', 400)
    if (!allStatuses.includes(status)) throw new AppError('Invalid status', 400)
    if (!expectedStatus) throw new AppError('Expected status is required', 400)
    const Model = requestType === 'custom' ? CustomRequest : OrderRequest
    const current = await Model.findById(id).select('status adminNotes')
    if (!current) throw new AppError('Request not found', 404)
    const request = current
    if (finalStatuses.includes(request.status)) throw new AppError('Finalized requests are read-only', 409)
    if (!transitions[request.status]?.includes(status)) {
      throw new AppError(`Cannot change status from ${request.status} to ${status}`, 400)
    }
    const previousStatus = request.status
    const update = {
      $set: {
        status,
        adminNotes: adminNotes?.trim() || current.adminNotes,
        handledBy: req.session.userId,
        ...(finalStatuses.includes(status) ? { finalizedAt: new Date() } : {}),
      },
      $push: {
        statusHistory: {
          previousStatus,
          newStatus: status,
          changedBy: req.session.userId,
          changedAt: new Date(),
        },
      },
    }
    const updated = await Model.findOneAndUpdate(
      { _id: id, status: expectedStatus },
      update,
      { new: true, runValidators: true },
    )
    if (!updated) throw new AppError('Request status changed concurrently. Refresh and try again.', 409)
    res.status(200).json({ success: true, data: updated })
  } catch (error) {
    next(error)
  }
}

export async function getUnifiedStats(req, res, next) {
  try {
    const regular = await OrderRequest.find()
    const custom = await CustomRequest.find()
    const all = [...regular, ...custom]
    const count = (status) => all.filter((item) => item.status === status).length
    res.status(200).json({
      success: true,
      data: {
        totalRequests: all.length,
        activeRequests: all.filter((item) => activeStatuses.includes(item.status)).length,
        pendingRequests: count('pending'),
        contactedRequests: count('contacted'),
        acceptedRequests: count('accepted'),
        completedRequests: 0,
        rejectedRequests: count('rejected'),
        cancelledRequests: count('cancelled'),
        regularRequests: regular.length,
        customRequests: custom.length,
      },
    })
  } catch (error) {
    next(error)
  }
}
