import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Sparkles,
  ShieldCheck,
  Star,
  Users,
  Wand2,
  Share2,
  Gift,
  ChevronDown,
  ArrowRight,
  Play,
  Rocket,
  Palette,
} from 'lucide-react'
import { BrandLogo } from '../components/BrandLogo'
import { ScratchCard } from '../components/ScratchCard'
import { LangCode, TRANSLATIONS } from '../i18n/translations'
import { RELATIONSHIPS } from '../data/relationships'
import { RESOURCES } from '../data/resources'
import { getReviews } from '../utils/storageService'

const FAQS = [
  {
    q: 'Is Wishprise Studio really 100% free?',
    a: 'Yes! Unlike paid platforms that charge per wish or lock links behind 48-hour timers, every 3D cake, voice note, flower gift, AI wish, NASA birth-sky lookup, and HD poster export is 100% free with zero watermarks or ads.',
  },
  {
    q: 'Do they need an app or account to open the surprise?',
    a: 'No app and no login required! Your recipient opens the link directly in any phone, tablet, or desktop browser and experiences the full interactive 3D journey immediately.',
  },
  {
    q: 'Does it work on WhatsApp, Instagram, and iMessage?',
    a: 'Yes! Copy your link or click the WhatsApp Share button to send it anywhere in one tap.',
  },
  {
    q: 'Can I add my own voice note and photo?',
    a: 'Yes! Record up to a 60-second voice message directly from your browser microphone, choose a built-in celebration melody or upload a song, and upload + frame a photo on the Hallmark greeting card.',
  },
  {
    q: 'How does the recipient blow out the 3D candles?',
    a: 'They can literally blow into their device microphone (real-time audio amplitude detection!) OR tap the Blow Candles button if they are in a quiet room.',
  },
  {
    q: 'Can the birthday person reply with a Thank You?',
    a: 'Yes! At the end of the 3D surprise, they can tap Send a Thank You Cake Slice to customize a 3D slice of cake with a candle wish and send a reply link right back to you—free!',
  },
]

