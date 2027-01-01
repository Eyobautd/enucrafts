import mongoose from 'mongoose'

const reviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Review user is required'],
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: [true, 'Review product is required'],
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot exceed 5'],
    validate: {
      validator: Number.isInteger,
      message: 'Rating must be a whole number',
    },
  },
  comment: {
    type: String,
    trim: true,
  },
}, { timestamps: true })

reviewSchema.index({ user: 1, product: 1 }, { unique: true })
reviewSchema.index({ product: 1, createdAt: -1 })

export default mongoose.models.Review || mongoose.model('Review', reviewSchema)
