import mongoose from 'mongoose'

export async function connectDatabase() {
  const mongoUri = process.env.MONGO_URI

  if (!mongoUri) {
    throw new Error('MONGO_URI is required. Copy backend/.env.example to backend/.env.')
  }

  mongoose.set('strictQuery', true)
  await mongoose.connect(mongoUri)
  console.log(`MongoDB connected: ${mongoose.connection.host}`)
}
