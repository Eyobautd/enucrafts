import 'dotenv/config'
import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'
import { connectDatabase } from '../config/db.js'
import User from '../models/User.js'

async function initAdmin() {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env
  if (!ADMIN_NAME?.trim() || !ADMIN_EMAIL?.trim() || !ADMIN_PASSWORD) {
    throw new Error('ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD are required')
  }
  if (ADMIN_PASSWORD.length < 12) {
    throw new Error('ADMIN_PASSWORD must be at least 12 characters')
  }
  await connectDatabase()
  const email = ADMIN_EMAIL.trim().toLowerCase()
  const existing = await User.findOne({ email })
  if (existing) {
    console.log('A user with this email already exists. Existing user was not changed.')
    return
  }
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12)
  await User.create({ name: ADMIN_NAME.trim(), email, passwordHash, role: 'admin' })
  console.log('Admin account created. Existing users were not changed.')
}

initAdmin()
  .catch((error) => {
    console.error('Admin initialization failed:', error.message)
    process.exitCode = 1
  })
  .finally(async () => {
    await mongoose.disconnect()
  })
