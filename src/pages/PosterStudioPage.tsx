import { useEffect, useRef, useState } from 'react'
import { Download, Sparkles, Upload, Palette, RefreshCw } from 'lucide-react'

interface PosterTemplate {
  id: string
  name: string
  badge: string
  bg: string
  bg2: string
  text: string
  accent: string
  muted: string
}

const TEMPLATES: PosterTemplate[] = [
  { id: 'minimal', name: 'Minimal Elegance', badge: 'TRENDING', bg: '#f8fafc', bg2: '#e2e8f0', text: '#0f172a', accent: '#6366f1', muted: '#475569' },
  { id: 'gold', name: 'Luxury Gold', badge: 'MOST LOVED', bg: '#160f24', bg2: '#090611', text: '#fef3c7', accent: '#fbbf24', muted: '#cbd5e1' },
  { id: 'fun', name: 'Cute & Fun', badge: 'NEW', bg: '#fff1f2', bg2: '#fce7f3', text: '#831843', accent: '#ec4899', muted: '#9d174d' },
  { id: 'romantic', name: 'Romantic', badge: 'CLASSIC', bg: '#3b0a18', bg2: '#1a040b', text: '#ffe4e6', accent: '#fb7185', muted: '#fecdd3' },
  { id: 'dark', name: 'Dark Studio', badge: 'PRO', bg: '#090d16', bg2: '#1e1b4b', text: '#ffffff', accent: '#a855f7', muted: '#94a3b8' },
  { id: 'celestial', name: 'Celestial Cyan', badge: 'COSMIC', bg: '#041224', bg2: '#0f172a', text: '#e0f2fe', accent: '#38bdf8', muted: '#94a3b8' },
]

