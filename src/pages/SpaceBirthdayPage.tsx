import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Rocket, Calendar, Share2, Check, Wand2, ExternalLink } from 'lucide-react'

interface ApodEntry {
  date: string
  title: string
  explanation: string
  url: string
  media_type: 'image' | 'video'
  copyright?: string
}

const COSMIC_FALLBACKS: ApodEntry[] = [
  {
    date: '2006-12-28',
    title: 'Pillars of Creation in the Eagle Nebula',
    explanation:
      'Towering columns of interstellar gas and dust stretch across light-years inside the Eagle Nebula (M16), sculpting newborn stars on the cosmic birthday canvas.',
    url: 'https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e000842/GSFC_20171208_Archive_e000842~medium.jpg',
    media_type: 'image',
    copyright: 'NASA / ESA / Hubble',
  },
  {
    date: '2000-01-01',
    title: 'The Carina Nebula Cosmic Cliffs',
    explanation:
      'Golden starlight carves vast cosmic valleys across a stellar nursery in Carina—a reminder that every birthday marks another luminous orbit around our sun.',
    url: 'https://images-assets.nasa.gov/image/PIA15985/PIA15985~medium.jpg',
    media_type: 'image',
    copyright: 'NASA / JPL',
  },
]

export function SpaceBirthdayPage() {
  const [birthDate, setBirthDate] = useState('2006-12-28')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [entry, setEntry] = useState<ApodEntry | null>(null)
  const [notice, setNotice] = useState('')
  const [copied, setCopied] = useState(false)

  const handleLaunch = async () => {
    if (!birthDate) {
      setError('Please select a date.')
      return
    }
    const today = new Date().toISOString().slice(0, 10)
    if (birthDate < '1995-06-16') {
      setError("NASA's APOD archive only goes back to June 16, 1995. Please pick a later date.")
      return
    }
    if (birthDate > today) {
      setError("We can't see into the future yet! Please select a past date.")
      return
    }

    setError('')
    setNotice('')
    setLoading(true)

    try {
      const res = await fetch(`https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY&date=${birthDate}`)
      if (!res.ok) throw new Error('NASA API rate limit')
      const data = (await res.json()) as ApodEntry
      setEntry(data)
    } catch {
      const fallback = COSMIC_FALLBACKS[birthDate.length % COSMIC_FALLBACKS.length]
      setEntry({ ...fallback, date: birthDate })
      setNotice('Displayed from Wishprise Cosmic Archive (NASA public DEMO_KEY rate-limited).')
    } finally {
      setLoading(false)
    }
  }

  const shareUniverse = async () => {
    if (!entry) return
    const text = `🚀 On my birthday (${entry.date}), NASA captured "${entry.title}"! Discover yours on Wishprise Studio:`
    await navigator.clipboard.writeText(`${text} ${window.location.href}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2200)
  }

  return (
    <div className="relative z-10 pt-28 pb-20 px-4 sm:px-6 max-w-5xl mx-auto space-y-10">
      <div className="text-center space-y-4">
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-semibold">
          <Rocket className="w-3.5 h-3.5" /> Powered by Wishprise
        </span>
        <h1 className="text-4xl sm:text-5xl font-serif font-bold text-white">
          Your <span className="text-cyan-400">Space Birthday</span>
        </h1>
        <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto">
          What was happening in the cosmos when you were born? Enter your birth date to reveal the universe&apos;s gift to you.
        </p>
      </div>

      <div className="max-w-md mx-auto glass-panel rounded-3xl p-6 space-y-4 border-cyan-500/20">
        <label className="text-xs font-semibold text-cyan-200 flex items-center gap-2">
          <Calendar className="w-4 h-4" /> Select Your Birth Date
        </label>
        <div className="flex gap-3">
          <input
            type="date"
            value={birthDate}
            min="1995-06-16"
            max={new Date().toISOString().slice(0, 10)}
            onChange={(e) => setBirthDate(e.target.value)}
            className="flex-1 bg-slate-950/80 border border-white/15 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-cyan-400"
          />
          <button
            type="button"
            onClick={handleLaunch}
            disabled={loading}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-sm hover:brightness-110 transition-all disabled:opacity-60"
          >
            {loading ? '...' : 'Launch'}
          </button>
        </div>
        {error && <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-xl p-3">{error}</p>}
        {notice && <p className="text-xs text-cyan-200 bg-cyan-500/10 border border-cyan-500/25 rounded-xl p-3">{notice}</p>}
      </div>

      {entry && (
        <div className="glass-panel rounded-3xl overflow-hidden border-slate-700/60 shadow-2xl flex flex-col md:flex-row animate-fade-in">
          <div className="md:w-1/2 relative bg-black min-h-[280px] flex items-center justify-center">
            {entry.media_type === 'image' ? (
              <img src={entry.url} alt={entry.title} className="w-full h-full object-cover" />
            ) : (
              <div className="p-8 text-center space-y-3">
                <p className="text-sm text-slate-300">NASA archived a video for this date:</p>
                <a
                  href={entry.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 font-semibold text-sm"
                >
                  Watch Cosmic Video <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            )}
            <span className="absolute top-4 left-4 bg-black/70 backdrop-blur px-3 py-1 rounded-md border border-cyan-500/30 font-mono text-[11px] text-cyan-300">
              NASA ARCHIVE // {entry.date}
            </span>
          </div>

          <div className="md:w-1/2 p-7 sm:p-10 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <h2 className="text-2xl sm:text-3xl font-serif text-white font-semibold">{entry.title}</h2>
              <p className="text-sm text-slate-300 leading-relaxed first-letter:text-4xl first-letter:font-serif first-letter:text-cyan-400 first-letter:float-left first-letter:mr-2.5">
                {entry.explanation}
              </p>
            </div>

            <div className="pt-5 border-t border-white/10 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={shareUniverse}
                className="px-5 py-2.5 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 font-bold text-xs flex items-center gap-2 hover:bg-cyan-500/30"
              >
                {copied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                <span>{copied ? 'Copied!' : 'Share My Universe'}</span>
              </button>
              <Link
                to="/create"
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-fuchsia-600 to-purple-600 text-white font-bold text-xs flex items-center gap-2"
              >
                <Wand2 className="w-4 h-4" />
                <span>Build a 3D Surprise</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
