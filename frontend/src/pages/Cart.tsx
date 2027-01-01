import { useEffect } from 'react'
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useShop } from '../context/ShopContext'

export function Cart() {
  const {
    cart, cartSubtotal, updateQuantity, removeFromCart, clearCart,
    refreshCart, cartLoading, cartError, cartNotice, unavailableCount,
  } = useShop()
  useEffect(() => { refreshCart() }, [])
  if (cartLoading) return <section className="section text-center py-32 text-[#8b7569]">Loading your cart...</section>
  if (!cart.length) return (
    <section className="section text-center">
      <span className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-[#d9b6b0]/25"><ShoppingBag size={38} /></span>
      <h1 className="mt-7 font-serif text-5xl">Your Bag Is Waiting</h1>
      <p className="mt-4 text-[#6f5d53]">A lovely piece might be just around the corner.</p>
      <Link to="/shop" className="button-primary mt-8">Explore the collection</Link>
    </section>
  )
  return (
    <section className="section">
      <span className="eyebrow">Your selection</span>
      <h1 className="mt-5 font-serif text-5xl">Shopping Cart</h1>
      {cartError && <p className="mt-6 rounded-2xl bg-[#c77d65]/10 p-4 text-sm text-[#c77d65]">{cartError}</p>}
      {cartNotice && <p className="mt-6 rounded-2xl bg-[#a8b69a]/20 p-4 text-sm text-[#657b58]">{cartNotice}</p>}
      {unavailableCount > 0 && <p className="mt-6 rounded-2xl border border-[#c77d65]/30 p-4 text-sm text-[#c77d65]">{unavailableCount} item{unavailableCount === 1 ? ' is' : 's are'} unavailable. Remove unavailable items before checkout.</p>}
      <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_380px]">
        <div className="divide-y divide-[#42352f]/10">
          {cart.map(({ product, quantity }) => (
            <div key={product.id} className="flex gap-5 py-7 first:pt-0">
              <img src={product.images[0] || '/hero-studio.png'} alt={product.name} className="h-32 w-28 rounded-2xl object-cover" />
              <div className="flex flex-1 flex-col">
                <div className="flex justify-between gap-4">
                  <div><p className="text-xs uppercase tracking-[0.15em] text-[#8b7569]">{product.category}</p><Link to={`/products/${product.id}`} className="mt-2 block font-serif text-xl">{product.name}</Link></div>
                  <p className="font-semibold">{(product.price * quantity).toLocaleString()} ETB</p>
                </div>
                <div className="mt-auto flex items-end justify-between">
                  <div className="flex items-center rounded-full border border-[#42352f]/15">
                    <button disabled={quantity <= 1} onClick={() => updateQuantity(product.id, quantity - 1)} className="p-3 disabled:opacity-40" aria-label="Decrease"><Minus size={14} /></button>
                    <span className="w-6 text-center text-sm">{quantity}</span>
                    <button onClick={() => updateQuantity(product.id, quantity + 1)} className="p-3" aria-label="Increase"><Plus size={14} /></button>
                  </div>
                  <button onClick={() => removeFromCart(product.id)} className="text-[#8b7569] hover:text-[#c77d65]" aria-label="Remove item"><Trash2 size={18} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
        <aside className="h-fit rounded-[2rem] bg-white/45 p-7">
          <h2 className="font-serif text-3xl">Order Summary</h2>
          <div className="mt-6 space-y-4 text-sm">
            <p className="flex justify-between"><span>Subtotal</span><strong>{cartSubtotal.toLocaleString()} ETB</strong></p>
            <p className="flex justify-between"><span>Delivery</span><span>Calculated at checkout</span></p>
          </div>
          <div className="mt-6 flex justify-between border-t border-[#42352f]/10 pt-6"><strong>Subtotal</strong><strong className="font-serif text-2xl">{cartSubtotal.toLocaleString()} ETB</strong></div>
          <Link to="/checkout" className="button-primary mt-7 w-full">Request this order</Link>
          <button onClick={clearCart} className="mt-4 block w-full text-center text-sm text-[#c77d65] underline underline-offset-4">Clear cart</button>
          <Link to="/shop" className="mt-4 block text-center text-sm underline underline-offset-4">Continue shopping</Link>
        </aside>
      </div>
    </section>
  )
}