export function PosterStudioPage() {
  const [tpl, setTpl] = useState<PosterTemplate>(TEMPLATES[1])
  const [headline, setHeadline] = useState('Happy Birthday')
  const [recipient, setRecipient] = useState('Sarah')
  const [message, setMessage] = useState('Wishing you a universe of happiness, today and always.')
  const [aspect, setAspect] = useState<'1:1' | '4:5' | '9:16'>('4:5')
  const [align, setAlign] = useState<'left' | 'center' | 'right'>('center')
  const [fontSize, setFontSize] = useState(110)
  const [photoSrc, setPhotoSrc] = useState<string>('')
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const dims = aspect === '1:1' ? { w: 1080, h: 1080 } : aspect === '4:5' ? { w: 1080, h: 1350 } : { w: 1080, h: 1920 }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.width = dims.w
    canvas.height = dims.h
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const renderPoster = (img?: HTMLImageElement) => {
      const grad = ctx.createLinearGradient(0, 0, dims.w, dims.h)
      grad.addColorStop(0, tpl.bg)
      grad.addColorStop(1, tpl.bg2)
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, dims.w, dims.h)

      // Ambient glow orb
      const rad = ctx.createRadialGradient(dims.w * 0.5, dims.h * 0.35, 40, dims.w * 0.5, dims.h * 0.35, dims.w * 0.6)
      rad.addColorStop(0, `${tpl.accent}33`)
      rad.addColorStop(1, 'transparent')
      ctx.fillStyle = rad
      ctx.fillRect(0, 0, dims.w, dims.h)

      // Border frame
      ctx.strokeStyle = `${tpl.accent}55`
      ctx.lineWidth = 4
      ctx.strokeRect(48, 48, dims.w - 96, dims.h - 96)

      // Optional photo
      let textStartY = dims.h * 0.36
      if (img) {
        const boxW = dims.w - 220
        const boxH = dims.h * 0.38
        const bx = 110
        const by = 130
        ctx.save()
        ctx.beginPath()
        ctx.roundRect(bx, by, boxW, boxH, 32)
        ctx.clip()
        const scale = Math.max(boxW / img.width, boxH / img.height)
        const dw = img.width * scale
        const dh = img.height * scale
        ctx.drawImage(img, bx + (boxW - dw) / 2, by + (boxH - dh) / 2, dw, dh)
        ctx.restore()
        ctx.strokeStyle = tpl.accent
        ctx.lineWidth = 4
        ctx.beginPath()
        ctx.roundRect(bx, by, boxW, boxH, 32)
        ctx.stroke()
        textStartY = by + boxH + 110
      }

      ctx.textAlign = align
      const anchorX = align === 'left' ? 105 : align === 'right' ? dims.w - 105 : dims.w / 2

      // Badge
      ctx.fillStyle = tpl.accent
      ctx.font = '700 24px Inter, sans-serif'
      ctx.fillText('WISHPRISE ✨ POSTER STUDIO', anchorX, textStartY - 60)

      // Headline
      ctx.fillStyle = tpl.text
      ctx.font = `700 ${fontSize}px "Playfair Display", Georgia, serif`
      ctx.fillText(headline, anchorX, textStartY + 30)

      // Recipient script
      ctx.fillStyle = tpl.accent
      ctx.font = `700 ${Math.round(fontSize * 0.95)}px "Dancing Script", Georgia, serif`
      ctx.fillText(recipient || 'Friend', anchorX, textStartY + fontSize * 1.15)

      // Wrapped message
      ctx.fillStyle = tpl.muted
      ctx.font = '400 34px Inter, sans-serif'
      const words = message.split(' ')
      const maxW = dims.w - 220
      let line = ''
      let y = textStartY + fontSize * 1.9
      for (const word of words) {
        const test = line ? `${line} ${word}` : word
        if (ctx.measureText(test).width > maxW) {
          ctx.fillText(line, anchorX, y)
          line = word
          y += 48
        } else {
          line = test
        }
      }
      if (line) ctx.fillText(line, anchorX, y)

      // Footer mark
      ctx.fillStyle = `${tpl.text}88`
      ctx.font = '600 20px Inter, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('CRAFTED WITH WISHPRISE STUDIO', dims.w / 2, dims.h - 85)
    }

    if (photoSrc) {
      const img = new Image()
      img.onload = () => renderPoster(img)
      img.src = photoSrc
    } else {
      renderPoster()
    }
  }, [tpl, headline, recipient, message, aspect, align, fontSize, photoSrc, dims.w, dims.h])

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setPhotoSrc((reader.result as string) || '')
    reader.readAsDataURL(file)
  }

  const handleDownload = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = `wishprise-poster-${recipient || 'birthday'}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  return (
    <div className="relative z-10 pt-28 pb-20 px-4 sm:px-6 max-w-6xl mx-auto space-y-10">
      <div className="text-center space-y-3">
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-magical-500/15 border border-magical-400/30 text-magical-300 text-xs font-bold">
          <Palette className="w-3.5 h-3.5" /> Wishprise Studio 🎨
        </span>
        <h1 className="text-4xl sm:text-5xl font-serif font-bold text-white">
          Design Stunning Birthday{' '}
          <span className="bg-gradient-to-r from-fuchsia-400 to-amber-300 bg-clip-text text-transparent">
            Posters in Seconds
          </span>
        </h1>
      </div>

      {/* Template Gallery */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {TEMPLATES.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTpl(t)}
            className={`rounded-2xl p-4 text-left border transition-all relative overflow-hidden ${
              tpl.id === t.id ? 'border-fuchsia-400 ring-2 ring-fuchsia-500/40 scale-[1.02]' : 'border-white/10 hover:border-white/30'
            }`}
            style={{ background: `linear-gradient(155deg, ${t.bg}, ${t.bg2})`, color: t.text }}
          >
            <span className="inline-block px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-white/90 text-slate-900 mb-3">
              {t.badge}
            </span>
            <p className="font-serif font-bold text-sm">{t.name}</p>
            <p className="text-[10px] opacity-75 mt-0.5">Click to apply</p>
          </button>
        ))}
      </div>

      {/* Studio Editor + Live HD Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 glass-panel rounded-3xl p-6 space-y-5">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-300">Upload Photo (Optional)</label>
            <label className="flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl border-2 border-dashed border-white/15 hover:border-fuchsia-400/50 cursor-pointer text-xs text-slate-300 bg-slate-950/50">
              <Upload className="w-4 h-4 text-magical-300" />
              <span>{photoSrc ? 'Change Photo' : 'Choose Image (JPG/PNG/WebP)'}</span>
              <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
            </label>
            {photoSrc && (
              <button type="button" onClick={() => setPhotoSrc('')} className="text-[11px] text-rose-300 underline">
                Remove photo
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[11px] text-slate-400">Headline</label>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="w-full bg-slate-950/70 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] text-slate-400">Name</label>
              <input
                type="text"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                className="w-full bg-slate-950/70 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] text-slate-400">Heartfelt Message</label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full bg-slate-950/70 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[11px] text-slate-400">Page Size</label>
              <div className="flex gap-1.5">
                {(['1:1', '4:5', '9:16'] as const).map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => setAspect(a)}
                    className={`flex-1 py-2 rounded-lg text-xs font-bold border ${
                      aspect === a ? 'bg-magical-500/20 border-magical-400 text-white' : 'bg-white/5 border-white/10 text-slate-400'
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] text-slate-400">Text Align</label>
              <div className="flex gap-1.5">
                {(['left', 'center', 'right'] as const).map((al) => (
                  <button
                    key={al}
                    type="button"
                    onClick={() => setAlign(al)}
                    className={`flex-1 py-2 rounded-lg text-xs font-bold border uppercase ${
                      align === al ? 'bg-magical-500/20 border-magical-400 text-white' : 'bg-white/5 border-white/10 text-slate-400'
                    }`}
                  >
                    {al[0]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-[11px] text-slate-400">
              <span>Font Size</span>
              <span>{fontSize}px</span>
            </div>
            <input
              type="range"
              min={60}
              max={160}
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="w-full accent-fuchsia-500"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                const idx = TEMPLATES.findIndex((x) => x.id === tpl.id)
                setTpl(TEMPLATES[(idx + 1) % TEMPLATES.length])
              }}
              className="px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Next Style
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="flex-1 py-3 px-5 rounded-xl bg-gradient-to-r from-fuchsia-600 to-amber-500 text-white font-bold text-sm shadow-glow hover:brightness-110 flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" /> Download HD PNG
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 glass-panel rounded-3xl p-5 flex flex-col items-center justify-center">
          <canvas
            ref={canvasRef}
            className="max-h-[540px] w-auto max-w-full rounded-2xl shadow-2xl border border-white/10"
          />
          <p className="text-[11px] text-slate-400 mt-3 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Rendered at full {dims.w}×{dims.h}px HD resolution
          </p>
        </div>
      </div>
    </div>
  )
}
