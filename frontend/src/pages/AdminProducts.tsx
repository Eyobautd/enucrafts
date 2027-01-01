import { useEffect, useState, type FormEvent } from 'react'
import { BarChart3, Box, LayoutDashboard, Package, Settings, ShoppingBag, Users, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { createProduct, deleteProduct, getCategories, getProducts, updateProduct, uploadProductImages } from '../services/api'
import { AdminMobileNav } from '../components/AdminMobileNav'
import type { ApiCategory, Product } from '../types'

const nav: Array<[string, LucideIcon, string]> = [
  ['Dashboard', LayoutDashboard, '/admin'],
  ['Products', Box, '/admin/products'],
  ['Categories', Box, '/admin/categories'],
  ['Orders', ShoppingBag, '/admin'],
  ['Custom requests', Package, '/admin'],
  ['Customers', Users, '/admin'],
  ['Reports', BarChart3, '/admin'],
  ['Settings', Settings, '/admin'],
]

interface ProductForm {
  name: string
  description: string
  price: string
  categoryId: string
  images: string[]
  materials: string
  dimensions: string
  featured: boolean
  customizationAvailable: boolean
  paperType: string
  numberOfPages: string
  coverMaterial: string
  colors: string
}

const emptyForm: ProductForm = {
  name: '', description: '', price: '', categoryId: '', images: [],
  materials: '', dimensions: '', featured: false, customizationAvailable: false,
  paperType: '', numberOfPages: '', coverMaterial: '', colors: '',
}

function productToForm(product: Product): ProductForm {
  return {
    name: product.name,
    description: product.description,
    price: String(product.price),
    categoryId: product.categoryId || '',
    images: product.images,
    materials: product.materials.join(', '),
    dimensions: product.dimensions,
    featured: Boolean(product.featured),
    customizationAvailable: Boolean(product.customizationAvailable),
    paperType: product.paperType || '',
    numberOfPages: String(product.numberOfPages || ''),
    coverMaterial: product.coverMaterial || '',
    colors: (product.colors || []).join(', '),
  }
}

export function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<ApiCategory[]>([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState<Product | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState<ProductForm>(emptyForm)
  const [protectedMessage, setProtectedMessage] = useState('')
  const [uploadingImages, setUploadingImages] = useState(false)

  const loadProducts = (search = '') => {
    setLoading(true)
    setError('')
    getProducts({ search: search || undefined, limit: 100 })
      .then((data) => setProducts(data.products))
      .catch((reason: Error) => setError(reason.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadProducts()
    getCategories().then(setCategories).catch(() => setCategories([]))
  }, [])

  const openAdd = () => {
    setEditing(null)
    setForm(emptyForm)
    setProtectedMessage('')
    setFormOpen(true)
  }

  const openEdit = (product: Product) => {
    setEditing(product)
    setForm(productToForm(product))
    setProtectedMessage('')
    setFormOpen(true)
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!form.images.length) {
      setProtectedMessage('Add at least one product image.')
      return
    }
    const payload = {
      name: form.name,
      description: form.description,
      price: Number(form.price),
      category: form.categoryId,
      images: form.images,
      materials: form.materials.split(',').map((item) => item.trim()).filter(Boolean),
      dimensions: form.dimensions,
      featured: form.featured,
      customizationAvailable: form.customizationAvailable,
      paperType: form.paperType,
      numberOfPages: form.numberOfPages ? Number(form.numberOfPages) : undefined,
      coverMaterial: form.coverMaterial,
      colors: form.colors.split(',').map((item) => item.trim()).filter(Boolean),
    }
    const operation = editing
      ? updateProduct(String(editing.id), payload)
      : createProduct(payload)
    operation
      .then(() => {
        setFormOpen(false)
        loadProducts(query)
      })
      .catch((reason: Error) => setProtectedMessage(reason.message))
  }

  const updateForm = (field: keyof ProductForm, value: string | boolean) =>
    setForm((current) => ({ ...current, [field]: value }))

  const handleImageFiles = async (files: FileList | null) => {
    if (!files?.length) return
    setUploadingImages(true)
    setProtectedMessage('')
    try {
      const urls = await uploadProductImages(Array.from(files))
      setForm((current) => ({ ...current, images: [...current.images, ...urls] }))
    } catch (reason) {
      setProtectedMessage(reason instanceof Error ? reason.message : 'Image upload failed')
    } finally {
      setUploadingImages(false)
    }
  }

  const removeImage = (index: number) =>
    setForm((current) => ({ ...current, images: current.images.filter((_, itemIndex) => itemIndex !== index) }))

  return (
    <div className="min-h-screen bg-[#f7efe5]">
      <AdminMobileNav />
      <aside className="admin-legacy-sidebar fixed inset-y-0 left-0 hidden w-64 bg-[#42352f] p-6 text-[#f7efe5] lg:block">
        <p className="font-serif text-2xl">Atelier Aria</p><p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-[#d9b6b0]">Admin demo</p>
        <nav className="mt-10 space-y-2">{nav.map(([label, Icon, to]) => <Link key={label} to={to} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/70 hover:bg-white/10"><Icon size={18} /> {label}</Link>)}</nav>
      </aside>
      <main className="lg:ml-[240px]">
        <header className="border-b border-[#42352f]/10 px-6 py-5 lg:px-10"><p className="text-xs uppercase tracking-[0.16em] text-[#8b7569]">Admin dashboard</p><h1 className="mt-1 font-serif text-3xl">Products</h1></header>
        <div className="p-6 lg:p-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 gap-3"><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products..." className="input max-w-md" /><button onClick={() => loadProducts(query)} className="button-secondary">Search</button></div>
            <button onClick={openAdd} className="button-primary">Add product</button>
          </div>
          {error && <p className="mt-6 rounded-2xl bg-[#c77d65]/10 p-4 text-sm text-[#c77d65]">{error}</p>}
          <div className="mt-8 rounded-3xl bg-white/55 p-6">
            {loading ? <p className="py-16 text-center text-[#8b7569]">Loading products...</p> : <>
              <div className="hidden overflow-x-auto md:block"><table className="w-full text-left text-sm"><thead><tr className="border-b border-[#42352f]/10 text-xs uppercase tracking-[0.12em] text-[#8b7569]"><th className="pb-3">Product</th><th>Category</th><th>Price</th><th>Actions</th></tr></thead><tbody>{products.map((product) => <tr key={product.id} className="border-b border-[#42352f]/10"><td className="py-4"><div className="flex items-center gap-3"><img src={product.images[0]} alt="" className="h-11 w-11 rounded-xl object-cover" /><span>{product.name}</span></div></td><td>{product.category}</td><td>{product.price.toLocaleString()} ETB</td><td><div className="flex gap-2"><button onClick={() => openEdit(product)} className="text-[#c77d65]">Edit</button><button onClick={() => deleteProduct(String(product.id)).then(() => loadProducts(query)).catch((reason: Error) => setProtectedMessage(reason.message))} className="text-[#8b7569]">Deactivate</button></div></td></tr>)}</tbody></table></div>
              <div className="space-y-3 md:hidden">{products.map((product) => <div key={product.id} className="rounded-2xl border border-[#42352f]/10 p-4"><div className="flex gap-3"><img src={product.images[0]} alt="" className="h-16 w-16 rounded-xl object-cover" /><div className="min-w-0"><p className="font-serif text-lg">{product.name}</p><p className="mt-1 text-xs text-[#8b7569]">{product.category} · {product.price.toLocaleString()} ETB</p></div></div><div className="mt-3 flex gap-4"><button onClick={() => openEdit(product)} className="text-sm text-[#c77d65]">Edit</button><button onClick={() => deleteProduct(String(product.id)).then(() => loadProducts(query)).catch((reason: Error) => setProtectedMessage(reason.message))} className="text-sm text-[#8b7569]">Deactivate</button></div></div>)}</div>
            </>}
          </div>
        </div>
      </main>
      {formOpen && <div className="fixed inset-0 z-[80] grid place-items-center bg-[#42352f]/45 p-2 sm:p-4" role="dialog" aria-modal="true"><form onSubmit={submit} className="max-h-[96vh] w-full max-w-3xl overflow-y-auto rounded-[2rem] bg-[#f7efe5] p-5 sm:p-9"><div className="flex items-center justify-between"><h2 className="font-serif text-3xl">{editing ? 'Edit product' : 'Add product'}</h2><button type="button" onClick={() => setFormOpen(false)} className="icon-button" aria-label="Close">×</button></div><div className="mt-7 grid gap-5 sm:grid-cols-2"><label className="field">Product name<input required value={form.name} onChange={(e) => updateForm('name', e.target.value)} className="input" /></label><label className="field">Category<select required value={form.categoryId} onChange={(e) => updateForm('categoryId', e.target.value)} className="input"><option value="">Choose category</option>{categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}</select></label><label className="field">Price (ETB)<input required type="number" min="0" step="0.01" value={form.price} onChange={(e) => updateForm('price', e.target.value)} className="input" /></label><label className="field sm:col-span-2">Description<textarea required rows={4} value={form.description} onChange={(e) => updateForm('description', e.target.value)} className="input resize-none" /></label><div className="field sm:col-span-2"><span>Product images</span><input type="file" accept="image/*" multiple onChange={(e) => handleImageFiles(e.target.files)} className="input file:mr-4 file:rounded-full file:border-0 file:bg-[#42352f] file:px-4 file:py-2 file:text-white" /><small className="text-xs font-normal normal-case tracking-normal text-[#8b7569]">Choose one or multiple images. Maximum 10 files, 5 MB each.</small>{uploadingImages && <p className="text-sm text-[#c77d65]">Uploading images...</p>}<div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">{form.images.map((image, index) => <div key={image} className="relative overflow-hidden rounded-2xl border border-[#42352f]/10"><img src={image} alt="" className="h-28 w-full object-cover" /><button type="button" onClick={() => removeImage(index)} className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-[#42352f]/90 text-white" aria-label="Remove image">×</button></div>)}</div></div><label className="field sm:col-span-2">Materials <span>Comma separated</span><input value={form.materials} onChange={(e) => updateForm('materials', e.target.value)} className="input" /></label><label className="field">Dimensions<input value={form.dimensions} onChange={(e) => updateForm('dimensions', e.target.value)} className="input" /></label><label className="field">Colors <span>Comma separated</span><input value={form.colors} onChange={(e) => updateForm('colors', e.target.value)} className="input" /></label><label className="field">Paper type<input value={form.paperType} onChange={(e) => updateForm('paperType', e.target.value)} className="input" /></label><label className="field">Number of pages<input type="number" min="1" value={form.numberOfPages} onChange={(e) => updateForm('numberOfPages', e.target.value)} className="input" /></label><label className="field">Cover material<input value={form.coverMaterial} onChange={(e) => updateForm('coverMaterial', e.target.value)} className="input" /></label><label className="choice sm:col-span-2"><input type="checkbox" checked={form.featured} onChange={(e) => updateForm('featured', e.target.checked)} /><span><strong>Featured product</strong><small>Show in featured studio sections.</small></span></label><label className="choice sm:col-span-2"><input type="checkbox" checked={form.customizationAvailable} onChange={(e) => updateForm('customizationAvailable', e.target.checked)} /><span><strong>Customization available</strong><small>Allow custom requests for this product.</small></span></label></div>{protectedMessage && <p className="mt-5 rounded-2xl bg-[#c77d65]/10 p-4 text-sm text-[#c77d65]">{protectedMessage}</p>}<button className="button-primary mt-7">{editing ? 'Save changes' : 'Create product'}</button></form></div>}
    </div>
  )
}
