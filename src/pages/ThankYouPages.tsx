import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Check, Copy, Heart, Sparkles } from 'lucide-react'
import { CakeSlice3D } from '../components/three/CakeSlice3D'
import { CAKE_FLAVOR_META } from '../constants/cake'
import { CakeFlavor } from '../types/surprise'
import { createId, resolveSurprise, resolveThankYou, saveThankYou } from '../utils/storageService'
import { audioEngine } from '../utils/audioEngine'
import confetti from 'canvas-confetti'

export function ThankYouSendPage() {
  const { id = 'demo' } = useParams()
  const [searchParams] = useSearchParams()
  const surprise = resolveSurprise(id, searchParams)

  const [step, setStep] = useState(0)
  const [message, setMessage] = useState('Thank you so much for this unforgettable 3D birthday surprise! 💖')
  const [cakeFlavor, setCakeFlavor] = useState<CakeFlavor>(surprise?.cakeFlavor || 'strawberry')
  const [candleWish, setCandleWish] = useState('Wishing you endless joy and magic back!')
  const [replyLink, setReplyLink] = useState('')
  const [copied, setCopied] = useState(false)

  const sender = surprise?.senderName || 'Alex'
  const receiver = surprise?.receiverName || 'Jamie'

  const handleSend = () => {
    const link = saveThankYou({
      id: createId('ty'),
      surpriseId: id,
      senderName: sender,
      receiverName: receiver,
      message,
      candleWish,
      cakeFlavor,
      voiceMessageUrl: '',
      createdAt: Date.now(),
    })
    setReplyLink(link)
    audioEngine.playConfettiBurst()
    confetti({ particleCount: 70, spread: 70 })
  }

  if (replyLink) {
    return (
      <div className="relative z-10 pt-28 pb-20 px-4 max-w-lg mx-auto">
        <div className="glass-panel rounded-[2.5rem] p-8 text-center space-y-5">
          <Sparkles className="w-10 h-10 text-amber-300 mx-auto" />
          <h1 className="text-3xl font-serif text-white">Thank You Sent!</h1>
          <p className="text-sm font-serif italic text-slate-300">{sender} is going to feel so loved.</p>
          <div className="flex items-center gap-2 rounded-xl bg-slate-950/70 border border-white/10 p-2 pl-3">
            <input readOnly value={replyLink} className="flex-1 bg-transparent text-xs font-mono text-slate-300 truncate outline-none" />
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(replyLink)
                setCopied(true)
                setTimeout(() => setCopied(false), 2000)
              }}
              className="px-3 py-2 rounded-lg bg-white text-slate-950 text-xs font-bold flex items-center gap-1"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <div className="flex gap-3 justify-center pt-2">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`🍰 Hey ${sender}! I sent you a 3D Thank-You cake slice: ${replyLink}`)}`}
              target="_blank"
              rel="noreferrer"
              className="px-5 py-2.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-bold"
            >
              Share on WhatsApp
            </a>
            <Link to="/" className="px-5 py-2.5 rounded-full bg-white/10 text-white text-xs font-semibold">
              Back to Home 🎁
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative z-10 pt-24 pb-20 px-4 max-w-xl mx-auto space-y-6">
      <div className="glass-panel rounded-2xl p-4 flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-widest text-magical-300">Thank You Progress</span>
        <span className="text-xs font-serif italic text-slate-300">Step {step + 1} of 3</span>
      </div>

      <div className="glass-panel rounded-[2.5rem] p-6 sm:p-8 space-y-6 text-center">
        <h1 className="text-3xl sm:text-4xl font-serif text-white">
          Thank <span className="font-hand text-4xl sm:text-5xl text-magical-300">{sender}</span>
        </h1>
        <p className="text-xs font-serif italic text-slate-400">&ldquo;Every great gesture deserves a sweet thank you.&rdquo;</p>

        {step === 0 && (
          <div className="space-y-4 text-left">
            <label className="text-xs font-bold text-slate-300">Your Thank-You Message (From {receiver})</label>
            <textarea
              rows={4}
              maxLength={300}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-2xl bg-slate-950/70 border border-white/10 p-4 font-hand text-2xl text-white resize-none"
            />
            <div className="flex gap-2">
              {['💖', '✨', '🎂', '🌸'].map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setMessage((m) => `${m} ${em}`)}
                  className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10"
                >
                  {em}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div className="h-60 rounded-3xl bg-slate-950/60 border border-white/10 overflow-hidden">
              <CakeSlice3D flavor={cakeFlavor} candleLit />
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {(['strawberry', 'chocolate', 'vanilla', 'red_velvet', 'caramel'] as CakeFlavor[]).map((fl) => (
                <button
                  key={fl}
                  type="button"
                  onClick={() => setCakeFlavor(fl)}
                  className={`py-2 px-2 rounded-xl border text-[11px] font-bold ${
                    cakeFlavor === fl ? 'bg-fuchsia-500/20 border-fuchsia-400 text-white' : 'bg-white/5 border-white/10 text-slate-300'
                  }`}
                >
                  {CAKE_FLAVOR_META[fl].label.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4 text-left">
            <label className="text-xs font-bold text-amber-200 block">🕯️ Make a candle wish for {sender}</label>
            <input
              type="text"
              value={candleWish}
              onChange={(e) => setCandleWish(e.target.value)}
              className="w-full rounded-xl bg-slate-950/70 border border-white/10 px-4 py-3 font-hand text-xl text-white"
            />
            <div className="rounded-2xl bg-slate-900/70 border border-white/10 p-4 space-y-2 text-xs">
              <p className="text-slate-400">Preview for {sender}:</p>
              <p className="font-hand text-xl text-white">“{message}”</p>
              <p className="text-amber-300">🕯️ {candleWish}</p>
            </div>
          </div>
        )}

        <div className="flex justify-between pt-4 border-t border-white/10">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => s - 1)}
            className="px-5 py-2.5 rounded-full bg-white/5 text-xs font-semibold text-slate-300 disabled:opacity-30"
          >
            Back
          </button>
          {step < 2 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="px-6 py-2.5 rounded-full bg-gradient-to-r from-fuchsia-600 to-purple-600 text-white text-xs font-bold"
            >
              Continue →
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSend}
              className="px-6 py-2.5 rounded-full bg-gradient-to-r from-pink-500 to-amber-500 text-white text-xs font-bold flex items-center gap-1.5"
            >
              <Heart className="w-3.5 h-3.5" /> Create Free Thank-You Link
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export function ThankYouReceivedPage() {
  const { id = 'demo-123' } = useParams()
  const [searchParams] = useSearchParams()
  const ty = resolveThankYou(id, searchParams)
  const [lit, setLit] = useState(true)

  if (!ty) {
    return (
      <div className="relative z-10 pt-32 text-center px-4 space-y-4">
        <h1 className="text-3xl font-serif text-white">Thank You Note Not Found</h1>
        <Link to="/" className="inline-block px-6 py-3 rounded-full bg-white/10 text-white text-xs font-bold">
          Return Home
        </Link>
      </div>
    )
  }

  return (
    <div className="relative z-10 pt-24 pb-20 px-4 max-w-xl mx-auto">
      <div className="glass-panel rounded-[2.5rem] p-7 sm:p-10 text-center space-y-6">
        <p className="text-xs uppercase tracking-[0.2em] font-bold text-amber-300">A Sweet Thank You For {ty.senderName}</p>
        <h1 className="text-3xl sm:text-4xl font-serif text-white">
          From <span className="font-hand text-4xl sm:text-5xl text-magical-300">{ty.receiverName}</span>
        </h1>

        <div className="h-64 rounded-3xl bg-slate-950/60 border border-white/10 overflow-hidden">
          <CakeSlice3D flavor={ty.cakeFlavor} candleLit={lit} />
        </div>

        {lit ? (
          <button
            type="button"
            onClick={() => {
              setLit(false)
              audioEngine.playConfettiBurst()
              confetti({ particleCount: 70, spread: 70 })
            }}
            className="px-7 py-3 rounded-full bg-gradient-to-r from-amber-500 to-rose-500 text-white text-xs font-bold shadow-glow"
          >
            Blow Out Candle to Reveal Wish 🕯️
          </button>
        ) : (
          <div className="rounded-2xl bg-amber-500/15 border border-amber-400/35 p-4 text-sm text-amber-100 animate-fade-in">
            🕯️ Candle Wish: “{ty.candleWish}”
          </div>
        )}

        <blockquote className="font-hand text-2xl sm:text-3xl text-white leading-relaxed">“{ty.message}”</blockquote>

        <Link to="/create" className="inline-block px-6 py-3 rounded-full bg-white/10 hover:bg-white/15 text-white text-xs font-bold">
          Create Another 3D Surprise ✨
        </Link>
      </div>
    </div>
  )
}
