import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
  },
  email: {
    type: String,
    unique: true,
    sparse: true,
    lowercase: true,
    trim: true,
  },
  phone: {
    type: String,
    trim: true,
  },
  passwordHash: {
    type: String,
    select: false,
  },
  role: {
    type: String,
    enum: ['customer', 'admin'],
    default: 'customer',
  },
}, { timestamps: true })

userSchema.set('toJSON', {
  transform(doc, ret) {
    delete ret.passwordHash
    return ret
  },
})

userSchema.set('toObject', {
  transform(doc, ret) {
    delete ret.passwordHash
    return ret
  },
})

export default mongoose.models.User || mongoose.model('User', userSchema)