export function HomePage({ lang }: { lang: LangCode }) {
  const [senderName, setSenderName] = useState('')
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const navigate = useNavigate()
  const t = TRANSLATIONS[lang]
  const reviews = getReviews().slice(0, 6)

  const handleProceed = () => {
    const q = senderName.trim() ? `?sender=${encodeURIComponent(senderName.trim())}` : ''
    navigate(`/create${q}`)
  }

  return (
    <div className="relative z-10 pt-24 pb-20 px-4 sm:px-6 space-y-24">
      {/* HERO */}
      <section className="max-w-3xl mx-auto">
        <div className="glass-panel rounded-[2.25rem] p-6 sm:p-10 md:p-12 shadow-[0_25px_90px_rgba(139,38,242,0.22)] relative overflow-hidden">
          <div className="absolute -top-24 -left-24 w-64 h-64 rounded-full bg-fuchsia-600/20 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-64 h-64 rounded-full bg-sky-500/20 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col items-center text-center space-y-6">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-300 text-[11px] font-bold tracking-[0.16em] uppercase">
              {t.badge}
            </span>

            <BrandLogo size="lg" />

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-semibold leading-tight text-white">
              {t.heroBefore}
              <span className="font-hand text-4xl sm:text-5xl md:text-6xl text-gradient-wishprise font-bold px-1">
                {t.heroHighlight}
              </span>
              {t.heroAfter}
            </h1>

            <h2 className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed font-normal">
              {t.heroSub}
            </h2>

            {/* Trust Strip */}
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5 text-xs text-slate-300 pt-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                {t.trustRating}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                {t.trustPrivate}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10">
                <Users className="w-3.5 h-3.5 text-sky-400" />
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                {t.trustUsers}
              </span>
            </div>

            {/* Name Input + Gold Scratch Card */}
            <div className="w-full max-w-lg space-y-4 pt-2 text-left">
              <div>
                <label htmlFor="hero-sender-name" className="block text-[11px] uppercase tracking-[0.2em] font-bold text-slate-400 mb-2 text-center">
                  {t.senderLabel}
                </label>
                <input
                  id="hero-sender-name"
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && senderName.trim()) handleProceed()
                  }}
                  placeholder={t.senderPlaceholder}
                  className="w-full rounded-2xl bg-slate-950/70 border border-white/15 px-5 py-3.5 text-white placeholder-slate-500 text-center text-base focus:outline-none focus:border-fuchsia-400 focus:ring-4 focus:ring-fuchsia-500/15 transition-all"
                />
              </div>

              <ScratchCard
                senderName={senderName}
                stepImpactLabel={t.stepImpact}
                impactMessage={t.impactMsg(senderName.trim())}
                scratchInstruction={t.scratchInstruction}
                unlockHint={t.unlockHint}
                buildCta={t.buildCta}
                onProceed={handleProceed}
              />

              <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleProceed}
                  className="w-full sm:flex-1 py-3.5 px-6 rounded-full bg-gradient-to-r from-fuchsia-600 via-purple-600 to-pink-500 text-white font-semibold text-sm shadow-glow hover:brightness-110 transition-all flex items-center justify-center gap-2"
                >
                  <Wand2 className="w-4 h-4" />
                  <span>{t.navCreate} Free</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <Link
                  to="/view/demo"
                  className="w-full sm:w-auto py-3.5 px-6 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 font-semibold text-sm transition-all flex items-center justify-center gap-2"
                >
                  <Play className="w-4 h-4 text-amber-300" />
                  <span>{t.demoCta}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BONUS STUDIO TOOLS STRIP */}
      <section className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-5">
        <Link to="/ai-wishes" className="glass-panel rounded-3xl p-6 hover:-translate-y-1 transition-all group border-white/10 hover:border-fuchsia-400/40">
          <div className="w-11 h-11 rounded-2xl bg-fuchsia-500/15 border border-fuchsia-400/30 flex items-center justify-center text-fuchsia-300 mb-4 group-hover:scale-110 transition-transform">
            <Sparkles className="w-5 h-5" />
          </div>
          <h3 className="font-serif text-xl text-white font-semibold mb-1.5">AI Wish Generator</h3>
          <p className="text-xs text-slate-400 leading-relaxed">Craft funny, romantic, savage, or emotional wishes tailored to any relationship in seconds.</p>
        </Link>

        <Link to="/space-birthday" className="glass-panel rounded-3xl p-6 hover:-translate-y-1 transition-all group border-white/10 hover:border-cyan-400/40">
          <div className="w-11 h-11 rounded-2xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-300 mb-4 group-hover:scale-110 transition-transform">
            <Rocket className="w-5 h-5" />
          </div>
          <h3 className="font-serif text-xl text-white font-semibold mb-1.5">NASA Space Birthday</h3>
          <p className="text-xs text-slate-400 leading-relaxed">Reveal the exact cosmic photograph NASA captured on the day they were born.</p>
        </Link>

        <Link to="/poster" className="glass-panel rounded-3xl p-6 hover:-translate-y-1 transition-all group border-white/10 hover:border-amber-400/40">
          <div className="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-300 mb-4 group-hover:scale-110 transition-transform">
            <Palette className="w-5 h-5" />
          </div>
          <h3 className="font-serif text-xl text-white font-semibold mb-1.5">Birthday Poster Studio</h3>
          <p className="text-xs text-slate-400 leading-relaxed">Design & download HD 1:1, 4:5, or 9:16 printable and WhatsApp-ready birthday posters.</p>
        </Link>
      </section>

      {/* HOW IT WORKS */}
      <section className="max-w-5xl mx-auto space-y-10">
        <div className="text-center space-y-2">
          <h2 className="text-3xl sm:text-4xl font-serif font-semibold text-white">{t.howTitle}</h2>
          <p className="text-slate-400 text-sm sm:text-base">{t.howSub}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: 'Step 01',
              title: 'Personalize',
              icon: Wand2,
              desc: 'Choose from 10 3D cake styles & flavors, record a voice note, upload a photo, and customize your 3D flower.',
              color: 'from-fuchsia-500/20 to-purple-500/5 border-fuchsia-400/25',
            },
            {
              step: 'Step 02',
              title: 'Share the Link',
              icon: Share2,
              desc: 'Get an instant, 100% free shareable link and QR code. Works on WhatsApp, iMessage, and every browser.',
              color: 'from-sky-500/20 to-indigo-500/5 border-sky-400/25',
            },
            {
              step: 'Step 03',
              title: 'Watch the Magic',
              icon: Gift,
              desc: 'They shoot Cupid’s 3D bow, spin your custom wish wheel, blow out real candles, cut the cake, and read your card.',
              color: 'from-amber-500/20 to-rose-500/5 border-amber-400/25',
            },
          ].map((item) => (
            <div
              key={item.step}
              className={`rounded-3xl p-7 bg-gradient-to-br ${item.color} border backdrop-blur-xl space-y-3`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-300">{item.step}</span>
                <item.icon className="w-5 h-5 text-white/80" />
              </div>
              <h3 className="text-2xl font-serif text-white font-semibold">{item.title}</h3>
              <p className="text-sm text-slate-300 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* MOMENTS OF JOY */}
      <section className="max-w-5xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl sm:text-4xl font-serif font-semibold text-white">Moments of Joy</h2>
            <p className="text-slate-400 text-sm mt-1">Join thousands who made their loved ones smile.</p>
          </div>
          <Link to="/reviews" className="text-xs font-semibold text-magical-300 hover:text-white transition-colors">
            View all 120+ magical moments →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {reviews.map((r) => (
            <div key={r.id} className="glass-panel rounded-3xl p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex gap-1 text-amber-400 text-xs">{'★'.repeat(r.rating)}</div>
                  <span className="text-base">{r.emoji}</span>
                </div>
                <p className="text-sm text-slate-200 italic leading-relaxed">“{r.quote}”</p>
              </div>
              <div className="flex items-center gap-3 pt-2 border-t border-white/5">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-fuchsia-500 to-purple-600 flex items-center justify-center text-xs font-bold">
                  {r.author[0]}
                </div>
                <div>
                  <p className="text-xs font-semibold text-white">{r.author}</p>
                  <p className="text-[10px] text-slate-400">Verified Magical Surprise · {r.relationship}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CELEBRATION GUIDES */}
      <section className="max-w-5xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl sm:text-4xl font-serif font-semibold text-white">Celebration Guides</h2>
            <p className="text-slate-400 text-sm mt-1">Expert tips for making every birthday unforgettable.</p>
          </div>
          <Link to="/resources" className="text-xs font-semibold text-magical-300 hover:text-white transition-colors">
            View All Resources →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {RESOURCES.slice(0, 3).map((art) => (
            <Link
              key={art.slug}
              to={`/resources/${art.slug}`}
              className="glass-panel rounded-3xl p-6 hover:-translate-y-1 transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2.5">
                <span className="inline-block text-[10px] uppercase tracking-[0.2em] font-bold text-magical-300">
                  {art.category}
                </span>
                <h3 className="text-xl font-serif text-white font-semibold">{art.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{art.excerpt}</p>
              </div>
              <span className="text-xs font-semibold text-slate-200">Read More →</span>
            </Link>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-serif font-semibold text-white">Questions &amp; Answers</h2>
          <p className="text-sm text-slate-400">Everything you need to know about the magic of Wishprise.</p>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const open = openFaq === idx
            return (
              <div key={item.q} className="glass-panel rounded-2xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-white"
                >
                  <span>{item.q}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
                </button>
                {open && <div className="px-5 pb-4 text-xs sm:text-sm text-slate-300 leading-relaxed">{item.a}</div>}
              </div>
            )
          })}
        </div>
      </section>

      {/* BROWSE RELATIONSHIPS */}
      <section className="max-w-5xl mx-auto text-center space-y-5">
        <p className="text-xs uppercase tracking-[0.25em] font-bold text-slate-400">Browse All Birthday Surprises</p>
        <div className="flex flex-wrap justify-center gap-2.5">
          {RELATIONSHIPS.map((rel) => (
            <Link
              key={rel.slug}
              to={`/birthday-wishes-for/my/${rel.slug}`}
              className="px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-300 hover:text-white transition-all"
            >
              Wishes for {rel.label}
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
