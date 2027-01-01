import AdminSettings from '../models/AdminSettings.js'
import { AppError } from '../utils/AppError.js'

export async function getAdminSettings(req, res, next) {
  try {
    const settings = await AdminSettings.findOne().sort({ updatedAt: -1 })
    res.status(200).json({ success: true, data: settings || {} })
  } catch (error) {
    next(error)
  }
}

export async function getPublicAdminSettings(req, res, next) {
  try {
    const settings = await AdminSettings.findOne().sort({ updatedAt: -1 })
    res.status(200).json({
      success: true,
      data: settings ? {
        businessName: settings.businessName,
        logo: settings.logo,
        description: settings.description,
        phone: settings.phone,
        email: settings.email,
        whatsapp: settings.whatsapp,
        instagram: settings.instagram,
        requestsEnabled: settings.requestsEnabled,
        confirmationMessage: settings.confirmationMessage,
      } : {},
    })
  } catch (error) {
    next(error)
  }
}

export async function saveAdminSettings(req, res, next) {
  try {
    const { businessName, logo, description, phone, email, whatsapp, instagram, requestsEnabled, confirmationMessage } = req.body
    if (!businessName?.trim()) throw new AppError('Business name is required', 400)
    let settings = await AdminSettings.findOne()
    if (!settings) settings = new AdminSettings()
    settings.businessName = businessName.trim()
    settings.logo = logo?.trim()
    settings.description = description?.trim()
    settings.phone = phone?.trim()
    settings.email = email?.trim().toLowerCase()
    settings.whatsapp = whatsapp?.trim()
    settings.instagram = instagram?.trim()
    settings.requestsEnabled = Boolean(requestsEnabled)
    settings.confirmationMessage = confirmationMessage?.trim()
    settings.updatedBy = req.session.userId
    await settings.save()
    res.status(200).json({ success: true, data: settings })
  } catch (error) {
    next(error)
  }
}
