import fs from 'fs'
import CustomRequest from '../models/CustomRequest.js'
import { AppError } from '../utils/AppError.js'
import { getUploadDirectory } from '../utils/uploadPaths.js'

export async function createCustomRequest(req, res, next) {
  try {
    const customerName = req.body.customerName?.trim()
    const email = req.body.email?.trim().toLowerCase()
    const phone = req.body.phone?.trim()
    const productType = req.body.productType?.trim()
    const description = req.body.description?.trim()
    if (!customerName || !phone || !productType || !description) {
      throw new AppError('Customer name, phone, craft type, and description are required', 400)
    }

    const recentDuplicate = await CustomRequest.findOne({
      $or: [
        ...(email ? [{ email }] : []),
        ...(phone ? [{ phone }] : []),
      ],
      description,
      createdAt: { $gte: new Date(Date.now() - 5 * 60 * 1000) },
    })
    if (recentDuplicate) throw new AppError('A similar custom request was submitted recently', 409)
    const referenceImages = (req.files || []).map((file) => `/uploads/custom/${file.filename}`)
    const request = await CustomRequest.create({
      customer: req.session?.userId || undefined,
      customerName,
      email,
      phone,
      productType,
      description,
      preferredColors: req.body.preferredColors ? req.body.preferredColors.split(',').map((item) => item.trim()).filter(Boolean) : [],
      size: req.body.size?.trim(),
      additionalInstructions: req.body.additionalInstructions?.trim(),
      referenceImages,
      status: 'pending',
      statusHistory: [{ previousStatus: null, newStatus: 'pending', changedBy: req.session?.userId }],
    })
    res.status(201).json({
      success: true,
      data: {
        request,
        message: 'Your custom request has been submitted. The owner will call you to discuss your design.',
      },
    })
  } catch (error) {
    if (req.files) req.files.forEach((file) => fs.unlink(file.path, () => {}))
    next(error)
  }
}

export async function getCustomRequestStatus(req, res, next) {
  try {
    const verification = req.body.verification?.trim()
    if (!verification) throw new AppError('Phone number or email is required', 400)
    const request = await CustomRequest.findOne({ requestNumber: req.params.requestNumber })
    if (!request || (request.phone !== verification && request.email !== verification)) {
      throw new AppError('Request not found or verification failed', 404)
    }

    res.status(200).json({ success: true, data: {
      requestNumber: request.requestNumber,
      requestType: 'custom',
      status: request.status,
      createdAt: request.createdAt,
      statusHistory: request.statusHistory,
    } })
  } catch (error) {
    next(error)
  }
}

export async function getCustomReferenceImage(req, res, next) {
  try {
    const request = await CustomRequest.findOne({ requestNumber: req.params.requestNumber })
    const index = Number(req.params.index)
    const reference = request?.referenceImages?.[index]
    if (!reference) throw new AppError('Reference image not found', 404)
    if (/^https?:\/\//i.test(reference)) {
      const parsed = new URL(reference)
      if (!['localhost', '127.0.0.1'].includes(parsed.hostname)) return res.redirect(reference)
      const filename = decodeURIComponent(parsed.pathname.split('/').pop() || '')
      return res.sendFile(filename, { root: getUploadDirectory('custom') })
    }
    const filename = decodeURIComponent(reference.split(/[?#]/)[0].split('/').pop() || '')
    if (!filename || filename.includes('..')) throw new AppError('Reference image not found', 404)
    res.sendFile(filename, { root: getUploadDirectory('custom') })
  } catch (error) {
    next(error)
  }
}
