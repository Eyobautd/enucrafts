import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { adminNavigation } from './AdminNavigation'

export function AdminMobileNav() {
  const [open, setOpen] = useState(false)
  const { logout } = useAuth()
  const navigate = useNavigate()
  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', escape)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', escape)
    }
  }, [open])
  const navLinks = adminNavigation.map((item) => {
    if ('action' in item) {
      return <button key="logout" onClick={async () => { await logout(); navigate('/admin/login', { replace: true }) }} className="rounded-xl px-3 py-3 text-left text-sm text-white/80 hover:bg-white/10">Logout</button>
    }
    return <NavLink key={item.to} to={item.to} onClick={() => setOpen(false)} className={({ isActive }) => `rounded-xl px-3 py-3 text-sm ${isActive ? 'bg-[#c77d65] text-white' : 'text-white/80 hover:bg-white/10'}`}>{item.label}</NavLink>
  })
  return (
    <>
      <aside className="fixed inset-y-0 left-0 hidden w-[240px] bg-[#42352f] p-6 text-[#f7efe5] lg:block">
        <Link to="/admin/dashboard" className="font-serif text-2xl">ENU CRAFTS</Link>
        <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-[#d9b6b0]">Admin</p>
        <nav className="mt-10 flex flex-col gap-2">{navLinks}</nav>
      </aside>
      <div className="sticky top-0 z-[60] border-b border-[#42352f]/10 bg-[#42352f] px-4 py-3 text-[#f7efe5] lg:hidden">
        <div className="flex items-center justify-between">
          <Link to="/admin/dashboard" className="font-serif text-xl">ENU CRAFTS Admin</Link>
          <button onClick={() => setOpen(true)} className="grid h-10 w-10 place-items-center rounded-full border border-white/20" aria-label="Open admin menu"><Menu size={21} /></button>
        </div>
      </div>
      {open && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <button aria-label="Close admin menu" onClick={() => setOpen(false)} className="absolute inset-0 bg-[#42352f]/45" />
          <aside className="absolute inset-y-0 left-0 w-[280px] bg-[#42352f] p-6 text-[#f7efe5] shadow-2xl">
            <div className="flex items-center justify-between"><span className="font-serif text-2xl">ENU CRAFTS</span><button onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center rounded-full border border-white/20" aria-label="Close admin menu"><X size={21} /></button></div>
            <nav className="mt-8 flex flex-col gap-2">{navLinks}</nav>
          </aside>
        </div>
      )}
    </>
  )
}
