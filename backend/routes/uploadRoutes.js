import fs from 'fs'
import path from 'path'
import { Router } from 'express'
import multer from 'multer'
import { uploadCategoryImage, uploadProductImages } from '../controllers/uploadController.js'
import { requireAdmin } from '../middleware/auth.js'
import { requireCsrf } from '../middleware/csrf.js'
import { AppError } from '../utils/AppError.js'
import { getUploadDirectory } from '../utils/uploadPaths.js'

const uploadDirectory = getUploadDirectory('products')
const categoryUploadDirectory = getUploadDirectory('categories')
const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp'])
const allowedExtensions = new Set(['.jpg', '.jpeg', '.png', '.webp'])
fs.mkdirSync(uploadDirectory, { recursive: true })
fs.mkdirSync(categoryUploadDirectory, { recursive: true })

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
    const extension = path.extname(file.originalname).toLowerCase()
    if (!allowedTypes.has(file.mimetype) || !allowedExtensions.has(extension)) {
      callback(new AppError('Only JPG, PNG, and WebP images are allowed', 400))
      return
    }
    callback(null, true)
  },
})

const categoryUpload = multer({
  storage: multer.diskStorage({
    destination(req, file, callback) { callback(null, categoryUploadDirectory) },
    filename(req, file, callback) {
      const extension = path.extname(file.originalname).toLowerCase()
      callback(null, `${Date.now()}-${Math.random().toString(36).slice(2, 10)}${extension}`)
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter(req, file, callback) {
    const extension = path.extname(file.originalname).toLowerCase()
    if (!allowedTypes.has(file.mimetype) || !allowedExtensions.has(extension)) {
      callback(new AppError('Only JPG, PNG, and WebP images are allowed', 400))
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
router.post(
  '/category-image',
  requireCsrf,
  requireAdmin,
  categoryUpload.single('image'),
  uploadCategoryImage,
)

export default router
