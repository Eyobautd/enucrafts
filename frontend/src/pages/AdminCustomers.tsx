import { AdminMobileNav } from '../components/AdminMobileNav'

export function AdminCustomers() {
  return (
    <div className="min-h-screen bg-[#f7efe5]">
      <AdminMobileNav />
      <main className="admin-content p-4 sm:p-6 lg:p-10">
        <h1 className="font-serif text-4xl">Customers</h1>
        <p className="mt-4 text-[#6f5d53]">Customer management is not configured yet. Existing customer accounts remain available through authentication.</p>
      </main>
    </div>
  )
}
