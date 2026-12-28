import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowUpRight, Check, Heart, ShieldCheck, Sparkles, Star } from 'lucide-react'
import { BrandLogo } from '../components/BrandLogo'
import { getRelationshipBySlug, RELATIONSHIPS } from '../data/relationships'
import { RESOURCES } from '../data/resources'
import { addReview, getReviews } from '../utils/storageService'

export function RelationshipPage() {
  const { relationship } = useParams()
  const rel = getRelationshipBySlug(relationship)

  return (
    <div className="relative z-10 pt-28 pb-20 px-4 sm:px-6 max-w-4xl mx-auto space-y-12">
      <div className="glass-panel rounded-[2.5rem] p-8 sm:p-12 text-center space-y-6">
        <BrandLogo size="sm" />
        <h1 className="text-3xl sm:text-5xl font-serif text-white">
          Magical Birthday Wishes for{' '}
          <span className="font-hand text-4xl sm:text-6xl text-magical-300">{rel.label}</span>
        </h1>
        <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto font-serif italic">{rel.tagline}</p>

        <Link
          to={`/create?flavor=${rel.recommendedFlavor}&flower=${rel.recommendedFlower}&message=${encodeURIComponent(rel.sampleWishes[0])}`}
          className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-fuchsia-600 to-purple-600 text-white font-bold text-sm shadow-glow hover:brightness-110"
        >
          <span>Create a Surprise for my {rel.label}</span>
          <ArrowUpRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-panel rounded-3xl p-6 space-y-4">
          <h2 className="text-xl font-serif text-white">Expert Tips for wishing your {rel.label}</h2>
          <ul className="space-y-3 text-sm text-slate-300">
            {rel.tips.map((tip) => (
              <li key={tip} className="flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="glass-panel rounded-3xl p-6 space-y-4">
          <h2 className="text-xl font-serif text-white">Ready-to-Use Wishes</h2>
          <div className="space-y-3">
            {rel.sampleWishes.map((w) => (
              <div key={w} className="rounded-2xl bg-slate-950/60 border border-white/10 p-4 space-y-2">
                <p className="text-xs sm:text-sm text-slate-200 italic">“{w}”</p>
                <Link
                  to={`/create?flavor=${rel.recommendedFlavor}&flower=${rel.recommendedFlower}&message=${encodeURIComponent(w)}`}
                  className="text-[11px] font-bold text-magical-300 hover:underline inline-block"
                >
                  Use this in 3D Creator →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {RELATIONSHIPS.map((r) => (
          <Link
            key={r.slug}
            to={`/birthday-wishes-for/my/${r.slug}`}
            className={`px-3.5 py-1.5 rounded-full text-xs border ${
              r.slug === rel.slug ? 'bg-magical-500/20 border-magical-400 text-white' : 'bg-white/5 border-white/10 text-slate-400'
            }`}
          >
            {r.label}
          </Link>
        ))}
      </div>
    </div>
  )
}

export function ResourcesPage() {
  const { slug } = useParams()
  const article = slug ? RESOURCES.find((r) => r.slug === slug) : null

  if (article) {
    return (
      <div className="relative z-10 pt-28 pb-20 px-4 sm:px-6 max-w-3xl mx-auto space-y-8">
        <Link to="/resources" className="text-xs text-magical-300 hover:underline">
          ← Back to All Resources
        </Link>
        <div className="glass-panel rounded-[2.5rem] p-7 sm:p-12 space-y-8">
          <div className="space-y-3">
            <span className="text-[11px] uppercase tracking-[0.2em] font-bold text-magical-300">
              {article.category} · {article.date} · {article.readTime}
            </span>
            <h1 className="text-3xl sm:text-4xl font-serif text-white">{article.title}</h1>
            <p className="text-slate-300 text-sm italic">{article.excerpt}</p>
          </div>
          <div className="space-y-6">
            {article.sections.map((sec) => (
              <div key={sec.heading} className="space-y-2">
                <h2 className="text-xl font-serif text-white">{sec.heading}</h2>
                <p className="text-sm text-slate-300 leading-relaxed">{sec.body}</p>
              </div>
            ))}
          </div>
          <div className="pt-6 border-t border-white/10 flex justify-between items-center">
            <span className="text-xs text-slate-400">Ready to put this into action?</span>
            <Link to="/create" className="px-6 py-3 rounded-full bg-gradient-to-r from-fuchsia-600 to-purple-600 text-white text-xs font-bold">
              Create Free 3D Surprise →
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative z-10 pt-28 pb-20 px-4 sm:px-6 max-w-5xl mx-auto space-y-10">
      <div className="text-center space-y-3">
        <h1 className="text-4xl sm:text-5xl font-serif text-white">
          Birthday <span className="text-magical-400">Resources</span>
        </h1>
        <p className="text-sm font-serif italic text-slate-400">Deep dives into the art and science of celebration.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {RESOURCES.map((art) => (
          <Link key={art.slug} to={`/resources/${art.slug}`} className="glass-panel rounded-3xl p-7 hover:-translate-y-1 transition-all space-y-3">
            <div className="flex justify-between text-[11px] font-bold text-magical-300">
              <span>{art.date}</span>
              <span>{art.readTime}</span>
            </div>
            <h2 className="text-2xl font-serif text-white">{art.title}</h2>
            <p className="text-xs text-slate-400 leading-relaxed">{art.excerpt}</p>
            <p className="text-xs font-bold text-slate-200 pt-2">READ FULL GUIDE →</p>
          </Link>
        ))}
      </div>
    </div>
  )
}

export function ReviewsPage() {
  const [reviews, setReviews] = useState(() => getReviews())
  const [author, setAuthor] = useState('')
  const [rel, setRel] = useState('Best Friend')
  const [quote, setQuote] = useState('')
  const [added, setAdded] = useState(false)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!quote.trim()) return
    const next = addReview({
      author: author.trim() || 'A Kind Soul',
      relationship: rel,
      rating: 5,
      quote: quote.trim(),
      emoji: '🎉',
    })
    setReviews(next)
    setAuthor('')
    setQuote('')
    setAdded(true)
    setTimeout(() => setAdded(false), 2500)
  }

  return (
    <div className="relative z-10 pt-28 pb-20 px-4 sm:px-6 max-w-5xl mx-auto space-y-12">
      <div className="text-center space-y-4">
        <span className="inline-block px-4 py-1 rounded-full bg-magical-500/15 border border-magical-400/30 text-magical-300 text-xs font-bold">
          ✨ THE WALL OF LOVE
        </span>
        <h1 className="text-4xl sm:text-5xl font-serif text-white">
          Moments that <span className="font-hand text-5xl sm:text-6xl text-magical-300">Mattered</span>
        </h1>
        <div className="flex items-center justify-center gap-2 text-amber-400 font-bold">
          <Star className="w-5 h-5 fill-amber-400" />
          <span>4.9 / 5.0</span>
        </div>
      </div>

      <form onSubmit={submit} className="glass-panel rounded-3xl p-6 max-w-2xl mx-auto space-y-4">
        <p className="text-sm font-serif text-white">Share your celebration moment</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Your name (optional)"
            className="rounded-xl bg-slate-950/70 border border-white/10 px-4 py-2.5 text-xs text-white"
          />
          <input
            type="text"
            value={rel}
            onChange={(e) => setRel(e.target.value)}
            placeholder="Who was it for?"
            className="rounded-xl bg-slate-950/70 border border-white/10 px-4 py-2.5 text-xs text-white"
          />
        </div>
        <textarea
          rows={2}
          value={quote}
          onChange={(e) => setQuote(e.target.value)}
          placeholder="How did they react?"
          className="w-full rounded-xl bg-slate-950/70 border border-white/10 p-3 text-xs text-white resize-none"
        />
        <button type="submit" className="px-6 py-2.5 rounded-full bg-gradient-to-r from-fuchsia-600 to-purple-600 text-white text-xs font-bold">
          {added ? 'Added to Wall of Love ✓' : 'Post Review ✨'}
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {reviews.map((r) => (
          <div key={r.id} className="glass-panel rounded-3xl p-6 space-y-4">
            <div className="flex justify-between text-amber-400 text-xs">
              <span>{'★'.repeat(r.rating)}</span>
              <span>{r.emoji}</span>
            </div>
            <p className="text-sm text-slate-200 italic">“{r.quote}”</p>
            <div className="text-xs text-slate-400">
              <strong className="text-white">{r.author}</strong> · {r.relationship}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function PricingPage() {
  return (
    <div className="relative z-10 pt-28 pb-20 px-4 sm:px-6 max-w-4xl mx-auto text-center space-y-10">
      <div className="space-y-3">
        <p className="text-xs uppercase tracking-[0.22em] font-bold text-magical-300">SIMPLE, TRANSPARENT PRICING</p>
        <h1 className="text-4xl sm:text-5xl font-serif text-white">One wish. Zero payments.</h1>
        <p className="text-slate-300 text-sm max-w-lg mx-auto">
          Everything on Wishprise Studio is 100% free forever — no per-link fee, no 48-hour expiry, no watermarks.
        </p>
      </div>

      <div className="glass-panel rounded-[2.5rem] p-8 sm:p-10 max-w-md mx-auto border-fuchsia-400/40 shadow-glow space-y-6">
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-300">EVERYTHING INCLUDED</p>
        <p className="text-5xl font-serif font-bold text-white">$0 <span className="text-sm font-sans text-slate-400">/ forever</span></p>
        <ul className="space-y-2.5 text-left text-xs sm:text-sm text-slate-200">
          {[
            'All 10 3D Cake Styles & 10 Flavors',
            'Interactive Microphone Candle Blow-Out',
            'Cupid 3D Bow & Arrow + Wish Wheel',
            '3D Flower Bouquet & Hallmark Photo Card',
            '60s Voice Note Recorder & Built-In Music',
            'Thank-You 3D Cake Slice Replies',
            'AI Wish Generator, NASA Birthday & HD Poster Studio',
          ].map((feat) => (
            <li key={feat} className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{feat}</span>
            </li>
          ))}
        </ul>
        <Link to="/create" className="block w-full py-3.5 rounded-full bg-gradient-to-r from-fuchsia-600 to-amber-500 text-white font-bold text-sm">
          Start Creating Free ✨
        </Link>
      </div>
    </div>
  )
}

export function StaticInfoPage({ page }: { page: 'about' | 'contact' | 'privacy' | 'terms' }) {
  const copy = {
    about: {
      title: 'About Wishprise Studio',
      icon: Heart,
      body: 'Wishprise Studio transforms ordinary birthday messages into interactive 3D celebrations—combining React Three Fiber cakes, spatial Web Audio, voice notes, cosmic NASA birth-date lookups, and studio-grade posters so distance never dims a special day.',
    },
    contact: {
      title: 'Contact & Support',
      icon: Sparkles,
      body: 'Have feedback, a feature idea, or want to share a birthday story? Reach out anytime via GitHub Issues on our repository or drop a review on the Wall of Love.',
    },
    privacy: {
      title: 'Privacy First — Zero Tracking',
      icon: ShieldCheck,
      body: 'Wishprise Studio runs 100% client-side in your browser with zero ad trackers, zero third-party cookies, and zero server databases storing your private photos or voice notes.',
    },
    terms: {
      title: 'Terms of Service',
      icon: ShieldCheck,
      body: 'Wishprise Studio is provided free for personal, celebratory, and creative use. Please only upload photos and audio you have permission to share.',
    },
  }[page]

  const Icon = copy.icon

  return (
    <div className="relative z-10 pt-28 pb-20 px-4 max-w-2xl mx-auto">
      <div className="glass-panel rounded-[2.5rem] p-8 sm:p-12 space-y-5 text-center">
        <Icon className="w-10 h-10 text-magical-300 mx-auto" />
        <h1 className="text-3xl font-serif text-white">{copy.title}</h1>
        <p className="text-sm text-slate-300 leading-relaxed">{copy.body}</p>
        <Link to="/" className="inline-block px-6 py-2.5 rounded-full bg-white/10 text-white text-xs font-bold">
          ← Back Home
        </Link>
      </div>
    </div>
  )
}
