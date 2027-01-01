import Category from '../models/Category.js'
import Product from '../models/Product.js'
import { AppError } from '../utils/AppError.js'

function createSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function buildQuery(req) {
  const query = { isActive: true }
  if (req.query.category) query.category = req.query.category
  if (req.query.minPrice !== undefined || req.query.maxPrice !== undefined) {
    query.price = {}
    if (req.query.minPrice !== undefined) query.price.$gte = req.query.minPrice
    if (req.query.maxPrice !== undefined) query.price.$lte = req.query.maxPrice
  }
  return query
}

function buildSort(sort) {
  if (sort === 'price_asc') return { price: 1 }
  if (sort === 'price_desc') return { price: -1 }
  return { createdAt: -1 }
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function responseData(products, total, page, limit) {
  return {
    products,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  }
}

export async function getAllProducts(req, res, next) {
  try {
    if (req.query.search !== undefined) {
      if (!req.query.search.trim()) {
        throw new AppError('Search input is required', 400)
      }
      return searchProducts(req, res, next)
    }
    const page = req.query.page
    const limit = req.query.limit
    const query = buildQuery(req)
    const total = await Product.countDocuments(query)
    const products = await Product.find(query)
      .populate('category', 'name slug')
      .sort(buildSort(req.query.sort))
      .skip((page - 1) * limit)
      .limit(limit)
      .lean()
    res.status(200).json({
      success: true,
      data: responseData(products, total, page, limit),
    })
  } catch (error) {
    next(error)
  }
}

export async function getProductById(req, res, next) {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      isActive: true,
    }).populate('category', 'name slug description image')
    if (!product) throw new AppError('Product not found', 404)
    res.status(200).json({ success: true, data: product })
  } catch (error) {
    next(error)
  }
}

export async function createProduct(req, res, next) {
  try {
    const category = await Category.findById(req.body.category)
    if (!category) throw new AppError('Category not found', 404)
    const payload = {
      ...req.body,
      slug: req.body.slug || createSlug(req.body.name),
    }
    const product = await Product.create(payload)
    res.status(201).json({ success: true, data: product })
  } catch (error) {
    next(error)
  }
}

export async function updateProduct(req, res, next) {
  try {
    if (req.body.category) {
      const category = await Category.findById(req.body.category)
      if (!category) throw new AppError('Category not found', 404)
    }
    if (req.body.name && !req.body.slug) {
      req.body.slug = createSlug(req.body.name)
    }
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true },
    ).populate('category', 'name slug')
    if (!product) throw new AppError('Product not found', 404)
    res.status(200).json({ success: true, data: product })
  } catch (error) {
    next(error)
  }
}

export async function deleteProduct(req, res, next) {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true, runValidators: true },
    )
    if (!product) throw new AppError('Product not found', 404)
    res.status(200).json({
      success: true,
      message: 'Product deactivated successfully',
      data: product,
    })
  } catch (error) {
    next(error)
  }
}

export async function searchProducts(req, res, next) {
  try {
    if (!req.query.search?.trim()) {
      throw new AppError('Search input is required', 400)
    }
    const search = req.query.search.trim()
    const page = req.query.page
    const limit = req.query.limit
    const searchRegex = new RegExp(escapeRegex(search), 'i')
    const query = {
      ...buildQuery(req),
      $or: [
        { name: searchRegex },
        { description: searchRegex },
      ],
    }
    const total = await Product.countDocuments(query)
    const products = await Product.find(query)
      .populate('category', 'name slug')
      .sort(buildSort(req.query.sort))
      .skip((page - 1) * limit)
      .limit(limit)
      .lean()
    res.status(200).json({
      success: true,
      data: responseData(products, total, page, limit),
    })
  } catch (error) {
    next(error)
  }
}
