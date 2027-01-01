import { Router } from 'express'
import {
  createProduct,
  deleteProduct,
  getAllProducts,
  getProductById,
  searchProducts,
  updateProduct,
} from '../controllers/productController.js'
import { requireAdmin } from '../middleware/auth.js'
import { requireCsrf } from '../middleware/csrf.js'
import {
  validateProductId,
  validateProductBody,
  validateProductQuery,
} from '../middleware/validate.js'

const router = Router()

router.get('/', validateProductQuery, getAllProducts)
router.get('/search', validateProductQuery, searchProducts)
router.get('/:id', validateProductId, getProductById)
router.post('/', requireCsrf, requireAdmin, validateProductBody, createProduct)
router.patch('/:id', requireCsrf, requireAdmin, validateProductId, validateProductBody, updateProduct)
router.delete('/:id', requireCsrf, requireAdmin, validateProductId, deleteProduct)

export default router
