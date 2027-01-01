import 'dotenv/config'
import mongoose from 'mongoose'
import { connectDatabase } from '../config/db.js'
import Category from '../models/Category.js'
import Product from '../models/Product.js'

const seedCategories = [
  {
    name: 'Development Sketchbooks',
    slug: 'development-sketchbooks',
    description: 'Clearly labeled development-only sketchbook category.',
    image: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'Development Artwork',
    slug: 'development-artwork',
    description: 'Clearly labeled development-only artwork category.',
    image: 'https://images.unsplash.com/photo-1547891654-e66ed7ebb968?auto=format&fit=crop&w=900&q=85',
  },
]

async function seedDevelopmentData() {
  await connectDatabase()
  const categoryCount = await Category.countDocuments()
  const productCount = await Product.countDocuments()

  if (categoryCount > 0 || productCount > 0) {
    console.log('Existing database records found. Development seed skipped; no records deleted.')
    return
  }

  const categories = await Category.insertMany(seedCategories)
  const sketchbookCategory = categories.find((category) => category.slug === 'development-sketchbooks')
  const artworkCategory = categories.find((category) => category.slug === 'development-artwork')

  await Product.insertMany([
    {
      name: 'Development Meadow Sketchbook',
      slug: 'development-meadow-sketchbook',
      description: 'Development-only sample sketchbook for API verification.',
      price: 1850,
      category: sketchbookCategory._id,
      images: ['https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=900&q=85'],
      stock: 8,
      materials: ['Cotton rag paper', 'Linen thread'],
      dimensions: '21 x 15 cm',
      featured: true,
      paperType: '280 gsm cotton paper',
      numberOfPages: 48,
      coverMaterial: 'Bookcloth',
    },
    {
      name: 'Development Quiet Morning Art',
      slug: 'development-quiet-morning-art',
      description: 'Development-only sample artwork for API verification.',
      price: 4200,
      category: artworkCategory._id,
      images: ['https://images.unsplash.com/photo-1547891654-e66ed7ebb968?auto=format&fit=crop&w=900&q=85'],
      stock: 1,
      materials: ['Watercolor', 'Cotton paper'],
      dimensions: '30 x 40 cm',
      featured: true,
    },
    {
      name: 'Development Woven Story Journal',
      slug: 'development-woven-story-journal',
      description: 'Development-only sample journal for API verification.',
      price: 2250,
      category: sketchbookCategory._id,
      images: ['https://images.unsplash.com/photo-1531346680769-a1d9a3f42dc5?auto=format&fit=crop&w=900&q=85'],
      stock: 5,
      materials: ['Recycled cotton paper', 'Woven cover'],
      dimensions: '18 x 13 cm',
      paperType: '120 gsm recycled cotton',
      numberOfPages: 96,
      coverMaterial: 'Handwoven cotton',
    },
  ])

  console.log('Development seed data created. Categories and products are clearly labeled with "Development".')
}

seedDevelopmentData()
  .catch((error) => {
    console.error('Development seed failed:', error)
    process.exitCode = 1
  })
  .finally(async () => {
    await mongoose.disconnect()
  })
