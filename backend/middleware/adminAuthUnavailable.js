import { AppError } from '../utils/AppError.js'

export function adminAuthUnavailable(req, res, next) {
  next(new AppError(
    'Admin authentication is required. Modification endpoints are disabled until Phase 4 authentication is implemented.',
    401,
  ))
}
