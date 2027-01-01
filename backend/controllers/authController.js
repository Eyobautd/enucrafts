import bcrypt from 'bcryptjs'
import User from '../models/User.js'
import { AppError } from '../utils/AppError.js'

function safeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    createdAt: user.createdAt,
  }
}

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body
    if (!name?.trim() || !email?.trim() || !password) {
      throw new AppError('Name, email, and password are required', 400)
    }
    if (password.length < 8) throw new AppError('Password must be at least 8 characters', 400)
    const normalizedEmail = email.trim().toLowerCase()
    const existing = await User.findOne({ email: normalizedEmail })
    if (existing) throw new AppError('An account with this email already exists', 409)
    const passwordHash = await bcrypt.hash(password, 12)
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: 'customer',
    })
    req.session.userId = user._id.toString()
    req.session.role = user.role
    res.status(201).json({ success: true, data: { user: safeUser(user) } })
  } catch (error) {
    next(error)
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body
    if (!email?.trim() || !password) throw new AppError('Email and password are required', 400)
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash')
    if (!user || !user.passwordHash || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new AppError('Invalid email or password', 401)
    }
    req.session.regenerate((error) => {
      if (error) return next(error)
      req.session.userId = user._id.toString()
      req.session.role = user.role
      req.session.save((saveError) => {
        if (saveError) return next(saveError)
        res.status(200).json({ success: true, data: { user: safeUser(user) } })
      })
    })
  } catch (error) {
    next(error)
  }
}

export async function logout(req, res, next) {
  req.session.destroy((error) => {
    if (error) return next(error)
    res.clearCookie('enucraft.sid')
    res.status(200).json({ success: true, message: 'Logged out successfully' })
  })
}

export async function me(req, res, next) {
  try {
    const user = await User.findById(req.session.userId)
    if (!user) {
      req.session.destroy(() => {})
      throw new AppError('Authentication required', 401)
    }

    res.status(200).json({ success: true, data: { user: safeUser(user) } })
  } catch (error) {
    next(error)
  }
}

export async function updateAdminProfile(req, res, next) {
  try {
    const name = req.body.name?.trim()
    if (!name) throw new AppError('Admin name is required', 400)
    const user = await User.findByIdAndUpdate(req.session.userId, { name }, { new: true, runValidators: true })
    if (!user) throw new AppError('Admin not found', 404)
    res.status(200).json({ success: true, data: { user: safeUser(user) } })
  } catch (error) {
    next(error)
  }
}

export async function changeAdminPassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body
    if (!currentPassword || !newPassword) throw new AppError('Current and new password are required', 400)
    if (newPassword.length < 12) throw new AppError('New password must be at least 12 characters', 400)
    const user = await User.findById(req.session.userId).select('+passwordHash')
    if (!user || !user.passwordHash || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
      throw new AppError('Current password is incorrect', 401)
    }
    user.passwordHash = await bcrypt.hash(newPassword, 12)
    await user.save()
    res.status(200).json({ success: true, message: 'Password changed successfully' })
  } catch (error) {
    next(error)
  }
}
