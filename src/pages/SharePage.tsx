import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { Check, Copy, ExternalLink, Share2, Sparkles, Wand2 } from 'lucide-react'
import { buildShareLink, resolveSurprise } from '../utils/storageService'

export function SharePage() {
  const { id = 'demo' } = useParams()
  const [searchParams] = useSearchParams()
  const [copied, setCopied] = useState(false)

  const surprise = resolveSurprise(id, searchParams)
  const shareUrl = surprise
    ? buildShareLink(surprise)
    : `${window.location.origin}${window.location.pathname}#/view/${id}`

  const copyLink = async () => {
    await navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2200)
  }

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    `🎂 Hey ${surprise?.receiverName || ''}! I made an interactive 3D birthday surprise just for you (turn your sound on ✨): ${shareUrl}`
  )}`

  return (
    <div className="relative z-10 pt-28 pb-20 px-4 sm:px-6 max-w-2xl mx-auto">
      <div className="glass-panel rounded-[2.5rem] p-6 sm:p-10 text-center space-y-6 shadow-2xl">
        <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5" /> 100% Free &amp; Unlocked Forever
        </span>

        <h1 className="text-3xl sm:text-4xl font-serif text-white">
          Your Surprise for <span className="font-hand text-4xl sm:text-5xl text-magical-300">{surprise?.receiverName || 'Someone Special'}</span> is Live!
        </h1>
        <p className="text-sm text-slate-300">
          Share this private 3D link on WhatsApp, Instagram, or iMessage — works on every phone and computer with zero login.
        </p>

        {/* QR Code */}
        <div className="mx-auto w-fit p-4 rounded-3xl bg-white shadow-xl">
          <QRCodeSVG value={shareUrl} size={156} level="M" />
        </div>

        {/* Copy Box */}
        <div className="flex items-center gap-2 rounded-2xl bg-slate-950/80 border border-white/15 p-2 pl-4">
          <input
            type="text"
            readOnly
            value={shareUrl}
            className="flex-1 bg-transparent text-xs font-mono text-slate-300 outline-none truncate"
          />
          <button
            type="button"
            onClick={copyLink}
            className="px-4 py-2.5 rounded-xl bg-white text-slate-950 font-bold text-xs flex items-center gap-1.5 hover:bg-slate-200 shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied!' : 'Copy Link'}</span>
          </button>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            className="px-6 py-3 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 font-bold text-xs flex items-center gap-2 hover:bg-emerald-500/30"
          >
            <Share2 className="w-4 h-4" /> Send on WhatsApp
          </a>
          <Link
            to={`/view/${id}${searchParams.get('d') ? `?d=${searchParams.get('d')}` : ''}`}
            className="px-6 py-3 rounded-full bg-gradient-to-r from-fuchsia-600 to-purple-600 text-white font-bold text-xs flex items-center gap-2 shadow-glow"
          >
            <ExternalLink className="w-4 h-4" /> Open Surprise Now
          </Link>
          <Link
            to="/create"
            className="px-6 py-3 rounded-full bg-white/10 text-white font-semibold text-xs flex items-center gap-2"
          >
            <Wand2 className="w-4 h-4" /> Create Another
          </Link>
        </div>
      </div>
    </div>
  )
}
