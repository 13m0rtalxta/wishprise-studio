import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Sparkles, Copy, Check, RefreshCw, Share2, Wand2, User, Heart, Flame } from 'lucide-react'

type VibeId = 'funny' | 'romantic' | 'savage' | 'emotional' | 'professional'

const VIBES: { id: VibeId; label: string; emoji: string; accent: string }[] = [
  { id: 'funny', label: 'Funny', emoji: '😂', accent: 'from-amber-400 to-orange-500' },
  { id: 'romantic', label: 'Romantic', emoji: '❤️', accent: 'from-rose-500 to-pink-600' },
  { id: 'savage', label: 'Savage', emoji: '🔥', accent: 'from-orange-500 to-red-600' },
  { id: 'emotional', label: 'Emotional', emoji: '🥺', accent: 'from-indigo-500 to-purple-600' },
  { id: 'professional', label: 'Professional', emoji: '💼', accent: 'from-slate-500 to-slate-700' },
]

function composeWish(
  name: string,
  rel: string,
  gender: 'Male' | 'Female' | 'Unknown',
  vibe: VibeId,
  detail: string,
  seed: number
): string {
  const n = name.trim() || 'Alex'
  const r = rel.trim() || 'Best Friend'
  const extra = detail.trim() ? ` Especially wishing you endless joy with ${detail.trim()}!` : ''
  const pronoun = gender === 'Male' ? 'king' : gender === 'Female' ? 'queen' : 'legend'

  const bank: Record<VibeId, string[]> = {
    funny: [
      `Happy Birthday, ${n}! As my favorite ${r}, you're officially one year closer to yelling at kids to get off your lawn—but today we celebrate with absurd amounts of cake.${extra}`,
      `To ${n}, the absolute ${pronoun} of bad decisions and unforgettable stories: may your birthday calories mysteriously not count today!${extra}`,
      `Happy Birthday ${n}! I wanted to get you something truly priceless, so I reminded you that you know me. You're welcome.${extra}`,
    ],
    romantic: [
      `Happy Birthday, ${n} ❤️ Every moment with you feels like my favorite memory waiting to happen. Thank you for filling my world with warmth, laughter, and magic.${extra}`,
      `To my dearest ${r}, ${n}: the universe really outdid itself the day you were born. Here's to another year of holding your hand through every adventure.${extra}`,
      `You don't just brighten rooms, ${n}—you brighten my entire life. Wishing you a birthday as breathtaking as your smile.${extra}`,
    ],
    savage: [
      `Happy Birthday, ${n}! Don't worry about getting older—your birthday cake will soon need a fire permit, and honestly that's iconic.${extra}`,
      `Cheers to ${n}, my ${r}, for surviving another lap around the sun without reading the terms & conditions. Stay iconic, ${pronoun}!${extra}`,
      `Happy Birthday ${n}! You're not old... you're just a limited-edition vintage classic with slightly louder knees.${extra}`,
    ],
    emotional: [
      `Happy Birthday, ${n}. Being your ${r} is one of the quiet blessings I never take for granted. Thank you for being a steady light in my life through every season.${extra}`,
      `Dear ${n}, on your birthday I just hope you see yourself the way everyone who loves you does: kind, irreplaceable, and deeply appreciated.${extra}`,
      `No matter how fast time flies, ${n}, I will always be cheering the loudest for your happiness, peace, and biggest dreams.${extra}`,
    ],
    professional: [
      `Wishing you a very Happy Birthday, ${n}! Your dedication, positivity, and leadership make a lasting impact on everyone fortunate enough to work with you.${extra}`,
      `Happy Birthday, ${n}! May the year ahead bring you continued success, rewarding milestones, and well-deserved celebration.${extra}`,
      `Warmest birthday wishes to a remarkable ${r}, ${n}. Wishing you health, clarity, and exciting achievements in the year to come!${extra}`,
    ],
  }

  const list = bank[vibe]
  return list[seed % list.length]
}

