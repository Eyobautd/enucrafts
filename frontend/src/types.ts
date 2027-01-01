export interface Product {
  id: string | number
  name: string
  category: string
  categoryId?: string
  price: number
  stock: number
  description: string
  images: string[]
  materials: string[]
  dimensions: string
  featured?: boolean
  new?: boolean
  customizationAvailable?: boolean
  paperType?: string
  pages?: number
  numberOfPages?: number
  coverMaterial?: string
  colors?: string[]
}

export interface ApiCategory {
  _id: string
  name: string
  slug: string
  description?: string
  image?: string
}

export interface ApiProduct {
  _id: string
  name: string
  slug: string
  description: string
  price: number
  category: ApiCategory | string
  images?: string[]
  stock: number
  materials?: string[]
  dimensions?: string
  colors?: string[]
  featured?: boolean
  customizationAvailable?: boolean
  isActive?: boolean
  paperType?: string
  numberOfPages?: number
  coverMaterial?: string
  createdAt?: string
}

export interface CartItem {
  product: Product
  quantity: number
}
