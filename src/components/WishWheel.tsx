import { useEffect, useMemo, useRef, useState } from 'react'
import { RotateCw, Sparkles } from 'lucide-react'
import { audioEngine } from '../utils/audioEngine'

interface WishWheelProps {
  options: string[]
  onWin: (winner: string) => void
  onNext: () => void
}

const SLICE_PALETTES = [
  { light: '#ff5ea3', dark: '#be185d' },
  { light: '#b779ff', dark: '#6d28d9' },
  { light: '#38bdf8', dark: '#0369a1' },
  { light: '#fbbf24', dark: '#b45309' },
  { light: '#34d399', dark: '#047857' },
  { light: '#fb7185', dark: '#be123c' },
]

function splitSliceLines(text: string): [string, string] {
  const clean = text.trim()
  if (clean.length <= 14) return [clean, '']
  const words = clean.split(/\s+/)
  let line1 = ''
  let line2 = ''
  for (const w of words) {
    if ((line1 + ' ' + w).trim().length <= 13 && !line2) {
      line1 = (line1 + ' ' + w).trim()
    } else {
      line2 = (line2 + ' ' + w).trim()
    }
  }
  if (!line1) {
    line1 = clean.slice(0, 12)
    line2 = clean.slice(12, 23)
  }
  if (line2.length > 13) line2 = line2.slice(0, 12) + '…'
  return [line1, line2]
}

