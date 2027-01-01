import { ArrowRight, Heart, Leaf, PenTool } from 'lucide-react'
import { Link } from 'react-router-dom'

export function About() {
  return (
    <>
      <section className="section">
        <div className="grid items-end gap-10 lg:grid-cols-2">
          <div><span className="eyebrow">Our story</span><h1 className="mt-6 font-serif text-5xl leading-tight sm:text-7xl">A Small Studio with a <em className="font-normal text-[#c77d65]">Big Love</em> for Making.</h1></div>
          <p className="max-w-xl text-lg leading-8 text-[#6f5d53]">Enu Craft began as one person's habit of making small, useful things for the people around her — a panda to hold a pair of glasses, a notebook cover painted late at night, a bookmark cut from scrap paper. It's grown into a little studio built around the same idea: gifts that feel considered, not mass-produced.</p>
        </div>
        <img src="https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1600&q=90" alt="An artist's desk" className="mt-14 h-[520px] w-full rounded-[2.5rem] object-cover" />
      </section>
      <section className="section">
        <div className="grid gap-12 lg:grid-cols-2">
          <div><span className="eyebrow">Meet the artist</span><h2 className="mt-6 font-serif text-4xl sm:text-5xl">The Person Behind the Pieces</h2></div>
          <div className="space-y-5 leading-8 text-[#6f5d53]"><p>This is placeholder copy for the artist’s personal story. Replace it with a genuine biography, creative journey, and the details that make your practice uniquely yours.</p><p>Use this space to share where your work began, what inspired you to start, and the values that guide every object you make.</p></div>
        </div>
      </section>
      <section className="section">
        <div className="section-heading"><span className="eyebrow">How it comes to life</span><h2>Made Slowly, With Care</h2></div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {[['01', 'Gather', 'Materials are chosen for texture, longevity, and a quiet beauty.', Leaf], ['02', 'Make', 'Each piece is cut, bound, painted, or shaped by hand.', PenTool], ['03', 'Finish', 'Every detail is checked and wrapped with intention.', Heart]].map(([number, title, text, Icon]) => (
            <div key={String(title)} className="rounded-[2rem] bg-white/40 p-8"><span className="text-xs tracking-[0.2em] text-[#c77d65]">{String(number)}</span><Icon size={25} className="mt-8" /><h3 className="mt-5 font-serif text-3xl">{String(title)}</h3><p className="mt-3 leading-7 text-[#6f5d53]">{String(text)}</p></div>
          ))}
        </div>
      </section>
      <section className="section">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {['photo-1517841905240-472988babdf9','photo-1455390582262-044cdead277a','photo-1516979187457-637abb4f9353','photo-1547891654-e66ed7ebb968','photo-1610701596007-11502861dcfa','photo-1500534314209-a25ddb2bd429'].map((image, index) => <img key={image} src={`https://images.unsplash.com/${image}?auto=format&fit=crop&w=700&q=85`} alt={`Studio gallery ${index + 1}`} className={`h-72 w-full rounded-[1.7rem] object-cover ${index === 0 ? 'sm:col-span-2 lg:col-span-1' : ''}`} />)}
        </div>
      </section>
      <section className="section text-center">
        <h2 className="font-serif text-4xl">Have a Piece in Mind?</h2><p className="mx-auto mt-4 max-w-xl leading-7 text-[#6f5d53]">Tell us about a thoughtful gift or a one-of-a-kind object you would love to create.</p><Link to="/custom-orders" className="button-primary mt-8">Start a custom request <ArrowRight size={17} /></Link>
      </section>
    </>
  )
}
