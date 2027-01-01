import { useEffect, useState } from 'react'
import { Box, LayoutDashboard, Package, Settings, ShoppingBag, Users, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { AdminMobileNav } from '../components/AdminMobileNav'
import { getProducts, getUnifiedActive, getUnifiedStats } from '../services/api'
import type { Product } from '../types'

export function Admin() {
  const { logout } = useAuth()
  const [products, setProducts] = useState<Product[]>([])
  const [stats, setStats] = useState<Record<string, number>>({})
  const [recent, setRecent] = useState<Array<Record<string, any>>>([])
  useEffect(() => {
    getProducts({ limit: 100 }).then((data) => setProducts(data.products)).catch(() => setProducts([]))
    getUnifiedStats().then(setStats).catch(() => setStats({}))
    getUnifiedActive('all', 'all').then((data) => setRecent(data.slice(0, 5))).catch(() => setRecent([]))
    const refresh = () => {
      getUnifiedStats().then(setStats).catch(() => setStats({}))
      getUnifiedActive('all', 'all').then((data) => setRecent(data.slice(0, 5))).catch(() => setRecent([]))
    }
    window.addEventListener('requests-updated', refresh)
    return () => window.removeEventListener('requests-updated', refresh)
  }, [])
  const cards: Array<[string, string | number, LucideIcon]> = [
    ['Total products', products.length, Box],
    ['Total requests', stats.totalRequests || 0, ShoppingBag],
    ['Active requests', stats.activeRequests || 0, Package],
    ['Pending requests', stats.pendingRequests || 0, Package],
  ]
  return (
    <div className="min-h-screen bg-[#f7efe5]">
      <AdminMobileNav />
      <aside className="admin-legacy-sidebar fixed inset-y-0 left-0 hidden w-64 bg-[#42352f] p-6 text-[#f7efe5] lg:block">
        <p className="font-serif text-2xl">ENU CRAFTS</p><p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-[#d9b6b0]">Admin demo</p>
        <nav className="mt-10 space-y-2">{([
          ['Dashboard', LayoutDashboard], ['Products', Box], ['Categories', Box], ['Purchase Requests', ShoppingBag],
          ['Customer order history', Package], ['Customers', Users], ['Settings', Settings], ['Logout', Users],
        ] as Array<[string, LucideIcon]>).map(([label, Icon]) => label === 'Products'
          ? <Link key={label} to="/admin/products" className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/70 hover:bg-white/10"><Icon size={18} /> {label}</Link>
          : label === 'Categories'
          ? <Link key={label} to="/admin/categories" className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/70 hover:bg-white/10"><Icon size={18} /> {label}</Link>
          : label === 'Purchase Requests'
          ? <Link key={label} to="/admin/order-requests" className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/70 hover:bg-white/10"><Icon size={18} /> {label}</Link>
          : label === 'Customer order history'
          ? <Link key={label} to="/admin/orders" className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/70 hover:bg-white/10"><Icon size={18} /> {label}</Link>
          : label === 'Logout'
          ? <button key={label} onClick={async () => { await logout(); window.location.replace('/admin/login') }} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/70 hover:bg-white/10"><Icon size={18} /> {label}</button>
          : <button key={label} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/70 hover:bg-white/10"><Icon size={18} /> {label}</button>)}</nav>
      </aside>
      <main className="lg:ml-[240px]">
        <header className="border-b border-[#42352f]/10 px-6 py-5 lg:px-10"><p className="text-xs uppercase tracking-[0.16em] text-[#8b7569]">Admin dashboard</p><h1 className="mt-1 font-serif text-3xl">Good morning</h1></header>
        <div className="p-6 lg:p-10">
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">{cards.map(([label, value, Icon]) => <div key={String(label)} className="rounded-3xl bg-white/55 p-6"><div className="flex items-center justify-between"><p className="text-sm text-[#8b7569]">{String(label)}</p><Icon size={20} className="text-[#c77d65]" /></div><p className="mt-5 font-serif text-4xl">{String(value)}</p></div>)}</div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-2xl bg-white/55 p-5"><p className="text-xs text-[#8b7569]">Contacted</p><p className="mt-2 font-serif text-3xl">{stats.contactedRequests || 0}</p></div>
            <div className="rounded-2xl bg-white/55 p-5"><p className="text-xs text-[#8b7569]">Accepted</p><p className="mt-2 font-serif text-3xl">{stats.acceptedRequests || 0}</p></div>
            <div className="rounded-2xl bg-white/55 p-5"><p className="text-xs text-[#8b7569]">Rejected</p><p className="mt-2 font-serif text-3xl">{stats.rejectedRequests || 0}</p></div>
            <div className="rounded-2xl bg-white/55 p-5"><p className="text-xs text-[#8b7569]">Cancelled</p><p className="mt-2 font-serif text-3xl">{stats.cancelledRequests || 0}</p></div>
            <div className="rounded-2xl bg-white/55 p-5"><p className="text-xs text-[#8b7569]">Completed</p><p className="mt-2 font-serif text-3xl">{stats.completedRequests || 0}</p></div>
          </div>
          <div className="mt-8 grid gap-8 xl:grid-cols-[1fr_360px]">
            <div className="rounded-3xl bg-white/55 p-6"><div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><h2 className="font-serif text-2xl">Product Catalog</h2><Link to="/admin/products" className="button-primary">Manage products</Link></div><div className="mt-6 hidden overflow-x-auto md:block"><table className="w-full text-left text-sm"><thead><tr className="border-b border-[#42352f]/10 text-xs uppercase tracking-[0.12em] text-[#8b7569]"><th className="pb-3">Product</th><th>Price</th></tr></thead><tbody>{products.slice(0,5).map((p) => <tr key={p.id} className="border-b border-[#42352f]/10"><td className="py-4"><div className="flex items-center gap-3"><img src={p.images[0]} alt="" className="h-11 w-11 rounded-xl object-cover" /><span>{p.name}</span></div></td><td>{p.price.toLocaleString()} ETB</td></tr>)}</tbody></table></div><div className="mt-6 space-y-3 md:hidden">{products.slice(0,5).map((p) => <div key={p.id} className="rounded-2xl border border-[#42352f]/10 p-4"><div className="flex gap-3"><img src={p.images[0]} alt="" className="h-16 w-16 rounded-xl object-cover" /><div><p className="font-serif text-lg">{p.name}</p><p className="mt-1 text-sm text-[#8b7569]">{p.price.toLocaleString()} ETB</p></div></div></div>)}</div></div>
            <div className="rounded-3xl bg-[#42352f] p-6 text-white">
              <h2 className="font-serif text-2xl">Recent Requests</h2>
              <div className="mt-6 space-y-3">{recent.map((request) => <Link key={request._id} to="/admin/order-requests" className="block rounded-2xl bg-white/10 p-4"><p className="text-sm">{request.requestNumber}</p><p className="mt-1 text-xs text-white/60">{request.customerName} · {request.status}</p></Link>)}</div>
              <div className="mt-6 grid gap-3"><Link to="/admin/order-requests" className="button-light w-full">View requests</Link><Link to="/admin/products" className="button-light w-full">Manage products</Link></div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
