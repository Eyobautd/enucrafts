import { useEffect, useState, type FormEvent } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useShop } from '../context/ShopContext'
import { createOrderRequest, getPublicAdminSettings, previewOrder } from '../services/api'

export function Checkout() {
  const { cart, clearCart } = useShop()
  const { user } = useAuth()
  const [customerName, setCustomerName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [phone, setPhone] = useState('')
  const [deliveryAddress, setDeliveryAddress] = useState('')
  const [deliveryInstructions, setDeliveryInstructions] = useState('')
  const [breakdown, setBreakdown] = useState({ subtotal: 0, deliveryFee: 180, totalAmount: 0 })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [confirmation, setConfirmation] = useState<{ requestNumber: string; message: string } | null>(null)
  const [requestsEnabled, setRequestsEnabled] = useState(true)
  const [confirmationMessage, setConfirmationMessage] = useState('')

  useEffect(() => {
    getPublicAdminSettings()
      .then((settings) => {
        setRequestsEnabled(settings.requestsEnabled !== false)
        setConfirmationMessage(settings.confirmationMessage || '')
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (user) {
      setCustomerName(user.name)
      setEmail(user.email)
    }
  }, [user])

  useEffect(() => {
    if (!cart.length) return
    previewOrder(cart.map((item) => ({ productId: String(item.product.id), quantity: item.quantity })), 180)
      .then((data) => setBreakdown({ subtotal: data.subtotal, deliveryFee: data.deliveryFee, totalAmount: data.totalAmount }))
      .catch((reason: Error) => setError(reason.message))
  }, [cart])

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const result = await createOrderRequest({
        customerName,
        email,
        phone,
        deliveryAddress,
        deliveryInstructions,
        deliveryFee: 180,
        items: cart.map((item) => ({ productId: String(item.product.id), quantity: item.quantity })),
      })
      setConfirmation({
        requestNumber: result.request.requestNumber,
        message: confirmationMessage || result.message,
      })
      clearCart()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Request submission failed')
    } finally {
      setSubmitting(false)
    }
  }

  if (confirmation) return (
    <section className="section text-center">
      <CheckCircle2 size={64} className="mx-auto text-[#a8b69a]" />
      <span className="eyebrow mt-6">Request submitted</span>
      <h1 className="mt-5 font-serif text-5xl">We Will Call You</h1>
      <p className="mx-auto mt-5 max-w-xl leading-7 text-[#6f5d53]">{confirmation.message}</p>
      <p className="mt-5 font-semibold">Request reference: {confirmation.requestNumber}</p>
      <p className="mt-3 text-sm text-[#6f5d53]">Copy this request ID to check your status anytime.</p>
      <button onClick={() => navigator.clipboard.writeText(confirmation.requestNumber)} className="button-secondary mt-5">Copy request ID</button>
      <Link to={`/track-request?request=${encodeURIComponent(confirmation.requestNumber)}`} className="button-primary mt-8">Track request</Link>
      <Link to="/shop" className="button-primary mt-8">Continue browsing</Link>
    </section>
  )

  if (!cart.length) return (
    <section className="section text-center">
      <h1 className="font-serif text-5xl">Your Cart Is Empty</h1>
      <Link to="/shop" className="button-primary mt-8">Explore collection</Link>
    </section>
  )

  return (
    <section className="section">
      <span className="eyebrow">Request your order</span>
      <h1 className="mt-5 font-serif text-5xl">Tell Us What You Would Like</h1>
      <p className="mt-5 max-w-2xl leading-7 text-[#6f5d53]">Submit your cart as an order request. The owner will call you to verify the products, delivery details, and availability before accepting the request.</p>
      <form onSubmit={submit} className="mt-12 grid gap-12 lg:grid-cols-[1fr_400px]">
        <div className="space-y-10">
          <fieldset className="rounded-3xl bg-white/35 p-7">
            <legend className="mb-6 font-serif text-3xl">Customer & delivery</legend>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="field">Full name<input required value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="input" /></label>
              <label className="field">Phone number<input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="input" /></label>
              <label className="field sm:col-span-2">Email<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input" /></label>
              <label className="field sm:col-span-2">Delivery address<textarea required rows={3} value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} className="input resize-none" /></label>
              <label className="field sm:col-span-2">Delivery instructions<textarea rows={2} value={deliveryInstructions} onChange={(e) => setDeliveryInstructions(e.target.value)} className="input resize-none" /></label>
            </div>
          </fieldset>
          {error && <p className="rounded-2xl bg-[#c77d65]/10 p-4 text-sm text-[#c77d65]">{error}</p>}
        </div>
        <aside className="h-fit rounded-[2rem] bg-[#42352f] p-7 text-[#f7efe5]">
          <h2 className="font-serif text-3xl">Request Summary</h2>
          <div className="mt-6 space-y-5">{cart.map(({ product, quantity }) => <div key={product.id} className="flex items-center gap-4"><img src={product.images[0] || '/hero-studio.png'} alt="" className="h-16 w-14 rounded-xl object-cover" /><div className="flex-1"><p className="text-sm">{product.name}</p><p className="mt-1 text-xs text-white/50">Qty {quantity}</p></div><strong className="text-sm">{(product.price * quantity).toLocaleString()} ETB</strong></div>)}</div>
          <div className="mt-7 space-y-3 border-t border-white/15 pt-6 text-sm">
            <p className="flex justify-between"><span>Subtotal</span><span>{breakdown.subtotal.toLocaleString()} ETB</span></p>
            <p className="flex justify-between"><span>Delivery</span><span>{breakdown.deliveryFee.toLocaleString()} ETB</span></p>
            <p className="flex justify-between pt-4 text-lg"><strong>Total</strong><strong>{breakdown.totalAmount.toLocaleString()} ETB</strong></p>
          </div>
          <button disabled={submitting || !requestsEnabled} className="button-light mt-7 w-full disabled:opacity-40">{!requestsEnabled ? 'New requests are disabled' : submitting ? 'Submitting...' : 'Submit order request'}</button>
          <p className="mt-4 text-center text-[11px] leading-5 text-white/50">The owner will call you to verify the order and confirm availability.</p>
        </aside>
      </form>
    </section>
  )
}
