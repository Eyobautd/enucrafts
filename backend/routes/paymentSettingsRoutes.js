import { Router } from 'express'
import {
  getAdminPaymentSettings,
  getPublicPaymentSettings,
  savePaymentSettings,
} from '../controllers/paymentSettingsController.js'
import { requireAdmin } from '../middleware/auth.js'
import { requireCsrf } from '../middleware/csrf.js'

const router = Router()
router.get('/public', getPublicPaymentSettings)
router.get('/admin', requireAdmin, getAdminPaymentSettings)
router.put('/admin', requireCsrf, requireAdmin, savePaymentSettings)
export default router
