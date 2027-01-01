import { useState, type FormEvent } from 'react'
import { CheckCircle2, LogOut, Package, UserRound } from 'lucide-react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function Account() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [saved, setSaved] = useState(false)
  if (!user) return <Navigate to="/login" replace />
  const save = (event: FormEvent) => { event.preventDefault(); setSaved(true) }
  const signOut = async () => { await logout(); navigate('/') }
  return (
    <section className="section">
      <span className="eyebrow">My account</span><h1 className="mt-5 font-serif text-5xl">Hello, {user.name}</h1>
      <div className="mt-12 grid gap-8 lg:grid-cols-[250px_1fr]">
        <aside className="h-fit rounded-3xl bg-white/40 p-5">
          <button className="flex w-full items-center gap-3 rounded-xl bg-[#42352f] px-4 py-3 text-sm text-white"><UserRound size={17} /> Profile</button>
          <Link to="/account/orders" className="mt-2 flex items-center gap-3 rounded-xl px-4 py-3 text-sm"><Package size={17} /> My order requests</Link>
          <button onClick={signOut} className="mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-[#c77d65]"><LogOut size={17} /> Sign out</button>
        </aside>
        <div>
          <form onSubmit={save} className="rounded-[2rem] bg-white/40 p-7 sm:p-10">
            <h2 className="font-serif text-3xl">Profile Details</h2>
            {saved && <div className="mt-5 flex items-center gap-2 text-sm text-[#657b58]"><CheckCircle2 size={18} /> Profile updated locally.</div>}
            <div className="mt-7 grid gap-5 sm:grid-cols-2"><label className="field">Name<input required defaultValue={user.name} className="input" /></label><label className="field">Email<input required type="email" defaultValue={user.email} className="input" /></label><label className="field">Phone<input type="tel" className="input" /></label><label className="field">City<input className="input" /></label></div>
            <button className="button-primary mt-7">Save changes</button>
          </form>
          <div className="mt-8 rounded-[2rem] border border-dashed border-[#42352f]/20 p-10 text-center"><Package size={32} className="mx-auto text-[#8b7569]" /><h2 className="mt-4 font-serif text-3xl">No Orders Yet</h2><p className="mt-2 text-sm text-[#8b7569]">Your sample order history will appear here.</p><Link to="/shop" className="button-secondary mt-6">Start exploring</Link></div>
        </div>
      </div>
    </section>
  )
}
