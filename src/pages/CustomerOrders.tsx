import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMyOrderRequests } from '../services/api'

interface RequestData {
  _id: string
  requestNumber: string
  status: 'pending' | 'contacted' | 'accepted' | 'rejected'
  totalAmount: number
  items: Array<{ name: string; quantity: number; price: number }>
  adminNotes?: string
  createdAt: string
}

export function CustomerOrders() {
  const [requests, setRequests] = useState<RequestData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getMyOrderRequests()
      .then((data) => setRequests(data as RequestData[]))
      .catch((reason: Error) => setError(reason.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <section className="section text-center py-32 text-[#8b7569]">Loading requests...</section>
  return (
    <section className="section">
      <span className="eyebrow">My account</span>
      <h1 className="mt-5 font-serif text-5xl">My Order Requests</h1>
      {error && <p className="mt-6 rounded-2xl bg-[#c77d65]/10 p-4 text-sm text-[#c77d65]">{error}</p>}
      {!requests.length ? (
        <div className="mt-12 rounded-[2rem] border border-dashed border-[#42352f]/20 p-10 text-center">
          <h2 className="font-serif text-3xl">No Requests Yet</h2>
          <Link to="/shop" className="button-secondary mt-6">Start exploring</Link>
        </div>
      ) : (
        <div className="mt-12 space-y-6">
          {requests.map((request) => (
            <article key={request._id} className="rounded-[2rem] bg-white/45 p-6 sm:p-8">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div><p className="text-xs uppercase tracking-[0.16em] text-[#8b7569]">{request.requestNumber}</p><h2 className="mt-2 font-serif text-2xl">{request.status.replaceAll('_', ' ')}</h2></div>
                <button onClick={() => navigator.clipboard.writeText(request.requestNumber)} className="button-secondary">Copy request ID</button>
              </div>
              <p className="mt-5 text-sm text-[#6f5d53]">Status: <strong>{request.status}</strong></p>
              {request.adminNotes && <p className="mt-3 text-sm text-[#6f5d53]"><strong>Owner note:</strong> {request.adminNotes}</p>}
              <div className="mt-5 border-t border-[#42352f]/10 pt-5">
                <p className="text-sm font-semibold">Requested items</p>
                {request.items.map((item, index) => <p key={index} className="mt-2 flex justify-between text-sm"><span>{item.name} × {item.quantity}</span><strong>{(item.price * item.quantity).toLocaleString()} ETB</strong></p>)}
              </div>
              <p className="mt-5 font-serif text-2xl">{request.totalAmount.toLocaleString()} ETB</p>
              <Link to={`/request-status/${encodeURIComponent(request.requestNumber)}`} className="button-primary mt-6">Check status</Link>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
