import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { getProductById } from '../services/api'
import type { CartItem, Product } from '../types'

interface ShopContextValue {
  cart: CartItem[]
  cartCount: number
  addToCart: (product: Product, quantity?: number) => Promise<boolean>
  updateQuantity: (id: string | number, quantity: number) => Promise<boolean>
  removeFromCart: (id: string | number) => void
  clearCart: () => void
  refreshCart: () => Promise<void>
  cartSubtotal: number
  cartLoading: boolean
  cartError: string
  cartNotice: string
  unavailableCount: number
}

const ShopContext = createContext<ShopContextValue | undefined>(undefined)

interface StoredCartEntry {
  productId: string
  quantity: number
}

function unavailableProduct(id: string): Product {
  return {
    id,
    name: 'Unavailable product',
    category: 'Unavailable',
    price: 0,
    stock: 0,
    description: 'This product is unavailable or no longer exists.',
    images: [],
    materials: [],
    dimensions: '',
  }
}

function readStoredCart(): StoredCartEntry[] {
  try {
    const parsed = JSON.parse(localStorage.getItem('atelier-cart') || '[]')
    if (!Array.isArray(parsed)) return []
    return parsed.flatMap((entry) => {
      const productId = entry?.productId || entry?.product?.id
      const quantity = Number(entry?.quantity)
      if (!productId || !Number.isInteger(quantity) || quantity < 1) return []
      return [{ productId: String(productId), quantity }]
    })
  } catch {
    return []
  }
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([])
  const [cartLoading, setCartLoading] = useState(true)
  const [cartError, setCartError] = useState('')
  const [cartNotice, setCartNotice] = useState('')
  const [unavailableCount, setUnavailableCount] = useState(0)
  const hasHydratedCart = useRef(false)

  useEffect(() => {
    if (!hasHydratedCart.current) return
    const stored = cart.map((item) => ({
      productId: String(item.product.id),
      quantity: item.quantity,
    }))
    localStorage.setItem('atelier-cart', JSON.stringify(stored))
  }, [cart])

  const refreshCart = async () => {
    const entries = readStoredCart()
    if (!entries.length) {
      setCart([])
      setUnavailableCount(0)
      setCartLoading(false)
      hasHydratedCart.current = true
      return
    }
    setCartLoading(true)
    setCartError('')
    const previous = new Map(cart.map((item) => [String(item.product.id), item.product]))
    const results = await Promise.all(entries.map(async (entry) => {
      try {
        const product = await getProductById(entry.productId)
        return { entry, product, unavailable: false }
      } catch (error) {
        return {
          entry,
          product: unavailableProduct(entry.productId),
          unavailable: true,
          error: error instanceof Error ? error.message : 'Product unavailable',
        }
      }
    }))
    const nextCart = results.map(({ entry, product }) => ({ product, quantity: entry.quantity }))
    setCart(nextCart)
    setUnavailableCount(results.filter((item) => item.unavailable).length)
    const changed = results.some(({ entry, product }) => {
      const old = previous.get(entry.productId)
      return old && (old.price !== product.price || old.stock !== product.stock)
    })
    if (changed) setCartNotice('Cart updated: product prices or stock quantities changed.')
    if (results.some((item) => item.unavailable)) {
      setCartError('One or more cart items are unavailable. Remove them or continue shopping.')
    }
    setCartLoading(false)
    hasHydratedCart.current = true
  }

  useEffect(() => {
    refreshCart()
  }, [])

  const addToCart = async (product: Product, quantity = 1): Promise<boolean> => {
    setCartError('')
    setCartNotice('')
    if (!Number.isInteger(quantity) || quantity < 1) {
      setCartError('Quantity must be a positive whole number.')
      return false
    }
    try {
      const current = await getProductById(String(product.id))
      const existing = cart.find((item) => String(item.product.id) === String(current.id))
      const nextQuantity = (existing?.quantity || 0) + quantity
      setCart((items) => {
        const found = items.find((item) => String(item.product.id) === String(current.id))
        if (found) {
          return items.map((item) =>
            String(item.product.id) === String(current.id)
              ? { ...item, product: current, quantity: nextQuantity }
              : item,
          )
        }
        return [...items, { product: current, quantity }]
      })
      setCartNotice('Product added to cart.')
      return true
    } catch (error) {
      setCartError(error instanceof Error ? error.message : 'Could not verify product availability.')
      return false
    }
  }

  const updateQuantity = async (id: string | number, quantity: number): Promise<boolean> => {
    setCartError('')
    setCartNotice('')
    if (!Number.isInteger(quantity) || quantity < 1) {
      setCartError('Quantity must be a positive whole number.')
      return false
    }
    try {
      const product = await getProductById(String(id))
      setCart((items) => items.map((item) =>
        String(item.product.id) === String(id)
          ? { ...item, product, quantity }
          : item,
      ))
      setCartNotice('Cart quantity updated.')
      return true
    } catch (error) {
      setCartError(error instanceof Error ? error.message : 'Could not verify product stock.')
      return false
    }
  }

  const removeFromCart = (id: string | number) =>
    setCart((current) => current.filter((item) => String(item.product.id) !== String(id)))
  const clearCart = () => {
    setCart([])
    setUnavailableCount(0)
    setCartError('')
    setCartNotice('Cart cleared.')
  }

  const value = useMemo(() => ({
    cart,
    cartCount: cart.reduce((sum, item) => sum + item.quantity, 0),
    addToCart,
    updateQuantity,
    removeFromCart,
    cartSubtotal: cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    clearCart,
    refreshCart,
    cartLoading,
    cartError,
    cartNotice,
    unavailableCount,
  }), [cart, cartLoading, cartError, cartNotice, unavailableCount])

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}

export function useShop() {
  const context = useContext(ShopContext)
  if (!context) throw new Error('useShop must be used inside ShopProvider')
  return context
}
