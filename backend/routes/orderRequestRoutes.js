import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import {
  createOrderRequest,
  getAcceptedOrderRequests,
  getMyOrderRequests,
  getOrderRequests,
  getOrderRequestStatus,
  updateOrderRequestStatus,
} from '../controllers/orderRequestController.js'
import { requireAdmin, requireAuth } from '../middleware/auth.js'
import { requireCsrf } from '../middleware/csrf.js'

const router = Router()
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
router.post('/', requireCsrf, publicFormLimiter, createOrderRequest)
router.get('/admin', requireAdmin, getOrderRequests)
router.get('/admin/history', requireAdmin, getAcceptedOrderRequests)
router.get('/mine', requireAuth, getMyOrderRequests)
router.post('/status/:requestNumber', statusLimiter, getOrderRequestStatus)
router.patch('/:id/status', requireCsrf, requireAdmin, updateOrderRequestStatus)
export default router
