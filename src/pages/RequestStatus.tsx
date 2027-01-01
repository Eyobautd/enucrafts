import { useEffect, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { getOrderRequestStatus } from '../services/api'

export function RequestStatus() {
  const { requestNumber = '' } = useParams()
  const [searchParams] = useSearchParams()
  const queryRequest = searchParams.get('request') || ''
  const queryType = searchParams.get('type') as 'purchase' | 'custom' | null
  const queryPhone = searchParams.get('phone') || ''
  const navigate = useNavigate()
  const [input, setInput] = useState(requestNumber || queryRequest)
  const [requestType, setRequestType] = useState<'purchase' | 'custom'>(queryType === 'custom' ? 'custom' : 'purchase')
  const [phone, setPhone] = useState(queryPhone)
  const [request, setRequest] = useState<Record<string, any> | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const activeRequestNumber = requestNumber || queryRequest
    if (!activeRequestNumber || !phone) {
      setLoading(false)
      return
    }
    setLoading(true)
    setError('')
    getOrderRequestStatus(activeRequestNumber, phone, requestType)
      .then(setRequest)
      .catch((reason: Error) => setError(reason.message))
      .finally(() => setLoading(false))
  }, [requestNumber, queryRequest, requestType, phone])

  if ((!requestNumber && !queryRequest) || !phone) return (
    <section className="section text-center">
      <h1 className="font-serif text-5xl">Check Your Request Status</h1>
      <p className="mt-4 text-[#6f5d53]">Enter the request ID copied from your confirmation.</p>
      <form onSubmit={(e) => { e.preventDefault(); navigate(`/track-request?request=${encodeURIComponent(input.trim())}&type=${requestType}&phone=${encodeURIComponent(phone.trim())}`) }} className="mx-auto mt-7 max-w-md">
        <select value={requestType} onChange={(e) => setRequestType(e.target.value as 'purchase' | 'custom')} className="input"><option value="purchase">Regular Purchase</option><option value="custom">Custom Request</option></select>
        <input required value={input} onChange={(e) => setInput(e.target.value)} className="input" placeholder="Request ID" />
        <input required value={phone} onChange={(e) => setPhone(e.target.value)} className="input mt-3" placeholder={requestType === 'custom' ? 'Phone number or email used in request' : 'Phone number used in request'} />
        <button className="button-primary mt-5 w-full">Check status</button>
      </form>
    </section>
  )

  if (loading) return <section className="section text-center py-32 text-[#8b7569]">Loading request status...</section>
  if (error || !request) return <section className="section text-center"><h1 className="font-serif text-5xl">Request Not Found</h1><p className="mt-4 text-[#8b7569]">{error}</p></section>
  return (
    <section className="section">
      <span className="eyebrow">Request status</span>
      <h1 className="mt-5 font-serif text-5xl">{request.requestNumber}</h1>
      <div className="mt-8 rounded-[2rem] bg-white/45 p-7">
        <p className="text-xs uppercase tracking-[0.16em] text-[#8b7569]">Current status</p>
        <p className="mt-3 font-serif text-4xl text-[#c77d65]">{request.status}</p>
        <p className="mt-5 text-sm text-[#6f5d53]"><strong>Request type:</strong> {request.requestType || requestType}</p>
        <p className="mt-5 text-sm text-[#6f5d53]">Pending means the owner has not contacted you yet. Contacted means the owner has called or is verifying your order. Accepted means the order request was accepted. Rejected means the owner could not accept it.</p>
        {request.createdAt && <p className="mt-4 text-sm text-[#6f5d53]"><strong>Submitted:</strong> {new Date(request.createdAt).toLocaleString()}</p>}
      </div>
    </section>
  )
}
