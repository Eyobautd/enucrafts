import 'dotenv/config'
import mongoose from 'mongoose'
import { connectDatabase } from '../config/db.js'
import Category from '../models/Category.js'
import CustomRequest from '../models/CustomRequest.js'
import Order from '../models/Order.js'
import Product from '../models/Product.js'
import Review from '../models/Review.js'
import User from '../models/User.js'
import Wishlist from '../models/Wishlist.js'

const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
const createdIds = {
  users: [],
  categories: [],
  products: [],
  orders: [],
  reviews: [],
  wishlists: [],
  customRequests: [],
}

function assert(condition, message) {
  if (!condition) throw new Error(message)
}

function expectValidationError(operation, message) {
  return operation().then(
    () => { throw new Error(message) },
    (error) => {
      assert(error?.name === 'ValidationError', `${message}: ${error?.message}`)
    },
  )
}

async function cleanup() {
  await Review.deleteMany({ _id: { $in: createdIds.reviews } })
  await Wishlist.deleteMany({ _id: { $in: createdIds.wishlists } })
  await Order.deleteMany({ _id: { $in: createdIds.orders } })
  await CustomRequest.deleteMany({ _id: { $in: createdIds.customRequests } })
  await Product.deleteMany({ _id: { $in: createdIds.products } })
  await Category.deleteMany({ _id: { $in: createdIds.categories } })
  await User.deleteMany({ _id: { $in: createdIds.users } })
}

async function run() {
  await connectDatabase()
  const user = await User.create({
    name: 'Model Test Customer',
    email: `model-test-${suffix}@example.com`,
    passwordHash: 'test-hash-only',
  })
  createdIds.users.push(user._id)

  const category = await Category.create({
    name: `Model Test Category ${suffix}`,
    slug: `model-test-category-${suffix}`,
  })
  createdIds.categories.push(category._id)

  const product = await Product.create({
    name: 'Model Test Product',
    slug: `model-test-product-${suffix}`,
    description: 'Temporary model validation product',
    price: 1250,
    category: category._id,
    stock: 5,
  })
  createdIds.products.push(product._id)
  assert(product.category.toString() === category._id.toString(), 'Product category reference failed')

  await expectValidationError(
    () => Product.create({
      name: 'Negative Price',
      slug: `negative-price-${suffix}`,
      description: 'Temporary validation test',
      price: -1,
      category: category._id,
    }),
    'Negative price should be rejected',
  )

  await expectValidationError(
    () => Product.create({
      name: 'Negative Stock',
      slug: `negative-stock-${suffix}`,
      description: 'Temporary validation test',
      price: 100,
      category: category._id,
      stock: -1,
    }),
    'Negative stock should be rejected',
  )

  const guestOrder = await Order.create({
    guestInformation: {
      fullName: 'Guest Model Test',
      email: `guest-${suffix}@example.com`,
      phone: '+251900000000',
    },
    items: [{
      product: product._id,
      name: product.name,
      price: product.price,
      quantity: 1,
    }],
    deliveryAddress: 'Temporary test address',
    deliveryFee: 180,
    subtotal: product.price,
    total: product.price + 180,
    paymentMethod: 'manual',
  })
  createdIds.orders.push(guestOrder._id)
  assert(!guestOrder.customer, 'Guest order should not require a customer')
  assert(guestOrder.orderNumber.startsWith('ART-'), 'Order number was not generated')

  await expectValidationError(
    () => Order.create({
      guestInformation: { fullName: 'Oversold Test', phone: '+251900000002' },
      items: [{ product: product._id, name: product.name, price: product.price, quantity: 6 }],
      deliveryAddress: 'Temporary test address',
      deliveryFee: 0,
      subtotal: product.price * 6,
      total: product.price * 6,
    }),
    'Quantity above available stock should be rejected',
  )

  await expectValidationError(
    () => Order.create({
      guestInformation: { fullName: 'Invalid Status Test', phone: '+251900000001' },
      items: [{ product: product._id, name: product.name, price: product.price, quantity: 1 }],
      deliveryAddress: 'Temporary test address',
      deliveryFee: 0,
      subtotal: product.price,
      total: product.price,
      orderStatus: 'invalid_status',
    }),
    'Invalid order status should be rejected',
  )

  await expectValidationError(
    () => Review.create({
      user: user._id,
      product: product._id,
      rating: 6,
    }),
    'Rating above 5 should be rejected',
  )

  const wishlist = await Wishlist.create({
    user: user._id,
    products: [product._id],
  })
  createdIds.wishlists.push(wishlist._id)

  await expectValidationError(
    () => Wishlist.create({
      user: user._id,
      products: [product._id, product._id],
    }),
    'Duplicate wishlist products should be rejected',
  )

  const customRequest = await CustomRequest.create({
    customerName: 'Custom Model Test',
    email: `custom-${suffix}@example.com`,
    productType: 'Sketch',
    description: 'Temporary custom request validation test',
  })
  createdIds.customRequests.push(customRequest._id)

  console.log('Model validation tests passed.')
}

run()
  .catch((error) => {
    console.error('Model validation tests failed:', error)
    process.exitCode = 1
  })
  .finally(async () => {
    if (mongoose.connection.readyState === 1) {
      try {
        await cleanup()
      } catch (error) {
        console.error('Model test cleanup failed:', error)
        process.exitCode = 1
      }
    }
    await mongoose.disconnect()
  })
