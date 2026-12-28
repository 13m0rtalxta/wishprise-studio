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
  Check,
  X,
  Trash2,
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
import { ReceiverExperience } from '../components/ReceiverExperience'
import { blobToDataUrl, compressImageFile, createId, encodeSurpriseForUrl, saveSurpriseLocal } from '../utils/storageService'

const BUILTIN_TRACKS: { id: BuiltinMusicId; label: string; desc: string }[] = [
  { id: 'happy_birthday', label: '🎂 Classic Happy Birthday', desc: 'Warm synth chimes melody' },
  { id: 'music_box', label: '✨ Enchanted Music Box', desc: 'Dreamy crystal lullaby' },
  { id: 'celebration_synth', label: '🎉 Celebration Fanfare', desc: 'Upbeat joyful arpeggio' },
  { id: 'ambient_stars', label: '🌌 Cosmic Starlight', desc: 'Soft atmospheric chords' },
  { id: 'none', label: '🔇 Silent / Voice Only', desc: 'Focus purely on your voice note' },
]

export function CreatePage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const [step, setStep] = useState(1)
  const [audioTab, setAudioTab] = useState<'voice' | 'music'>('voice')
  const [msgCat, setMsgCat] = useState<'short' | 'emotional' | 'funny' | 'blessing'>('short')
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop')
  const [fullPreview, setFullPreview] = useState(false)
  const [error, setError] = useState('')

  // Voice recording state
  const [recording, setRecording] = useState(false)
  const [recSeconds, setRecSeconds] = useState(0)
  const recorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const timerRef = useRef<number | null>(null)

  const [data, setData] = useState<SurpriseData>(() => ({
    id: createId('w'),
    createdAt: Date.now(),
    senderName: searchParams.get('sender') || '',
    receiverName: searchParams.get('receiver') || '',
    recipientGender: 'other',
    cakeFlavor: (searchParams.get('flavor') as CakeFlavor) || 'strawberry',
    cakeStyle: 'classic',
    candleCount: 3,
    cardMessage: searchParams.get('message') || CARD_MESSAGE_PRESETS.short[0],
    cardPhotoBase64: '',
    cardPhotoX: 50,
    cardPhotoY: 50,
    cardStyle: 'luxury',
    voiceMessageUrl: '',
    songUrl: '',
    builtinMusic: 'happy_birthday',
    flowerType: (searchParams.get('flower') as FlowerType) || 'rose',
    flowerColor: '#ff3388',
    introMessage: 'Someone crafted a private 3D birthday universe just for you. Step inside...',
    personalNote: 'P.S. Thank you for being such an extraordinary light in my life ❤️',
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

  const nextStep = () => {
    if (step === 1 && (!data.receiverName.trim() || !data.senderName.trim())) {
      setError('Please enter both their name and your name to continue.')
      return
    }
    setError('')
    setStep((s) => Math.min(7, s + 1))
  }

  const prevStep = () => {
    setError('')
    setStep((s) => Math.max(1, s - 1))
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

  const handleSongUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      setError('Audio file is too large. Please keep it under 2MB.')
      return
    }
    const url = await blobToDataUrl(file)
    update('songUrl', url)
    setError('')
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
        if (blob.size > 2 * 1024 * 1024) {
          setError('Voice note exceeded 2MB. Try a shorter recording.')
          return
        }
        const url = await blobToDataUrl(blob)
        update('voiceMessageUrl', url)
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

  const handlePublishFree = () => {
    const finalSurprise: SurpriseData = {
      ...data,
      id: data.id || createId('w'),
      createdAt: Date.now(),
      senderName: data.senderName.trim() || 'Friend',
      receiverName: data.receiverName.trim() || 'Someone Special',
    }
    saveSurpriseLocal(finalSurprise)
    const encoded = encodeSurpriseForUrl(finalSurprise)
    navigate(`/share/${finalSurprise.id}?d=${encoded}`)
  }

  return (
    <div className="relative z-10 pt-24 pb-20 px-4 sm:px-6">
      <div className={`mx-auto transition-all duration-500 ${step === 3 ? 'max-w-5xl' : 'max-w-3xl'}`}>
        {/* Progress Header */}
        <div className="glass-panel rounded-3xl p-4 sm:px-6 mb-6 flex items-center justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] font-bold text-magical-300">
              Birthday · Creation Progress
            </p>
            <p className="font-serif italic text-sm text-white">Step {step} of 7</p>
          </div>
          <div className="flex-1 max-w-xs h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-fuchsia-500 via-purple-500 to-amber-400 transition-all duration-500"
              style={{ width: `${(step / 7) * 100}%` }}
            />
          </div>
          <button
            type="button"
            onClick={() => setFullPreview(true)}
            className="px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white flex items-center gap-1.5"
          >
            <Eye className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden sm:inline">Live Preview</span>
          </button>
        </div>

        {error && (
          <div className="mb-5 rounded-2xl bg-rose-500/15 border border-rose-400/30 px-4 py-3 text-xs sm:text-sm text-rose-200 text-center">
            {error}
          </div>
        )}

        {/* Step Card */}
        <div className="glass-panel rounded-[2rem] p-6 sm:p-10 shadow-2xl space-y-8">
          {/* STEP 1: NAMES */}
          {step === 1 && (
            <div className="space-y-6 animate-fade-in">
              <div className="text-center space-y-2">
                <h1 className="text-3xl sm:text-4xl font-serif text-white">
                  Whose day are we <span className="font-hand text-4xl sm:text-5xl text-magical-300">celebrating?</span>
                </h1>
                <p className="text-sm font-serif italic text-slate-400">
                  &ldquo;Every great surprise begins with a thought for someone special.&rdquo;
                </p>
              </div>

              <div className="space-y-4 max-w-md mx-auto">
                <div className="space-y-1.5">
                  <label className="text-[11px] uppercase tracking-[0.2em] font-bold text-slate-400">Their Name (Receiver)</label>
                  <input
                    type="text"
                    value={data.receiverName}
                    onChange={(e) => update('receiverName', e.target.value)}
                    placeholder="e.g. Sarah"
                    className="w-full rounded-2xl bg-slate-950/70 border border-white/15 px-4 py-3.5 text-white placeholder-slate-500 focus:outline-none focus:border-fuchsia-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] uppercase tracking-[0.2em] font-bold text-slate-400">Your Name (Sender)</label>
                  <input
                    type="text"
                    value={data.senderName}
                    onChange={(e) => update('senderName', e.target.value)}
                    placeholder="e.g. Alex"
                    className="w-full rounded-2xl bg-slate-950/70 border border-white/15 px-4 py-3.5 text-white placeholder-slate-500 focus:outline-none focus:border-fuchsia-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] uppercase tracking-[0.2em] font-bold text-slate-400">Celebrant Vibe</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['female', 'male', 'other'] as const).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => update('recipientGender', g)}
                        className={`py-2.5 rounded-xl text-xs font-semibold border capitalize transition-all ${
                          data.recipientGender === g
                            ? 'bg-magical-500/20 border-magical-400 text-white'
                            : 'bg-white/5 border-white/10 text-slate-400'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: 3D CAKE & CANDLES */}
          {step === 2 && (
            <div className="space-y-7 animate-fade-in">
              <div className="text-center space-y-1">
                <h2 className="text-3xl font-serif text-white">
                  Design Their <span className="font-hand text-4xl text-magical-300">3D Cake</span>
                </h2>
                <p className="text-xs text-slate-400">Drag to rotate the live 3D cake preview below!</p>
              </div>

              <div className="h-64 sm:h-72 rounded-3xl bg-slate-950/60 border border-white/10 overflow-hidden relative">
                <Cake3D
                  flavor={data.cakeFlavor}
                  style={data.cakeStyle}
                  candles={data.candleCount}
                  candlesLit
                  isCut={false}
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold uppercase tracking-wider text-slate-300">Candles on Cake</span>
                  <span className="text-amber-300 font-bold">{data.candleCount} Candles</span>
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

              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-300">Cake Shape (10 Styles)</p>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {(Object.keys(CAKE_STYLE_META) as CakeStyle[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => update('cakeStyle', st)}
                      className={`p-3 rounded-2xl border text-left transition-all ${
                        data.cakeStyle === st
                          ? 'bg-fuchsia-500/15 border-fuchsia-400 text-white shadow-glow'
                          : 'bg-slate-950/50 border-white/10 text-slate-300 hover:bg-white/5'
                      }`}
                    >
                      <p className="text-xs font-bold">{CAKE_STYLE_META[st].label}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{CAKE_STYLE_META[st].subtitle}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-300">Flavor Profile (10 Flavors)</p>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {(Object.keys(CAKE_FLAVOR_META) as CakeFlavor[]).map((fl) => (
                    <button
                      key={fl}
                      type="button"
                      onClick={() => update('cakeFlavor', fl)}
                      className={`p-3 rounded-2xl border text-left transition-all flex items-center gap-2.5 ${
                        data.cakeFlavor === fl
                          ? 'bg-fuchsia-500/15 border-fuchsia-400 text-white shadow-glow'
                          : 'bg-slate-950/50 border-white/10 text-slate-300 hover:bg-white/5'
                      }`}
                    >
                      <span
                        className="w-5 h-5 rounded-full shrink-0 border border-white/30"
                        style={{ backgroundColor: CAKE_FLAVOR_META[fl].baseColor }}
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold truncate">{CAKE_FLAVOR_META[fl].label}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: HALLMARK CARD & PHOTO */}
          {step === 3 && (
            <div className="space-y-6 animate-fade-in">
              <div className="text-center space-y-1">
                <h2 className="text-3xl font-serif text-white">
                  Craft Their <span className="font-hand text-4xl text-magical-300">Greeting Card</span>
                </h2>
                <p className="text-xs text-slate-400 italic">
                  This Hallmark-style card floats out of the magical box after they cut the cake.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 space-y-5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-300">Card Message ({data.cardMessage.length}/300)</span>
                      <button
                        type="button"
                        onClick={() => {
                          const list = CARD_MESSAGE_PRESETS[msgCat]
                          update('cardMessage', list[Math.floor(Math.random() * list.length)])
                        }}
                        className="text-magical-300 hover:text-white flex items-center gap-1 font-semibold"
                      >
                        <Shuffle className="w-3 h-3" /> Shuffle
                      </button>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {(['short', 'emotional', 'funny', 'blessing'] as const).map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => {
                            setMsgCat(cat)
                            update('cardMessage', CARD_MESSAGE_PRESETS[cat][0])
                          }}
                          className={`py-1.5 rounded-lg text-[10px] font-bold uppercase border ${
                            msgCat === cat ? 'bg-magical-500/20 border-magical-400 text-white' : 'bg-white/5 border-white/10 text-slate-400'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                    <textarea
                      rows={4}
                      maxLength={300}
                      value={data.cardMessage}
                      onChange={(e) => update('cardMessage', e.target.value)}
                      className="w-full rounded-2xl bg-slate-950/70 border border-white/10 p-3.5 text-sm text-white resize-none focus:outline-none focus:border-fuchsia-400"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-300 block">Add Their Photo (Optional)</label>
                    <div className="flex items-center gap-3">
                      <label className="flex-1 py-3 px-4 rounded-2xl border-2 border-dashed border-white/15 hover:border-fuchsia-400/50 cursor-pointer text-xs text-slate-300 flex items-center justify-center gap-2 bg-slate-950/50">
                        <Upload className="w-4 h-4 text-magical-300" />
                        <span>{data.cardPhotoBase64 ? 'Replace Photo' : 'Upload JPG / PNG'}</span>
                        <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                      </label>
                      {data.cardPhotoBase64 && (
                        <button
                          type="button"
                          onClick={() => update('cardPhotoBase64', '')}
                          className="p-3 rounded-2xl bg-rose-500/15 text-rose-300 hover:bg-rose-500/25"
                          aria-label="Remove photo"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    {data.cardPhotoBase64 && (
                      <p className="text-[11px] text-magical-300">👉 Drag the photo inside the preview to re-frame!</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-300 block">Card Theme (5 Styles)</label>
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
                            className="w-6 h-6 rounded-full border border-white/25"
                            style={{ background: CARD_THEME_META[id].paperBgStart }}
                          />
                          <span className="text-[10px] font-semibold text-slate-200">{CARD_THEME_META[id].label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400">Live Greeting Card Preview</span>
                    <div className="flex gap-1 p-1 rounded-xl bg-slate-950/60 border border-white/10">
                      {(['desktop', 'tablet', 'mobile'] as const).map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setPreviewDevice(d)}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase ${
                            previewDevice === d ? 'bg-white/15 text-white' : 'text-slate-400'
                          }`}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  </div>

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
          )}

          {/* STEP 4: VOICE NOTE & SONG */}
          {step === 4 && (
            <div className="space-y-6 animate-fade-in">
              <div className="text-center space-y-1">
                <h2 className="text-3xl font-serif text-white">
                  Voice &amp; <span className="font-hand text-4xl text-amber-300">Celebration Music</span>
                </h2>
                <p className="text-xs font-serif italic text-slate-400">
                  &ldquo;A melody for the mood, a voice for the heart.&rdquo;
                </p>
              </div>

              <div className="flex p-1.5 bg-black/40 rounded-2xl border border-white/10 max-w-sm mx-auto">
                <button
                  type="button"
                  onClick={() => setAudioTab('voice')}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                    audioTab === 'voice' ? 'bg-fuchsia-600 text-white shadow' : 'text-slate-400'
                  }`}
                >
                  🎤 Your Voice
                </button>
                <button
                  type="button"
                  onClick={() => setAudioTab('music')}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                    audioTab === 'music' ? 'bg-amber-500 text-slate-950 shadow' : 'text-slate-400'
                  }`}
                >
                  🎵 The Song
                </button>
              </div>

              {audioTab === 'voice' ? (
                <div className="max-w-md mx-auto rounded-3xl bg-slate-950/60 border border-white/10 p-6 text-center space-y-5">
                  {data.voiceMessageUrl ? (
                    <div className="space-y-4">
                      <p className="text-sm font-semibold text-emerald-300">✨ Voice note recorded!</p>
                      <audio src={data.voiceMessageUrl} controls className="w-full" />
                      <button
                        type="button"
                        onClick={() => update('voiceMessageUrl', '')}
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
                          className={`relative z-10 w-20 h-20 rounded-full flex items-center justify-center text-white shadow-xl transition-transform hover:scale-105 ${
                            recording ? 'bg-rose-600' : 'bg-gradient-to-br from-fuchsia-600 to-purple-600'
                          }`}
                        >
                          {recording ? <Square className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
                        </button>
                      </div>
                      <p className="text-xs font-semibold text-slate-200">
                        {recording ? `Recording... ${recSeconds}s / 60s (Tap to stop)` : 'Tap microphone to record up to 60s'}
                      </p>
                      <p className="text-[11px] text-slate-500">Optional — you can also skip and use a melody!</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {BUILTIN_TRACKS.map((tr) => (
                      <button
                        key={tr.id}
                        type="button"
                        onClick={() => update('builtinMusic', tr.id)}
                        className={`p-4 rounded-2xl border text-left transition-all ${
                          data.builtinMusic === tr.id
                            ? 'bg-amber-500/15 border-amber-400 text-white'
                            : 'bg-slate-950/50 border-white/10 text-slate-300 hover:bg-white/5'
                        }`}
                      >
                        <p className="text-sm font-bold">{tr.label}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">{tr.desc}</p>
                      </button>
                    ))}
                  </div>

                  <div className="rounded-2xl border border-dashed border-white/15 p-4 text-center">
                    <label className="cursor-pointer inline-flex items-center gap-2 text-xs font-semibold text-amber-300 hover:text-amber-200">
                      <Music className="w-4 h-4" />
                      <span>{data.songUrl ? 'Custom audio uploaded ✓ (Click to replace)' : 'Or upload custom MP3 / WAV / AAC (up to 2MB)'}</span>
                      <input type="file" accept="audio/*" onChange={handleSongUpload} className="hidden" />
                    </label>
                    {data.songUrl && (
                      <button type="button" onClick={() => update('songUrl', '')} className="block mx-auto mt-2 text-[11px] text-rose-300 underline">
                        Remove custom song
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 5: 3D FLOWER BOUQUET */}
          {step === 5 && (
            <div className="space-y-6 animate-fade-in">
              <div className="text-center space-y-1">
                <h2 className="text-3xl font-serif text-white">
                  Choose a <span className="font-hand text-4xl text-pink-300">3D Flower Gift</span>
                </h2>
                <p className="text-xs text-slate-400 italic">Hand over an interactive 3D flower before the final card reveal.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <div className="space-y-5">
                  <div className="grid grid-cols-2 gap-2.5">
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
                        className={`p-3 rounded-xl border text-xs font-bold transition-all ${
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
                      <p className="text-[11px] uppercase tracking-[0.2em] font-bold text-amber-300">Petal Color</p>
                      <div className="flex flex-wrap gap-3">
                        {FLOWER_SWATCHES.map((sw) => (
                          <button
                            key={sw.hex}
                            type="button"
                            onClick={() => update('flowerColor', sw.hex)}
                            title={sw.label}
                            className={`w-7 h-7 rounded-full border-2 transition-transform ${
                              data.flowerColor === sw.hex ? 'scale-125 border-white shadow-lg' : 'border-transparent hover:scale-110'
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
                    <p className="text-xs text-slate-500 italic px-6 text-center">
                      No flower selected — receiver will proceed straight to the celebration door.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STEP 6: MESSAGES & SPIN WHEEL */}
          {step === 6 && (
            <div className="space-y-6 animate-fade-in">
              <div className="text-center space-y-1">
                <h2 className="text-3xl font-serif text-white">
                  Story &amp; <span className="font-hand text-4xl text-magical-300">Wish Wheel</span>
                </h2>
                <p className="text-xs text-slate-400">Personalize the intro, secret note, and the 6 slices of their Wish Wheel.</p>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">Opening Teaser Message</label>
                  <textarea
                    rows={2}
                    value={data.introMessage}
                    onChange={(e) => update('introMessage', e.target.value)}
                    className="w-full rounded-2xl bg-slate-950/70 border border-white/10 p-3.5 text-sm text-white resize-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">Secret Hidden Personal Note</label>
                  <textarea
                    rows={2}
                    value={data.personalNote}
                    onChange={(e) => update('personalNote', e.target.value)}
                    className="w-full rounded-2xl bg-slate-950/70 border border-white/10 p-3.5 text-sm text-white resize-none"
                  />
                  <p className="text-[10px] text-slate-500 italic text-right">This note stays hidden behind a tap-to-reveal envelope!</p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">Final Sign-off Headline</label>
                  <input
                    type="text"
                    value={data.finalMessage}
                    onChange={(e) => update('finalMessage', e.target.value)}
                    className="w-full rounded-2xl bg-slate-950/70 border border-white/10 px-4 py-3 text-sm text-white"
                  />
                </div>

                <div className="space-y-2 pt-2">
                  <label className="text-xs font-bold text-amber-300 block">6 Spin Wheel Wishes</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {data.wheelOptions.map((opt, idx) => (
                      <input
                        key={idx}
                        type="text"
                        value={opt}
                        onChange={(e) => {
                          const next = [...data.wheelOptions]
                          next[idx] = e.target.value
                          update('wheelOptions', next)
                        }}
                        className="rounded-xl bg-slate-950/70 border border-white/10 px-3.5 py-2 text-xs text-white"
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 7: FINAL REVIEW & FREE PUBLISH */}
          {step === 7 && (
            <div className="space-y-6 animate-fade-in text-center">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold">
                <Check className="w-3.5 h-3.5" /> Ready to Share — 100% Free!
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif text-white">
                {data.receiverName}&apos;s 3D Surprise is Ready ✨
              </h2>
              <p className="text-sm text-slate-300 max-w-lg mx-auto">
                Preview the full 9-stage interactive 3D journey or generate your instant shareable link &amp; QR code right now.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left max-w-2xl mx-auto">
                <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5">
                  <p className="text-[10px] text-slate-400 uppercase">Recipient</p>
                  <p className="text-sm font-bold text-white truncate">{data.receiverName}</p>
                </div>
                <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5">
                  <p className="text-[10px] text-slate-400 uppercase">Cake</p>
                  <p className="text-sm font-bold text-white truncate">{CAKE_FLAVOR_META[data.cakeFlavor].label}</p>
                </div>
                <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5">
                  <p className="text-[10px] text-slate-400 uppercase">Flower</p>
                  <p className="text-sm font-bold text-white capitalize">{data.flowerType || 'None'}</p>
                </div>
                <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5">
                  <p className="text-[10px] text-slate-400 uppercase">Price</p>
                  <p className="text-sm font-bold text-emerald-300">$0 Free Forever</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setFullPreview(true)}
                  className="py-3.5 px-6 rounded-full bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm flex items-center justify-center gap-2"
                >
                  <Eye className="w-4 h-4 text-amber-300" /> Preview Full 3D Journey
                </button>
                <button
                  type="button"
                  onClick={handlePublishFree}
                  className="py-3.5 px-8 rounded-full bg-gradient-to-r from-fuchsia-600 via-purple-600 to-amber-500 text-white font-bold text-sm shadow-glow hover:brightness-110 flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" /> Create Free Surprise Link →
                </button>
              </div>
            </div>
          )}

          {/* Navigation Footer */}
          <div className="pt-6 border-t border-white/10 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={prevStep}
              disabled={step === 1}
              className="px-5 py-2.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-300 disabled:opacity-30 flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back
            </button>

            {step < 7 && (
              <button
                type="button"
                onClick={nextStep}
                className="px-6 py-2.5 rounded-full bg-gradient-to-r from-fuchsia-600 to-purple-600 hover:brightness-110 text-white text-xs font-bold shadow-glow flex items-center gap-1.5"
              >
                <span>Continue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* FULL-SCREEN LIVE PREVIEW MODAL */}
      {fullPreview && (
        <div className="fixed inset-0 z-[100] bg-slate-950 flex flex-col">
          <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-white/10 bg-slate-950/90 backdrop-blur">
            <span className="text-xs font-bold uppercase tracking-widest text-rose-300">
              Live Interactive 3D Preview
            </span>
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
