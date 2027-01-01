import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ProductCard } from '../components/ProductCard'
import { getCategories, getProducts } from '../services/api'
import type { ApiCategory, Product } from '../types'

export function Home() {
  const [categories, setCategories] = useState<ApiCategory[]>([])
  const [featured, setFeatured] = useState<Product[]>([])
  const [latest, setLatest] = useState<Product[]>([])

  useEffect(() => {
    getCategories().then(setCategories).catch(() => setCategories([]))
    getProducts({ limit: 100 })
      .then((data) => setFeatured(data.products.filter((product) => product.featured).slice(0, 4)))
      .catch(() => setFeatured([]))
    getProducts({ limit: 4, sort: 'newest' })
      .then((data) => setLatest(data.products))
      .catch(() => setLatest([]))
  }, [])
  return (
    <>
      <section
        className="relative min-h-[680px] overflow-hidden bg-cover bg-[position:58%_50%]"
        style={{ backgroundImage: "url('/hero-studio.png')" }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#f7efe5] via-[#f7efe5]/95 to-[#f7efe5]/10 max-sm:via-[#f7efe5]/90" />
        <div className="relative mx-auto flex min-h-[680px] max-w-7xl items-center px-5 py-16 sm:px-8 lg:px-8">
          <div className="max-w-xl">
              <span className="eyebrow"> Handmade in small batches</span>
              <h1 className="mt-6 font-serif text-5xl leading-[1.08] sm:text-6xl lg:text-[4.75rem]">
                Little Pieces of Art, <em className="font-normal text-[#c77d65]">Made With Love.</em>
              </h1>
              <p className="mt-7 max-w-lg text-base leading-8 text-[#6f5d53]">
                Discover thoughtfully handmade sketchbooks, unique crafts, and creative treasures designed to inspire your everyday life.
              </p>
              <div className="mt-9 flex flex-wrap gap-4">
                <Link to="/shop" className="button-primary">Explore collection <ArrowRight size={17} /></Link>
                <Link to="/about" className="button-secondary">Our story</Link>
              </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <span className="eyebrow">Browse the studio</span>
          <h2>Find Something Lovely</h2>
          <p>Pieces for the pages you fill, the walls you live with, and the people you love.</p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {categories.map((category) => (
            <Link key={category._id} to={`/shop?category=${encodeURIComponent(category._id)}`} className="category-card group">
              <img src={category.image || '/hero-studio.png'} alt="" className="h-72 w-full object-cover transition duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#42352f]/85 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                <h3 className="font-serif text-2xl">{category.name}</h3>
                <p className="mt-2 text-sm text-white/75">{category.description}</p>
                <span className="mt-4 inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em]">Explore <ArrowRight size={15} /></span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <span className="eyebrow">The studio favorites</span>
          <h2>Made With Love</h2>
          <p>Thoughtful objects, finished by hand and made to be kept.</p>
        </div>
        <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
        <div className="mt-12 text-center"><Link to="/shop" className="button-secondary">View all pieces <ArrowRight size={17} /></Link></div>
      </section>

      <section className="section">
        <div className="section-heading">
          <span className="eyebrow">Just arrived</span>
          <h2>Fresh From the Studio</h2>
        </div>
        <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {latest.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>

      <section className="section">
        <div className="grid items-center gap-12 rounded-[2.5rem] bg-[#d9b6b0]/25 p-8 md:grid-cols-2 md:p-14">
          <img src="https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=900&q=85" alt="Artist working in a creative studio" className="h-[480px] w-full rounded-[2rem] object-cover" />
          <div>
            <span className="eyebrow">The hands behind the pieces</span>
            <h2 className="mt-6 font-serif text-4xl sm:text-5xl">A Little Story Behind Every Creation</h2>
            <p className="mt-6 leading-8 text-[#6f5d53]">Enu Craft began with a love of paper, paint, and the satisfying feeling of making something slowly. Every piece carries the marks of a human hand and the joy of a creative process.</p>
            <p className="mt-4 text-sm italic text-[#8b7569]">Artist biography and studio details are editable sample content.</p>
            <Link to="/about" className="button-primary mt-8">Get to know us <ArrowRight size={17} /></Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-[#42352f] px-7 py-16 text-center text-[#f7efe5] md:px-16">
          <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full border border-[#d9b6b0]/20" />
          <span className="eyebrow text-[#d9b6b0]">Made just for you</span>
          <h2 className="mx-auto mt-5 max-w-3xl font-serif text-4xl sm:text-5xl">Something Special, Just for You</h2>
          <p className="mx-auto mt-5 max-w-xl leading-7 text-[#f7efe5]/70">Have a thoughtful gift or one-of-a-kind piece in mind? Share your idea and we’ll explore what can be made.</p>
          <Link to="/custom-orders" className="button-light mt-8">Request a custom order <ArrowRight size={17} /></Link>
        </div>
      </section>
    </>
  )
}
