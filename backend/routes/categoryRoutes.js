import { Router } from 'express'
import {
  createCategory,
  deleteCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
} from '../controllers/categoryController.js'
import { requireAdmin } from '../middleware/auth.js'
import { requireCsrf } from '../middleware/csrf.js'
import {
  validateCategoryId,
  validateCategoryBody,
} from '../middleware/validate.js'

const router = Router()

router.get('/', getAllCategories)
router.get('/:id', validateCategoryId, getCategoryById)
router.post('/', requireCsrf, requireAdmin, validateCategoryBody, createCategory)
router.patch('/:id', requireCsrf, requireAdmin, validateCategoryId, validateCategoryBody, updateCategory)
router.delete('/:id', requireCsrf, requireAdmin, validateCategoryId, deleteCategory)

export default router
