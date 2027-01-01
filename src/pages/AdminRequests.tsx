import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AdminMobileNav } from '../components/AdminMobileNav'
import { getCustomReferenceImage, getProductById, getUnifiedActive, updateUnifiedStatus } from '../services/api'

interface UnifiedRequest {
  _id: string
  requestNumber: string
  requestType: 'purchase' | 'custom'
  customerName: string
  customerPhone?: string
  customerEmail?: string
  phone?: string
  email?: string
  status: string
  adminNotes?: string
  items?: Array<{ name: string; quantity: number; price: number; product?: string; image?: string }>
  details?: any
  deliveryAddress?: string
  totalAmount?: number
  createdAt: string
}

export function AdminRequests() {
  const [requests, setRequests] = useState<UnifiedRequest[]>([])
  const [type, setType] = useState('all')
  const [status, setStatus] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [selectedStatus, setSelectedStatus] = useState<Record<string, string>>({})
  const [selected, setSelected] = useState<UnifiedRequest | null>(null)
  const [itemImages, setItemImages] = useState<Record<string, string>>({})
  const [referenceImageUrls, setReferenceImageUrls] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const savingRef = useRef(false)
  const [notice, setNotice] = useState('')

  const load = () => {
    setLoading(true)
    getUnifiedActive(type, status)
      .then((data) => setRequests(data as UnifiedRequest[]))
      .catch((reason: Error) => setError(reason.message))
      .finally(() => setLoading(false))
  }
  useEffect(load, [type, status])
  useEffect(() => {
    if (selected?.requestType !== 'purchase') return
    const loadImages = async () => {
      const images: Record<string, string> = {}
      await Promise.all((selected.items || []).map(async (item) => {
        if (item.image) images[String(item.product)] = item.image
        else if (item.product) {
          try {
            const product = await getProductById(String(item.product))
            if (product.images[0]) images[String(item.product)] = product.images[0]
          } catch {
            // Missing products remain represented by the placeholder.
          }
        }
      }))
      setItemImages(images)
    }
    void loadImages()
  }, [selected])
  useEffect(() => {
    if (selected?.requestType !== 'custom') return
    let cancelled = false
    const urls: string[] = []
    Promise.all((selected.details?.referenceImages || []).map(async (_image: string, index: number) => {
      try {
        const url = await getCustomReferenceImage(selected.requestNumber, index)
        urls.push(url)
        return [`${selected.requestNumber}-${index}`, url] as const
      } catch {
        return [`${selected.requestNumber}-${index}`, '/hero-studio.png'] as const
      }
    })).then((entries) => {
      if (!cancelled) setReferenceImageUrls(Object.fromEntries(entries))
    })
    return () => {
      cancelled = true
      urls.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [selected])

  const verifyStatus = async (request: UnifiedRequest) => {
    if (savingRef.current) return
    savingRef.current = true
    setSaving(true)
    setError('')
    try {
      await updateUnifiedStatus(request.requestType, request._id, {
        status: selectedStatus[request._id] || request.status,
        adminNotes: notes[request._id],
        expectedStatus: request.status,
      })
      window.dispatchEvent(new Event('requests-updated'))
      load()
      setSelected(null)
      setNotice('Status updated successfully.')
      window.setTimeout(() => setNotice(''), 3000)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Status update failed')
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#f7efe5]">
      <AdminMobileNav />
      <main className="admin-content p-4 sm:p-6 lg:p-10">
        <h1 className="font-serif text-4xl">Purchase Requests</h1>
        <div className="mt-5 flex gap-3"><span className="button-primary">Active Requests</span><Link to="/admin/orders" className="button-secondary">History</Link></div>
        <p className="mt-3 text-[#6f5d53]">Call the customer, verify the request, and update the status.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <select value={type} onChange={(e) => setType(e.target.value)} className="input max-w-52"><option value="all">All Requests</option><option value="purchase">Regular Purchases</option><option value="custom">Custom Requests</option></select>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="input max-w-52"><option value="all">All Statuses</option><option value="pending">Pending</option><option value="contacted">Contacted</option></select>
        </div>
        {error && <p className="mt-5 rounded-2xl bg-[#c77d65]/10 p-4 text-sm text-[#c77d65]">{error}</p>}
        {loading ? <p className="py-20 text-center text-[#8b7569]">Loading requests...</p> : (
          <div className="mt-8 rounded-3xl bg-white/55 p-4 sm:p-6">
            <div className="hidden overflow-x-auto md:block"><table className="w-full text-left text-sm"><thead><tr className="border-b border-[#42352f]/10 text-xs uppercase tracking-[0.12em] text-[#8b7569]"><th className="pb-3">Request</th><th>Customer</th><th>Type</th><th>Phone</th><th>Status</th><th></th></tr></thead><tbody>{requests.map((request) => <tr key={request._id} className="border-b border-[#42352f]/10"><td className="py-4">{request.requestNumber}</td><td>{request.customerName}</td><td>{request.requestType}</td><td>{request.customerPhone || request.phone}</td><td>{request.status}</td><td><button onClick={() => setSelected(request)} className="text-[#c77d65]">View details</button></td></tr>)}</tbody></table></div>
            <div className="space-y-3 md:hidden">{requests.map((request) => <div key={request._id} className="rounded-2xl border border-[#42352f]/10 p-4"><p className="text-xs text-[#8b7569]">{request.requestNumber} · {request.requestType}</p><p className="mt-2 font-serif text-xl">{request.customerName}</p><p className="mt-1 text-sm text-[#8b7569]">{request.customerPhone || request.phone} · {request.status}</p><button onClick={() => setSelected(request)} className="mt-3 text-sm text-[#c77d65]">View details</button></div>)}</div>
          </div>
        )}
      </main>
      {selected && (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-[#42352f]/45 p-4">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[2rem] bg-[#f7efe5] p-7">
            <div className="flex items-center justify-between"><h2 className="font-serif text-3xl">{selected.requestNumber}</h2><button onClick={() => setSelected(null)} className="icon-button">×</button></div>
            <p className="mt-4 text-sm"><strong>Customer:</strong> {selected.customerName}</p>
            <p className="mt-2 text-sm"><strong>Phone:</strong> {selected.customerPhone || selected.phone}</p>
            <p className="mt-2 text-sm"><strong>Email:</strong> {selected.customerEmail || selected.email}</p>
            <p className="mt-2 text-sm"><strong>Delivery:</strong> {selected.deliveryAddress || 'Custom request - contact customer'}</p>
            {selected.requestType === 'purchase' ? <div className="mt-5 rounded-2xl border border-[#42352f]/10 p-4">{selected.items?.map((item, index) => <div key={index} className="flex items-center gap-3 text-sm"><img src={item.image || itemImages[String(item.product)] || '/hero-studio.png'} alt="" className="h-12 w-12 rounded-xl object-cover" /><span className="flex-1">{item.name} × {item.quantity}</span><strong>{(item.price * item.quantity).toLocaleString()} ETB</strong></div>)}</div> : <div className="mt-5 rounded-2xl border border-[#42352f]/10 p-4 text-sm"><p><strong>Craft:</strong> {selected.details?.craftType}</p><p className="mt-2"><strong>Description:</strong> {selected.details?.description}</p><p className="mt-2"><strong>Colors:</strong> {selected.details?.preferredColors?.join(', ')}</p><p className="mt-2"><strong>Size:</strong> {selected.details?.size}</p>{selected.details?.budget != null && <p className="mt-2"><strong>Budget:</strong> {selected.details.budget.toLocaleString()} ETB</p>}<p className="mt-2"><strong>Instructions:</strong> {selected.details?.additionalInstructions || '-'}</p><p className="mt-4 font-semibold">Reference Images</p><div className="mt-3 flex flex-wrap gap-3">{selected.details?.referenceImages?.length ? selected.details.referenceImages.map((_image: string, index: number) => { const url = referenceImageUrls[`${selected.requestNumber}-${index}`] || '/hero-studio.png'; return <a key={index} href={url} target="_blank" rel="noreferrer"><img src={url} alt={`Reference ${index + 1}`} className="h-24 w-24 rounded-xl object-cover" /></a> }) : <img src="/hero-studio.png" alt="No reference image" className="h-24 w-24 rounded-xl object-cover" />}</div></div>}
            <label className="field mt-5">Admin notes<textarea rows={3} value={notes[selected._id] ?? selected.adminNotes ?? ''} onChange={(e) => setNotes({ ...notes, [selected._id]: e.target.value })} className="input resize-none" /></label>
            <div className="mt-5 flex flex-wrap gap-3"><select value={selectedStatus[selected._id] || selected.status} onChange={(e) => setSelectedStatus({ ...selectedStatus, [selected._id]: e.target.value })} className="input max-w-52"><option value="pending">Pending</option><option value="contacted">Contacted</option><option value="accepted">Accepted</option><option value="rejected">Rejected</option><option value="cancelled">Cancelled</option></select><button disabled={saving} onClick={() => verifyStatus(selected)} className="button-primary disabled:opacity-50">{saving ? 'Saving...' : 'Confirm Status'}</button></div>
            {error && <p className="mt-5 rounded-2xl bg-[#c77d65]/10 p-4 text-sm text-[#c77d65]">{error}</p>}
          </div>
        </div>
      )}
      {notice && <div className="fixed bottom-5 right-5 z-[100] rounded-2xl bg-[#657b58] px-5 py-3 text-sm text-white shadow-lg">{notice}</div>}
    </div>
  )
}
