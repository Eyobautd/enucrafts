import { useEffect, useState, type FormEvent } from 'react'
import { AdminMobileNav } from '../components/AdminMobileNav'
import { useAuth } from '../context/AuthContext'
import { changeAdminPassword, getAdminSettings, saveAdminSettings, updateAdminProfile } from '../services/api'

export function AdminSettings() {
  const { user } = useAuth()
  const [businessName, setBusinessName] = useState('ENU CRAFTS')
  const [logo, setLogo] = useState('')
  const [description, setDescription] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [instagram, setInstagram] = useState('')
  const [requestsEnabled, setRequestsEnabled] = useState(true)
  const [confirmationMessage, setConfirmationMessage] = useState('')
  const [adminName, setAdminName] = useState(user?.name || '')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    getAdminSettings().then((settings) => {
      setBusinessName(settings.businessName || 'ENU CRAFTS')
      setLogo(settings.logo || '')
      setDescription(settings.description || '')
      setEmail(settings.email || '')
      setPhone(settings.phone || '')
      setWhatsapp(settings.whatsapp || '')
      setInstagram(settings.instagram || '')
      setRequestsEnabled(settings.requestsEnabled !== false)
      setConfirmationMessage(settings.confirmationMessage || '')
    }).catch((reason: Error) => setError(reason.message))
  }, [])
  useEffect(() => {
    if (user) setAdminName(user.name)
  }, [user])
  const submit = (event: FormEvent) => {
    event.preventDefault()
    setError('')
    saveAdminSettings({ businessName, logo, description, phone, email, whatsapp, instagram, requestsEnabled, confirmationMessage })
      .then(() => setSaved(true))
      .catch((reason: Error) => setError(reason.message))
  }
  const saveProfile = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      await updateAdminProfile(adminName)
      setSaved(true)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Profile update failed')
    }
  }
  const savePassword = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      await changeAdminPassword(currentPassword, newPassword)
      setCurrentPassword('')
      setNewPassword('')
      setSaved(true)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Password change failed')
    }
  }
  return (
    <div className="min-h-screen bg-[#f7efe5]">
      <AdminMobileNav />
      <main className="admin-content p-4 sm:p-6 lg:p-10">
        <h1 className="font-serif text-4xl">Settings</h1>
        {saved && <p className="mt-5 rounded-2xl bg-[#a8b69a]/20 p-4 text-sm text-[#657b58]">Settings saved.</p>}
        {error && <p className="mt-5 rounded-2xl bg-[#c77d65]/10 p-4 text-sm text-[#c77d65]">{error}</p>}
        <form onSubmit={submit} className="mt-8 max-w-2xl rounded-[2rem] bg-white/45 p-7">
          <label className="field">Business name<input required value={businessName} onChange={(e) => setBusinessName(e.target.value)} className="input" /></label>
          <label className="field mt-5">Logo URL<input value={logo} onChange={(e) => setLogo(e.target.value)} className="input" /></label>
          <label className="field mt-5">Short description<textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="input resize-none" /></label>
          <label className="field mt-5">Contact email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input" /></label>
          <label className="field mt-5">Phone<input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="input" /></label>
          <label className="field mt-5">WhatsApp<input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} className="input" /></label>
          <label className="field mt-5">Instagram<input value={instagram} onChange={(e) => setInstagram(e.target.value)} className="input" /></label>
          <label className="field mt-5">Requests enabled<select value={String(requestsEnabled)} onChange={(e) => setRequestsEnabled(e.target.value === 'true')} className="input"><option value="true">Enabled</option><option value="false">Disabled</option></select></label>
          <label className="field mt-5">Confirmation message<textarea rows={3} value={confirmationMessage} onChange={(e) => setConfirmationMessage(e.target.value)} className="input resize-none" /></label>
          <button className="button-primary mt-7">Save settings</button>
        </form>
        <form onSubmit={saveProfile} className="mt-8 max-w-2xl rounded-[2rem] bg-white/45 p-7"><h2 className="font-serif text-3xl">Admin Profile</h2><label className="field mt-5">Admin name<input required value={adminName} onChange={(e) => setAdminName(e.target.value)} className="input" /></label><button className="button-primary mt-7">Update name</button></form>
        <form onSubmit={savePassword} className="mt-8 max-w-2xl rounded-[2rem] bg-white/45 p-7"><h2 className="font-serif text-3xl">Change Password</h2><label className="field mt-5">Current password<input required type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="input" /></label><label className="field mt-5">New password<input required type="password" minLength={12} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="input" /></label><button className="button-primary mt-7">Change password</button></form>
      </main>
    </div>
  )
}
