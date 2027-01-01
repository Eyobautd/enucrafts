import { useEffect, useState, type FormEvent } from 'react'
import { AdminMobileNav } from '../components/AdminMobileNav'
import { getAdminPaymentSettings, savePaymentSettings, type PaymentSettings } from '../services/api'

export function AdminPaymentSettings() {
  const [settings, setSettings] = useState<PaymentSettings>({})
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  useEffect(() => {
    getAdminPaymentSettings().then(setSettings).catch((e: Error) => setError(e.message))
  }, [])
  const submit = (event: FormEvent) => {
    event.preventDefault()
    savePaymentSettings(settings)
      .then((saved) => {
        setSettings(saved)
        setNotice('Payment account settings saved.')
      })
      .catch((reason: Error) => setError(reason.message))
  }
  return (
    <div className="min-h-screen bg-[#f7efe5]">
      <AdminMobileNav />
      <main className="p-4 sm:p-6 lg:p-10">
        <h1 className="font-serif text-4xl">Payment Account Settings</h1>
        {error && <p className="mt-5 rounded-2xl bg-[#c77d65]/10 p-4 text-sm text-[#c77d65]">{error}</p>}
        {notice && <p className="mt-5 rounded-2xl bg-[#a8b69a]/20 p-4 text-sm text-[#657b58]">{notice}</p>}
        <form onSubmit={submit} className="mt-8 max-w-2xl rounded-[2rem] bg-white/45 p-7">
          <label className="field">Account name<input required value={settings.accountName || ''} onChange={(e) => setSettings({ ...settings, accountName: e.target.value })} className="input" /></label>
          <label className="field mt-5">Bank name<input value={settings.bankName || ''} onChange={(e) => setSettings({ ...settings, bankName: e.target.value })} className="input" /></label>
          <label className="field mt-5">Account number<input value={settings.accountNumber || ''} onChange={(e) => setSettings({ ...settings, accountNumber: e.target.value })} className="input" /></label>
          <label className="field mt-5">Phone number<input value={settings.phoneNumber || ''} onChange={(e) => setSettings({ ...settings, phoneNumber: e.target.value })} className="input" /></label>
          <label className="field mt-5">Payment instructions<textarea rows={4} value={settings.instructions || ''} onChange={(e) => setSettings({ ...settings, instructions: e.target.value })} className="input resize-none" /></label>
          <button className="button-primary mt-7">Save settings</button>
        </form>
      </main>
    </div>
  )
}
