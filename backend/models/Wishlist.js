import mongoose from 'mongoose'

const wishlistSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Wishlist user is required'],
    unique: true,
  },
  products: {
    type: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
    }],
    default: [],
    validate: {
      validator(products) {
        return new Set(products.map((product) => product.toString())).size === products.length
      },
      message: 'Wishlist cannot contain duplicate products',
    },
  },
}, { timestamps: true })

wishlistSchema.index({ user: 1 }, { unique: true })

export default mongoose.models.Wishlist || mongoose.model('Wishlist', wishlistSchema)
