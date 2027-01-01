import { Router } from 'express'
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
router.post('/', requireCsrf, createOrderRequest)
router.get('/admin', requireAdmin, getOrderRequests)
router.get('/admin/history', requireAdmin, getAcceptedOrderRequests)
router.get('/mine', requireAuth, getMyOrderRequests)
router.get('/status/:requestNumber', getOrderRequestStatus)
router.patch('/:id/status', requireCsrf, requireAdmin, updateOrderRequestStatus)
export default router
