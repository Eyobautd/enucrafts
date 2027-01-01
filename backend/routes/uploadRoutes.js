import fs from 'fs'
import path from 'path'
import { Router } from 'express'
import multer from 'multer'
import { uploadProductImages } from '../controllers/uploadController.js'
import { requireAdmin } from '../middleware/auth.js'
import { requireCsrf } from '../middleware/csrf.js'
import { AppError } from '../utils/AppError.js'

const uploadDirectory = path.resolve('uploads/products')
fs.mkdirSync(uploadDirectory, { recursive: true })

const storage = multer.diskStorage({
  destination(req, file, callback) {
    callback(null, uploadDirectory)
  },
  filename(req, file, callback) {
    const extension = path.extname(file.originalname).toLowerCase()
    const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}${extension}`
    callback(null, uniqueName)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 10 },
  fileFilter(req, file, callback) {
    if (!file.mimetype.startsWith('image/')) {
      callback(new AppError('Only image files are allowed', 400))
      return
    }
    callback(null, true)
  },
})

const router = Router()

router.post(
  '/product-images',
  requireCsrf,
  requireAdmin,
  upload.array('images', 10),
  uploadProductImages,
)

export default router
