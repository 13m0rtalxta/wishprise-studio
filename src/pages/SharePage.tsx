import { Component, ReactNode, useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import {
  Check,
  Copy,
  Eye,
  ExternalLink,
  Link2,
  Loader2,
  Share2,
  Sparkles,
  Wand2,
  X,
  Cake,
  Disc3,
  Mail,
  Music,
} from 'lucide-react'
import {
  LIVE_PUBLIC_ORIGIN,
  buildShareLink,
  fitImageDataUrlForUrl,
  hydrateSurpriseMedia,
  isLocalhostOrigin,
  resolveSurprise,
  shortenShareUrl,
} from '../utils/storageService'
import { DEMO_SURPRISE } from '../constants/cake'
import { ReceiverExperience } from '../components/ReceiverExperience'

class SafeQrBoundary extends Component<{ fallbackValue: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (this.state.failed) {
      return <QRCodeSVG value={this.props.fallbackValue} size={112} level="L" />
    }
    return this.props.children
  }
}

export function SharePage() {
  const { id = 'demo' } = useParams()
  const [searchParams] = useSearchParams()
  const [copied, setCopied] = useState(false)
  const [showPrompt, setShowPrompt] = useState(() => searchParams.get('fresh') === '1')
  const [showLivePreview, setShowLivePreview] = useState(false)

  const resolved = resolveSurprise(id, searchParams)
  const [hydrated, setHydrated] = useState(resolved)
  const [portablePhoto, setPortablePhoto] = useState(resolved?.cardPhotoBase64 || '')

  useEffect(() => {
    setHydrated(resolved)
    if (!resolved) {
      setPortablePhoto('')
      return
    }
    let cancelled = false
    hydrateSurpriseMedia(resolved).then(async (full) => {
      if (cancelled) return
      setHydrated(full)
      if (full.cardPhotoBase64) {
        const fitted = await fitImageDataUrlForUrl(full.cardPhotoBase64, 2750)
        if (!cancelled) setPortablePhoto(fitted)
      } else {
        setPortablePhoto('')
      }
    })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, searchParams.toString()])

  const isFallback = !resolved
  const surprise = hydrated || resolved || { ...DEMO_SURPRISE, id }
  const recipient = surprise.receiverName || 'Someone Special'

  const baseShortUrl = `${window.location.origin}${window.location.pathname}#/view/${id}`
  const sharePayload = hydrated
    ? { ...hydrated, cardPhotoBase64: portablePhoto || hydrated.cardPhotoBase64 }
    : resolved
  const compactShareUrl = sharePayload ? buildShareLink(sharePayload) : baseShortUrl
  const onLocalhost = isLocalhostOrigin(compactShareUrl)
  const shortenTarget = onLocalhost
    ? sharePayload
      ? buildShareLink(sharePayload, LIVE_PUBLIC_ORIGIN)
      : `${LIVE_PUBLIC_ORIGIN}#/view/${id}`
    : compactShareUrl

  const openQuery = (() => {
    const p = new URLSearchParams()
    const dVal = searchParams.get('d')
    const pVal = searchParams.get('p')
    if (dVal) p.set('d', dVal)
    if (pVal) p.set('p', pVal)
    const str = p.toString()
    return str ? `?${str}` : ''
  })()

  const [shortUrl, setShortUrl] = useState<string | null>(null)
  const [shortening, setShortening] = useState<boolean>(true)
  const [useFullLink, setUseFullLink] = useState<boolean>(false)

  useEffect(() => {
    let cancelled = false
    setShortening(true)
    shortenShareUrl(shortenTarget)
      .then((res) => {
        if (!cancelled) {
          setShortUrl(res)
          setShortening(false)
        }
      })
      .catch(() => {
        if (!cancelled) setShortening(false)
      })
    return () => {
      cancelled = true
    }
  }, [shortenTarget])

  const activeShareUrl = !useFullLink && shortUrl ? shortUrl : compactShareUrl
  const qrValue = activeShareUrl.length <= 1800 ? activeShareUrl : baseShortUrl

  const copyLink = async () => {
    await navigator.clipboard.writeText(activeShareUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2200)
  }

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    `🎂 Hey ${recipient}! I made an interactive 3D birthday surprise just for you (turn your sound on ✨): ${activeShareUrl}`
  )}`

  return (
    <div className="relative z-10 pt-24 pb-20 px-4 sm:px-6 max-w-2xl mx-auto space-y-6">
      <div className="glass-panel rounded-[2.5rem] p-6 sm:p-10 text-center space-y-6 shadow-2xl">
        <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-magical-500/15 border border-magical-400/30 text-magical-300 text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5" /> Draft Saved · Ready to Share Free
        </span>

        {isFallback && (
          <div className="rounded-2xl bg-amber-500/10 border border-amber-400/30 px-4 py-2.5 text-xs text-amber-200">
            This share link was created in another browser or truncated — showing our interactive preview fallback.{' '}
            <Link to="/create" className="underline font-bold">
              Create a fresh link →
            </Link>
          </div>
        )}

        <h1 className="text-3xl sm:text-4xl font-serif text-white">
          Make{' '}
          <span className="font-hand text-4xl sm:text-5xl text-gradient-wishprise font-bold">{recipient}</span>
          &apos;s Day Unforgettable!
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto">
          You&apos;ve crafted a one-of-a-kind 3D surprise. Copy your private link below and share it instantly on WhatsApp — 100% free forever.
        </p>

        {/* Theater Marquee Lightboard Frame */}
        <button
          type="button"
          onClick={() => setShowLivePreview(true)}
          className="w-full max-w-md mx-auto block rounded-3xl p-3 bg-gradient-to-br from-rose-500/30 via-amber-400/20 to-fuchsia-500/30 border-2 border-amber-300/40 shadow-[0_0_40px_rgba(244,63,94,0.22)] hover:scale-[1.01] transition-transform"
        >
          <div className="rounded-2xl bg-[#090612] border border-dashed border-amber-300/50 py-8 px-4 space-y-2 relative overflow-hidden">
            <p className="text-[10px] uppercase tracking-[0.25em] font-bold text-magical-300">SPECIAL BIRTHDAY SURPRISE</p>
            <p className="font-hand text-4xl sm:text-5xl text-white font-bold">{recipient}!</p>
            <p className="text-[11px] text-slate-400">Tap here to preview what they will experience</p>
          </div>
        </button>

        {/* Social Proof Line */}
        <p className="text-[11px] text-slate-300 flex items-center justify-center gap-2 flex-wrap">
          <span className="text-amber-400">★★★★★ 4.9/5</span>
          <span>·</span>
          <span>1,400+ Surprises Sent</span>
          <span>·</span>
          <span className="text-emerald-400">✓ 99.4% Loved It</span>
        </p>

        {/* Preview Banner */}
        <button
          type="button"
          onClick={() => setShowLivePreview(true)}
          className="w-full rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-3 flex items-center justify-between text-left transition-colors"
        >
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-fuchsia-600 to-pink-500 flex items-center justify-center text-white">
              <Eye className="w-4 h-4" />
            </span>
            <div>
              <p className="text-xs font-bold text-white">
                Preview 3D Experience{' '}
                <span className="ml-1 px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px]">Free Test</span>
              </p>
              <p className="text-[11px] text-slate-400">See candles, wheel &amp; music exactly as they&apos;ll see it</p>
            </div>
          </div>
          <span className="text-slate-400">›</span>
        </button>

        {/* Free Instant Link Card */}
        <div className="rounded-3xl bg-slate-950/70 border border-white/10 p-5 sm:p-6 space-y-5 text-left">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-magical-300">✨ UNLOCKED PRIVATE LINK</span>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[10px] font-bold">
              Instant Delivery
            </span>
          </div>

          <div className="space-y-1.5 text-xs border-b border-white/10 pb-4">
            <div className="flex justify-between text-slate-300">
              <span>Full 3D Interactive Surprise</span>
              <span className="text-emerald-300 font-bold">FREE</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>WhatsApp Share Link &amp; QR Code</span>
              <span className="text-emerald-300 font-bold">FREE</span>
            </div>
            <div className="flex justify-between items-baseline pt-2">
              <span className="font-bold text-white text-sm">Total Payable:</span>
              <span className="font-serif text-3xl font-bold text-emerald-300">$0</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="p-3 rounded-2xl bg-white shrink-0">
              <SafeQrBoundary fallbackValue={baseShortUrl}>
                <QRCodeSVG value={qrValue} size={112} level="L" />
              </SafeQrBoundary>
            </div>
            <div className="flex-1 w-full space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
                  {shortening ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-magical-300" />
                      <span className="text-slate-300">Creating short URL...</span>
                    </>
                  ) : shortUrl ? (
                    <>
                      <Link2 className="w-3.5 h-3.5" />
                      <span>Short URL Ready ({shortUrl.length} chars)</span>
                    </>
                  ) : (
                    <>
                      <Link2 className="w-3.5 h-3.5 text-amber-300" />
                      <span className="text-slate-300">Compact Direct Link ({compactShareUrl.length} chars)</span>
                    </>
                  )}
                </span>

                {shortUrl && (
                  <button
                    type="button"
                    onClick={() => setUseFullLink((v) => !v)}
                    className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/15 text-slate-200 transition-colors"
                  >
                    {useFullLink ? 'Use Short Link' : 'Show Direct Link'}
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 rounded-xl bg-slate-900 border border-white/15 p-1.5 pl-3">
                <input
                  type="text"
                  readOnly
                  value={activeShareUrl}
                  aria-label="Shareable surprise URL"
                  className="flex-1 bg-transparent text-xs font-mono text-white outline-none truncate"
                />
                <button
                  type="button"
                  onClick={copyLink}
                  className="px-3 py-2 rounded-lg bg-white text-slate-950 font-bold text-xs flex items-center gap-1 shrink-0"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-orange-500 to-fuchsia-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 hover:brightness-110"
                >
                  <Share2 className="w-3.5 h-3.5" /> Send on WhatsApp →
                </a>
                <Link
                  to={`/view/${id}${openQuery}`}
                  className="py-2.5 px-4 rounded-xl bg-white/10 text-white font-semibold text-xs flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Open
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* What's Inside Your Surprise */}
        <div className="space-y-3 text-left">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-bold uppercase tracking-wider text-slate-300">WHAT&apos;S INSIDE YOUR SURPRISE</span>
            <span className="text-emerald-300 font-semibold">All Included</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {[
              { icon: Cake, title: '3D Cake Cutting Ceremony', desc: 'Interactive mic/tap candles & confetti celebration' },
              { icon: Disc3, title: 'Custom Spin-the-Wheel', desc: 'Interactive luck wheel loaded with your promises' },
              { icon: Mail, title: 'Animated 3D Greeting Card', desc: 'Opens with their photo and heartfelt personal letter' },
              { icon: Music, title: 'Surprise Audio & Music', desc: 'Auto-plays celebration music & voice notes' },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl bg-slate-950/60 border border-white/10 p-3.5 flex items-start gap-3">
                <item.icon className="w-4 h-4 text-magical-300 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-white">{item.title}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <Link to="/create" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white">
          <Wand2 className="w-3.5 h-3.5" /> Create Another Surprise
        </Link>
      </div>

      {/* Preview Prompt Modal */}
      {showPrompt && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel rounded-3xl p-6 max-w-sm w-full text-center space-y-4 relative animate-fade-in">
            <button
              type="button"
              onClick={() => setShowPrompt(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
              aria-label="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="w-11 h-11 rounded-full bg-fuchsia-500/20 border border-fuchsia-400/30 mx-auto flex items-center justify-center text-fuchsia-300">
              <Eye className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-xl text-white">Preview your surprise</h3>
            <p className="text-xs text-slate-300">
              See the experience you&apos;ve created for <strong className="text-white">{recipient}</strong> right now!
            </p>
            <button
              type="button"
              onClick={() => {
                setShowPrompt(false)
                setShowLivePreview(true)
              }}
              className="w-full py-3 rounded-full bg-gradient-to-r from-fuchsia-600 to-rose-500 text-white font-bold text-xs flex items-center justify-center gap-1.5"
            >
              <Eye className="w-3.5 h-3.5" /> Preview my surprise
            </button>
          </div>
        </div>
      )}

      {/* Fullscreen Preview */}
      {showLivePreview && (
        <div className="fixed inset-0 z-[100] bg-slate-950 flex flex-col">
          <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-white/10 bg-slate-950/90">
            <span className="text-xs font-bold uppercase tracking-widest text-rose-300">3D Surprise Preview</span>
            <button
              type="button"
              onClick={() => setShowLivePreview(false)}
              className="p-2 rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">
            <ReceiverExperience surprise={surprise} isPreview />
          </div>
        </div>
      )}
    </div>
  )
}
