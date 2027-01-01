import { Link } from 'react-router-dom'

export function NotFound() {
  return <section className="section text-center"><p className="font-serif text-8xl text-[#d9b6b0]">404</p><h1 className="mt-5 font-serif text-5xl">This Page Wandered Off</h1><p className="mt-4 text-[#6f5d53]">Let’s guide you back to the studio.</p><Link to="/" className="button-primary mt-8">Back home</Link></section>
}
