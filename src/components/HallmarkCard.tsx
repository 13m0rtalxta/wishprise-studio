import { useEffect, useRef, useState } from 'react'
import { Move } from 'lucide-react'
import { CARD_THEME_META } from '../constants/cake'
import { CardStyleId } from '../types/surprise'

interface HallmarkCardProps {
  receiverName: string
  senderName: string
  message: string
  photoUrlOrBase64?: string
  cardStyle: CardStyleId
  photoPosition?: { x: number; y: number }
  onPhotoPositionChange?: (pos: { x: number; y: number }) => void
  isEditable?: boolean
}

const DEFAULT_BALLOONS_PHOTO =
  'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=1000&auto=format&fit=crop&q=80'

const HIGHLIGHT_WORDS = [
  'endless joy',
  'beautiful moments',
  'magical moments',
  'happiness',
  'love',
  'joy',
  'medal',
  'cake',
]

function HighlightedMessage({ text, start, end }: { text: string; start: string; end: string }) {
  const regex = new RegExp(`(${HIGHLIGHT_WORDS.join('|')})`, 'gi')
  const parts = text.split(regex)
  return (
    <>
      {parts.map((part, idx) =>
        HIGHLIGHT_WORDS.some((w) => w.toLowerCase() === part.toLowerCase()) ? (
          <span
            key={idx}
            className="font-bold bg-clip-text text-transparent"
            style={{ backgroundImage: `linear-gradient(90deg, ${start}, ${end})` }}
          >
            {part}
          </span>
        ) : (
          <span key={idx}>{part}</span>
        )
      )}
    </>
  )
}

