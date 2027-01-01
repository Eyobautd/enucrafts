import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await register(name, email, password)
      navigate('/account')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Registration failed')
    } finally {
      setSubmitting(false)
    }
  }
  return <section className="section"><div className="mx-auto max-w-md rounded-[2.5rem] bg-white/45 p-8 sm:p-10"><span className="eyebrow">Customer account</span><h1 className="mt-5 font-serif text-4xl">Create an Account</h1><form onSubmit={submit} className="mt-7 space-y-5"><label className="field">Name<input required value={name} onChange={(e) => setName(e.target.value)} className="input" /></label><label className="field">Email<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input" /></label><label className="field">Password<input required type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="input" /></label>{error && <p className="rounded-2xl bg-[#c77d65]/10 p-4 text-sm text-[#c77d65]">{error}</p>}<button disabled={submitting} className="button-primary w-full disabled:opacity-40">{submitting ? 'Creating...' : 'Create account'}</button></form><Link to="/login" className="mt-6 block text-center text-sm underline underline-offset-4">Already have an account? Sign in</Link></div></section>
}
