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
  const [hoveringPhoto, setHoveringPhoto] = useState(false)

  const handleMove = (clientX: number, clientY: number, el: HTMLDivElement) => {
    if (!isEditable || !draggingRef.current || !onPhotoPositionChange) return
    const rect = el.getBoundingClientRect()
    const x = Math.max(0, Math.min(100, Math.round(((clientX - rect.left) / rect.width) * 100)))
    const y = Math.max(0, Math.min(100, Math.round(((clientY - rect.top) / rect.height) * 100)))
    onPhotoPositionChange({ x, y })
  }

  return (
    <div
      className="relative rounded-3xl p-6 sm:p-8 shadow-2xl border overflow-hidden select-none"
      style={{
        background: `linear-gradient(155deg, ${theme.paperBgStart}, ${theme.paperBgEnd})`,
        borderColor: theme.quoteBorder,
        color: theme.textColor,
      }}
    >
      {/* Ambient floating hearts */}
      <svg className="absolute top-3 right-4 w-7 h-7 opacity-25 pointer-events-none" viewBox="0 0 24 24" fill={theme.heartColor}>
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
      </svg>

      <div className="relative z-10 flex flex-col sm:flex-row items-center gap-6">
        {/* Photo Frame */}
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
            setHoveringPhoto(false)
          }}
          onPointerEnter={() => setHoveringPhoto(true)}
          className={`relative w-32 h-36 sm:w-36 sm:h-44 rounded-2xl overflow-hidden shrink-0 border-2 shadow-xl flex items-center justify-center ${
            isEditable && photoUrlOrBase64 ? 'cursor-move' : ''
          }`}
          style={{ borderColor: theme.standColor, background: theme.quoteBg }}
        >
          {photoUrlOrBase64 ? (
            <img
              src={photoUrlOrBase64}
              alt={receiverName}
              className="w-full h-full object-cover pointer-events-none"
              style={{ objectPosition: `${photoPosition.x}% ${photoPosition.y}%` }}
            />
          ) : (
            <div className="text-center p-3">
              <svg viewBox="0 0 120 140" className="w-20 h-24 mx-auto">
                <path d="M30 115 h60 v3 h-60 z" fill={theme.standColor} />
                <path d="M45 118 h30 l-6 12 h-18 z" fill={theme.standColor} opacity="0.9" />
                <rect x="30" y="80" width="60" height="30" rx="4" fill={theme.cakeIcing} />
                <rect x="40" y="52" width="40" height="28" rx="3" fill={theme.cakeIcing} opacity="0.9" />
                <rect x="59" y="34" width="2" height="18" fill={theme.headingColor} />
                <path d="M60 24 c-3 3, 3 8, 0 10 c-3-2, 3-7, 0-10 z" fill={theme.heartColor} />
              </svg>
            </div>
          )}
          {isEditable && photoUrlOrBase64 && hoveringPhoto && (
            <div className="absolute inset-x-0 bottom-0 bg-black/70 text-[10px] text-white text-center py-1">
              Drag to frame
            </div>
          )}
        </div>

        {/* Message & Signature */}
        <div className="flex-1 text-center sm:text-left space-y-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.25em] font-bold opacity-75">Happy Birthday</p>
            <h3
              className="font-hand text-3xl sm:text-4xl font-bold mt-0.5"
              style={{
                background: `linear-gradient(90deg, ${theme.scriptGradientStart}, ${theme.scriptGradientEnd})`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              {receiverName || 'Someone Special'}
            </h3>
          </div>

          <div
            className="rounded-2xl p-3.5 text-xs sm:text-sm leading-relaxed border"
            style={{ background: theme.quoteBg, borderColor: theme.quoteBorder, overflowWrap: 'anywhere' }}
          >
            “{message || "You're truly special! Wishing you endless joy today and always."}”
          </div>

          <div className="pt-1 flex items-center justify-center sm:justify-start gap-2 text-xs font-serif italic" style={{ color: theme.headingColor }}>
            <span>With love,</span>
            <span className="font-bold not-italic">{senderName || 'Your Secret Admirer'}</span>
            <span>❤️</span>
          </div>
        </div>
      </div>
    </div>
  )
}
