import { AppError } from '../utils/AppError.js'

export function requireAuth(req, res, next) {
  if (!req.session?.userId) {
    return next(new AppError('Authentication required', 401))
  }
  next()
}

export function requireAdmin(req, res, next) {
  if (!req.session?.userId) {
    return next(new AppError('Authentication required', 401))
  }
  if (req.session.role !== 'admin') {
    return next(new AppError('Admin access required', 403))
  }
  next()
}
