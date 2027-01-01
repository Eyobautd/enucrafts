import mongoose from 'mongoose'

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
  },
  slug: {
    type: String,
    required: [true, 'Product slug is required'],
    unique: true,
    lowercase: true,
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Product description is required'],
    trim: true,
  },
  price: {
    type: Number,
    required: [true, 'Product price is required'],
    min: [0, 'Price cannot be negative'],
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Product category is required'],
  },
  images: [{
    type: String,
    trim: true,
  }],
  stock: {
    type: Number,
    default: 0,
    min: [0, 'Stock cannot be negative'],
    validate: {
      validator: Number.isInteger,
      message: 'Stock must be a whole number',
    },
  },
  materials: [{
    type: String,
    trim: true,
  }],
  dimensions: {
    type: String,
    trim: true,
  },
  colors: [{
    type: String,
    trim: true,
  }],
  featured: {
    type: Boolean,
    default: false,
  },
  customizationAvailable: {
    type: Boolean,
    default: false,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  paperType: {
    type: String,
    trim: true,
  },
  numberOfPages: {
    type: Number,
    min: [1, 'Number of pages must be at least 1'],
    validate: {
      validator(value) {
        return value === undefined || Number.isInteger(value)
      },
      message: 'Number of pages must be a whole number',
    },
  },
  coverMaterial: {
    type: String,
    trim: true,
  },
}, { timestamps: true })

productSchema.index({ category: 1, isActive: 1 })
productSchema.index({ featured: 1, isActive: 1 })
productSchema.index({ name: 'text', description: 'text' })

export default mongoose.models.Product || mongoose.model('Product', productSchema)
