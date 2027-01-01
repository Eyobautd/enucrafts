import { useState, type FormEvent } from 'react'
import { CheckCircle2, Camera, Mail, MapPin, Phone } from 'lucide-react'

export function Contact() {
  const [sent, setSent] = useState(false)
  const submit = (event: FormEvent) => { event.preventDefault(); setSent(true) }
  return (
    <section className="section">
      <div className="grid gap-14 lg:grid-cols-[.8fr_1.2fr]">
        <div>
          <span className="eyebrow">Say hello</span><h1 className="mt-6 font-serif text-5xl sm:text-6xl">Let’s Talk About Something Lovely.</h1>
          <p className="mt-6 leading-8 text-[#6f5d53]">Questions about a piece, a custom idea, or a studio visit? This demo uses editable placeholder contact details.</p>
          <div className="mt-10 space-y-5">
            <p className="flex items-center gap-4"><Mail size={20} /> hello@example.com</p><p className="flex items-center gap-4"><Phone size={20} /> +251 000 000 000</p><p className="flex items-center gap-4"><MapPin size={20} /> Studio service area: Addis Ababa</p><a href="https://instagram.com" target="_blank" rel="noreferrer" className="flex items-center gap-4"><Camera size={20} /> @atelieraria</a>
          </div>
        </div>
        <form onSubmit={submit} className="rounded-[2rem] bg-white/45 p-7 sm:p-10">
          {sent && <div className="mb-6 flex items-center gap-3 rounded-2xl bg-[#a8b69a]/20 p-4 text-sm"><CheckCircle2 size={20} /> Your demo message has been validated. No message was sent.</div>}
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="field">Name<input required className="input" /></label><label className="field">Email<input required type="email" className="input" /></label>
            <label className="field sm:col-span-2">Subject<input required className="input" /></label><label className="field sm:col-span-2">Message<textarea required rows={6} className="input resize-none" /></label>
          </div>
          <button className="button-primary mt-6">Send message</button>
        </form>
      </div>
      <div className="mt-24">
        <h2 className="font-serif text-4xl">Frequently Asked Questions</h2>
        <div className="mt-8 divide-y divide-[#42352f]/10 border-y border-[#42352f]/10">
          {[
            ['Do you ship?', 'Shipping details and service areas are editable placeholder content for the live business.'],
            ['Can I request a custom piece?', 'Yes. Use the custom order form to describe the piece, colors, size, and budget.'],
            ['How are products made?', 'The sample collection represents handmade and original pieces. Real production details should be added by the business.'],
          ].map(([q,a]) => <details key={q} className="py-5"><summary className="cursor-pointer font-serif text-xl">{q}</summary><p className="mt-3 leading-7 text-[#6f5d53]">{a}</p></details>)}
        </div>
      </div>
    </section>
  )
}
