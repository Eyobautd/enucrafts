import { useEffect, useState } from 'react'
import { Minus, Plus, ShieldCheck } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { ProductCard } from '../components/ProductCard'
import { useShop } from '../context/ShopContext'
import { getProductById, getProducts } from '../services/api'
import type { Product } from '../types'

export function ProductDetails() {
  const { id } = useParams()
  const [product, setProduct] = useState<Product | null>(null)
  const [related, setRelated] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { addToCart, cartError, cartNotice } = useShop()
  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState(0)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    setError('')
    getProductById(id)
      .then(setProduct)
      .catch((reason: Error) => setError(reason.message))
      .finally(() => setLoading(false))
    getProducts({ limit: 5 }).then((data) => setRelated(data.products.filter((item) => item.id !== id).slice(0, 4))).catch(() => setRelated([]))
  }, [id])

  if (loading) return <section className="section text-center py-32 text-[#8b7569]">Loading product...</section>
  if (error || !product) return <section className="section text-center"><h1 className="font-serif text-5xl">{error === 'Product not found' ? 'Piece not found' : 'Could not load this piece'}</h1><p className="mt-4 text-[#8b7569]">{error}</p><Link to="/shop" className="button-primary mt-8">Back to shop</Link></section>

  return (
    <section className="section">
      <div className="mb-8 text-sm text-[#8b7569]"><Link to="/shop">Shop</Link> / {product.name}</div>
      <div className="grid gap-12 lg:grid-cols-[1.1fr_.9fr]">
        <div>
          <img src={product.images[selectedImage]} alt={product.name} className="h-[520px] w-full rounded-[2rem] object-cover sm:h-[660px]" />
          <div className="mt-4 grid grid-cols-2 gap-4">
            {product.images.map((image, index) => (
              <button key={image} onClick={() => setSelectedImage(index)} className={`overflow-hidden rounded-2xl border-2 ${selectedImage === index ? 'border-[#c77d65]' : 'border-transparent'}`}>
                <img src={image} alt="" className="h-28 w-full object-cover" />
              </button>
            ))}
          </div>
        </div>
        <div className="lg:sticky lg:top-28 lg:self-start">
          <span className="eyebrow">{product.category}</span>
          <h1 className="mt-5 font-serif text-5xl leading-tight">{product.name}</h1>
          <p className="mt-5 font-serif text-3xl text-[#c77d65]">{product.price.toLocaleString()} ETB</p>
          <p className="mt-7 leading-8 text-[#6f5d53]">{product.description}</p>
          <div className="mt-8 grid gap-4 rounded-3xl bg-white/35 p-6 text-sm">
            <p className="flex justify-between"><span className="text-[#8b7569]">Dimensions</span><strong>{product.dimensions}</strong></p>
            <p className="flex justify-between"><span className="text-[#8b7569]">Materials</span><strong className="text-right">{product.materials.join(', ')}</strong></p>
            {product.paperType && <p className="flex justify-between"><span className="text-[#8b7569]">Paper</span><strong>{product.paperType}</strong></p>}
            {(product.pages || product.numberOfPages) && <p className="flex justify-between"><span className="text-[#8b7569]">Pages</span><strong>{product.pages || product.numberOfPages}</strong></p>}
          </div>
          {product.colors && (
            <div className="mt-7">
              <p className="mb-3 text-sm font-semibold">Available colors / designs</p>
              <div className="flex flex-wrap gap-2">{product.colors.map((color) => <span key={color} className="rounded-full border border-[#42352f]/15 px-4 py-2 text-sm">{color}</span>)}</div>
            </div>
          )}
          <div className="mt-8 flex gap-3">
              <div className="flex items-center rounded-full border border-[#42352f]/20">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="p-4" aria-label="Decrease quantity"><Minus size={16} /></button>
                <span className="w-8 text-center font-semibold">{quantity}</span>
                <button onClick={() => setQuantity(quantity + 1)} className="p-4" aria-label="Increase quantity"><Plus size={16} /></button>
              </div>
              <button onClick={() => void addToCart(product, quantity)} className="button-primary flex-1">Add to cart</button>
            </div>
          {cartError && <p className="mt-4 rounded-2xl bg-[#c77d65]/10 p-4 text-sm text-[#c77d65]">{cartError}</p>}
          {cartNotice && <p className="mt-4 rounded-2xl bg-[#a8b69a]/20 p-4 text-sm text-[#657b58]">{cartNotice}</p>}
          <p className="mt-5 flex items-center gap-2 text-xs text-[#8b7569]"><ShieldCheck size={16} /> Carefully packed by hand. Sample storefront checkout is not live.</p>
        </div>
      </div>
      <div className="mt-24">
        <h2 className="font-serif text-4xl">You May Also Like</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((item) => <ProductCard key={item.id} product={item} />)}
        </div>
      </div>
    </section>
  )
}
