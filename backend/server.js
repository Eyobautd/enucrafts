import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import session from 'express-session'
import MongoStore from 'connect-mongo'
import cookieParser from 'cookie-parser'
import { connectDatabase } from './config/db.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'
import healthRoutes from './routes/health.routes.js'
import productRoutes from './routes/productRoutes.js'
import categoryRoutes from './routes/categoryRoutes.js'
import authRoutes from './routes/authRoutes.js'
import uploadRoutes from './routes/uploadRoutes.js'
import orderRequestRoutes from './routes/orderRequestRoutes.js'
import adminSettingsRoutes from './routes/adminSettingsRoutes.js'
import customRequestRoutes from './routes/customRequestRoutes.js'
import purchaseRequestRoutes from './routes/purchaseRequestRoutes.js'
import { AppError } from './utils/AppError.js'
import { getUploadDirectory } from './utils/uploadPaths.js'

const app = express()
app.set('trust proxy', process.env.NODE_ENV === 'production' ? 1 : false)
const port = Number(process.env.PORT) || 5000
const production = process.env.NODE_ENV === 'production'
if (production && !process.env.FRONTEND_URL) {
  throw new Error('FRONTEND_URL is required in production')
}
const frontendUrls = (process.env.FRONTEND_URL || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((url) => url.trim())
  .filter(Boolean)

app.use(cors({
  origin(origin, callback) {
    if (!origin || frontendUrls.includes(origin)) {
      callback(null, true)
      return
    }
    callback(new AppError(`Origin ${origin} is not allowed by CORS`, 403))
  },
  credentials: true,
}))
app.use(cookieParser())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))
app.use('/uploads/products', express.static(getUploadDirectory('products')))
app.use('/uploads/categories', express.static(getUploadDirectory('categories')))

if (!process.env.SESSION_SECRET) {
  throw new Error('SESSION_SECRET is required. Set it in backend/.env.')
}

app.use(session({
  name: 'enucraft.sid',
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: process.env.MONGO_URI,
    collectionName: 'server_sessions',
    ttl: 24 * 60 * 60,
  }),
  cookie: {
    httpOnly: true,
    secure: production,
    sameSite: production ? 'none' : 'strict',
    maxAge: 24 * 60 * 60 * 1000,
  },
}))

app.use('/api/health', healthRoutes)
app.use('/api/products', productRoutes)
app.use('/api/categories', categoryRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/uploads', uploadRoutes)
app.use('/api/order-requests', orderRequestRoutes)
app.use('/api/admin-settings', adminSettingsRoutes)
app.use('/api/custom-requests', customRequestRoutes)
app.use('/api/purchase-requests', purchaseRequestRoutes)

app.use(notFoundHandler)
app.use(errorHandler)

async function startServer() {
  try {
    await connectDatabase()
    app.listen(port, () => {
      console.log(`API server running on http://localhost:${port}`)
    })
  } catch (error) {
    console.error('Failed to start API server:', error)
    process.exit(1)
  }
}

startServer()
