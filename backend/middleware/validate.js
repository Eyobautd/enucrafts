import mongoose from 'mongoose'
import { AppError } from '../utils/AppError.js'

const sortValues = ['price_asc', 'price_desc', 'newest']

function parsePositiveInteger(value, field, defaultValue) {
  if (value === undefined) return defaultValue
  const parsed = Number(value)
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new AppError(`${field} must be a positive whole number`, 400)
  }
  return parsed
}

function parseNonNegativeNumber(value, field) {
  if (value === undefined) return undefined
  const parsed = Number(value)
  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new AppError(`${field} must be a non-negative number`, 400)
  }
  return parsed
}

function validateObjectId(value, field) {
  if (!mongoose.isValidObjectId(value)) {
    throw new AppError(`${field} is invalid`, 400)
  }
}

function validateUrl(value, field) {
  try {
    const url = new URL(value)
    if (!['http:', 'https:'].includes(url.protocol)) throw new Error()
  } catch {
    throw new AppError(`${field} must be a valid HTTP or HTTPS URL`, 400)
  }
}

export function validateProductQuery(req, res, next) {
  try {
    req.query.page = parsePositiveInteger(req.query.page, 'page', 1)
    req.query.limit = parsePositiveInteger(req.query.limit, 'limit', 12)
    if (req.query.limit > 100) throw new AppError('limit cannot exceed 100', 400)
    req.query.minPrice = parseNonNegativeNumber(req.query.minPrice, 'minPrice')
    req.query.maxPrice = parseNonNegativeNumber(req.query.maxPrice, 'maxPrice')
    if (
      req.query.minPrice !== undefined
      && req.query.maxPrice !== undefined
      && req.query.minPrice > req.query.maxPrice
    ) {
      throw new AppError('minPrice cannot exceed maxPrice', 400)
    }
    if (req.query.category) validateObjectId(req.query.category, 'category')
    if (req.query.sort && !sortValues.includes(req.query.sort)) {
      throw new AppError(`sort must be one of: ${sortValues.join(', ')}`, 400)
    }
    if (req.query.search !== undefined && typeof req.query.search !== 'string') {
      throw new AppError('search must be a string', 400)
    }
    next()
  } catch (error) {
    next(error)
  }
}

export function validateProductId(req, res, next) {
  try {
    validateObjectId(req.params.id, 'Product ID')
    next()
  } catch (error) {
    next(error)
  }
}

export function validateCategoryId(req, res, next) {
  try {
    validateObjectId(req.params.id, 'Category ID')
    next()
  } catch (error) {
    next(error)
  }
}

export function validateProductBody(req, res, next) {
  try {
    const { name, description, price, stock, category, images } = req.body
    if (req.method === 'POST') {
      if (typeof name !== 'string' || !name.trim()) throw new AppError('Name is required', 400)
      if (typeof description !== 'string' || !description.trim()) throw new AppError('Description is required', 400)
      if (price === undefined) throw new AppError('Price is required', 400)
      if (category === undefined) throw new AppError('Category is required', 400)
    }
    if (name !== undefined && (typeof name !== 'string' || !name.trim())) {
      throw new AppError('Name must be a non-empty string', 400)
    }
    if (description !== undefined && (typeof description !== 'string' || !description.trim())) {
      throw new AppError('Description must be a non-empty string', 400)
    }
    if (price !== undefined) {
      const parsedPrice = Number(price)
      if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
        throw new AppError('Price must be a non-negative number', 400)
      }
      req.body.price = parsedPrice
    }
    if (stock !== undefined) {
      const parsedStock = Number(stock)
      if (!Number.isInteger(parsedStock) || parsedStock < 0) {
        throw new AppError('Stock must be a non-negative whole number', 400)
      }
      req.body.stock = parsedStock
    }
    if (category !== undefined) validateObjectId(category, 'Category ID')
    if (images !== undefined) {
      if (!Array.isArray(images)) throw new AppError('Images must be an array', 400)
      images.forEach((image, index) => {
        if (typeof image !== 'string') throw new AppError(`Image ${index + 1} must be a string`, 400)
        validateUrl(image, `Image ${index + 1}`)
      })
    }
    next()
  } catch (error) {
    next(error)
  }
}

export function validateCategoryBody(req, res, next) {
  try {
    const { name, slug } = req.body
    if (req.method === 'POST') {
      if (typeof name !== 'string' || !name.trim()) throw new AppError('Name is required', 400)
      if (typeof slug !== 'string' || !slug.trim()) throw new AppError('Slug is required', 400)
    }
    if (name !== undefined && (typeof name !== 'string' || !name.trim())) {
      throw new AppError('Name must be a non-empty string', 400)
    }
    if (slug !== undefined && (typeof slug !== 'string' || !slug.trim())) {
      throw new AppError('Slug must be a non-empty string', 400)
    }
    next()
  } catch (error) {
    next(error)
  }
}