export function WishWheel({ options, onWin, onNext }: WishWheelProps) {
  const slices = useMemo(
    () => (options.length >= 2 ? options : ['A big warm hug 🫂', 'Dinner is on me 🍕', 'Movie night 🎬', 'Coffee date ☕', 'One wish ✨', 'Love ❤️']),
    [options]
  )
  const sliceDeg = 360 / slices.length

  const [rotation, setRotation] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [winnerIdx, setWinnerIdx] = useState<number | null>(null)
  const [clapperDeg, setClapperDeg] = useState(0)
  const [speedFactor, setSpeedFactor] = useState(0)
  const [bulbPhase, setBulbPhase] = useState(0)

  const rotRef = useRef(0)
  const rafRef = useRef<number | null>(null)
  const clapperTimeoutRef = useRef<number | null>(null)
  const lastSliceCrossedRef = useRef(-1)

  // Animated chasing rim bulbs
  useEffect(() => {
    const interval = window.setInterval(
      () => setBulbPhase((p) => (p + 1) % 18),
      spinning ? 85 : winnerIdx !== null ? 160 : 420
    )
    return () => clearInterval(interval)
  }, [spinning, winnerIdx])

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      if (clapperTimeoutRef.current) clearTimeout(clapperTimeoutRef.current)
    }
  }, [])

  const triggerClapperKick = (velocityNorm: number) => {
    const kick = -Math.min(28, 12 + velocityNorm * 18)
    setClapperDeg(kick)
    if (clapperTimeoutRef.current) clearTimeout(clapperTimeoutRef.current)
    clapperTimeoutRef.current = window.setTimeout(() => setClapperDeg(0), 65)
  }

  const spin = () => {
    if (spinning) return
    audioEngine.ensureContext()
    setSpinning(true)
    setWinnerIdx(null)

    const picked = Math.floor(Math.random() * slices.length)
    const startRot = rotRef.current
    const currentMod = ((startRot % 360) + 360) % 360
    const targetSliceCenter = (360 - picked * sliceDeg - sliceDeg / 2 + 360) % 360
    const deltaToTarget = (targetSliceCenter - currentMod + 360) % 360
    const extraSpins = 360 * 6
    const totalDelta = extraSpins + deltaToTarget
    const endRot = startRot + totalDelta

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) {
      rotRef.current = endRot
      setRotation(endRot)
      setSpinning(false)
      setWinnerIdx(picked)
      onWin(slices[picked])
      return
    }

    const duration = 4300
    const t0 = performance.now()
    lastSliceCrossedRef.current = Math.floor(startRot / sliceDeg)

    const frame = (now: number) => {
      const elapsed = now - t0
      const t = Math.min(1, elapsed / duration)
      // Quintic ease-out with subtle elastic settle at the final 4%
      const easeOut = 1 - Math.pow(1 - t, 4.6)
      const wobble = t > 0.94 ? Math.sin(((t - 0.94) / 0.06) * Math.PI) * 1.4 * (1 - t) * 16 : 0
      const current = startRot + totalDelta * easeOut + wobble

      const velocityNorm = Math.max(0, Math.pow(1 - t, 3.4))
      setSpeedFactor(velocityNorm)
      rotRef.current = current
      setRotation(current)

      const sliceCrossed = Math.floor(current / sliceDeg)
      if (sliceCrossed !== lastSliceCrossedRef.current) {
        lastSliceCrossedRef.current = sliceCrossed
        audioEngine.playTick()
        triggerClapperKick(velocityNorm)
      }

      if (t < 1) {
        rafRef.current = requestAnimationFrame(frame)
      } else {
        rotRef.current = endRot
        setRotation(endRot)
        setSpeedFactor(0)
        setClapperDeg(0)
        setSpinning(false)
        setWinnerIdx(picked)
        onWin(slices[picked])
      }
    }

    rafRef.current = requestAnimationFrame(frame)
  }

  const bulbs = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => {
        const a = (i / 18) * Math.PI * 2 - Math.PI / 2
        return {
          x: 125 + 111 * Math.cos(a),
          y: 125 + 111 * Math.sin(a),
          i,
        }
      }),
    []
  )

  return (
    <div className="space-y-6">
      {/* Wheel Stage */}
      <div className="relative w-72 h-72 sm:w-80 sm:h-80 mx-auto flex items-center justify-center select-none">
        {/* Ambient Rotating Conic Aura */}
        <div
          className="absolute inset-0 rounded-full blur-2xl transition-opacity duration-500 pointer-events-none"
          style={{
            opacity: spinning ? 0.85 : winnerIdx !== null ? 0.75 : 0.45,
            background:
              'conic-gradient(from 0deg, rgba(236,72,153,0.45), rgba(168,85,247,0.45), rgba(56,189,248,0.45), rgba(251,191,36,0.45), rgba(236,72,153,0.45))',
            animation: 'spin 8s linear infinite',
          }}
        />

        {/* High-Speed Motion-Blur Streak Ring */}
        <div
          className="absolute inset-2 rounded-full pointer-events-none transition-opacity duration-200"
          style={{
            opacity: speedFactor * 0.75,
            border: '2px dashed rgba(253, 224, 71, 0.7)',
            transform: `rotate(${rotation * 1.6}deg) scale(${1 + speedFactor * 0.04})`,
          }}
        />

        {/* Spring-Loaded Hinged Pointer Clapper */}
        <div
          className="absolute -top-3 left-1/2 z-30 pointer-events-none"
          style={{
            transform: `translateX(-50%) rotate(${clapperDeg}deg)`,
            transformOrigin: '50% 10px',
            transition: clapperDeg === 0 ? 'transform 110ms cubic-bezier(0.34, 1.56, 0.64, 1)' : 'none',
          }}
        >
          <svg width="34" height="44" viewBox="0 0 34 44" className="drop-shadow-[0_4px_12px_rgba(251,191,36,0.75)]">
            <defs>
              <linearGradient id="ptr-gold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="50%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#b45309" />
              </linearGradient>
            </defs>
            <circle cx="17" cy="10" r="8" fill="url(#ptr-gold)" stroke="#ffffff" strokeWidth="1.5" />
            <path d="M9 12 L25 12 L17 40 Z" fill="url(#ptr-gold)" stroke="#fffbeb" strokeWidth="1.4" strokeLinejoin="round" />
            <circle cx="17" cy="10" r="3" fill="#7c2d12" />
          </svg>
        </div>

        {/* Main SVG Wheel */}
        <svg viewBox="0 0 250 250" className="w-full h-full relative z-10 drop-shadow-[0_18px_45px_rgba(0,0,0,0.65)]">
          <defs>
            <linearGradient id="bezel-gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="30%" stopColor="#d97706" />
              <stop offset="65%" stopColor="#fef3c7" />
              <stop offset="100%" stopColor="#92400e" />
            </linearGradient>
            {slices.map((_, i) => {
              const pal = SLICE_PALETTES[i % SLICE_PALETTES.length]
              return (
                <radialGradient key={i} id={`slice-grad-${i}`} cx="50%" cy="50%" r="65%">
                  <stop offset="15%" stopColor={pal.light} />
                  <stop offset="100%" stopColor={pal.dark} />
                </radialGradient>
              )
            })}
          </defs>

          {/* Outer Bezel */}
          <circle cx="125" cy="125" r="118" fill="#090612" stroke="url(#bezel-gold)" strokeWidth="6" />
          <circle cx="125" cy="125" r="103" fill="#0f172a" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />

          {/* Chasing Marquee Bulbs */}
          {bulbs.map(({ x, y, i }) => {
            const lit = winnerIdx !== null ? i % 2 === bulbPhase % 2 : i === bulbPhase || i === (bulbPhase + 9) % 18 || i % 3 === bulbPhase % 3
            return (
              <g key={i}>
                <circle
                  cx={x}
                  cy={y}
                  r={lit ? 4.2 : 2.8}
                  fill={i % 2 === 0 ? '#fef08a' : '#f472b6'}
                  opacity={lit ? 1 : 0.3}
                />
              </g>
            )
          })}

          {/* Rotating Slices */}
          <g style={{ transform: `rotate(${rotation}deg)`, transformOrigin: '125px 125px' }}>
            {slices.map((label, i) => {
              const startA = (i * sliceDeg - 90) * (Math.PI / 180)
              const endA = ((i + 1) * sliceDeg - 90) * (Math.PI / 180)
              const r = 100
              const x1 = 125 + r * Math.cos(startA)
              const y1 = 125 + r * Math.sin(startA)
              const x2 = 125 + r * Math.cos(endA)
              const y2 = 125 + r * Math.sin(endA)
              const large = sliceDeg > 180 ? 1 : 0
              const midDeg = i * sliceDeg + sliceDeg / 2
              const isWinner = winnerIdx === i && !spinning
              const [line1, line2] = splitSliceLines(label)

              return (
                <g key={i}>
                  <path
                    d={`M125,125 L${x1},${y1} A${r},${r} 0 ${large},1 ${x2},${y2} Z`}
                    fill={`url(#slice-grad-${i})`}
                    stroke={isWinner ? '#fef08a' : 'rgba(15,23,42,0.75)'}
                    strokeWidth={isWinner ? '2.8' : '1.4'}
                  />
                  {/* Glossy Inner Arc */}
                  <path
                    d={`M125,125 L${x1},${y1} A${r},${r} 0 ${large},1 ${x2},${y2} Z`}
                    fill="rgba(255,255,255,0.08)"
                    opacity={isWinner ? 0.35 : 0.12}
                  />
                  <g transform={`rotate(${midDeg} 125 125)`}>
                    <text
                      x="125"
                      y={line2 ? '52' : '58'}
                      fill="#ffffff"
                      fontSize="7.4"
                      fontWeight="800"
                      textAnchor="middle"
                      style={{ textShadow: '0 1px 3px rgba(0,0,0,0.65)' }}
                    >
                      {line1}
                    </text>
                    {line2 && (
                      <text
                        x="125"
                        y="62"
                        fill="#fef9c3"
                        fontSize="6.8"
                        fontWeight="700"
                        textAnchor="middle"
                        style={{ textShadow: '0 1px 3px rgba(0,0,0,0.65)' }}
                      >
                        {line2}
                      </text>
                    )}
                  </g>
                </g>
              )
            })}

            {/* Divider Brass Pegs */}
            {slices.map((_, i) => {
              const a = (i * sliceDeg - 90) * (Math.PI / 180)
              const px = 125 + 96 * Math.cos(a)
              const py = 125 + 96 * Math.sin(a)
              return <circle key={i} cx={px} cy={py} r="2.7" fill="#fef08a" stroke="#78350f" strokeWidth="0.9" />
            })}
          </g>
        </svg>

        {/* Interactive Center Jewel Hub Button */}
        <button
          type="button"
          onClick={spin}
          disabled={spinning}
          aria-label="Spin the wheel"
          className={`absolute z-20 w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-full border-2 border-amber-200 flex flex-col items-center justify-center shadow-[0_0_25px_rgba(251,191,36,0.65)] transition-transform ${
            spinning
              ? 'bg-slate-900 scale-95 cursor-wait'
              : 'bg-gradient-to-br from-amber-300 via-fuchsia-600 to-purple-800 hover:scale-110 active:scale-95 cursor-pointer'
          }`}
        >
          <span className="text-[11px] font-black tracking-widest text-white drop-shadow">
            {spinning ? '•••' : 'SPIN'}
          </span>
        </button>
      </div>

      {/* Motion-Graphic Result Reveal Card */}
      {winnerIdx !== null && !spinning && (
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-fuchsia-500/20 via-amber-500/20 to-pink-500/20 border border-amber-300/45 p-5 shadow-[0_0_35px_rgba(251,191,36,0.22)] animate-fade-in-up">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent -translate-x-full animate-shimmer pointer-events-none" />
          <p className="text-[10px] uppercase tracking-[0.26em] font-bold text-amber-300 mb-1 flex items-center justify-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Wish Unlocked
          </p>
          <p className="text-lg sm:text-xl font-serif italic text-white font-semibold">“{slices[winnerIdx]}”</p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={spin}
          disabled={spinning}
          className="px-7 py-3 rounded-full bg-gradient-to-r from-amber-500 via-pink-500 to-fuchsia-600 text-white font-bold text-sm shadow-glow flex items-center gap-2 hover:brightness-110 disabled:opacity-60 transition-all"
        >
          <RotateCw className={`w-4 h-4 ${spinning ? 'animate-spin' : ''}`} />
          <span>{spinning ? 'Spinning Magic...' : winnerIdx !== null ? 'Spin Again' : 'Spin the Wheel!'}</span>
        </button>

        {winnerIdx !== null && !spinning && (
          <button
            type="button"
            onClick={onNext}
            className="px-7 py-3 rounded-full bg-white text-slate-950 font-bold text-sm hover:bg-slate-200 shadow-lg transition-all animate-fade-in"
          >
            Bring Out the Cake 🎂 →
          </button>
        )}
      </div>
    </div>
  )
}
