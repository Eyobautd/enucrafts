import fs from 'fs'
import path from 'path'
import { Router } from 'express'
import multer from 'multer'
import rateLimit from 'express-rate-limit'
import { createCustomRequest, getCustomRequestStatus, getCustomReferenceImage } from '../controllers/customRequestController.js'
import { requireCsrf } from '../middleware/csrf.js'
import { AppError } from '../utils/AppError.js'
import { requireAdmin } from '../middleware/auth.js'
import { getUploadDirectory } from '../utils/uploadPaths.js'

const uploadDirectory = getUploadDirectory('custom')
const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp'])
const allowedExtensions = new Set(['.jpg', '.jpeg', '.png', '.webp'])
fs.mkdirSync(uploadDirectory, { recursive: true })
const upload = multer({
  storage: multer.diskStorage({
    destination(req, file, callback) { callback(null, uploadDirectory) },
    filename(req, file, callback) {
      callback(null, `${Date.now()}-${Math.random().toString(36).slice(2, 10)}${path.extname(file.originalname).toLowerCase()}`)
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 5 },
  fileFilter(req, file, callback) {
    const extension = path.extname(file.originalname).toLowerCase()
    if (!allowedTypes.has(file.mimetype) || !allowedExtensions.has(extension)) {
      return callback(new AppError('Reference images must be JPG, PNG, or WebP', 400))
    }
    callback(null, true)
  },
})
const publicFormLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Try again later.' },
})
const statusLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message: 'Too many status checks. Try again later.' },
})
const router = Router()
router.post('/', requireCsrf, publicFormLimiter, upload.array('referenceImages', 5), createCustomRequest)
router.post('/status/:requestNumber', statusLimiter, getCustomRequestStatus)
router.get('/admin/:requestNumber/reference-images/:index', requireAdmin, getCustomReferenceImage)
export default router
