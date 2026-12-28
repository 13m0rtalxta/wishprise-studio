import { CakeFlavor, CakeStyle } from '../types/surprise'
import { CAKE_FLAVOR_META } from '../constants/cake'

export function CakeStyleIcon({ style }: { style: CakeStyle }) {
  const common = 'w-11 h-11 text-pink-300'
  switch (style) {
    case 'heart':
      return (
        <svg viewBox="0 0 120 120" className={common} fill="none" stroke="currentColor" strokeWidth="3">
          <path d="M60 35 C50 20, 25 20, 25 45 C25 70, 60 95, 60 95 C60 95, 95 70, 95 45 C95 20, 70 20, 60 35 Z" />
          <path d="M60 45 C53 34, 38 34, 38 50 C38 66, 60 82, 60 82 C60 82, 82 66, 82 50 C82 34, 67 34, 60 45 Z" opacity="0.45" />
        </svg>
      )
    case 'hexagon':
      return (
        <svg viewBox="0 0 120 120" className={common} fill="none" stroke="currentColor" strokeWidth="3">
          <polygon points="60,20 95,40 95,80 60,100 25,80 25,40" />
          <polygon points="60,30 85,44 85,76 60,90 35,76 35,44" opacity="0.45" />
        </svg>
      )
    case 'modern':
    case 'tiered_square':
      return (
        <svg viewBox="0 0 120 120" className={common} fill="none" stroke="currentColor" strokeWidth="3">
          <rect x="28" y="66" width="64" height="26" rx="4" />
          <rect x="40" y="40" width="40" height="26" rx="3" />
          <line x1="60" y1="24" x2="60" y2="40" />
        </svg>
      )
    case 'grand':
    case 'tower':
      return (
        <svg viewBox="0 0 120 120" className={common} fill="none" stroke="currentColor" strokeWidth="3">
          <rect x="24" y="76" width="72" height="20" rx="4" />
          <rect x="34" y="54" width="52" height="22" rx="3" />
          <rect x="45" y="34" width="30" height="20" rx="3" />
          <line x1="60" y1="20" x2="60" y2="34" />
        </svg>
      )
    case 'bundt':
      return (
        <svg viewBox="0 0 120 120" className={common} fill="none" stroke="currentColor" strokeWidth="3">
          <circle cx="60" cy="60" r="36" />
          <circle cx="60" cy="60" r="14" />
          <path d="M60 24 L60 46 M60 74 L60 96 M24 60 L46 60 M74 60 L96 60" opacity="0.5" />
        </svg>
      )
    case 'pillow':
      return (
        <svg viewBox="0 0 120 120" className={common} fill="none" stroke="currentColor" strokeWidth="3">
          <path d="M28,34 C50,28 70,28 92,34 C96,52 96,68 92,86 C70,92 50,92 28,86 C24,68 24,52 28,34 Z" />
          <path d="M40,44 C52,40 68,40 80,44 C82,54 82,66 80,76 C68,80 52,80 40,76 C38,66 38,54 40,44 Z" opacity="0.45" />
        </svg>
      )
    case 'sphere':
      return (
        <svg viewBox="0 0 120 120" className={common} fill="none" stroke="currentColor" strokeWidth="3">
          <circle cx="60" cy="60" r="34" />
          <ellipse cx="60" cy="60" rx="34" ry="12" opacity="0.5" />
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 120 120" className={common} fill="none" stroke="currentColor" strokeWidth="3">
          <rect x="28" y="66" width="64" height="26" rx="10" />
          <rect x="38" y="42" width="44" height="24" rx="8" />
          <line x1="60" y1="24" x2="60" y2="42" />
          <circle cx="60" cy="20" r="3" fill="currentColor" />
        </svg>
      )
  }
}

export function CakeFlavorIcon({ flavor }: { flavor: CakeFlavor }) {
  const meta = CAKE_FLAVOR_META[flavor]
  return (
    <span
      className="w-9 h-9 rounded-2xl border border-white/25 shadow-inner flex items-center justify-center shrink-0"
      style={{
        background: `linear-gradient(145deg, ${meta.icingColor}, ${meta.baseColor})`,
      }}
    >
      <span className="w-2.5 h-2.5 rounded-full bg-white/60" />
    </span>
  )
}
