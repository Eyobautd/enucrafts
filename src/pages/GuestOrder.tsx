import { useEffect, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getOrderById, getReceiptBlob, submitBalanceProof, type OrderData } from '../services/api'

function getStoredAccessToken(orderId: string) {
  try {
    return JSON.parse(localStorage.getItem('enucraft-order-access') || '{}')[orderId] || ''
  } catch {
    return ''
  }
}

export function GuestOrder() {
  const { id = '' } = useParams()
  const [accessToken, setAccessToken] = useState(getStoredAccessToken(id))
  const [tokenInput, setTokenInput] = useState('')
  const [order, setOrder] = useState<OrderData | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [receipt, setReceipt] = useState<File | null>(null)
  const [reference, setReference] = useState('')
  const [notice, setNotice] = useState('')

  const load = async (token = accessToken) => {
    setLoading(true)
    setError('')
    try {
      const data = await getOrderById(id, token)
      setOrder(data)
      setAccessToken(token)
      const stored = JSON.parse(localStorage.getItem('enucraft-order-access') || '{}')
      stored[id] = token
      localStorage.setItem('enucraft-order-access', JSON.stringify(stored))
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Order access denied')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const storedToken = getStoredAccessToken(id)
    setAccessToken(storedToken)
    if (storedToken) load(storedToken)
    else setLoading(false)
  }, [id])

  const submitProof = async (event: FormEvent) => {
    event.preventDefault()
    if (!receipt || !reference.trim()) return
    try {
      const updated = await submitBalanceProof(id, receipt, reference, accessToken)
      setOrder(updated)
      setNotice('Payment proof submitted for verification.')
      setReceipt(null)
      setReference('')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Payment proof failed')
    }
  }

  const viewReceipt = async (receiptId: string) => {
    try {
      const url = await getReceiptBlob(id, receiptId, accessToken)
      window.open(url, '_blank', 'noopener,noreferrer')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Receipt access denied')
    }
  }

  if (loading) return <section className="section text-center py-32 text-[#8b7569]">Loading order...</section>
  if (!order) return (
    <section className="section text-center">
      <h1 className="font-serif text-5xl">Find Your Guest Order</h1>
      <p className="mt-4 text-[#6f5d53]">Enter the order access token shown after checkout.</p>
      <form onSubmit={(e) => { e.preventDefault(); load(tokenInput.trim()) }} className="mx-auto mt-7 max-w-md">
        <input required value={tokenInput} onChange={(e) => setTokenInput(e.target.value)} className="input" placeholder="Order access token" />
        <button className="button-primary mt-5 w-full">View order</button>
      </form>
      {error && <p className="mt-5 text-sm text-[#c77d65]">{error}</p>}
    </section>
  )

  const correctedDeposit = order.paymentStatus === 'rejected'
    && order.paymentReceipts.some((receipt) => receipt.paymentStage === 'deposit' && receipt.verificationStatus === 'rejected')
  const canSubmitBalance = order.paymentStatus === 'deposit_verified' && order.remainingBalance > 0

  return (
    <section className="section">
      <span className="eyebrow">Guest order</span>
      <h1 className="mt-5 font-serif text-5xl">{order.orderNumber}</h1>
      {error && <p className="mt-5 rounded-2xl bg-[#c77d65]/10 p-4 text-sm text-[#c77d65]">{error}</p>}
      {notice && <p className="mt-5 rounded-2xl bg-[#a8b69a]/20 p-4 text-sm text-[#657b58]">{notice}</p>}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <p><span className="text-xs text-[#8b7569]">Order status</span><strong className="block mt-1">{order.orderStatus.replaceAll('_', ' ')}</strong></p>
        <p><span className="text-xs text-[#8b7569]">Payment status</span><strong className="block mt-1">{order.paymentStatus.replaceAll('_', ' ')}</strong></p>
        <p><span className="text-xs text-[#8b7569]">Remaining</span><strong className="block mt-1">{order.remainingBalance.toLocaleString()} ETB</strong></p>
        <p><span className="text-xs text-[#8b7569]">Total paid</span><strong className="block mt-1">{order.totalPaid.toLocaleString()} ETB</strong></p>
      </div>
      <div className="mt-8 rounded-[2rem] bg-white/45 p-6">
        <h2 className="font-serif text-3xl">Payment history</h2>
        <div className="mt-5 space-y-3">{order.paymentReceipts.map((item) => (
          <div key={item._id} className="flex flex-col gap-3 rounded-2xl border border-[#42352f]/10 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p><strong>{item.paymentStage} · {item.transactionReference}</strong><br /><span className="text-sm text-[#8b7569]">{item.submittedAmount.toLocaleString()} ETB · {item.verificationStatus.replaceAll('_', ' ')}</span></p>
            <button onClick={() => viewReceipt(item._id)} className="button-secondary">View receipt</button>
          </div>
        ))}</div>
      </div>
      {(canSubmitBalance || correctedDeposit) && (
        <form onSubmit={submitProof} className="mt-8 max-w-xl rounded-[2rem] bg-white/45 p-7">
          <h2 className="font-serif text-3xl">{correctedDeposit ? 'Submit corrected deposit proof' : 'Submit remaining 50% proof'}</h2>
          <label className="field mt-5">Receipt<input required type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={(e) => setReceipt(e.target.files?.[0] || null)} className="input file:mr-4 file:rounded-full file:border-0 file:bg-[#42352f] file:px-4 file:py-2 file:text-white" /></label>
          <label className="field mt-5">Transaction reference<input required value={reference} onChange={(e) => setReference(e.target.value)} className="input" /></label>
          <button className="button-primary mt-6">Submit proof</button>
        </form>
      )}
      <Link to="/shop" className="button-secondary mt-8">Continue shopping</Link>
    </section>
  )
}
