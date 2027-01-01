import { Link } from 'react-router-dom'

export function Unauthorized() {
  return <section className="section text-center"><span className="eyebrow">Access denied</span><h1 className="mt-5 font-serif text-5xl">Admin Access Required</h1><p className="mt-5 text-[#6f5d53]">This area is available only to authenticated administrators.</p><Link to="/" className="button-primary mt-8">Return home</Link></section>
}
