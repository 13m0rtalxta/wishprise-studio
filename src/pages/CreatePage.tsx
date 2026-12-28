import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  Mic,
  Square,
  Upload,
  Music,
  Sparkles,
  Shuffle,
  X,
  Trash2,
  Zap,
  CloudUpload,
  CheckCircle2,
  Loader2,
  KeyRound,
} from 'lucide-react'
import {
  CAKE_FLAVOR_META,
  CAKE_STYLE_META,
  CARD_MESSAGE_PRESETS,
  CARD_THEME_META,
  DEFAULT_WHEEL_OPTIONS,
  FLOWER_SWATCHES,
} from '../constants/cake'
import { BuiltinMusicId, CakeFlavor, CakeStyle, CardStyleId, FlowerType, SurpriseData } from '../types/surprise'
import { Cake3D } from '../components/three/Cake3D'
import { FlowerR3F } from '../components/three/FlowerR3F'
import { HallmarkCard } from '../components/HallmarkCard'
import { CakeStyleIcon, CakeFlavorIcon } from '../components/CakeIcons'
import { ReceiverExperience } from '../components/ReceiverExperience'
import {
  blobToDataUrl,
  buildShareQuery,
  compressImageFile,
  createId,
  fitImageDataUrlForUrl,
  saveSurpriseLocal,
} from '../utils/storageService'
import { getSavedGithubToken, saveGithubToken, uploadMediaToGitHubRepo } from '../utils/githubUpload'

const BUILTIN_TRACKS: { id: BuiltinMusicId; label: string; desc: string }[] = [
  { id: 'happy_birthday', label: '🎂 Classic Happy Birthday', desc: 'Warm synth chimes melody' },
  { id: 'music_box', label: '✨ Enchanted Music Box', desc: 'Dreamy crystal lullaby' },
  { id: 'celebration_synth', label: '🎉 Celebration Fanfare', desc: 'Upbeat joyful arpeggio' },
  { id: 'ambient_stars', label: '🌌 Cosmic Starlight', desc: 'Soft atmospheric chords' },
  { id: 'none', label: '🔇 Silent / Voice Only', desc: 'Focus purely on your voice note' },
]

function BakingTransitionOverlay({ label = 'Baking the magic' }: { label?: string }) {
  return (
    <div className="min-h-[380px] flex flex-col items-center justify-center text-center space-y-5 animate-fade-in py-12">
      <div className="relative">
        <div className="w-20 h-20 rounded-full bg-fuchsia-500/20 blur-xl absolute inset-0 animate-pulse" />
        <svg viewBox="0 0 64 64" className="w-16 h-16 relative z-10 animate-bounce-subtle" fill="none">
          <rect x="14" y="34" width="36" height="16" rx="4" fill="#d946ef" />
          <rect x="20" y="22" width="24" height="12" rx="3" fill="#f472b6" />
          <rect x="30" y="13" width="4" height="9" rx="1.5" fill="#fef08a" />
          <path d="M32 4C32 4 36 8 36 10.5C36 12.6 34.2 14 32 14C29.8 14 28 12.6 28 10.5C28 8 32 4 32 4Z" fill="#fbbf24" />
        </svg>
      </div>
      <div className="space-y-1.5">
        <h3 className="font-serif italic text-2xl text-white">{label}</h3>
        <p className="text-[10px] uppercase tracking-[0.28em] text-magical-300 font-bold animate-pulse">
          PREPARING YOUR SURPRISE
        </p>
      </div>
    </div>
  )
}

