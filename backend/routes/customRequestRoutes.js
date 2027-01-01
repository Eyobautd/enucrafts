import fs from 'fs'
import path from 'path'
import { Router } from 'express'
import multer from 'multer'
import { createCustomRequest, getCustomRequestStatus } from '../controllers/customRequestController.js'
import { requireCsrf } from '../middleware/csrf.js'
import { AppError } from '../utils/AppError.js'

const uploadDirectory = path.resolve('uploads/custom')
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
    if (!file.mimetype.startsWith('image/')) return callback(new AppError('Reference images must be images', 400))
    callback(null, true)
  },
})
const router = Router()
router.post('/', requireCsrf, upload.array('referenceImages', 5), createCustomRequest)
router.get('/status/:requestNumber', getCustomRequestStatus)
export default router
