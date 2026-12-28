import { useEffect, useRef, useState } from 'react'
import { Sparkles } from 'lucide-react'

interface ScratchCardProps {
  senderName: string
  stepImpactLabel: string
  impactMessage: string
  scratchInstruction: string
  unlockHint: string
  buildCta: string
  onProceed: () => void
}

export function ScratchCard({
  senderName,
  stepImpactLabel,
  impactMessage,
  scratchInstruction,
  unlockHint,
  buildCta,
  onProceed,
}: ScratchCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [scratchedPct, setScratchedPct] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const isDrawingRef = useRef(false)
  const unlocked = senderName.trim().length > 0

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = containerRef.current
    if (!canvas || !wrap) return

    const drawFoil = () => {
      const rect = wrap.getBoundingClientRect()
      const w = Math.max(260, Math.round(rect.width))
      const h = Math.max(115, Math.round(rect.height))
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const grad = ctx.createLinearGradient(0, 0, w, h)
      grad.addColorStop(0, '#fde68a')
      grad.addColorStop(0.35, '#f59e0b')
      grad.addColorStop(0.7, '#fbbf24')
      grad.addColorStop(1, '#d97706')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, w, h)

      // Shimmer speckles
      for (let i = 0; i < 36; i++) {
        ctx.fillStyle = 'rgba(255,255,255,0.45)'
        ctx.beginPath()
        ctx.arc(Math.random() * w, Math.random() * h, Math.random() * 2.2, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.fillStyle = 'rgba(69, 26, 3, 0.85)'
      ctx.font = 'bold 16px Inter, sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(unlocked ? '✨ Scratch Me ✨' : '🔒 Type Your Name First', w / 2, h / 2)
    }

    if (!revealed) drawFoil()
    const obs = new ResizeObserver(() => {
      if (!revealed) drawFoil()
    })
    obs.observe(wrap)
    return () => obs.disconnect()
  }, [unlocked, revealed])

  const scratchAt = (clientX: number, clientY: number) => {
    if (!unlocked || revealed) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const rect = canvas.getBoundingClientRect()
    const x = ((clientX - rect.left) / rect.width) * canvas.width
    const y = ((clientY - rect.top) / rect.height) * canvas.height

    ctx.globalCompositeOperation = 'destination-out'
    ctx.beginPath()
    ctx.arc(x, y, 22, 0, Math.PI * 2)
    ctx.fill()

    // Estimate cleared ratio efficiently
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data
    let transparent = 0
    for (let i = 3; i < data.length; i += 32) {
      if (data[i] === 0) transparent++
    }
    const totalSampled = data.length / 32
    const pct = Math.round((transparent / totalSampled) * 100)
    setScratchedPct(pct)
    if (pct >= 38) setRevealed(true)
  }

  return (
    <div className="space-y-2.5 w-full">
      <div
        ref={containerRef}
        className={`relative rounded-2xl border overflow-hidden min-h-[122px] p-4 flex flex-col justify-center items-center text-center transition-all ${
          unlocked ? 'border-amber-400/40 bg-slate-900/80 shadow-[0_0_25px_rgba(251,191,36,0.16)]' : 'border-white/10 bg-slate-900/50 opacity-75'
        }`}
      >
        <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-amber-300 mb-1 flex items-center gap-1">
          <Sparkles className="w-3 h-3" /> {stepImpactLabel}
        </p>
        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-md">{impactMessage}</p>

        {revealed && (
          <button
            type="button"
            onClick={onProceed}
            className="mt-3 px-4 py-1.5 rounded-full bg-gradient-to-r from-fuchsia-500 to-amber-500 text-white text-xs font-bold shadow-lg hover:brightness-110 transition-all animate-fade-in"
          >
            {buildCta}
          </button>
        )}

        {!revealed && (
          <canvas
            ref={canvasRef}
            onPointerDown={(e) => {
              if (!unlocked) return
              isDrawingRef.current = true
              scratchAt(e.clientX, e.clientY)
            }}
            onPointerMove={(e) => {
              if (isDrawingRef.current) scratchAt(e.clientX, e.clientY)
            }}
            onPointerUp={() => {
              isDrawingRef.current = false
            }}
            onPointerLeave={() => {
              isDrawingRef.current = false
            }}
            className={`absolute inset-0 w-full h-full touch-none ${unlocked ? 'cursor-crosshair' : 'cursor-not-allowed'}`}
          />
        )}
      </div>

      <div className="flex items-center justify-between text-[11px] px-1">
        <span className={unlocked ? 'text-amber-300 animate-pulse' : 'text-slate-400'}>
          {revealed ? '🎉 Unlocked!' : unlocked ? `${scratchInstruction} (${scratchedPct}%)` : unlockHint}
        </span>
        {unlocked && !revealed && (
          <button type="button" onClick={() => setRevealed(true)} className="text-magical-300 hover:underline font-medium">
            Quick Reveal →
          </button>
        )}
      </div>
    </div>
  )
}
