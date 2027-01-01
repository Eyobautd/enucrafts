import { Router } from 'express'
import {
  getUnifiedActive,
  getUnifiedHistory,
  getUnifiedStats,
  updateUnifiedStatus,
} from '../controllers/purchaseRequestController.js'
import { requireAdmin } from '../middleware/auth.js'
import { requireCsrf } from '../middleware/csrf.js'

const router = Router()
router.get('/active', requireAdmin, getUnifiedActive)
router.get('/history', requireAdmin, getUnifiedHistory)
router.get('/stats', requireAdmin, getUnifiedStats)
router.patch('/:requestType/:id/status', requireCsrf, requireAdmin, updateUnifiedStatus)
export default router
