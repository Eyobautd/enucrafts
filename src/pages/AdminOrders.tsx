import { useEffect, useState } from 'react'
import { AdminMobileNav } from '../components/AdminMobileNav'
import { getAdminOrders, getReceiptBlob, updateOrderStatus, verifyPayment, type OrderData, type OrderReceipt } from '../services/api'

export function AdminOrders() {
  const [orders, setOrders] = useState<OrderData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [receiptUrl, setReceiptUrl] = useState('')
  const [rejecting, setRejecting] = useState<{ orderId: string; receiptId: string } | null>(null)
  const [reason, setReason] = useState('')

  const load = () => {
    setLoading(true)
    getAdminOrders().then(setOrders).catch((e: Error) => setError(e.message)).finally(() => setLoading(false))
  }
  useEffect(load, [])

  const previewReceipt = async (orderId: string, receiptId: string) => {
    try {
      const url = await getReceiptBlob(orderId, receiptId)
      setReceiptUrl(url)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Receipt access failed')
    }
  }

  const approve = async (orderId: string, receiptId: string) => {
    try {
      await verifyPayment(orderId, receiptId, 'approve')
      load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Verification failed')
    }
  }

  const reject = async () => {
    if (!rejecting || !reason.trim()) return
    try {
      await verifyPayment(rejecting.orderId, rejecting.receiptId, 'reject', reason)
      setRejecting(null)
      setReason('')
      load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Rejection failed')
    }
  }

  const changeStatus = async (orderId: string, orderStatus: string) => {
    try {
      await updateOrderStatus(orderId, orderStatus)
      load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Order status update failed')
    }
  }

  return (
    <div className="min-h-screen bg-[#f7efe5]">
      <AdminMobileNav />
      <main className="p-4 sm:p-6 lg:p-10">
        <h1 className="font-serif text-4xl">Orders & Payment Verification</h1>
        {error && <p className="mt-5 rounded-2xl bg-[#c77d65]/10 p-4 text-sm text-[#c77d65]">{error}</p>}
        {loading ? <p className="py-20 text-center text-[#8b7569]">Loading orders...</p> : (
          <div className="mt-8 space-y-6">
            {orders.map((order) => (
              <article key={order._id} className="rounded-[2rem] bg-white/55 p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div><p className="text-xs uppercase tracking-[0.16em] text-[#8b7569]">{order.orderNumber}</p><h2 className="mt-2 font-serif text-2xl">{order.guestInformation?.fullName || (typeof order.customer === 'object' ? order.customer.name : order.customer) || 'Customer'}</h2></div>
                  <span className="rounded-full bg-[#c77d65]/10 px-4 py-2 text-sm text-[#c77d65]">{order.paymentStatus.replaceAll('_', ' ')}</span>
                </div>
                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <p><span className="text-xs text-[#8b7569]">Total</span><strong className="block mt-1">{order.totalAmount.toLocaleString()} ETB</strong></p>
                  <p><span className="text-xs text-[#8b7569]">Deposit</span><strong className="block mt-1">{order.depositAmount.toLocaleString()} ETB</strong></p>
                  <p><span className="text-xs text-[#8b7569]">Remaining</span><strong className="block mt-1">{order.remainingBalance.toLocaleString()} ETB</strong></p>
                  <p><span className="text-xs text-[#8b7569]">Total paid</span><strong className="block mt-1">{order.totalPaid.toLocaleString()} ETB</strong></p>
                </div>
                <label className="field mt-5 max-w-xs">Order status
                  <select value={order.orderStatus} onChange={(e) => changeStatus(order._id, e.target.value)} className="input">
                    <option value="pending_verification">Pending verification</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="processing">Processing</option>
                    <option value="ready">Ready</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </label>
                <div className="mt-6 space-y-3">
                  {order.paymentReceipts.map((receipt: OrderReceipt) => (
                    <div key={receipt._id} className="rounded-2xl border border-[#42352f]/10 p-4">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div><p className="font-semibold">{receipt.paymentStage} · {receipt.transactionReference}</p><p className="mt-1 text-sm text-[#8b7569]">{receipt.submittedAmount.toLocaleString()} ETB · {receipt.verificationStatus.replaceAll('_', ' ')}</p></div>
                        <div className="flex gap-2"><button onClick={() => previewReceipt(order._id, receipt._id)} className="button-secondary">View receipt</button>{receipt.verificationStatus === 'pending_verification' && <><button onClick={() => approve(order._id, receipt._id)} className="button-primary">Approve</button><button onClick={() => setRejecting({ orderId: order._id, receiptId: receipt._id })} className="button-secondary">Reject</button></>}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
      {receiptUrl && <div className="fixed inset-0 z-[90] grid place-items-center bg-[#42352f]/70 p-4"><div className="max-h-[92vh] max-w-3xl overflow-auto rounded-[2rem] bg-white p-4"><button onClick={() => setReceiptUrl('')} className="mb-3 text-sm text-[#c77d65]">Close</button><img src={receiptUrl} alt="Payment receipt" className="max-h-[80vh] w-full object-contain" /></div></div>}
      {rejecting && <div className="fixed inset-0 z-[90] grid place-items-center bg-[#42352f]/45 p-4"><div className="w-full max-w-md rounded-[2rem] bg-[#f7efe5] p-7"><h2 className="font-serif text-3xl">Reject payment</h2><label className="field mt-5">Rejection reason<textarea required rows={4} value={reason} onChange={(e) => setReason(e.target.value)} className="input resize-none" /></label><div className="mt-6 flex gap-3"><button onClick={reject} className="button-primary flex-1">Reject payment</button><button onClick={() => setRejecting(null)} className="button-secondary">Cancel</button></div></div></div>}
    </div>
  )
}
