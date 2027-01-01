import mongoose from 'mongoose'
import crypto from 'crypto'

const customRequestSchema = new mongoose.Schema({
  requestNumber: {
    type: String,
    unique: true,
    default: () => `CUSTOM-${Date.now().toString().slice(-8)}-${crypto.randomBytes(6).toString('hex').toUpperCase()}`,
  },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  customerName: {
    type: String,
    required: [true, 'Customer name is required'],
    trim: true,
  },
  email: {
    type: String,
    lowercase: true,
    trim: true,
  },
  phone: {
    type: String,
    trim: true,
  },
  productType: {
    type: String,
    required: [true, 'Product type is required'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
  },
  preferredColors: [{
    type: String,
    trim: true,
  }],
  size: {
    type: String,
    trim: true,
  },
  additionalInstructions: {
    type: String,
    trim: true,
  },
  budget: {
    type: Number,
    min: [0, 'Budget cannot be negative'],
  },
  referenceImages: [{
    type: String,
    trim: true,
  }],
  quotedPrice: {
    type: Number,
    min: [0, 'Quoted price cannot be negative'],
  },
  status: {
    type: String,
    enum: ['pending', 'contacted', 'accepted', 'rejected', 'cancelled'],
    default: 'pending',
  },
  statusHistory: [{
    previousStatus: String,
    newStatus: { type: String, required: true },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    changedAt: { type: Date, default: Date.now },
  }],
  adminNotes: { type: String, trim: true },
  handledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  finalizedAt: Date,
}, { timestamps: true })

customRequestSchema.pre('validate', function () {
  if (!this.email && !this.phone) {
    this.invalidate('email', 'Email or phone is required')
    this.invalidate('phone', 'Email or phone is required')
  }
})

customRequestSchema.index({ status: 1, createdAt: -1 })
customRequestSchema.index({ email: 1 })
customRequestSchema.index({ phone: 1 })
customRequestSchema.index({ customer: 1, createdAt: -1 })
customRequestSchema.index({ status: 1, finalizedAt: -1 })

export default mongoose.models.CustomRequest || mongoose.model('CustomRequest', customRequestSchema)
