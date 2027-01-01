import { Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useShop } from '../context/ShopContext'
import type { Product } from '../types'

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, cartError } = useShop()

  return (
    <article className="group">
      <div className="relative overflow-hidden rounded-[1.6rem] bg-[#eadfd2]">
        <Link to={`/products/${product.id}`} aria-label={`View ${product.name}`}>
          <img src={product.images[0]} alt={product.name} className="h-[320px] w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
        </Link>
        <div className="absolute left-4 top-4 flex gap-2">
          {product.new && <span className="badge bg-white/90">New</span>}
          {product.featured && <span className="badge bg-[#a8b69a]/90 text-white">Bestseller</span>}
        </div>
      </div>
      <div className="pt-4">
        <p className="mb-1 text-xs uppercase tracking-[0.18em] text-[#8b7569]">{product.category}</p>
        <Link to={`/products/${product.id}`} className="font-serif text-xl text-[#42352f] transition hover:text-[#c77d65]">{product.name}</Link>
        <div className="mt-3 flex items-center justify-between">
          <span className="font-semibold text-[#42352f]">{product.price.toLocaleString()} ETB</span>
          <button
            onClick={() => void addToCart(product)}
            className="grid h-10 w-10 place-items-center rounded-full border border-[#42352f]/15 transition hover:bg-[#42352f] hover:text-white"
            aria-label={`Add ${product.name} to cart`}
          >
            <Plus size={18} />
          </button>
        </div>
        {cartError && <p className="mt-3 text-xs text-[#c77d65]">{cartError}</p>}
      </div>
    </article>
  )
}
