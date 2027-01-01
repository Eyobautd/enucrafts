import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AdminMobileNav } from '../components/AdminMobileNav'
import { getUnifiedHistory } from '../services/api'

export function AdminAcceptedRequests() {
  const [requests, setRequests] = useState<Array<Record<string, any>>>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState<Record<string, any> | null>(null)
  useEffect(() => {
    getUnifiedHistory()
      .then(setRequests)
      .catch((reason: Error) => setError(reason.message))
      .finally(() => setLoading(false))
  }, [])
  return (
    <div className="min-h-screen bg-[#f7efe5]">
      <AdminMobileNav />
      <main className="admin-content p-4 sm:p-6 lg:p-10">
        <h1 className="font-serif text-4xl">Purchase Request History</h1>
        <div className="mt-5 flex gap-3"><Link to="/admin/order-requests" className="button-secondary">Active Requests</Link><span className="button-primary">History</span></div>
        <p className="mt-3 text-[#6f5d53]">Accepted, rejected, and cancelled requests appear here.</p>
        {error && <p className="mt-5 rounded-2xl bg-[#c77d65]/10 p-4 text-sm text-[#c77d65]">{error}</p>}
        {loading ? <p className="py-20 text-center text-[#8b7569]">Loading accepted requests...</p> : (
          <div className="mt-8 rounded-3xl bg-white/55 p-4 sm:p-6">
            <div className="hidden overflow-x-auto md:block"><table className="w-full text-left text-sm"><thead><tr className="border-b border-[#42352f]/10 text-xs uppercase tracking-[0.12em] text-[#8b7569]"><th className="pb-3">Request</th><th>Customer</th><th>Type</th><th>Status</th><th>Finalized</th><th></th></tr></thead><tbody>{requests.map((request) => <tr key={request._id} className="border-b border-[#42352f]/10"><td className="py-4">{request.requestNumber}</td><td>{request.customerName}</td><td>{request.requestType}</td><td>{request.status}</td><td>{request.finalizedAt ? new Date(request.finalizedAt).toLocaleDateString() : '-'}</td><td><button onClick={() => setSelected(request)} className="text-[#c77d65]">View details</button></td></tr>)}</tbody></table></div>
            <div className="space-y-3 md:hidden">{requests.map((request) => <div key={request._id} className="rounded-2xl border border-[#42352f]/10 p-4"><p className="text-xs text-[#8b7569]">{request.requestNumber} · {request.requestType}</p><p className="mt-2 font-serif text-xl">{request.customerName}</p><p className="mt-1 text-sm text-[#8b7569]">{request.status}</p><button onClick={() => setSelected(request)} className="mt-3 text-sm text-[#c77d65]">View details</button></div>)}</div>
          </div>
        )}
      </main>
      {selected && <div className="fixed inset-0 z-[90] grid place-items-center bg-[#42352f]/45 p-4"><div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[2rem] bg-[#f7efe5] p-7"><div className="flex items-center justify-between"><h2 className="font-serif text-3xl">{selected.requestNumber}</h2><button onClick={() => setSelected(null)} className="icon-button">×</button></div><p className="mt-4 text-sm"><strong>Status:</strong> {selected.status}</p><p className="mt-2 text-sm"><strong>Customer:</strong> {selected.customerName}</p><p className="mt-2 text-sm"><strong>Phone:</strong> {selected.customerPhone || selected.phone}</p><p className="mt-2 text-sm"><strong>Email:</strong> {selected.customerEmail || selected.email}</p><p className="mt-2 text-sm"><strong>Delivery:</strong> {selected.deliveryAddress || 'Custom request - contact customer'}</p><p className="mt-2 text-sm"><strong>Notes:</strong> {selected.adminNotes || '-'}</p>{selected.requestType === 'purchase' ? <div className="mt-5 rounded-2xl border border-[#42352f]/10 p-4">{selected.items?.map((item: any, index: number) => <p key={index} className="flex justify-between text-sm"><span>{item.name} × {item.quantity}</span><strong>{(item.price * item.quantity).toLocaleString()} ETB</strong></p>)}</div> : <div className="mt-5 rounded-2xl border border-[#42352f]/10 p-4 text-sm"><p><strong>Craft:</strong> {selected.details?.craftType}</p><p className="mt-2"><strong>Description:</strong> {selected.details?.description}</p><p className="mt-2"><strong>Colors:</strong> {selected.details?.preferredColors?.join(', ')}</p><p className="mt-2"><strong>Size:</strong> {selected.details?.size}</p><p className="mt-2"><strong>Budget:</strong> {selected.details?.budget?.toLocaleString()} ETB</p><p className="mt-2"><strong>Instructions:</strong> {selected.details?.additionalInstructions || '-'}</p>{selected.details?.referenceImages?.map((image: string, index: number) => <img key={index} src={image} alt="" className="mt-3 h-32 w-32 rounded-xl object-cover" />)}</div>}<div className="mt-5"><p className="text-sm font-semibold">Status history</p>{selected.statusHistory?.map((entry: any, index: number) => <p key={index} className="mt-2 text-sm">{entry.previousStatus || 'new'} → {entry.newStatus} · {entry.changedAt ? new Date(entry.changedAt).toLocaleString() : ''}</p>)}</div></div></div>}
    </div>
  )
}
