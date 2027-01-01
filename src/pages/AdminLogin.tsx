import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const { login, logout } = useAuth()
  const navigate = useNavigate()
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      const user = await login(email, password)
      if (user.role !== 'admin') {
        await logout()
        navigate('/unauthorized')
        return
      }
      navigate('/admin/dashboard')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Admin login failed')
    }
  }
  return <section className="section"><div className="mx-auto max-w-md rounded-[2.5rem] bg-[#42352f] p-8 text-[#f7efe5] sm:p-10"><span className="eyebrow text-[#d9b6b0]">Admin access</span><h1 className="mt-5 font-serif text-4xl">Studio Login</h1><form onSubmit={submit} className="mt-7 space-y-5"><label className="field text-[#d9b6b0]">Email<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input text-[#42352f]" /></label><label className="field text-[#d9b6b0]">Password<input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input text-[#42352f]" /></label>{error && <p className="rounded-2xl bg-white/10 p-4 text-sm text-[#d9b6b0]">{error}</p>}<button className="button-light w-full">Sign in as admin</button></form></div></section>
}
