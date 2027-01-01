import { useState, type FormEvent } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { createCustomRequest } from '../services/api'

export function CustomOrders() {
  const [sent, setSent] = useState(false)
  const [reference, setReference] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [productType, setProductType] = useState('')
  const [preferredColors, setPreferredColors] = useState('')
  const [size, setSize] = useState('')
  const [description, setDescription] = useState('')
  const [budget, setBudget] = useState('')
  const [instructions, setInstructions] = useState('')
  const [referenceFiles, setReferenceFiles] = useState<File[]>([])
  const [error, setError] = useState('')
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      const form = new FormData()
      form.append('customerName', customerName)
      if (email.trim()) form.append('email', email.trim())
      form.append('phone', phone)
      form.append('productType', productType)
      form.append('description', description)
      form.append('preferredColors', preferredColors)
      form.append('size', size)
      form.append('budget', budget)
      form.append('additionalInstructions', instructions)
      referenceFiles.forEach((file) => form.append('referenceImages', file))
      const result = await createCustomRequest(form)
      setReference(result.request.requestNumber)
      setSent(true)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Custom request failed')
    }
  }
  return (
    <section className="section">
      <div className="mx-auto max-w-3xl text-center"><span className="eyebrow">Custom made for you</span><h1 className="mt-6 font-serif text-5xl sm:text-6xl">Let’s Create Something Just for You.</h1><p className="mt-6 leading-8 text-[#6f5d53]">Share the details of your idea. The owner will call you to discuss your design.</p></div>
      <form onSubmit={submit} className="mx-auto mt-14 max-w-4xl rounded-[2.5rem] bg-white/45 p-7 sm:p-10">
        {sent && <div className="mb-7 rounded-2xl bg-[#a8b69a]/20 p-4 text-sm"><div className="flex items-center gap-3"><CheckCircle2 size={20} /> Request submitted. Reference: <strong>{reference}</strong></div><div className="mt-4 flex flex-wrap gap-3"><button type="button" onClick={() => navigator.clipboard.writeText(reference)} className="button-secondary">Copy reference</button><Link to={`/track-request?request=${encodeURIComponent(reference)}&type=custom&phone=${encodeURIComponent(phone)}`} className="button-primary">Track request</Link></div></div>}
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="field">Customer name<input required value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="input" /></label><label className="field">Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input" /></label>
          <label className="field">Phone number<input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="input" /></label>
          <label className="field">Product type<select required value={productType} onChange={(e) => setProductType(e.target.value)} className="input"><option value="">Choose a type</option><option>Gypsum Craft</option><option>Sketch</option><option>Book Marks</option><option>Book Miniature</option><option>Gift Packages</option></select></label>
          <label className="field">Preferred colors<input value={preferredColors} onChange={(e) => setPreferredColors(e.target.value)} className="input" placeholder="e.g. sage, cream, terracotta" /></label>
          <label className="field">Size / dimensions<input value={size} onChange={(e) => setSize(e.target.value)} className="input" /></label>
          <label className="field">Budget (ETB)<input type="number" min="0" value={budget} onChange={(e) => setBudget(e.target.value)} className="input" /></label>
          <label className="field sm:col-span-2">Tell us about your idea<textarea required rows={6} value={description} onChange={(e) => setDescription(e.target.value)} className="input resize-none" /></label>
          <label className="field sm:col-span-2">Reference images<input type="file" accept="image/*" multiple onChange={(e) => setReferenceFiles(Array.from(e.target.files || []))} className="input file:mr-4 file:rounded-full file:border-0 file:bg-[#42352f] file:px-4 file:py-2 file:text-white" /></label>
          <label className="field sm:col-span-2">Additional instructions<textarea rows={3} value={instructions} onChange={(e) => setInstructions(e.target.value)} className="input resize-none" /></label>
        </div>
        {error && <p className="mt-5 rounded-2xl bg-[#c77d65]/10 p-4 text-sm text-[#c77d65]">{error}</p>}
        <button className="button-primary mt-7">Submit custom request</button>
      </form>
    </section>
  )
}
