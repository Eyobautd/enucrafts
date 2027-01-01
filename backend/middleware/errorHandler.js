import { AppError } from '../utils/AppError.js'

export function notFoundHandler(req, res, next) {
  next(new AppError(`Route ${req.originalUrl} not found`, 404))
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    next(error)
    return
  }

  let statusCode = error instanceof AppError ? error.statusCode : 500
  let message = error instanceof AppError ? error.message : 'Internal server error'

  if (error?.name === 'ValidationError') {
    statusCode = 400
    message = Object.values(error.errors).map((item) => item.message).join(', ')
  }

  if (error?.name === 'CastError') {
    statusCode = 400
    message = `Invalid ${error.path}: ${error.value}`
  }

  if (error?.code === 11000) {
    statusCode = 409
    message = 'A record with this value already exists'
  }

  if (process.env.NODE_ENV !== 'production') {
    console.error(error)
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV !== 'production' && { stack: error?.stack }),
  })
}
