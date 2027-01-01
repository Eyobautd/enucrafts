import mongoose from 'mongoose'
import crypto from 'crypto'

const requestItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 0 },
  quantity: { type: Number, required: true, min: 1 },
  image: { type: String, trim: true },
}, { _id: false })

const statusHistorySchema = new mongoose.Schema({
  previousStatus: String,
  newStatus: { type: String, required: true },
  changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  changedAt: { type: Date, default: Date.now },
}, { _id: false })

const orderRequestSchema = new mongoose.Schema({
  requestNumber: {
    type: String,
    unique: true,
    default: () => `REQ-${Date.now().toString().slice(-8)}-${crypto.randomBytes(6).toString('hex').toUpperCase()}`,
  },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  customerName: { type: String, required: true, trim: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  phone: { type: String, required: true, trim: true },
  deliveryAddress: { type: String, required: true, trim: true },
  deliveryInstructions: { type: String, trim: true },
  items: {
    type: [requestItemSchema],
    validate: { validator(items) { return items.length > 0 }, message: 'A request must contain at least one item' },
  },
  subtotal: { type: Number, required: true, min: 0 },
  deliveryFee: { type: Number, required: true, min: 0 },
  totalAmount: { type: Number, required: true, min: 0 },
  status: {
    type: String,
    enum: ['pending', 'contacted', 'accepted', 'rejected', 'cancelled'],
    default: 'pending',
  },
  statusHistory: { type: [statusHistorySchema], default: [] },
  adminNotes: { type: String, trim: true },
  finalizedAt: Date,
  contactedAt: Date,
  acceptedAt: Date,
  rejectedAt: Date,
  handledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true })

orderRequestSchema.index({ status: 1, createdAt: -1 })
orderRequestSchema.index({ phone: 1 })
orderRequestSchema.index({ email: 1 })
orderRequestSchema.index({ customer: 1, createdAt: -1 })
orderRequestSchema.index({ status: 1, finalizedAt: -1 })

export default mongoose.models.OrderRequest || mongoose.model('OrderRequest', orderRequestSchema)
