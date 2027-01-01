import { Router } from 'express'
import { getAdminSettings, getPublicAdminSettings, saveAdminSettings } from '../controllers/adminSettingsController.js'
import { requireAdmin } from '../middleware/auth.js'
import { requireCsrf } from '../middleware/csrf.js'

const router = Router()
router.get('/public', getPublicAdminSettings)
router.get('/', requireAdmin, getAdminSettings)
router.put('/', requireCsrf, requireAdmin, saveAdminSettings)
export default router