export function AiWishesPage() {
  const [name, setName] = useState('')
  const [relationship, setRelationship] = useState('')
  const [gender, setGender] = useState<'Male' | 'Female' | 'Unknown'>('Unknown')
  const [vibe, setVibe] = useState<VibeId>('funny')
  const [detail, setDetail] = useState('')
  const [seed, setSeed] = useState(0)
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')

  const generate = (nextSeed = seed) => {
    if (!name.trim() || !relationship.trim()) {
      setError('Please fill in both name and relationship.')
      return
    }
    setError('')
    setLoading(true)
    setTimeout(() => {
      setResult(composeWish(name, relationship, gender, vibe, detail, nextSeed))
      setLoading(false)
    }, 320)
  }

  const copyWish = async () => {
    if (!result) return
    await navigator.clipboard.writeText(result)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const applyPreset = (pName: string, pRel: string, pVibe: VibeId) => {
    setName(pName)
    setRelationship(pRel)
    setVibe(pVibe)
    setError('')
    const s = seed + 1
    setSeed(s)
    setResult(composeWish(pName, pRel, gender, pVibe, detail, s))
  }

  return (
    <div className="relative z-10 pt-28 pb-20 px-4 sm:px-6 max-w-4xl mx-auto space-y-12">
      <div className="text-center space-y-4">
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-magical-500/15 border border-magical-400/30 text-magical-300 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" /> Powered by Wishprise ✨
        </span>
        <h1 className="text-4xl sm:text-5xl font-serif font-bold text-white">
          Create Heartfelt Birthday{' '}
          <span className="bg-gradient-to-r from-fuchsia-400 via-pink-400 to-amber-300 bg-clip-text text-transparent">
            Wishes in Seconds
          </span>
        </h1>
        <p className="text-slate-400 text-sm sm:text-base max-w-xl mx-auto">
          Turn emotions into perfect words instantly — funny, romantic, savage, emotional, or professional.
        </p>
      </div>

      <div className="glass-panel rounded-[2rem] p-6 sm:p-10 space-y-8 shadow-2xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-magical-400" /> Who is celebrating?
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Sarah, Alex"
              className="w-full bg-slate-950/70 border border-white/10 rounded-2xl px-4 py-3.5 text-white placeholder-slate-600 focus:outline-none focus:border-magical-400"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Heart className="w-3.5 h-3.5 text-rose-400" /> Relationship
            </label>
            <input
              type="text"
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              placeholder="e.g. Best Friend, Mom, Partner"
              className="w-full bg-slate-950/70 border border-white/10 rounded-2xl px-4 py-3.5 text-white placeholder-slate-600 focus:outline-none focus:border-magical-400"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300">Gender Context</label>
            <div className="grid grid-cols-3 gap-2 p-1 rounded-2xl bg-slate-950/60 border border-white/10">
              {(['Male', 'Female', 'Unknown'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGender(g)}
                  className={`py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    gender === g ? 'bg-gradient-to-r from-fuchsia-600 to-purple-600 text-white shadow' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300">Optional Memory / Hobby</label>
            <input
              type="text"
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              placeholder="e.g. coffee dates, road trips, gaming"
              className="w-full bg-slate-950/70 border border-white/10 rounded-2xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-magical-400 text-sm"
            />
          </div>
        </div>

        <div className="space-y-3">
          <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-orange-400" /> Choose the Vibe
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {VIBES.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setVibe(v.id)}
                className={`p-3.5 rounded-2xl border text-center transition-all flex flex-col items-center gap-1.5 ${
                  vibe === v.id
                    ? `bg-gradient-to-br ${v.accent} border-white/40 text-white shadow-lg scale-[1.03]`
                    : 'bg-slate-950/50 border-white/10 text-slate-300 hover:bg-white/5'
                }`}
              >
                <span className="text-xl">{v.emoji}</span>
                <span className="text-xs font-bold">{v.label}</span>
              </button>
            ))}
          </div>
        </div>

        {error && <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-xl px-4 py-2.5">{error}</p>}

        <button
          type="button"
          disabled={loading}
          onClick={() => generate(seed + 1)}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-fuchsia-600 via-purple-600 to-amber-500 text-white font-bold text-base shadow-glow hover:brightness-110 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
        >
          <Sparkles className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? 'Crafting Magic...' : '✨ Generate Magic Wish'}</span>
        </button>

        {/* Trending presets */}
        <div className="pt-2 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400 font-medium">Trending today:</span>
          <button type="button" onClick={() => applyPreset('Maya', 'Sister', 'funny')} className="px-3 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200">
            Funny Sister
          </button>
          <button type="button" onClick={() => applyPreset('Liam', 'Partner', 'romantic')} className="px-3 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200">
            Romantic Partner
          </button>
          <button type="button" onClick={() => applyPreset('Jordan', 'Boss', 'professional')} className="px-3 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200">
            Boss Professional
          </button>
          <button type="button" onClick={() => applyPreset('Sam', 'Best Friend', 'savage')} className="px-3 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200">
            Best Friend Savage
          </button>
        </div>
      </div>

      {result && (
        <div className="glass-panel rounded-[2rem] p-6 sm:p-8 space-y-5 border-magical-400/40 animate-fade-in-up">
          <p className="text-xs uppercase tracking-[0.2em] font-bold text-magical-300">Your Magic Result</p>
          <blockquote className="text-lg sm:text-xl font-serif italic text-white leading-relaxed bg-slate-950/50 rounded-2xl p-5 border border-white/10">
            “{result}”
          </blockquote>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={copyWish}
              className="px-5 py-2.5 rounded-xl bg-white text-slate-950 font-bold text-xs flex items-center gap-2 hover:bg-slate-200"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Captured!' : 'Copy Text'}</span>
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(result)}`}
              target="_blank"
              rel="noreferrer"
              className="px-5 py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 font-bold text-xs flex items-center gap-2 hover:bg-emerald-500/30"
            >
              <Share2 className="w-4 h-4" />
              <span>WhatsApp Share</span>
            </a>
            <button
              type="button"
              onClick={() => {
                const next = seed + 1
                setSeed(next)
                generate(next)
              }}
              className="px-5 py-2.5 rounded-xl bg-white/10 text-white font-semibold text-xs flex items-center gap-2 hover:bg-white/15"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Regenerate</span>
            </button>
            <Link
              to={`/create?receiver=${encodeURIComponent(name)}&message=${encodeURIComponent(result)}`}
              className="ml-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-fuchsia-600 to-purple-600 text-white font-bold text-xs flex items-center gap-2"
            >
              <Wand2 className="w-4 h-4" />
              <span>Use in 3D Surprise →</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
