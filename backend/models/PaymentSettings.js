import mongoose from 'mongoose'

const paymentSettingsSchema = new mongoose.Schema({
  accountName: { type: String, required: true, trim: true },
  bankName: { type: String, trim: true },
  accountNumber: { type: String, trim: true },
  phoneNumber: { type: String, trim: true },
  instructions: { type: String, trim: true },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true })

export default mongoose.models.PaymentSettings || mongoose.model('PaymentSettings', paymentSettingsSchema)