export function CreatePage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const [step, setStep] = useState(1)
  const [baking, setBaking] = useState(false)
  const [audioTab, setAudioTab] = useState<'voice' | 'music'>('voice')
  const [msgCat, setMsgCat] = useState<'short' | 'emotional' | 'funny' | 'blessing'>('short')
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop')
  const [fullPreview, setFullPreview] = useState(false)
  const [error, setError] = useState('')

  const [recording, setRecording] = useState(false)
  const [recSeconds, setRecSeconds] = useState(0)
  const recorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const timerRef = useRef<number | null>(null)

  const [songRepoStatus, setSongRepoStatus] = useState<'idle' | 'uploading' | 'uploaded' | 'needs-token' | 'error'>('idle')
  const [voiceRepoStatus, setVoiceRepoStatus] = useState<'idle' | 'uploading' | 'uploaded' | 'needs-token' | 'error'>('idle')
  const [repoUploadError, setRepoUploadError] = useState('')
  const [ghTokenInput, setGhTokenInput] = useState(() => getSavedGithubToken())
  const [showTokenSetup, setShowTokenSetup] = useState(false)
  const songFileRef = useRef<{ blob: Blob; name: string } | null>(null)
  const voiceBlobRef = useRef<{ blob: Blob; name: string } | null>(null)

  const [data, setData] = useState<SurpriseData>(() => ({
    id: createId('w'),
    createdAt: Date.now(),
    senderName: searchParams.get('sender') || '',
    receiverName: searchParams.get('receiver') || '',
    recipientGender: 'male',
    cakeFlavor: (searchParams.get('flavor') as CakeFlavor) || 'vanilla',
    cakeStyle: 'classic',
    candleCount: 1,
    cardMessage: searchParams.get('message') || CARD_MESSAGE_PRESETS.short[0],
    cardPhotoBase64: '',
    cardPhotoX: 50,
    cardPhotoY: 50,
    cardStyle: 'cute',
    voiceMessageUrl: '',
    songUrl: '',
    builtinMusic: 'happy_birthday',
    flowerType: (searchParams.get('flower') as FlowerType) || 'rose',
    flowerColor: '#ff3388',
    introMessage: 'Take a deep breath and open your gift...',
    personalNote: "I'm so grateful for you.",
    finalMessage: 'Always cheering for you, today & always ✨',
    wheelOptions: [...DEFAULT_WHEEL_OPTIONS],
  }))

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  const update = <K extends keyof SurpriseData>(key: K, val: SurpriseData[K]) => {
    setData((prev) => ({ ...prev, [key]: val }))
  }

  const goToStep = (target: number) => {
    if (step === 1 && target > 1 && !data.receiverName.trim()) {
      setError('Please enter their name to begin crafting the surprise.')
      return
    }
    setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
    if (step === 1 && target === 2) {
      setBaking(true)
      setStep(2)
      setTimeout(() => setBaking(false), 900)
      return
    }
    setStep(target)
  }

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.size > 4 * 1024 * 1024) {
      setError('Please choose an image smaller than 4MB.')
      return
    }
    try {
      const compressed = await compressImageFile(file, 420, 0.72)
      update('cardPhotoBase64', compressed)
      setError('')
    } catch {
      setError('Could not process that image. Please try JPG, PNG, or WebP.')
    }
  }

  const runRepoUpload = async (
    kind: 'song' | 'voice',
    blobOrDataUrl: Blob | string,
    filename: string
  ) => {
    const setStatus = kind === 'song' ? setSongRepoStatus : setVoiceRepoStatus
    setStatus('uploading')
    setRepoUploadError('')
    const res = await uploadMediaToGitHubRepo(blobOrDataUrl, filename)
    if (res.url) {
      update(kind === 'song' ? 'songUrl' : 'voiceMessageUrl', res.url)
      setStatus('uploaded')
    } else if (res.mode === 'needs-token') {
      setStatus('needs-token')
    } else {
      setStatus('error')
      if (res.error) setRepoUploadError(res.error)
    }
  }

  const handleSongUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.size > 4 * 1024 * 1024) {
      setError('Audio file is too large. Please keep it under 4MB.')
      return
    }
    const url = await blobToDataUrl(file)
    songFileRef.current = { blob: file, name: file.name }
    update('songUrl', url)
    setError('')
    await runRepoUpload('song', file, file.name)
  }

  const handleSaveGithubTokenAndSync = async () => {
    saveGithubToken(ghTokenInput)
    if (songFileRef.current && songRepoStatus !== 'uploaded') {
      await runRepoUpload('song', songFileRef.current.blob, songFileRef.current.name)
    } else if (data.songUrl.startsWith('data:')) {
      await runRepoUpload('song', data.songUrl, 'custom-song.mp3')
    }
    if (voiceBlobRef.current && voiceRepoStatus !== 'uploaded') {
      await runRepoUpload('voice', voiceBlobRef.current.blob, voiceBlobRef.current.name)
    } else if (data.voiceMessageUrl.startsWith('data:')) {
      await runRepoUpload('voice', data.voiceMessageUrl, 'voice-note.webm')
    }
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mr = new MediaRecorder(stream)
      chunksRef.current = []
      mr.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data)
      }
      mr.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop())
        const blob = new Blob(chunksRef.current, { type: mr.mimeType || 'audio/webm' })
        if (blob.size > 4 * 1024 * 1024) {
          setError('Voice note exceeded 4MB. Try a shorter recording.')
          return
        }
        const url = await blobToDataUrl(blob)
        voiceBlobRef.current = { blob, name: 'voice-note.webm' }
        update('voiceMessageUrl', url)
        await runRepoUpload('voice', blob, 'voice-note.webm')
      }
      recorderRef.current = mr
      mr.start()
      setRecording(true)
      setRecSeconds(0)
      timerRef.current = window.setInterval(() => {
        setRecSeconds((s) => {
          if (s >= 59) {
            stopRecording()
            return 60
          }
          return s + 1
        })
      }, 1000)
    } catch {
      setError('Microphone permission denied or unavailable in this browser.')
    }
  }

  const stopRecording = () => {
    if (timerRef.current) clearInterval(timerRef.current)
    recorderRef.current?.stop()
    setRecording(false)
  }

  const handlePublishFree = async () => {
    if (!data.receiverName.trim()) {
      setError('Please enter their name first.')
      return
    }
    setBaking(true)
    const id = data.id || createId('w')
    const finalSurprise: SurpriseData = {
      ...data,
      id,
      createdAt: Date.now(),
      senderName: data.senderName.trim() || 'Someone Special',
      receiverName: data.receiverName.trim(),
    }
    saveSurpriseLocal(finalSurprise)
    const urlPhoto = finalSurprise.cardPhotoBase64
      ? await fitImageDataUrlForUrl(finalSurprise.cardPhotoBase64, 2750)
      : ''
    const query = buildShareQuery({ ...finalSurprise, cardPhotoBase64: urlPhoto })
    setTimeout(() => {
      navigate(`/share/${finalSurprise.id}?${query}&fresh=1`)
    }, 850)
  }

  return (
    <div className="relative z-10 pt-24 pb-20 px-4 sm:px-6">
      <div className={`mx-auto transition-all duration-500 ${step === 4 ? 'max-w-5xl' : 'max-w-3xl'}`}>
        {/* Progress Header */}
        <div className="glass-panel rounded-3xl p-4 sm:px-6 mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] font-bold text-magical-300">
              BIRTHDAY · CREATION PROGRESS
            </p>
            <p className="font-serif italic text-sm text-white">Step {step} of 7</p>
          </div>
          <div className="flex items-center gap-2">
            {data.receiverName.trim() && (
              <button
                type="button"
                onClick={handlePublishFree}
                className="px-3.5 py-1.5 rounded-full bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 text-xs font-bold flex items-center gap-1"
              >
                <Zap className="w-3 h-3" /> Quick Finish →
              </button>
            )}
            <button
              type="button"
              onClick={() => setFullPreview(true)}
              className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white flex items-center gap-1.5"
            >
              <Eye className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden sm:inline">Preview</span>
            </button>
          </div>
        </div>

        {/* Glowing Gradient Progress Bar */}
        <div className="h-1.5 rounded-full bg-white/10 overflow-hidden mb-6">
          <div
            className="h-full bg-gradient-to-r from-fuchsia-500 via-pink-400 to-amber-300 transition-all duration-700 shadow-[0_0_12px_rgba(232,121,249,0.7)]"
            style={{ width: `${(step / 7) * 100}%` }}
          />
        </div>

        {error && (
          <div className="mb-5 rounded-2xl bg-rose-500/15 border border-rose-400/30 px-4 py-3 text-xs sm:text-sm text-rose-200 text-center">
            {error}
          </div>
        )}

        <div className="glass-panel rounded-[2.25rem] p-6 sm:p-10 shadow-2xl space-y-8">
          {baking ? (
            <BakingTransitionOverlay />
          ) : (
            <>
              {/* STEP 1: WHOSE DAY ARE WE CELEBRATING */}
              {step === 1 && (
                <div className="space-y-6 animate-fade-in">
                  <div className="text-center space-y-2">
                    <h1 className="text-3xl sm:text-4xl font-serif text-white">
                      Whose day are we{' '}
                      <span className="font-hand text-4xl sm:text-5xl text-magical-300 block sm:inline">celebrating?</span>
                    </h1>
                    <p className="text-sm font-serif italic text-slate-400">
                      &ldquo;Every great surprise begins with a thought for someone special.&rdquo;
                    </p>
                  </div>

                  <div className="space-y-4 max-w-md mx-auto">
                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-400">THEIR NAME</label>
                      <div className="relative">
                        <input
                          type="text"
                          value={data.receiverName}
                          onChange={(e) => update('receiverName', e.target.value)}
                          placeholder="e.g. Sarah"
                          className="w-full rounded-2xl bg-slate-950/70 border border-white/15 px-4 py-3.5 text-white placeholder-slate-500 focus:outline-none focus:border-fuchsia-400"
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 font-hand text-xs text-white/20 pointer-events-none">
                          RECEIVER
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-400">YOUR NAME (OPTIONAL)</label>
                      <div className="relative">
                        <input
                          type="text"
                          value={data.senderName}
                          onChange={(e) => update('senderName', e.target.value)}
                          placeholder="e.g. Alex"
                          className="w-full rounded-2xl bg-slate-950/70 border border-white/15 px-4 py-3.5 text-white placeholder-slate-500 focus:outline-none focus:border-fuchsia-400"
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 font-hand text-xs text-white/20 pointer-events-none">
                          SENDER
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: CRAFT THEIR PERFECT CAKE */}
              {step === 2 && (
                <div className="space-y-7 animate-fade-in">
                  <div className="text-center space-y-1">
                    <h2 className="text-3xl sm:text-4xl font-serif text-white">
                      Craft their <span className="font-hand text-4xl sm:text-5xl text-magical-300">perfect cake</span>
                    </h2>
                    <p className="text-xs font-serif italic text-slate-400">&ldquo;A sweet gesture for a sweet soul.&rdquo;</p>
                  </div>

                  <div className="h-64 sm:h-72 rounded-3xl bg-slate-950/75 border border-white/10 overflow-hidden relative">
                    <Cake3D
                      flavor={data.cakeFlavor}
                      style={data.cakeStyle}
                      candles={data.candleCount}
                      candlesLit
                      isCut={false}
                      showTable
                      showKnife
                      receiverName={data.receiverName}
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold uppercase tracking-wider text-slate-300">🕯️ Candles</span>
                      <span className="text-amber-300 font-bold">{data.candleCount} Candle{data.candleCount > 1 ? 's' : ''}</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={12}
                      value={data.candleCount}
                      onChange={(e) => update('candleCount', Number(e.target.value))}
                      className="w-full accent-fuchsia-500"
                    />
                  </div>

                  <div className="space-y-3">
                    <p className="text-xs font-bold uppercase tracking-[0.22em] text-pink-300">✨ THE STYLE</p>
                    <p className="text-[11px] text-slate-400">Choose the shape of your cake</p>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                      {(Object.keys(CAKE_STYLE_META) as CakeStyle[]).map((st) => {
                        const selected = data.cakeStyle === st
                        return (
                          <button
                            key={st}
                            type="button"
                            onClick={() => update('cakeStyle', st)}
                            className={`p-3.5 rounded-2xl border text-center transition-all relative flex flex-col items-center gap-2 hover:-translate-y-1 ${
                              selected
                                ? 'bg-fuchsia-500/15 border-pink-400 text-white shadow-[0_0_28px_rgba(255,122,205,0.32)]'
                                : 'bg-slate-950/60 border-white/10 text-slate-300 hover:border-pink-400/40'
                            }`}
                          >
                            {selected && (
                              <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-pink-500 text-white text-[10px] flex items-center justify-center font-bold">
                                ✓
                              </span>
                            )}
                            <CakeStyleIcon style={st} />
                            <div>
                              <p className="text-xs font-bold">{CAKE_STYLE_META[st].label}</p>
                              <p className="text-[10px] text-slate-400 mt-0.5">{CAKE_STYLE_META[st].subtitle}</p>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <p className="text-xs font-bold uppercase tracking-[0.22em] text-amber-300">🍓 THE FLAVOR</p>
                    <p className="text-[11px] text-slate-400">Select the base flavor profile</p>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                      {(Object.keys(CAKE_FLAVOR_META) as CakeFlavor[]).map((fl) => {
                        const selected = data.cakeFlavor === fl
                        return (
                          <button
                            key={fl}
                            type="button"
                            onClick={() => update('cakeFlavor', fl)}
                            className={`p-3 rounded-2xl border text-left transition-all relative flex items-center gap-2.5 hover:-translate-y-0.5 ${
                              selected
                                ? 'bg-fuchsia-500/15 border-pink-400 text-white shadow-[0_0_28px_rgba(255,122,205,0.32)]'
                                : 'bg-slate-950/60 border-white/10 text-slate-300 hover:border-pink-400/40'
                            }`}
                          >
                            <CakeFlavorIcon flavor={fl} />
                            <div className="min-w-0">
                              <p className="text-xs font-bold truncate">{CAKE_FLAVOR_META[fl].label}</p>
                              <p className="text-[9px] text-slate-400 truncate">{CAKE_FLAVOR_META[fl].subtitle}</p>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: THE WHEEL OF WISHES */}
              {step === 3 && (
                <div className="space-y-6 animate-fade-in">
                  <div className="text-center space-y-2">
                    <h2 className="text-3xl sm:text-4xl font-serif text-white">
                      The <span className="font-hand text-4xl sm:text-5xl text-magical-300">Wheel of Wishes</span>
                    </h2>
                    <p className="text-xs font-serif italic text-slate-400">
                      &ldquo;Five promises. Five gifts of time. What magic will you grant?&rdquo;
                    </p>
                  </div>

                  <div className="space-y-3 max-w-lg mx-auto">
                    {data.wheelOptions.map((opt, idx) => (
                      <div key={idx} className="flex items-center gap-3">
                        <span className="text-[10px] uppercase tracking-widest font-bold text-slate-400 w-14 shrink-0">
                          GRANT {idx + 1}
                        </span>
                        <input
                          type="text"
                          value={opt}
                          onChange={(e) => {
                            const next = [...data.wheelOptions]
                            next[idx] = e.target.value
                            update('wheelOptions', next)
                          }}
                          className="flex-1 rounded-2xl bg-slate-950/70 border border-white/10 px-4 py-3 text-sm font-serif italic text-white focus:outline-none focus:border-fuchsia-400"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 4: DESIGN A GREETING CARD */}
              {step === 4 && (
                <div className="space-y-6 animate-fade-in">
                  <div className="space-y-1">
                    <h2 className="text-3xl font-serif text-white">
                      Design a <span className="font-hand text-4xl text-magical-300">Greeting Card</span>
                    </h2>
                    <p className="text-xs text-slate-400 italic">
                      This Hallmark-style card will float out of a magical gift box after they cut the cake.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-5 space-y-5">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-200">1. Write Your Heartfelt Message</span>
                          <button
                            type="button"
                            onClick={() => {
                              const list = CARD_MESSAGE_PRESETS[msgCat]
                              update('cardMessage', list[Math.floor(Math.random() * list.length)])
                            }}
                            className="text-magical-300 hover:text-white flex items-center gap-1 font-bold uppercase text-[10px]"
                          >
                            <Shuffle className="w-3 h-3" /> Shuffle
                          </button>
                        </div>
                        <textarea
                          rows={4}
                          maxLength={300}
                          value={data.cardMessage}
                          onChange={(e) => update('cardMessage', e.target.value)}
                          className="w-full rounded-2xl bg-slate-950/70 border border-white/10 p-3.5 text-sm font-serif italic text-white resize-none focus:outline-none focus:border-fuchsia-400"
                        />
                        <div className="grid grid-cols-4 gap-1.5">
                          {(
                            [
                              { id: 'short', label: 'SWEET' },
                              { id: 'emotional', label: 'EMOTIONAL' },
                              { id: 'funny', label: 'FUNNY' },
                              { id: 'blessing', label: 'BLESSING' },
                            ] as const
                          ).map((cat) => (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => {
                                setMsgCat(cat.id)
                                update('cardMessage', CARD_MESSAGE_PRESETS[cat.id][0])
                              }}
                              className={`py-1.5 rounded-lg text-[10px] font-bold border ${
                                msgCat === cat.id
                                  ? 'bg-magical-500/20 border-magical-400 text-white'
                                  : 'bg-white/5 border-white/10 text-slate-400'
                              }`}
                            >
                              {cat.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-200 block">2. Add Their Photo</label>
                        <div className="flex items-center gap-3">
                          <label className="flex-1 py-3 px-4 rounded-2xl border-2 border-dashed border-white/15 hover:border-fuchsia-400/50 cursor-pointer text-xs text-slate-300 flex items-center justify-center gap-2 bg-slate-950/50">
                            <Upload className="w-4 h-4 text-magical-300" />
                            <span>{data.cardPhotoBase64 ? 'Replace Photo' : 'Upload Photo'}</span>
                            <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                          </label>
                          {data.cardPhotoBase64 && (
                            <button
                              type="button"
                              onClick={() => update('cardPhotoBase64', '')}
                              className="p-3 rounded-2xl bg-rose-500/15 text-rose-300 hover:bg-rose-500/25"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-200 block">3. Card Theme</label>
                        <div className="grid grid-cols-5 gap-2">
                          {(Object.keys(CARD_THEME_META) as CardStyleId[]).map((id) => (
                            <button
                              key={id}
                              type="button"
                              onClick={() => update('cardStyle', id)}
                              className={`p-2 rounded-xl border flex flex-col items-center gap-1 ${
                                data.cardStyle === id ? 'border-fuchsia-400 bg-fuchsia-500/15' : 'border-white/10 bg-slate-950/50'
                              }`}
                            >
                              <span
                                className="w-6 h-6 rounded-full border border-white/30 shadow-inner"
                                style={{
                                  background: `linear-gradient(135deg, ${CARD_THEME_META[id].scriptGradientStart}, ${CARD_THEME_META[id].standColor})`,
                                }}
                              />
                              <span className="text-[10px] font-semibold text-slate-200">{CARD_THEME_META[id].label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="lg:col-span-7 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-300">LIVE PREVIEW</span>
                        <div className="flex gap-1 p-1 rounded-xl bg-slate-950/60 border border-white/10">
                          {(['desktop', 'tablet', 'mobile'] as const).map((d) => (
                            <button
                              key={d}
                              type="button"
                              onClick={() => setPreviewDevice(d)}
                              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase ${
                                previewDevice === d ? 'bg-fuchsia-600 text-white' : 'text-slate-400'
                              }`}
                            >
                              {d}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-2xl bg-black/35 border border-white/5 p-3 sm:p-4 max-h-[520px] overflow-y-auto magical-scrollbar">
                        <div
                          className={`mx-auto transition-all duration-300 ${
                            previewDevice === 'mobile' ? 'max-w-[330px]' : previewDevice === 'tablet' ? 'max-w-[460px]' : 'w-full'
                          }`}
                        >
                          <HallmarkCard
                            receiverName={data.receiverName || 'Sarah'}
                            senderName={data.senderName || 'Alex'}
                            message={data.cardMessage}
                            photoUrlOrBase64={data.cardPhotoBase64}
                            cardStyle={data.cardStyle}
                            photoPosition={{ x: data.cardPhotoX, y: data.cardPhotoY }}
                            onPhotoPositionChange={(p) => {
                              update('cardPhotoX', p.x)
                              update('cardPhotoY', p.y)
                            }}
                            isEditable
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 5: POUR YOUR HEART INTO WORDS */}
              {step === 5 && (
                <div className="space-y-6 animate-fade-in">
                  <div className="text-center space-y-2">
                    <h2 className="text-3xl sm:text-4xl font-serif text-white">
                      Pour your <span className="font-hand text-4xl sm:text-5xl text-magical-300">heart into words</span>
                    </h2>
                    <p className="text-xs font-serif italic text-slate-400 max-w-md mx-auto">
                      &ldquo;Your voice and your words are the true gift. This is the moment they&apos;ll hear as they celebrate.&rdquo;
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-400">THE OPENING CHAPTER</label>
                      <textarea
                        rows={2}
                        value={data.introMessage}
                        onChange={(e) => update('introMessage', e.target.value)}
                        className="w-full rounded-2xl bg-slate-950/70 border border-white/10 p-4 text-sm font-serif italic text-white resize-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-400">A SECRET NOTE</label>
                      <textarea
                        rows={2}
                        value={data.personalNote}
                        onChange={(e) => update('personalNote', e.target.value)}
                        className="w-full rounded-2xl bg-slate-950/70 border border-white/10 p-4 text-sm font-serif italic text-white resize-none"
                      />
                      <p className="text-[10px] text-slate-500 italic text-right">This note stays hidden until they find it.</p>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-400">FINAL SIGN-OFF</label>
                      <input
                        type="text"
                        value={data.finalMessage}
                        onChange={(e) => update('finalMessage', e.target.value)}
                        className="w-full rounded-2xl bg-slate-950/70 border border-white/10 px-4 py-3 text-lg font-serif italic text-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 6: THE SOUND OF MAGIC */}
              {step === 6 && (
                <div className="space-y-6 animate-fade-in">
                  <div className="text-center space-y-1">
                    <h2 className="text-3xl sm:text-4xl font-serif text-white">
                      The <span className="font-hand text-4xl sm:text-5xl text-magical-300">Sound of Magic</span>
                    </h2>
                    <p className="text-xs font-serif italic text-slate-400">&ldquo;A melody for the mood, a voice for the heart.&rdquo;</p>
                  </div>

                  <div className="flex p-1.5 bg-black/40 rounded-2xl border border-white/10 max-w-sm mx-auto">
                    <button
                      type="button"
                      onClick={() => setAudioTab('voice')}
                      className={`flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all ${
                        audioTab === 'voice' ? 'bg-fuchsia-600 text-white shadow-glow' : 'text-slate-400'
                      }`}
                    >
                      Your Voice
                    </button>
                    <button
                      type="button"
                      onClick={() => setAudioTab('music')}
                      className={`flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all ${
                        audioTab === 'music' ? 'bg-amber-500 text-slate-950 shadow-glow-amber' : 'text-slate-400'
                      }`}
                    >
                      The Song
                    </button>
                  </div>

                  {audioTab === 'voice' ? (
                    <div className="max-w-md mx-auto rounded-3xl bg-slate-950/60 border border-white/10 p-6 text-center space-y-5">
                      {data.voiceMessageUrl ? (
                        <div className="space-y-3">
                          <p className="text-sm font-semibold text-emerald-300">✨ Voice note recorded!</p>
                          <audio src={data.voiceMessageUrl} controls className="w-full" />
                          <div className="text-[11px] flex items-center justify-center gap-1.5">
                            {voiceRepoStatus === 'uploading' && (
                              <span className="text-amber-300 inline-flex items-center gap-1">
                                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Uploading voice to GitHub repo...
                              </span>
                            )}
                            {(voiceRepoStatus === 'uploaded' || data.voiceMessageUrl.startsWith('http')) && (
                              <span className="text-emerald-300 inline-flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Uploaded to GitHub repo ✓
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              update('voiceMessageUrl', '')
                              setVoiceRepoStatus('idle')
                            }}
                            className="text-xs text-rose-300 underline"
                          >
                            Remove voice message
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div className="relative mx-auto w-20 h-20 flex items-center justify-center">
                            {recording && <span className="absolute inset-0 rounded-full bg-rose-500/30 animate-recording-ring" />}
                            <button
                              type="button"
                              onClick={recording ? stopRecording : startRecording}
                              className={`relative z-10 w-20 h-20 rounded-full flex items-center justify-center text-white shadow-xl ${
                                recording ? 'bg-rose-600' : 'bg-gradient-to-br from-fuchsia-600 to-purple-600'
                              }`}
                            >
                              {recording ? <Square className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
                            </button>
                          </div>
                          <p className="text-xs font-semibold text-slate-200">
                            {recording ? `Recording... ${recSeconds}s / 60s` : 'Speak from the heart (up to 60s)'}
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {BUILTIN_TRACKS.map((tr) => (
                          <button
                            key={tr.id}
                            type="button"
                            onClick={() => update('builtinMusic', tr.id)}
                            className={`p-4 rounded-2xl border text-left transition-all ${
                              data.builtinMusic === tr.id
                                ? 'bg-amber-500/15 border-amber-400 text-white'
                                : 'bg-slate-950/50 border-white/10 text-slate-300'
                            }`}
                          >
                            <p className="text-sm font-bold">{tr.label}</p>
                            <p className="text-[11px] text-slate-400 mt-0.5">{tr.desc}</p>
                          </button>
                        ))}
                      </div>
                      <div className="rounded-2xl border border-dashed border-white/15 p-4 space-y-3 text-center">
                        <label className="cursor-pointer inline-flex items-center gap-2 text-xs font-semibold text-amber-300 hover:text-amber-200">
                          <CloudUpload className="w-4 h-4" />
                          <span>
                            {data.songUrl
                              ? 'Replace Custom Song (auto-uploads to GitHub repo)'
                              : 'Upload MP3 / WAV / AAC (auto-uploads to GitHub repo)'}
                          </span>
                          <input type="file" accept="audio/*" onChange={handleSongUpload} className="hidden" />
                        </label>

                        <div className="max-w-md mx-auto">
                          <input
                            type="url"
                            placeholder="Or paste direct MP3 / audio link (https://...)"
                            value={data.songUrl.startsWith('http') ? data.songUrl : ''}
                            onChange={(e) => {
                              update('songUrl', e.target.value.trim())
                              setSongRepoStatus('idle')
                            }}
                            className="w-full rounded-xl bg-slate-950/70 border border-white/10 px-3.5 py-2 text-xs text-white placeholder:text-slate-500"
                          />
                        </div>

                        {data.songUrl && (
                          <div className="max-w-md mx-auto space-y-2 pt-1">
                            <audio src={data.songUrl} controls className="w-full h-9" />
                            <div className="flex items-center justify-between gap-2 text-[11px]">
                              {songRepoStatus === 'uploading' ? (
                                <span className="text-amber-300 inline-flex items-center gap-1.5">
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Uploading song to GitHub repo...
                                </span>
                              ) : songRepoStatus === 'uploaded' || data.songUrl.startsWith('http') ? (
                                <span className="text-emerald-300 inline-flex items-center gap-1">
                                  <CheckCircle2 className="w-3.5 h-3.5" /> Hosted in GitHub repo &amp; ready for all devices ✓
                                </span>
                              ) : songRepoStatus === 'needs-token' ? (
                                <span className="text-amber-200 text-left">
                                  Saved locally — connect GitHub token below to push to repo
                                </span>
                              ) : songRepoStatus === 'error' ? (
                                <span className="text-rose-300 text-left">{repoUploadError || 'Repo upload failed; saved locally'}</span>
                              ) : (
                                <span className="text-emerald-300">✓ Song ready</span>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  update('songUrl', '')
                                  setSongRepoStatus('idle')
                                }}
                                className="text-rose-300 underline shrink-0"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        )}

                        {(songRepoStatus === 'needs-token' || voiceRepoStatus === 'needs-token' || showTokenSetup) && (
                          <div className="max-w-md mx-auto rounded-xl bg-slate-900/80 border border-amber-400/25 p-3 text-left space-y-2">
                            <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-300">
                              <KeyRound className="w-3.5 h-3.5" />
                              <span>GitHub Repo Upload Token (stored only in your browser)</span>
                            </div>
                            <p className="text-[10px] text-slate-400">
                              To upload audio files directly from <code className="text-slate-200">github.io</code> into{' '}
                              <code className="text-slate-200">public/uploads/</code>, paste a fine-grained PAT with{' '}
                              <strong className="text-slate-200">Contents: Read &amp; Write</strong> on{' '}
                              <code className="text-slate-200">13m0rtalxta/wishprise-studio</code>.
                            </p>
                            <div className="flex gap-2">
                              <input
                                type="password"
                                placeholder="github_pat_..."
                                value={ghTokenInput}
                                onChange={(e) => setGhTokenInput(e.target.value)}
                                className="flex-1 rounded-lg bg-slate-950 border border-white/15 px-3 py-1.5 text-xs text-white"
                              />
                              <button
                                type="button"
                                onClick={handleSaveGithubTokenAndSync}
                                className="px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 text-xs font-bold shrink-0"
                              >
                                Save &amp; Upload
                              </button>
                            </div>
                          </div>
                        )}

                        {!showTokenSetup && songRepoStatus !== 'needs-token' && voiceRepoStatus !== 'needs-token' && (
                          <button
                            type="button"
                            onClick={() => setShowTokenSetup(true)}
                            className="text-[10px] text-slate-400 hover:text-amber-300 underline inline-flex items-center gap-1"
                          >
                            <Music className="w-3 h-3" /> Configure GitHub repo upload token
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* STEP 7: GIFT A BIRTHDAY FLOWER */}
              {step === 7 && (
                <div className="space-y-6 animate-fade-in">
                  <div className="text-center space-y-2">
                    <h2 className="text-3xl sm:text-4xl font-serif text-white">
                      Gift a <span className="font-hand text-4xl sm:text-5xl text-amber-300">Birthday Flower</span> 🌸
                    </h2>
                    <p className="text-xs font-serif italic text-slate-400">
                      &ldquo;Choose a beautiful 3D flower to hand over to them, or skip it.&rdquo;
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                    <div className="space-y-5">
                      <div className="space-y-2">
                        <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-amber-300">
                          RECIPIENT&apos;S CHARACTER STYLE
                        </p>
                        <div className="grid grid-cols-2 gap-2.5">
                          {(
                            [
                              { id: 'male', label: 'Male Character', icon: '🙋‍♂️' },
                              { id: 'female', label: 'Female Character', icon: '🙋‍♀️' },
                            ] as const
                          ).map((ch) => (
                            <button
                              key={ch.id}
                              type="button"
                              onClick={() => update('recipientGender', ch.id)}
                              className={`p-3 rounded-2xl border text-center transition-all ${
                                data.recipientGender === ch.id
                                  ? 'bg-fuchsia-500/15 border-fuchsia-400 text-white shadow-glow'
                                  : 'bg-slate-950/50 border-white/10 text-slate-300'
                              }`}
                            >
                              <div className="text-2xl mb-1">{ch.icon}</div>
                              <p className="text-xs font-bold">{ch.label}</p>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {(
                          [
                            { id: 'rose', label: 'Rose 🌹' },
                            { id: 'tulip', label: 'Tulip 🌷' },
                            { id: 'sunflower', label: 'Sunflower 🌻' },
                            { id: 'daisy', label: 'Daisy 🌼' },
                            { id: null, label: 'No Flower ❌' },
                          ] as const
                        ).map((f) => (
                          <button
                            key={String(f.id)}
                            type="button"
                            onClick={() => {
                              update('flowerType', f.id)
                              if (f.id === 'sunflower') update('flowerColor', '#fbbf24')
                              else if (f.id === 'daisy') update('flowerColor', '#ffffff')
                            }}
                            className={`p-2.5 rounded-xl border text-xs font-bold ${
                              data.flowerType === f.id
                                ? 'bg-amber-500/15 border-amber-400 text-white'
                                : 'bg-slate-950/50 border-white/10 text-slate-300'
                            }`}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>

                      {data.flowerType && (
                        <div className="space-y-2">
                          <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-amber-300">Petal Color</p>
                          <div className="flex flex-wrap gap-2.5">
                            {FLOWER_SWATCHES.map((sw) => (
                              <button
                                key={sw.hex}
                                type="button"
                                onClick={() => update('flowerColor', sw.hex)}
                                title={sw.label}
                                className={`w-6 h-6 rounded-full border-2 transition-transform ${
                                  data.flowerColor === sw.hex ? 'scale-125 border-white shadow-lg' : 'border-transparent'
                                }`}
                                style={{ backgroundColor: sw.hex }}
                              />
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="h-64 rounded-3xl bg-slate-950/60 border border-white/10 flex items-center justify-center overflow-hidden">
                      {data.flowerType ? (
                        <FlowerR3F type={data.flowerType} color={data.flowerColor} />
                      ) : (
                        <p className="text-xs text-slate-500 italic px-6 text-center">No flower selected.</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Footer Nav */}
              <div className="pt-6 border-t border-white/10 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => goToStep(step - 1)}
                  disabled={step === 1}
                  className="px-5 py-2.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-300 disabled:opacity-30 flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </button>

                {step < 7 ? (
                  <button
                    type="button"
                    onClick={() => goToStep(step + 1)}
                    className="px-6 py-2.5 rounded-full bg-gradient-to-r from-fuchsia-600 to-purple-600 hover:brightness-110 text-white text-xs font-bold shadow-glow flex items-center gap-1.5"
                  >
                    <span>Continue</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handlePublishFree}
                    className="px-7 py-3 rounded-full bg-gradient-to-r from-fuchsia-600 via-purple-600 to-amber-500 hover:brightness-110 text-white text-xs font-bold shadow-glow flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Finish &amp; Unlock Free Link →
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* FULL-SCREEN LIVE PREVIEW MODAL */}
      {fullPreview && (
        <div className="fixed inset-0 z-[100] bg-slate-950 flex flex-col">
          <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-white/10 bg-slate-950/90 backdrop-blur">
            <span className="text-xs font-bold uppercase tracking-widest text-rose-300">Live Interactive 3D Preview</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setFullPreview(false)
                  handlePublishFree()
                }}
                className="px-4 py-2 rounded-full bg-gradient-to-r from-fuchsia-600 to-rose-500 text-white text-xs font-bold"
              >
                Get Free Link →
              </button>
              <button
                type="button"
                onClick={() => setFullPreview(false)}
                className="p-2 rounded-full bg-white/10 text-white hover:bg-white/20"
                aria-label="Close preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            <ReceiverExperience surprise={data} isPreview />
          </div>
        </div>
      )}
    </div>
  )
}
