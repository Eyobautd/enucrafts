import mongoose from 'mongoose'
import { generateOrderNumber } from '../utils/orderNumber.js'

const paymentReceiptSchema = new mongoose.Schema({
  paymentStage: { type: String, enum: ['deposit', 'balance'], required: true },
  transactionReference: { type: String, required: true, trim: true },
  receiptImage: { type: String, required: true },
  submittedAmount: { type: Number, required: true, min: 0 },
  verificationStatus: {
    type: String,
    enum: ['pending_verification', 'verified', 'rejected'],
    default: 'pending_verification',
  },
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  verifiedAt: Date,
  rejectionReason: { type: String, trim: true },
  createdAt: { type: Date, default: Date.now },
}, { _id: true })

const auditSchema = new mongoose.Schema({
  action: { type: String, required: true },
  actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  details: { type: String, trim: true },
  createdAt: { type: Date, default: Date.now },
}, { _id: false })

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 0 },
  quantity: {
    type: Number,
    required: true,
    min: 1,
    validate: { validator: Number.isInteger, message: 'Quantity must be a whole number' },
  },
}, { _id: false })

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, unique: true, default: generateOrderNumber, immutable: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  guestInformation: {
    fullName: { type: String, trim: true },
    email: { type: String, lowercase: true, trim: true },
    phone: { type: String, trim: true },
  },
  accessTokenHash: { type: String, select: false },
  items: {
    type: [orderItemSchema],
    validate: { validator(items) { return items.length > 0 }, message: 'An order must contain at least one item' },
  },
  deliveryAddress: { type: String, required: true, trim: true },
  deliveryInstructions: { type: String, trim: true },
  deliveryFee: { type: Number, required: true, min: 0 },
  subtotal: { type: Number, required: true, min: 0 },
  totalAmount: { type: Number, required: true, min: 0 },
  depositAmount: { type: Number, required: true, min: 0 },
  remainingBalance: { type: Number, required: true, min: 0 },
  totalPaid: { type: Number, default: 0, min: 0 },
  total: { type: Number, required: true, min: 0 },
  paymentMethod: { type: String, enum: ['manual', 'bank_transfer'], default: 'manual' },
  paymentStatus: {
    type: String,
    enum: ['pending_verification', 'deposit_verified', 'partially_paid', 'fully_paid', 'rejected'],
    default: 'pending_verification',
  },
  orderStatus: {
    type: String,
    enum: ['pending_verification', 'confirmed', 'processing', 'ready', 'delivered', 'cancelled'],
    default: 'pending_verification',
  },
  paymentReceipts: { type: [paymentReceiptSchema], default: [] },
  auditTrail: { type: [auditSchema], default: [] },
}, { timestamps: true })

orderSchema.pre('validate', function () {
  if (!this.customer) {
    if (!this.guestInformation?.fullName) this.invalidate('guestInformation.fullName', 'Guest full name is required')
    if (!this.guestInformation?.phone) this.invalidate('guestInformation.phone', 'Guest phone is required')
  }
})

orderSchema.index({ customer: 1, createdAt: -1 })
orderSchema.index({ orderStatus: 1, createdAt: -1 })
orderSchema.index({ paymentStatus: 1 })
orderSchema.index({ 'paymentReceipts.transactionReference': 1 }, { unique: true, sparse: true })

export default mongoose.models.Order || mongoose.model('Order', orderSchema)
