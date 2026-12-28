import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import confetti from 'canvas-confetti'
import {
  Gift,
  Mic,
  Volume2,
  VolumeX,
  Sparkles,
  Heart,
  RotateCw,
  Scissors,
  DoorOpen,
  Wand2,
  LockOpen,
} from 'lucide-react'
import { ReceiverStage, SurpriseData } from '../types/surprise'
import { Cake3D } from './three/Cake3D'
import { FlowerR3F } from './three/FlowerR3F'
import { ArcheryBow3D } from './three/ArcheryBow3D'
import { HallmarkCard } from './HallmarkCard'
import { audioEngine } from '../utils/audioEngine'

const WHEEL_COLORS = ['#ec4899', '#8b5cf6', '#38bdf8', '#f59e0b', '#10b981', '#f43f5e']

export function ReceiverExperience({ surprise, isPreview = false }: { surprise: SurpriseData; isPreview?: boolean }) {
  const [stage, setStage] = useState<ReceiverStage>('LANDING')
  const [muted, setMuted] = useState(false)

  // Bow state
  const [bowTension, setBowTension] = useState(0)
  const [arrowShot, setArrowShot] = useState(false)

  // Wheel state
  const [wheelRot, setWheelRot] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [wheelResult, setWheelResult] = useState<string | null>(null)

  // Candles state
  const [candlesLit, setCandlesLit] = useState(true)
  const [blowing, setBlowing] = useState(false)
  const [micActive, setMicActive] = useState(false)
  const blowRafRef = useRef<number | null>(null)
  const blowStartRef = useRef<number | null>(null)

  // Cake cutting state
  const [cutState, setCutState] = useState<'idle' | 'cutting' | 'cut'>('idle')

  // Door & Reveal state
  const [doorOpen, setDoorOpen] = useState(false)
  const [noteRevealed, setNoteRevealed] = useState(false)

  const songAudioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    return () => {
      audioEngine.stopAll()
      if (blowRafRef.current) cancelAnimationFrame(blowRafRef.current)
      if (songAudioRef.current) {
        songAudioRef.current.pause()
      }
    }
  }, [])

  const startMusicIfEnabled = () => {
    if (muted) return
    if (surprise.songUrl) {
      if (!songAudioRef.current) {
        songAudioRef.current = new Audio(surprise.songUrl)
        songAudioRef.current.loop = true
      }
      songAudioRef.current.play().catch(() => {})
    } else if (surprise.builtinMusic && surprise.builtinMusic !== 'none') {
      audioEngine.startBuiltinMusic(surprise.builtinMusic)
    }
  }

  const toggleMute = () => {
    const next = !muted
    setMuted(next)
    if (next) {
      audioEngine.stopBuiltinMusic()
      songAudioRef.current?.pause()
    } else if (stage !== 'LANDING') {
      startMusicIfEnabled()
    }
  }

  const fireConfetti = () => {
    audioEngine.playConfettiBurst()
    confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } })
  }

  // Handle Archery Release
  const releaseArrow = (val: number) => {
    if (arrowShot) return
    if (val >= 55) {
      setArrowShot(true)
      audioEngine.playBowRelease()
      setTimeout(() => {
        audioEngine.playPop()
        confetti({ particleCount: 55, spread: 60, origin: { y: 0.35 } })
      }, 280)
      setTimeout(() => setStage('WHEEL'), 1500)
    } else {
      setBowTension(0)
    }
  }

  // Handle Wish Wheel Spin
  const spinWheel = () => {
    if (spinning) return
    setSpinning(true)
    setWheelResult(null)
    const opts = surprise.wheelOptions.length ? surprise.wheelOptions : ['Make a magical wish ✨']
    const slice = 360 / opts.length
    const winnerIdx = Math.floor(Math.random() * opts.length)
    const extraSpins = 360 * 5
    const targetDeg = extraSpins + (360 - winnerIdx * slice - slice / 2)
    setWheelRot((prev) => prev + targetDeg)
    audioEngine.startWheelSpin(3500)
    setTimeout(() => {
      audioEngine.stopWheelSpin()
      setSpinning(false)
      setWheelResult(opts[winnerIdx])
      fireConfetti()
    }, 3600)
  }

  // Handle Blow Out Candles (Mic + Tap)
  const extinguishCandles = () => {
    if (!candlesLit) return
    setCandlesLit(false)
    setBlowing(false)
    audioEngine.stopMicrophone()
    setMicActive(false)
    if (blowRafRef.current) cancelAnimationFrame(blowRafRef.current)
    fireConfetti()
    setTimeout(() => setStage('CAKE_CUTTING'), 1600)
  }

  const enableMicBlow = async () => {
    const ok = await audioEngine.startMicrophone()
    if (!ok) {
      setMicActive(false)
      return
    }
    setMicActive(true)
    const loop = () => {
      if (audioEngine.getBlowLevel() >= 0.06) {
        setBlowing(true)
        if (!blowStartRef.current) blowStartRef.current = performance.now()
        else if (performance.now() - blowStartRef.current >= 320) {
          extinguishCandles()
          return
        }
      } else {
        setBlowing(false)
        blowStartRef.current = null
      }
      blowRafRef.current = requestAnimationFrame(loop)
    }
    blowRafRef.current = requestAnimationFrame(loop)
  }

  const cutCake = () => {
    if (cutState !== 'idle') return
    setCutState('cutting')
    audioEngine.playPop()
    setTimeout(() => {
      setCutState('cut')
      fireConfetti()
    }, 900)
  }

  const openBlastDoor = () => {
    if (doorOpen) return
    setDoorOpen(true)
    audioEngine.startMagicChime()
    setTimeout(() => {
      audioEngine.stopMagicChime()
      setStage('REVEAL')
      fireConfetti()
    }, 1100)
  }

  const options = surprise.wheelOptions.length >= 2 ? surprise.wheelOptions : ['Love ❤️', 'Joy ✨', 'Magic 🎂', 'Dreams 🌟', 'Peace 🕊️', 'Success 🚀']
  const sliceDeg = 360 / options.length

  return (
    <div className="relative min-h-[calc(100vh-4rem)] pt-20 pb-16 px-4 flex flex-col items-center justify-center">
      {/* Sound Toggle */}
      {stage !== 'LANDING' && (
        <button
          type="button"
          onClick={toggleMute}
          className="fixed top-20 right-4 z-40 p-3 rounded-full bg-slate-900/80 border border-white/15 text-white hover:bg-white/15 backdrop-blur"
          aria-label={muted ? 'Unmute audio' : 'Mute audio'}
        >
          {muted ? <VolumeX className="w-4 h-4 text-rose-300" /> : <Volume2 className="w-4 h-4 text-amber-300" />}
        </button>
      )}

      {/* STAGE 1: LANDING */}
      {stage === 'LANDING' && (
        <div className="glass-panel rounded-[2.5rem] p-8 sm:p-12 max-w-lg w-full text-center space-y-6 animate-fade-in">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-fuchsia-500 to-amber-400 mx-auto flex items-center justify-center shadow-glow animate-bounce-subtle">
            <Gift className="w-8 h-8 text-white" />
          </div>
          <p className="text-xs uppercase tracking-[0.25em] font-bold text-magical-300">
            A Private 3D Surprise For
          </p>
          <h1 className="font-hand text-5xl sm:text-6xl font-bold text-gradient-wishprise">
            {surprise.receiverName}
          </h1>
          <p className="text-sm text-slate-300 font-serif italic">
            Crafted with love by <span className="text-white font-semibold not-italic">{surprise.senderName}</span>
          </p>
          <button
            type="button"
            onClick={() => {
              audioEngine.ensureContext()
              startMusicIfEnabled()
              audioEngine.playPop()
              setStage('INTRO_ANIMATION')
            }}
            className="w-full py-4 rounded-full bg-gradient-to-r from-fuchsia-600 via-purple-600 to-amber-500 text-white font-bold text-base shadow-glow hover:brightness-110 transition-all"
          >
            Open Your Surprise ✨
          </button>
        </div>
      )}

      {/* STAGE 2: INTRO MESSAGE */}
      {stage === 'INTRO_ANIMATION' && (
        <div className="glass-panel rounded-[2.5rem] p-8 sm:p-12 max-w-xl w-full text-center space-y-6 animate-fade-in-up">
          <Sparkles className="w-10 h-10 text-amber-300 mx-auto animate-pulse" />
          <p className="text-xl sm:text-2xl font-serif italic text-white leading-relaxed">
            “{surprise.introMessage}”
          </p>
          <button
            type="button"
            onClick={() => setStage('INTERACTIVE_CHECK')}
            className="px-8 py-3.5 rounded-full bg-gradient-to-r from-pink-500 to-fuchsia-600 text-white font-bold text-sm shadow-glow hover:brightness-110"
          >
            Begin the Magic →
          </button>
        </div>
      )}

      {/* STAGE 3: 3D ARCHERY BOW */}
      {stage === 'INTERACTIVE_CHECK' && (
        <div className="glass-panel rounded-[2.5rem] p-6 sm:p-10 max-w-xl w-full text-center space-y-5 animate-fade-in">
          <p className="text-xs uppercase tracking-[0.2em] font-bold text-pink-300">Step 1 · Cupid&apos;s Challenge</p>
          <h2 className="text-2xl sm:text-3xl font-serif text-white">
            Shoot the Heart to Unlock Your Celebration! 💖
          </h2>

          <ArcheryBow3D tension={bowTension} shot={arrowShot} />

          {!arrowShot ? (
            <div className="space-y-3 max-w-sm mx-auto">
              <div className="flex justify-between text-xs text-pink-200">
                <span>Archery Bow Tension</span>
                <span>{bowTension}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={bowTension}
                onChange={(e) => setBowTension(Number(e.target.value))}
                onMouseUp={() => releaseArrow(bowTension)}
                onTouchEnd={() => releaseArrow(bowTension)}
                className="w-full accent-pink-500 cursor-pointer"
              />
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-400">Pull slider past 60% &amp; release (or tap button)</span>
                <button
                  type="button"
                  onClick={() => {
                    setBowTension(95)
                    releaseArrow(95)
                  }}
                  className="px-4 py-1.5 rounded-full bg-pink-500/25 border border-pink-400/40 text-pink-200 text-xs font-bold"
                >
                  Shoot 💖
                </button>
              </div>
            </div>
          ) : (
            <p className="text-sm font-bold text-emerald-300 animate-pulse">Direct Hit! Unlocking your Wish Wheel... ✨</p>
          )}
        </div>
      )}

      {/* STAGE 4: WISH WHEEL */}
      {stage === 'WHEEL' && (
        <div className="glass-panel rounded-[2.5rem] p-6 sm:p-10 max-w-xl w-full text-center space-y-6 animate-fade-in">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] font-bold text-amber-300">Step 2 · Spin the Wheel</p>
            <h2 className="text-2xl sm:text-3xl font-serif text-white mt-1">Your Birthday Wish Fortune</h2>
          </div>

          <div className="relative w-64 h-64 sm:w-72 sm:h-72 mx-auto">
            {/* Pointer */}
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[10px] border-r-[10px] border-t-[18px] border-l-transparent border-r-transparent border-t-amber-300 drop-shadow-lg" />
            <svg
              viewBox="0 0 200 200"
              className="w-full h-full drop-shadow-[0_0_30px_rgba(217,70,239,0.35)]"
              style={{
                transform: `rotate(${wheelRot}deg)`,
                transition: 'transform 3.5s cubic-bezier(0.15, 0.85, 0.25, 1)',
              }}
            >
              {options.map((label, i) => {
                const startA = (i * sliceDeg - 90) * (Math.PI / 180)
                const endA = ((i + 1) * sliceDeg - 90) * (Math.PI / 180)
                const x1 = 100 + 95 * Math.cos(startA)
                const y1 = 100 + 95 * Math.sin(startA)
                const x2 = 100 + 95 * Math.cos(endA)
                const y2 = 100 + 95 * Math.sin(endA)
                const large = sliceDeg > 180 ? 1 : 0
                const midDeg = i * sliceDeg + sliceDeg / 2
                return (
                  <g key={i}>
                    <path
                      d={`M100,100 L${x1},${y1} A95,95 0 ${large},1 ${x2},${y2} Z`}
                      fill={WHEEL_COLORS[i % WHEEL_COLORS.length]}
                      stroke="#0f172a"
                      strokeWidth="1.5"
                    />
                    <text
                      x="100"
                      y="38"
                      fill="#ffffff"
                      fontSize="6.5"
                      fontWeight="bold"
                      textAnchor="middle"
                      transform={`rotate(${midDeg} 100 100)`}
                    >
                      {label.slice(0, 18)}
                    </text>
                  </g>
                )
              })}
              <circle cx="100" cy="100" r="16" fill="#0f172a" stroke="#fbbf24" strokeWidth="3" />
            </svg>
          </div>

          {wheelResult && (
            <div className="rounded-2xl bg-amber-500/15 border border-amber-400/35 p-4 text-sm sm:text-base font-serif italic text-amber-100 animate-fade-in">
              ✨ “{wheelResult}”
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={spinWheel}
              disabled={spinning}
              className="px-7 py-3 rounded-full bg-gradient-to-r from-amber-500 to-fuchsia-600 text-white font-bold text-sm shadow-lg flex items-center gap-2 disabled:opacity-60"
            >
              <RotateCw className={`w-4 h-4 ${spinning ? 'animate-spin' : ''}`} />
              <span>{spinning ? 'Spinning...' : wheelResult ? 'Spin Again' : 'Spin the Wheel!'}</span>
            </button>

            {wheelResult && (
              <button
                type="button"
                onClick={() => setStage('CANDLES')}
                className="px-7 py-3 rounded-full bg-white text-slate-950 font-bold text-sm hover:bg-slate-200"
              >
                Bring Out the Cake 🎂 →
              </button>
            )}
          </div>
        </div>
      )}

      {/* STAGE 5: BLOW OUT CANDLES */}
      {stage === 'CANDLES' && (
        <div className="glass-panel rounded-[2.5rem] p-6 sm:p-10 max-w-2xl w-full text-center space-y-5 animate-fade-in">
          <p className="text-xs uppercase tracking-[0.2em] font-bold text-amber-300">Step 3 · Make a Wish</p>
          <h2 className="text-2xl sm:text-3xl font-serif text-white">
            {candlesLit ? 'Blow Out Your Birthday Candles!' : 'Wish Made! ✨'}
          </h2>

          <div className="h-72 rounded-3xl bg-slate-950/60 border border-white/10 overflow-hidden">
            <Cake3D
              flavor={surprise.cakeFlavor}
              style={surprise.cakeStyle}
              candles={surprise.candleCount}
              candlesLit={candlesLit}
              isCut={false}
              blowing={blowing}
            />
          </div>

          {candlesLit && (
            <div className="flex flex-wrap justify-center gap-3">
              {!micActive ? (
                <button
                  type="button"
                  onClick={enableMicBlow}
                  className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/15 border border-white/20 text-white text-xs font-bold flex items-center gap-2"
                >
                  <Mic className="w-4 h-4 text-amber-300" /> Blow into Microphone
                </button>
              ) : (
                <span className="px-5 py-3 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-bold animate-pulse">
                  🎤 Listening... Blow gently into your mic!
                </span>
              )}
              <button
                type="button"
                onClick={extinguishCandles}
                className="px-7 py-3 rounded-full bg-gradient-to-r from-amber-500 to-rose-500 text-white font-bold text-sm shadow-glow"
              >
                Tap to Blow Candles 💨
              </button>
            </div>
          )}
        </div>
      )}

      {/* STAGE 6: CUT THE 3D CAKE */}
      {stage === 'CAKE_CUTTING' && (
        <div className="glass-panel rounded-[2.5rem] p-6 sm:p-10 max-w-2xl w-full text-center space-y-5 animate-fade-in">
          <p className="text-xs uppercase tracking-[0.2em] font-bold text-fuchsia-300">Step 4 · Celebration Slice</p>
          <h2 className="text-2xl sm:text-3xl font-serif text-white">
            {cutState === 'cut' ? 'First Slice Served! 🎉' : 'Time to Cut the Cake!'}
          </h2>

          <div className="h-72 rounded-3xl bg-slate-950/60 border border-white/10 overflow-hidden">
            <Cake3D
              flavor={surprise.cakeFlavor}
              style={surprise.cakeStyle}
              candles={surprise.candleCount}
              candlesLit={false}
              isCut={cutState !== 'idle'}
              showKnife
              onCut={cutCake}
            />
          </div>

          {cutState === 'idle' && (
            <button
              type="button"
              onClick={cutCake}
              className="px-8 py-3.5 rounded-full bg-gradient-to-r from-fuchsia-600 to-pink-500 text-white font-bold text-sm shadow-glow flex items-center gap-2 mx-auto"
            >
              <Scissors className="w-4 h-4" /> Cut the Cake 🔪
            </button>
          )}
          {cutState === 'cutting' && (
            <p className="text-xs font-semibold text-fuchsia-200 animate-pulse">The knife is cutting through the cake...</p>
          )}
          {cutState === 'cut' && (
            <button
              type="button"
              onClick={() => setStage('WALK_TO_DOOR')}
              className="px-8 py-3.5 rounded-full bg-white text-slate-950 font-bold text-sm hover:bg-slate-200"
            >
              Reveal Your Heartfelt Gift 🎁 →
            </button>
          )}
        </div>
      )}

      {/* STAGE 7: 3D FLOWER & BLAST DOOR */}
      {stage === 'WALK_TO_DOOR' && (
        <div className="glass-panel rounded-[2.5rem] p-6 sm:p-10 max-w-2xl w-full text-center space-y-6 animate-fade-in">
          <p className="text-xs uppercase tracking-[0.2em] font-bold text-pink-300">Step 5 · A Token for You</p>
          <h2 className="text-2xl sm:text-3xl font-serif text-white">
            {surprise.flowerType ? `A 3D ${surprise.flowerType} picked just for you 🌸` : 'Through the Magical Door ✨'}
          </h2>

          {surprise.flowerType && (
            <div className="h-60 rounded-3xl bg-slate-950/60 border border-white/10 overflow-hidden">
              <FlowerR3F type={surprise.flowerType} color={surprise.flowerColor} />
            </div>
          )}

          <div className="rounded-3xl bg-gradient-to-b from-purple-900/30 to-slate-950/80 border border-fuchsia-400/30 p-6 space-y-3">
            <DoorOpen className={`w-10 h-10 mx-auto text-amber-300 transition-transform duration-700 ${doorOpen ? 'scale-125 rotate-12' : ''}`} />
            <p className="text-xs text-slate-300 uppercase tracking-widest">The Blast Door</p>
            <button
              type="button"
              onClick={openBlastDoor}
              className="px-8 py-3.5 rounded-full bg-gradient-to-r from-fuchsia-600 to-amber-500 text-white font-bold text-sm shadow-glow hover:brightness-110"
            >
              {doorOpen ? 'Walking to final surprise... ✨' : 'Open Door & Reveal Card 🚪'}
            </button>
          </div>
        </div>
      )}

      {/* STAGE 8 & 9: CARD REVEAL + VOICE + THANK YOU */}
      {(stage === 'REVEAL' || stage === 'ENDING') && (
        <div className="max-w-2xl w-full space-y-6 animate-fade-in-up">
          <HallmarkCard
            receiverName={surprise.receiverName}
            senderName={surprise.senderName}
            message={surprise.cardMessage}
            photoUrlOrBase64={surprise.cardPhotoBase64}
            cardStyle={surprise.cardStyle}
            photoPosition={{ x: surprise.cardPhotoX, y: surprise.cardPhotoY }}
          />

          {/* Voice Message Player */}
          {surprise.voiceMessageUrl && (
            <div className="glass-panel rounded-2xl p-4 flex flex-col sm:flex-row items-center gap-3">
              <span className="text-xs font-bold text-magical-300 shrink-0">🎤 Voice Note from {surprise.senderName}:</span>
              <audio src={surprise.voiceMessageUrl} controls className="w-full h-9" />
            </div>
          )}

          {/* Hidden Personal Note */}
          {surprise.personalNote && (
            <div className="glass-panel rounded-2xl p-5 text-center space-y-2">
              {!noteRevealed ? (
                <button
                  type="button"
                  onClick={() => {
                    setNoteRevealed(true)
                    audioEngine.playPop()
                  }}
                  className="inline-flex items-center gap-2 text-xs font-bold text-amber-300 hover:text-amber-200"
                >
                  <LockOpen className="w-4 h-4" /> Tap to unlock secret hidden note from {surprise.senderName} 💌
                </button>
              ) : (
                <p className="text-sm font-serif italic text-amber-100 animate-fade-in">“{surprise.personalNote}”</p>
              )}
            </div>
          )}

          <div className="glass-panel rounded-3xl p-6 text-center space-y-4">
            <h3 className="text-2xl font-serif italic text-white">{surprise.finalMessage}</h3>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              {!isPreview && (
                <Link
                  to={`/thank/${surprise.id}`}
                  className="px-6 py-3 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-white font-bold text-xs shadow-lg flex items-center gap-2 hover:brightness-110"
                >
                  <Heart className="w-4 h-4" /> Send a Thank-You Cake Slice 🍰
                </Link>
              )}
              <Link
                to="/create"
                className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-xs flex items-center gap-2"
              >
                <Wand2 className="w-4 h-4 text-magical-300" /> Create Your Own Free Surprise
              </Link>
              <button
                type="button"
                onClick={fireConfetti}
                className="px-5 py-3 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-200 font-semibold text-xs"
              >
                More Confetti 🎉
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
