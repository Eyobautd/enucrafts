import { useEffect, useLayoutEffect, useState } from 'react'
import { ClipboardCheck, Menu, Search, ShoppingBag, User, X } from 'lucide-react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useShop } from '../context/ShopContext'
import { ThemeToggle } from './ThemeToggle'

const nav = [
  ['Home', '/'], ['Shop', '/shop'], ['Custom Order', '/custom-orders'], ['Track Request', '/track-request'], ['About', '/about'], ['Contact', '/contact'],
]

export function Layout() {
  const [open, setOpen] = useState(false)
  const { cartCount } = useShop()
  const location = useLocation()
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `desktop-nav-link text-xs transition ${isActive ? 'text-[#c77d65]' : 'text-[#42352f] hover:text-[#c77d65]'}`

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [location.pathname])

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

  return (
    <div className="min-h-screen bg-[#f7efe5] text-[#42352f]">
      <header className="sticky top-0 z-50 border-b border-[#42352f]/10 bg-[#f7efe5]/95 backdrop-blur-xl">
        <div className="relative z-[60] mx-auto flex h-20 max-w-7xl items-center justify-between bg-[#f7efe5] px-5 lg:px-8 max-sm:h-[68px] max-sm:px-3">
          <Link to="/" className="flex items-center gap-3" aria-label="Enu Craft home" onClick={() => setOpen(false)}>
            <img
              src="/enu-craft-logo.png"
              alt=""
              className="h-16 w-16 object-contain mix-blend-multiply max-sm:h-10 max-sm:w-10"
            />
            <span>
              <span className="block whitespace-nowrap font-serif text-xl leading-none max-sm:text-lg">Enu Craft</span>
              <span className="mt-1 block text-[9px] uppercase tracking-[0.24em] text-[#8b7569] max-sm:hidden">Handmade with heart</span>
            </span>
          </Link>
          <nav className="hidden items-center gap-8 lg:flex">
            {nav.map(([label, to]) => <NavLink key={label} to={to} className={linkClass}>{label}</NavLink>)}
          </nav>
          <div className="flex items-center gap-1">
            <span className="hidden lg:inline-flex"><ThemeToggle /></span>
            <Link to="/shop" className="icon-button hidden sm:grid" aria-label="Search"><Search size={19} /></Link>
            <Link to="/track-request" className="icon-button relative hidden lg:grid" aria-label="Track Request">
              <ClipboardCheck size={19} />
            </Link>
            <Link to="/cart" className="icon-button relative" aria-label="Shopping cart">
              <ShoppingBag size={19} />
              {cartCount > 0 && <span className="count-badge">{cartCount}</span>}
            </Link>
            <Link to="/account" className="icon-button hidden lg:grid" aria-label="Account"><User size={19} /></Link>
            <button onClick={() => setOpen(!open)} className="icon-button lg:hidden" aria-label="Toggle menu">
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
        {open && (
          <>
            <button aria-label="Close menu" onClick={() => setOpen(false)} className="fixed inset-0 z-[40] bg-[#42352f]/20 lg:hidden" />
          <nav className="mobile-nav-panel relative z-[50] border-t border-[#42352f]/10 px-5 py-5 lg:hidden">
            <div className="mx-auto flex max-w-7xl flex-col gap-4">
              {nav.map(([label, to], index) => <Link key={label} to={to} onClick={() => setOpen(false)} className="mobile-nav-link mobile-nav-item" style={{ animationDelay: `${index * 55}ms` }}>{label}</Link>)}
              <div className="mobile-nav-item flex items-center justify-between border-t border-[#42352f]/10 pt-4"><span className="mobile-nav-link">Theme</span><ThemeToggle /></div>
              <Link to="/account" onClick={() => setOpen(false)} className="mobile-nav-link mobile-nav-item mt-2 border-t border-[#42352f]/10 pt-4" style={{ animationDelay: `${nav.length * 55}ms` }}>My account</Link>
            </div>
          </nav>
          </>
        )}
      </header>
      <main key={location.pathname}>
        <Outlet />
      </main>
      <footer className="mt-24 border-t border-[#42352f]/10 bg-[#42352f] text-[#f7efe5]">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
          <div>
            <p className="font-serif text-3xl">Enu Craft</p>
            <p className="mt-4 max-w-xs text-sm leading-7 text-[#f7efe5]/70">A small creative studio making thoughtful handmade objects for everyday rituals.</p>
          </div>
          <div>
            <p className="mb-4 text-xs uppercase tracking-[0.2em] text-[#d9b6b0]">Explore</p>
            <div className="flex flex-col gap-3 text-sm text-[#f7efe5]/75">
              <Link to="/shop">Shop the collection</Link><Link to="/about">Our story</Link><Link to="/custom-orders">Custom orders</Link>
            </div>
          </div>
          <div>
            <p className="mb-4 text-xs uppercase tracking-[0.2em] text-[#d9b6b0]">Visit & contact</p>
            <div className="flex flex-col gap-3 text-sm text-[#f7efe5]/75">
              <span>Studio by appointment</span><a href="mailto:hello@example.com">hello@example.com</a><span>+251 000 000 000</span>
            </div>
          </div>
          <div>
            <p className="mb-4 text-xs uppercase tracking-[0.2em] text-[#d9b6b0]">Follow along</p>
            <div className="flex gap-3">
              <a className="rounded-full border border-white/20 px-4 py-2 text-sm" href="https://instagram.com" target="_blank" rel="noreferrer">Instagram</a>
              <a className="rounded-full border border-white/20 px-4 py-2 text-sm" href="https://tiktok.com" target="_blank" rel="noreferrer">TikTok</a>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 px-5 py-6 text-center text-xs text-[#f7efe5]/50">© 2026 Enu Craft. Sample storefront for demonstration.</div>
      </footer>
    </div>
  )
}
