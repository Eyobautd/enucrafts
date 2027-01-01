import { useEffect, useState, type FormEvent } from 'react'
import { BarChart3, Box, LayoutDashboard, Package, Settings, ShoppingBag, Users, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AdminMobileNav } from '../components/AdminMobileNav'
import { createCategory, deleteCategory, getCategories, updateCategory, uploadCategoryImage } from '../services/api'
import type { ApiCategory } from '../types'

const nav: Array<[string, LucideIcon, string]> = [
  ['Dashboard', LayoutDashboard, '/admin'], ['Products', Box, '/admin/products'],
  ['Categories', Box, '/admin/categories'], ['Orders', ShoppingBag, '/admin'],
  ['Custom requests', Package, '/admin'], ['Customers', Users, '/admin'],
  ['Reports', BarChart3, '/admin'], ['Settings', Settings, '/admin'],
]

interface CategoryForm {
  name: string
  slug: string
  description: string
  image: string
}

const emptyForm: CategoryForm = { name: '', slug: '', description: '', image: '' }

export function AdminCategories() {
  const [categories, setCategories] = useState<ApiCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<ApiCategory | null>(null)
  const [form, setForm] = useState<CategoryForm>(emptyForm)
  const [protectedMessage, setProtectedMessage] = useState('')
  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState('')

  const load = () => {
    setLoading(true)
    setError('')
    getCategories().then(setCategories).catch((reason: Error) => setError(reason.message)).finally(() => setLoading(false))
  }

  useEffect(load, [])

  const openAdd = () => {
    setEditing(null)
    setForm(emptyForm)
    setSelectedImage(null)
    setPreviewUrl('')
    setProtectedMessage('')
    setFormOpen(true)
  }

  const openEdit = (category: ApiCategory) => {
    setEditing(category)
    setForm({ name: category.name, slug: category.slug, description: category.description || '', image: category.image || '' })
    setSelectedImage(null)
    setPreviewUrl(category.image || '')
    setProtectedMessage('')
    setFormOpen(true)
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setProtectedMessage('')
    try {
      const image = selectedImage ? await uploadCategoryImage(selectedImage) : form.image
      const payload = { name: form.name, slug: form.slug, description: form.description, image }
      if (editing) await updateCategory(editing._id, payload)
      else await createCategory(payload)
      setFormOpen(false)
      load()
    } catch (reason) {
      setProtectedMessage(reason instanceof Error ? reason.message : 'Category image upload failed')
    }
  }

  return (
    <div className="min-h-screen bg-[#f7efe5]">
      <AdminMobileNav />
      <aside className="admin-legacy-sidebar fixed inset-y-0 left-0 hidden w-64 bg-[#42352f] p-6 text-[#f7efe5] lg:block"><p className="font-serif text-2xl">Atelier Aria</p><p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-[#d9b6b0]">Admin demo</p><nav className="mt-10 space-y-2">{nav.map(([label, Icon, to]) => <Link key={label} to={to} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/70 hover:bg-white/10"><Icon size={18} /> {label}</Link>)}</nav></aside>
      <main className="lg:ml-[240px]"><header className="border-b border-[#42352f]/10 px-6 py-5 lg:px-10"><p className="text-xs uppercase tracking-[0.16em] text-[#8b7569]">Admin dashboard</p><h1 className="mt-1 font-serif text-3xl">Categories</h1></header><div className="p-4 sm:p-6 lg:p-10"><div className="flex justify-end"><button onClick={openAdd} className="button-primary">Add category</button></div>{error && <p className="mt-6 rounded-2xl bg-[#c77d65]/10 p-4 text-sm text-[#c77d65]">{error}</p>}<div className="mt-8 rounded-3xl bg-white/55 p-4 sm:p-6">{loading ? <p className="py-16 text-center text-[#8b7569]">Loading categories...</p> : <><div className="hidden overflow-x-auto md:block"><table className="w-full text-left text-sm"><thead><tr className="border-b border-[#42352f]/10 text-xs uppercase tracking-[0.12em] text-[#8b7569]"><th className="pb-3">Category</th><th>Slug</th><th>Description</th><th>Actions</th></tr></thead><tbody>{categories.map((category) => <tr key={category._id} className="border-b border-[#42352f]/10"><td className="py-4"><div className="flex items-center gap-3"><img src={category.image || '/hero-studio.png'} alt="" className="h-11 w-11 rounded-xl object-cover" /><span>{category.name}</span></div></td><td>{category.slug}</td><td className="max-w-sm">{category.description}</td><td><div className="flex gap-2"><button onClick={() => openEdit(category)} className="text-[#c77d65]">Edit</button><button onClick={() => deleteCategory(category._id).then(load).catch((reason: Error) => setProtectedMessage(reason.message))} className="text-[#8b7569]">Delete</button></div></td></tr>)}</tbody></table></div><div className="space-y-3 md:hidden">{categories.map((category) => <div key={category._id} className="rounded-2xl border border-[#42352f]/10 p-4"><div className="flex gap-3"><img src={category.image || '/hero-studio.png'} alt="" className="h-16 w-16 rounded-xl object-cover" /><div><p className="font-serif text-lg">{category.name}</p><p className="mt-1 text-xs text-[#8b7569]">{category.slug}</p></div></div><p className="mt-3 text-sm text-[#6f5d53]">{category.description}</p><div className="mt-3 flex gap-4"><button onClick={() => openEdit(category)} className="text-sm text-[#c77d65]">Edit</button><button onClick={() => deleteCategory(category._id).then(load).catch((reason: Error) => setProtectedMessage(reason.message))} className="text-sm text-[#8b7569]">Delete</button></div></div>)}</div></>}</div></div></main>
      {formOpen && <div className="fixed inset-0 z-[80] grid place-items-center bg-[#42352f]/45 p-4" role="dialog" aria-modal="true"><form onSubmit={submit} className="w-full max-w-xl rounded-[2rem] bg-[#f7efe5] p-7 sm:p-9"><div className="flex items-center justify-between"><h2 className="font-serif text-3xl">{editing ? 'Edit category' : 'Add category'}</h2><button type="button" onClick={() => setFormOpen(false)} className="icon-button" aria-label="Close">×</button></div><div className="mt-7 grid gap-5"><label className="field">Category name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" /></label><label className="field">Slug<input required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="input" /></label><label className="field">Description<textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input resize-none" /></label><label className="field">Category image<input type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={(e) => { const file=e.target.files?.[0]; if(!file)return; if(!['image/jpeg','image/png','image/webp'].includes(file.type)){setProtectedMessage('Only JPG, PNG, and WebP images are allowed');return;} if(file.size>5*1024*1024){setProtectedMessage('Category image must be 5 MB or smaller');return;} setProtectedMessage(''); setSelectedImage(file); setPreviewUrl(URL.createObjectURL(file)) }} className="input file:mr-4 file:rounded-full file:border-0 file:bg-[#42352f] file:px-4 file:py-2 file:text-white" /></label>{previewUrl && <img src={previewUrl} alt="Category preview" className="h-32 w-32 rounded-2xl object-cover" />}</div>{protectedMessage && <p className="mt-5 rounded-2xl bg-[#c77d65]/10 p-4 text-sm text-[#c77d65]">{protectedMessage}</p>}<button className="button-primary mt-7">{editing ? 'Save changes' : 'Create category'}</button></form></div>}
    </div>
  )
}
