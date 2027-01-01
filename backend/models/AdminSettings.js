import mongoose from 'mongoose'

const adminSettingsSchema = new mongoose.Schema({
  businessName: { type: String, required: true, trim: true, default: 'ENU CRAFTS' },
  logo: { type: String, trim: true },
  description: { type: String, trim: true },
  phone: { type: String, trim: true },
  email: { type: String, lowercase: true, trim: true },
  whatsapp: { type: String, trim: true },
  instagram: { type: String, trim: true },
  requestsEnabled: { type: Boolean, default: true },
  confirmationMessage: {
    type: String,
    trim: true,
    default: 'Your request has been submitted. The owner will contact you to verify the order.',
  },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true })

export default mongoose.models.AdminSettings || mongoose.model('AdminSettings', adminSettingsSchema)
