import PaymentSettings from '../models/PaymentSettings.js'
import { AppError } from '../utils/AppError.js'

export async function getPublicPaymentSettings(req, res, next) {
  try {
    const settings = await PaymentSettings.findOne().sort({ updatedAt: -1 })
    res.status(200).json({ success: true, data: settings || {} })
  } catch (error) {
    next(error)
  }
}

export async function getAdminPaymentSettings(req, res, next) {
  try {
    const settings = await PaymentSettings.findOne().sort({ updatedAt: -1 })
    res.status(200).json({ success: true, data: settings || {} })
  } catch (error) {
    next(error)
  }
}

export async function savePaymentSettings(req, res, next) {
  try {
    const { accountName, bankName, accountNumber, phoneNumber, instructions } = req.body
    if (!accountName?.trim()) throw new AppError('Account name is required', 400)
    let settings = await PaymentSettings.findOne()
    if (!settings) settings = new PaymentSettings()
    settings.accountName = accountName.trim()
    settings.bankName = bankName?.trim()
    settings.accountNumber = accountNumber?.trim()
    settings.phoneNumber = phoneNumber?.trim()
    settings.instructions = instructions?.trim()
    settings.updatedBy = req.session.userId
    await settings.save()
    res.status(200).json({ success: true, data: settings })
  } catch (error) {
    next(error)
  }
}