export function HallmarkCard({
  receiverName,
  senderName,
  message,
  photoUrlOrBase64,
  cardStyle,
  photoPosition = { x: 50, y: 50 },
  onPhotoPositionChange,
  isEditable = false,
}: HallmarkCardProps) {
  const theme = CARD_THEME_META[cardStyle] || CARD_THEME_META.luxury
  const containerRef = useRef<HTMLDivElement>(null)
  const draggingRef = useRef(false)
  const dragStartRef = useRef({ x: 0, y: 0, posX: 50, posY: 50 })
  const [imgFailed, setImgFailed] = useState(false)

  useEffect(() => {
    setImgFailed(false)
  }, [photoUrlOrBase64])

  const beginDrag = (clientX: number, clientY: number) => {
    if (!isEditable) return
    draggingRef.current = true
    dragStartRef.current = { x: clientX, y: clientY, posX: photoPosition.x, posY: photoPosition.y }
  }

  const moveDrag = (clientX: number, clientY: number) => {
    if (!isEditable || !draggingRef.current || !onPhotoPositionChange || !containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const dx = clientX - dragStartRef.current.x
    const dy = clientY - dragStartRef.current.y
    const x = Math.max(0, Math.min(100, Math.round(dragStartRef.current.posX - (dx / rect.width) * 100)))
    const y = Math.max(0, Math.min(100, Math.round(dragStartRef.current.posY - (dy / rect.height) * 100)))
    onPhotoPositionChange({ x, y })
  }

  const photoSrc = photoUrlOrBase64 || (!imgFailed ? DEFAULT_BALLOONS_PHOTO : '')

  return (
    <div className="w-full" style={{ containerType: 'inline-size', containerName: 'hallmark' }}>
      <style>{`
        @keyframes candleFlicker {
          0%, 100% { transform: scaleY(1); opacity: 0.9; }
          50% { transform: scaleY(1.16) skewX(-2deg); opacity: 1; }
        }
        @keyframes floatHeartSlow {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-7px) rotate(3deg); }
        }
        .hallmark-wrap {
          display: flex;
          flex-direction: column-reverse;
        }
        .hallmark-left {
          width: 100%;
          padding: 1.5rem 1.25rem;
          text-align: center;
          align-items: center;
        }
        .hallmark-right {
          width: 100%;
          height: 195px;
        }
        .hallmark-divider {
          margin-left: auto;
          margin-right: auto;
        }
        .hallmark-sig-row {
          justify-content: center;
        }
        .hallmark-footer {
          align-items: center;
        }
        @container hallmark (min-width: 470px) {
          .hallmark-wrap {
            flex-direction: row;
            min-height: 450px;
          }
          .hallmark-left {
            width: 51%;
            padding: 2rem;
            text-align: left;
            align-items: flex-start;
          }
          .hallmark-right {
            width: 49%;
            height: auto;
            min-height: 450px;
          }
          .hallmark-divider {
            margin-left: 0;
            margin-right: 0;
          }
          .hallmark-sig-row {
            justify-content: flex-start;
          }
          .hallmark-footer {
            align-items: flex-start;
          }
        }
      `}</style>

      <div
        className="hallmark-wrap rounded-[28px] overflow-hidden shadow-[0_32px_95px_rgba(0,0,0,0.45)] border select-none"
        style={{ backgroundColor: theme.cardBg, borderColor: theme.quoteBorder }}
      >
        {/* LEFT / BOTTOM: LUXURY PAPER PAGE */}
        <div
          className="hallmark-left relative flex flex-col justify-between overflow-hidden"
          style={{
            backgroundImage: `linear-gradient(to bottom, ${theme.paperBgStart}, ${theme.paperBgEnd})`,
            color: theme.textColor,
          }}
        >
          {/* Subtle Paper Grain Texture */}
          <div
            className="absolute inset-0 pointer-events-none opacity-[0.045]"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
            }}
          />

          {/* Ambient Floating Hearts & Stars */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
            <svg
              className="absolute top-9 right-8 w-5 h-5"
              style={{ color: `${theme.heartColor}4d`, animation: 'floatHeartSlow 7s infinite ease-in-out' }}
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
            <svg
              className="absolute top-20 left-8 w-3.5 h-3.5"
              style={{ color: `${theme.standColor}55` }}
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
            </svg>
          </div>

          {/* 1. Heading */}
          <div className="relative z-10 w-full space-y-1">
            <h3
              className="text-2xl sm:text-3xl font-medium leading-none"
              style={{ fontFamily: "'Playfair Display', Georgia, serif", color: theme.headingColor }}
            >
              Happy
            </h3>
            <p
              className="text-5xl sm:text-6xl leading-[0.9] bg-clip-text text-transparent py-1 drop-shadow-[0_2px_8px_rgba(255,122,138,0.16)]"
              style={{
                fontFamily: "'Great Vibes', 'Dancing Script', cursive",
                backgroundImage: `linear-gradient(to bottom, ${theme.scriptGradientStart}, ${theme.scriptGradientEnd})`,
              }}
            >
              Birthday!
            </p>
            <div className="hallmark-divider w-14 h-[1.5px] mt-2" style={{ backgroundColor: `${theme.standColor}55` }} />
          </div>

          {/* 2. Body Quote + Script Tagline */}
          <div className="relative z-10 py-4 w-full space-y-3">
            <p
              className="text-[15px] sm:text-[18px] leading-relaxed font-medium"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", overflowWrap: 'anywhere' }}
            >
              <HighlightedMessage
                text={
                  message ||
                  'Wishing you a day filled with endless joy, beautiful moments, and all the love your heart can hold.'
                }
                start={theme.scriptGradientStart}
                end={theme.scriptGradientEnd}
              />
            </p>

            <div className="hallmark-sig-row flex items-center gap-1.5">
              <span
                className="text-2xl leading-none bg-clip-text text-transparent"
                style={{
                  fontFamily: "'Alex Brush', 'Dancing Script', cursive",
                  backgroundImage: `linear-gradient(90deg, ${theme.scriptGradientStart}, ${theme.scriptGradientEnd})`,
                }}
              >
                You&apos;re truly special!
              </span>
              <span style={{ color: theme.heartColor }} className="text-sm">
                ♥
              </span>
            </div>
          </div>

          {/* 3. Multi-Tier 3-Candle Cake SVG + Enjoy Quote Pill */}
          <div className="relative z-10 w-full flex items-center justify-between gap-3 pt-2">
            <svg viewBox="0 0 120 130" className="w-20 h-24 shrink-0 drop-shadow-sm">
              <path d="M30 112 h60 v3 h-60 z" fill={theme.standColor} />
              <path d="M45 115 h30 l-6 12 h-18 z" fill={theme.standColor} opacity="0.9" />
              <rect x="30" y="78" width="60" height="30" rx="4" fill={theme.cardBg} stroke={theme.quoteBorder} strokeWidth="1" />
              <path
                d="M30 82 c5 3, 10 3, 15 0 c5-3, 10-3, 15 0 c5 3, 10 3, 15 0 c5-3, 10-3, 15 0 v8 h-60 z"
                fill={theme.cakeIcing}
                opacity="0.95"
              />
              <rect x="40" y="50" width="40" height="28" rx="3" fill={theme.cardBg} stroke={theme.quoteBorder} strokeWidth="1" />
              <path
                d="M40 54 c3.3 2, 6.6 2, 10 0 c3.3-2, 6.6-2, 10 0 c3.3 2, 6.6 2, 10 0 c3.3-2, 6.6-2, 10 0 v6 h-40 z"
                fill={theme.cakeIcing}
              />
              <path d="M60 66 l-3-3 a4 4 0 0 1 6 0 z" fill={theme.heartColor} />
              {/* 3 Candles + Flickering Flames */}
              <rect x="48" y="36" width="2" height="14" fill={theme.headingColor} opacity="0.8" />
              <path
                d="M49 30 c-1.5 1.5, 1.5 5, 0 6 c-1.5-1, 1.5-4.5, 0-6 z"
                fill={theme.heartColor}
                style={{ transformOrigin: 'bottom', animation: 'candleFlicker 1.4s infinite ease-in-out' }}
              />
              <rect x="60" y="32" width="2" height="18" fill={theme.headingColor} opacity="0.8" />
              <path
                d="M61 25 c-1.5 1.5, 1.5 5, 0 6 c-1.5-1, 1.5-4.5, 0-6 z"
                fill={theme.standColor}
                style={{ transformOrigin: 'bottom', animation: 'candleFlicker 1.1s infinite ease-in-out' }}
              />
              <rect x="71" y="36" width="2" height="14" fill={theme.headingColor} opacity="0.8" />
              <path
                d="M72 30 c-1.5 1.5, 1.5 5, 0 6 c-1.5-1, 1.5-4.5, 0-6 z"
                fill={theme.heartColor}
                style={{ transformOrigin: 'bottom', animation: 'candleFlicker 1.6s infinite ease-in-out' }}
              />
            </svg>

            <div
              className="rounded-2xl p-3.5 max-w-[170px] text-center shadow-sm relative overflow-hidden border"
              style={{ backgroundColor: theme.quoteBg, borderColor: theme.quoteBorder }}
            >
              <p
                className="text-xs italic leading-snug relative z-10"
                style={{ fontFamily: "'Playfair Display', Georgia, serif", color: theme.headingColor }}
              >
                Enjoy your day to the fullest!
              </p>
              <svg
                className="absolute -bottom-2 -right-2 w-11 h-11"
                style={{ color: `${theme.heartColor}22` }}
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </div>
          </div>

          {/* 4. Signature + Heart Divider */}
          <div className="hallmark-footer mt-5 flex flex-col relative z-10 w-full">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span
                className="text-xl"
                style={{ fontFamily: "'Alex Brush', 'Dancing Script', cursive", color: `${theme.headingColor}cc` }}
              >
                With lots of love
              </span>
              <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: theme.heartColor }} />
              <span
                className="text-xs font-black tracking-wide"
                style={{ fontFamily: "'Playfair Display', Georgia, serif", color: theme.headingColor }}
              >
                {receiverName || senderName || 'Someone Special'}
              </span>
            </div>

            <div className="flex items-center gap-2.5 mt-1.5 w-36 opacity-35">
              <div className="h-[0.5px] flex-1" style={{ backgroundColor: theme.headingColor }} />
              <svg className="w-2.5 h-2.5" style={{ color: theme.headingColor }} viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
              <div className="h-[0.5px] flex-1" style={{ backgroundColor: theme.headingColor }} />
            </div>
          </div>
        </div>

        {/* RIGHT / TOP: FULL-BLEED PHOTO */}
        <div
          ref={containerRef}
          onMouseDown={(e) => {
            e.preventDefault()
            beginDrag(e.clientX, e.clientY)
          }}
          onMouseMove={(e) => moveDrag(e.clientX, e.clientY)}
          onMouseUp={() => {
            draggingRef.current = false
          }}
          onMouseLeave={() => {
            draggingRef.current = false
          }}
          onTouchStart={(e) => {
            if (e.touches[0]) beginDrag(e.touches[0].clientX, e.touches[0].clientY)
          }}
          onTouchMove={(e) => {
            if (e.touches[0]) moveDrag(e.touches[0].clientX, e.touches[0].clientY)
          }}
          onTouchEnd={() => {
            draggingRef.current = false
          }}
          className={`hallmark-right relative overflow-hidden bg-gradient-to-br from-fuchsia-600 via-rose-500 to-amber-400 group/img ${
            isEditable ? 'cursor-grab active:cursor-grabbing' : ''
          }`}
        >
          {photoSrc ? (
            <img
              src={photoSrc}
              alt={receiverName}
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover pointer-events-none"
              style={{ objectPosition: `${photoPosition.x}% ${photoPosition.y}%` }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-6 text-center text-white">
              <div className="space-y-2">
                <p className="text-4xl">🎈🎂🎉</p>
                <p className="font-serif italic text-sm opacity-90">Celebration Moment</p>
              </div>
            </div>
          )}

          {isEditable && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-black/65 backdrop-blur-md border border-white/20 px-3.5 py-1.5 rounded-full text-[11px] font-medium text-white flex items-center gap-1.5 whitespace-nowrap shadow-lg pointer-events-none">
              <Move className="w-3 h-3" /> Drag photo to position
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
