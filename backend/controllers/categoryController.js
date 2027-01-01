import Category from '../models/Category.js'
import Product from '../models/Product.js'
import { AppError } from '../utils/AppError.js'

export async function getAllCategories(req, res, next) {
  try {
    const categories = await Category.find().sort({ name: 1 }).lean()
    res.status(200).json({ success: true, data: categories })
  } catch (error) {
    next(error)
  }
}

export async function getCategoryById(req, res, next) {
  try {
    const category = await Category.findById(req.params.id)
    if (!category) throw new AppError('Category not found', 404)
    res.status(200).json({ success: true, data: category })
  } catch (error) {
    next(error)
  }
}

export async function createCategory(req, res, next) {
  try {
    const category = await Category.create(req.body)
    res.status(201).json({ success: true, data: category })
  } catch (error) {
    next(error)
  }
}

export async function updateCategory(req, res, next) {
  try {
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true },
    )
    if (!category) throw new AppError('Category not found', 404)
    res.status(200).json({ success: true, data: category })
  } catch (error) {
    next(error)
  }
}

export async function deleteCategory(req, res, next) {
  try {
    const productInUse = await Product.exists({ category: req.params.id })
    if (productInUse) {
      throw new AppError(
        'Category cannot be deleted because products still reference it. Deactivate or reassign those products first.',
        409,
      )
    }
    const category = await Category.findByIdAndDelete(req.params.id)
    if (!category) throw new AppError('Category not found', 404)
    res.status(200).json({ success: true, message: 'Category deleted successfully' })
  } catch (error) {
    next(error)
  }
}
