import { useRef, useState } from 'react'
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
  'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=900&auto=format&fit=crop&q=80'

const HIGHLIGHT_WORDS = ['endless joy', 'beautiful moments', 'magical moments', 'happiness', 'love', 'joy', 'medal', 'cake']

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
  const draggingRef = useRef(false)
  const [imgFailed, setImgFailed] = useState(false)

  const handleMove = (clientX: number, clientY: number, el: HTMLDivElement) => {
    if (!isEditable || !draggingRef.current || !onPhotoPositionChange) return
    const rect = el.getBoundingClientRect()
    const x = Math.max(0, Math.min(100, Math.round(((clientX - rect.left) / rect.width) * 100)))
    const y = Math.max(0, Math.min(100, Math.round(((clientY - rect.top) / rect.height) * 100)))
    onPhotoPositionChange({ x, y })
  }

  const photoSrc = photoUrlOrBase64 || (!imgFailed ? DEFAULT_BALLOONS_PHOTO : '')

  return (
    <div className="w-full" style={{ containerType: 'inline-size', containerName: 'hallmark' }}>
      <style>{`
        .hallmark-wrap {
          display: flex;
          flex-direction: column-reverse;
        }
        .hallmark-left {
          width: 100%;
          padding: 1.4rem;
        }
        .hallmark-right {
          width: 100%;
          height: 210px;
        }
        @container hallmark (min-width: 450px) {
          .hallmark-wrap {
            flex-direction: row;
            min-height: 430px;
          }
          .hallmark-left {
            width: 52%;
            padding: 1.75rem;
          }
          .hallmark-right {
            width: 48%;
            height: auto;
            min-height: 430px;
          }
        }
      `}</style>

      <div
        className="hallmark-wrap rounded-[28px] overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.45)] border select-none"
        style={{ backgroundColor: theme.cardBg, borderColor: theme.quoteBorder }}
      >
        {/* LEFT: WARM HALLMARK PAPER PAGE */}
        <div
          className="hallmark-left relative flex flex-col justify-between overflow-hidden"
          style={{
            backgroundImage: `linear-gradient(to bottom, ${theme.paperBgStart}, ${theme.paperBgEnd})`,
            color: theme.textColor,
          }}
        >
          {/* Floating subtle heart & sparkle */}
          <svg
            className="absolute top-5 right-5 w-5 h-5 opacity-30 pointer-events-none"
            viewBox="0 0 24 24"
            fill={theme.heartColor}
          >
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>

          {/* Heading */}
          <div className="relative z-10 space-y-1 text-left">
            <h3
              className="text-3xl sm:text-4xl font-semibold leading-none"
              style={{ fontFamily: "'Playfair Display', Georgia, serif", color: theme.headingColor }}
            >
              Happy
            </h3>
            <p
              className="text-5xl sm:text-6xl leading-[0.95] bg-clip-text text-transparent py-1"
              style={{
                fontFamily: "'Great Vibes', 'Dancing Script', cursive",
                backgroundImage: `linear-gradient(90deg, ${theme.scriptGradientStart}, ${theme.scriptGradientEnd})`,
              }}
            >
              Birthday!
            </p>
            <div className="w-12 h-[1.5px] mt-2" style={{ backgroundColor: theme.standColor }} />
          </div>

          {/* Body Message */}
          <div className="relative z-10 py-5 space-y-3">
            <p
              className="text-base sm:text-lg leading-relaxed"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", overflowWrap: 'anywhere' }}
            >
              <HighlightedMessage
                text={message || "Wishing you a day filled with endless joy, beautiful moments, and all the love your heart can hold."}
                start={theme.scriptGradientStart}
                end={theme.scriptGradientEnd}
              />
            </p>

            <p
              className="text-lg italic"
              style={{ fontFamily: "'Alex Brush', 'Dancing Script', cursive", color: theme.scriptGradientEnd }}
            >
              For {receiverName || 'Someone Special'} — you&apos;re truly special! ❤️
            </p>
          </div>

          {/* Footer: Signature + Mini Illustrated Cake */}
          <div className="relative z-10 flex items-end justify-between gap-3 pt-2 border-t" style={{ borderColor: theme.quoteBorder }}>
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] opacity-60">With love,</p>
              <p
                className="text-2xl font-bold leading-tight"
                style={{ fontFamily: "'Alex Brush', 'Dancing Script', cursive", color: theme.headingColor }}
              >
                {senderName || 'Your Secret Admirer'}
              </p>
            </div>

            <svg viewBox="0 0 120 120" className="w-14 h-14 shrink-0">
              <path d="M25 100 h70 v4 h-70 z" fill={theme.standColor} />
              <path d="M46 104 h28 l-5 10 h-18 z" fill={theme.standColor} opacity="0.85" />
              <rect x="30" y="70" width="60" height="28" rx="5" fill={theme.cakeIcing} />
              <rect x="40" y="46" width="40" height="24" rx="4" fill={theme.cakeIcing} opacity="0.9" />
              <rect x="59" y="30" width="2.5" height="16" fill={theme.headingColor} />
              <path d="M60 20 c-3 4, 3 9, 0 11 c-3-2, 3-7, 0-11 z" fill={theme.heartColor} />
            </svg>
          </div>
        </div>

        {/* RIGHT: FULL-BLEED CELEBRATION PHOTO */}
        <div
          onPointerDown={() => {
            if (isEditable) draggingRef.current = true
          }}
          onPointerMove={(e) => handleMove(e.clientX, e.clientY, e.currentTarget)}
          onPointerUp={() => {
            draggingRef.current = false
          }}
          onPointerLeave={() => {
            draggingRef.current = false
          }}
          className={`hallmark-right relative overflow-hidden bg-gradient-to-br from-fuchsia-600 via-rose-500 to-amber-400 ${
            isEditable && photoUrlOrBase64 ? 'cursor-move' : ''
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

          {isEditable && photoUrlOrBase64 && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/65 backdrop-blur px-3 py-1 rounded-full text-[10px] text-white whitespace-nowrap pointer-events-none">
              Drag photo to frame
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
