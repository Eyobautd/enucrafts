import fs from 'fs'
import path from 'path'
import { Router } from 'express'
import multer from 'multer'
import {
  createOrder,
  getAllOrders,
  getMyOrders,
  getOrderById,
  getReceipt,
  previewOrder,
  submitBalanceProof,
  updateOrderStatus,
  verifyPayment,
} from '../controllers/orderController.js'
import { requireAdmin, requireAuth } from '../middleware/auth.js'
import { requireCsrf } from '../middleware/csrf.js'
import { AppError } from '../utils/AppError.js'

const receiptDirectory = path.resolve('uploads/receipts')
fs.mkdirSync(receiptDirectory, { recursive: true })
const receiptStorage = multer.diskStorage({
  destination(req, file, callback) { callback(null, receiptDirectory) },
  filename(req, file, callback) {
    const extension = path.extname(file.originalname).toLowerCase()
    callback(null, `${Date.now()}-${Math.random().toString(36).slice(2, 10)}${extension}`)
  },
})
const receiptUpload = multer({
  storage: receiptStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter(req, file, callback) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      callback(new AppError('Receipt must be JPG, PNG, or WebP', 400))
      return
    }
    callback(null, true)
  },
})

const router = Router()
router.post('/preview', requireCsrf, previewOrder)
router.post('/', requireCsrf, receiptUpload.single('receipt'), createOrder)
router.get('/mine', requireAuth, getMyOrders)
router.get('/admin', requireAdmin, getAllOrders)
router.get('/:id', getOrderById)
router.post('/:id/payment-receipts', requireCsrf, receiptUpload.single('receipt'), submitBalanceProof)
router.patch('/:id/payments/:receiptId/verify', requireCsrf, requireAdmin, verifyPayment)
router.patch('/:id/status', requireCsrf, requireAdmin, updateOrderStatus)
router.get('/:id/receipts/:receiptId', getReceipt)

export default router
