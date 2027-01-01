import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { changeAdminPassword, login, logout, me, register, updateAdminProfile } from '../controllers/authController.js'
import { requireAdmin, requireAuth } from '../middleware/auth.js'
import { issueCsrfToken, requireCsrf } from '../middleware/csrf.js'

const router = Router()
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message: 'Too many login attempts. Try again later.' },
})
const registrationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message: 'Too many registration attempts. Try again later.' },
})

router.get('/csrf', issueCsrfToken)
router.post('/register', requireCsrf, registrationLimiter, register)
router.post('/login', requireCsrf, loginLimiter, login)
router.post('/logout', requireCsrf, requireAuth, logout)
router.get('/me', requireAuth, me)
router.put('/admin/profile', requireCsrf, requireAdmin, updateAdminProfile)
router.put('/admin/password', requireCsrf, requireAdmin, changeAdminPassword)

export default router
