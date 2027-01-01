import { useEffect, useState } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { ProductCard } from '../components/ProductCard'
import { getCategories, getProducts } from '../services/api'
import type { ApiCategory, Product } from '../types'

export function Shop() {
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('newest')
  const [maxPrice, setMaxPrice] = useState(5000)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<ApiCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [page, setPage] = useState(1)
  const [retry, setRetry] = useState(0)
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const category = params.get('category') || ''

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query.trim()), 350)
    return () => window.clearTimeout(timer)
  }, [query])

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    getProducts({
      search: debouncedQuery || undefined,
      category: category || undefined,
      maxPrice,
      sort: sort === 'low' ? 'price_asc' : sort === 'high' ? 'price_desc' : 'newest',
      page,
      limit: 12,
    })
      .then((data) => {
        if (!active) return
        setProducts(data.products)
        setTotal(data.total)
        setTotalPages(data.totalPages)
      })
      .catch((reason: Error) => {
        if (active) setError(reason.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [debouncedQuery, category, maxPrice, sort, page, retry])

  useEffect(() => {
    getCategories().then(setCategories).catch(() => setCategories([]))
  }, [])

  useEffect(() => setPage(1), [debouncedQuery, category, maxPrice, sort])

  const setCategory = (value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set('category', value)
    else next.delete('category')
    setParams(next)
  }

  const visibleProducts = products

  useEffect(() => {
    if (!filtersOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previous }
  }, [filtersOpen])

  const filterPanel = (
    <>
      <p className="flex items-center gap-2 font-semibold"><SlidersHorizontal size={17} /> Filter</p>
      <label className="mt-6 block text-xs uppercase tracking-[0.16em] text-[#8b7569]">Category</label>
      <div className="mt-3 flex flex-col gap-2">
        {[{ name: 'All pieces', _id: '' }, ...categories].map((item) => (
          <button key={item._id || 'all'} onClick={() => setCategory(item._id)} className={`rounded-xl px-3 py-2 text-left text-sm transition ${category === item._id ? 'bg-[#42352f] text-white' : 'hover:bg-white/70'}`}>
            {item.name}
          </button>
        ))}
      </div>
      <label className="mt-7 block text-xs uppercase tracking-[0.16em] text-[#8b7569]">Maximum price · {maxPrice.toLocaleString()} ETB</label>
      <input type="range" min="500" max="5000" step="50" value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} className="mt-4 w-full accent-[#c77d65]" />
    </>
  )

  return (
    <section className="section">
      <div className="max-w-2xl">
        <span className="eyebrow">The complete collection</span>
        <h1 className="mt-5 font-serif text-5xl sm:text-6xl">Made for Your Everyday</h1>
        <p className="mt-5 leading-7 text-[#6f5d53]">Explore sample pieces from the studio. Each item is presented as demonstration catalog data.</p>
      </div>
      <div className="mt-12 flex flex-col gap-8 lg:flex-row">
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-28 rounded-3xl border border-[#42352f]/10 bg-white/35 p-6">{filterPanel}</div>
        </aside>
        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-4 sm:flex-row">
            <label className="relative flex-1">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8b7569]" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search the collection..." className="input pl-12" />
            </label>
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="input sm:w-52">
              <option value="newest">Newest first</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option>
            </select>
            <button onClick={() => setFiltersOpen(true)} className="button-secondary min-h-12 lg:hidden">
              <SlidersHorizontal size={17} /> Filters
            </button>
          </div>
          <p className="my-6 text-sm text-[#8b7569]">{loading ? 'Loading pieces...' : `${total} piece${total === 1 ? '' : 's'} found`}</p>
          {error ? (
            <div className="rounded-3xl border border-[#c77d65]/30 bg-[#c77d65]/10 py-16 text-center">
              <p className="font-serif text-3xl">Could not load the collection</p>
              <p className="mt-3 text-sm text-[#8b7569]">{error}</p>
              <button onClick={() => setRetry((current) => current + 1)} className="button-primary mt-6">Try again</button>
            </div>
          ) : loading ? (
            <div className="py-24 text-center text-[#8b7569]">Loading products...</div>
          ) : visibleProducts.length ? (
            <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
              {visibleProducts.map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-[#42352f]/20 py-24 text-center">
              <p className="font-serif text-3xl">No pieces found</p><p className="mt-3 text-sm text-[#8b7569]">Try another search or broaden your filters.</p>
            </div>
          )}
          {totalPages > 1 && (
            <div className="mt-12 flex items-center justify-center gap-3">
              <button disabled={page <= 1} onClick={() => setPage((current) => current - 1)} className="button-secondary disabled:opacity-40">Previous</button>
              <span className="text-sm text-[#8b7569]">Page {page} of {totalPages}</span>
              <button disabled={page >= totalPages} onClick={() => setPage((current) => current + 1)} className="button-secondary disabled:opacity-40">Next</button>
            </div>
          )}
        </div>
      </div>
      {filtersOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden" role="dialog" aria-modal="true" aria-label="Shop filters">
          <button aria-label="Close filters" onClick={() => setFiltersOpen(false)} className="absolute inset-0 bg-[#42352f]/45" />
          <div className="absolute inset-y-0 right-0 w-[min(88vw,380px)] overflow-y-auto bg-[#f7efe5] p-6 shadow-2xl">
            <div className="mb-8 flex items-center justify-between">
              <h2 className="font-serif text-3xl">Filter the collection</h2>
              <button onClick={() => setFiltersOpen(false)} className="icon-button" aria-label="Close filters"><X size={22} /></button>
            </div>
            {filterPanel}
            <button onClick={() => setFiltersOpen(false)} className="button-primary mt-8 w-full">Show {visibleProducts.length} pieces</button>
          </div>
        </div>
      )}
    </section>
  )
}
