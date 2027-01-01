import crypto from 'crypto'
import { AppError } from '../utils/AppError.js'

const csrfCookieName = 'csrf-token'

export function issueCsrfToken(req, res) {
  const token = crypto.randomBytes(32).toString('hex')
  res.cookie(csrfCookieName, token, {
    httpOnly: false,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
    maxAge: 2 * 60 * 60 * 1000,
  })
  res.status(200).json({ success: true, data: { csrfToken: token } })
}

export function requireCsrf(req, res, next) {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) return next()
  const cookieToken = req.cookies?.[csrfCookieName]
  const headerToken = req.get('x-csrf-token')
  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    return next(new AppError('Invalid or missing CSRF token', 403))
  }
  next()
}
