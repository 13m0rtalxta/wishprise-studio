export function BrandLogo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const iconCls = size === 'lg' ? 'w-14 h-14' : size === 'sm' ? 'w-7 h-7' : 'w-9 h-9'
  const textCls = size === 'lg' ? 'text-4xl md:text-5xl' : size === 'sm' ? 'text-lg' : 'text-xl'
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg viewBox="0 0 64 64" fill="none" className={`${iconCls} drop-shadow-[0_0_16px_rgba(232,121,249,0.5)]`} aria-hidden="true">
        <defs>
          <linearGradient id="wp-box" x1="8" y1="24" x2="56" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f472b6" />
            <stop offset="50%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
          <linearGradient id="wp-flame" x1="32" y1="4" x2="32" y2="18" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="100%" stopColor="#f97316" />
          </linearGradient>
        </defs>
        <rect x="12" y="28" width="40" height="28" rx="6" fill="url(#wp-box)" />
        <rect x="9" y="22" width="46" height="9" rx="4" fill="url(#wp-box)" opacity="0.95" />
        <rect x="29" y="22" width="6" height="34" fill="#ffffff" opacity="0.35" />
        <rect x="29.5" y="13" width="5" height="10" rx="2" fill="#e879f9" />
        <path d="M32 3C32 3 37 8 37 11.5C37 14.2 34.8 16 32 16C29.2 16 27 14.2 27 11.5C27 8 32 3 32 3Z" fill="url(#wp-flame)" />
        <path d="M18 12L19.5 15.5L23 17L19.5 18.5L18 22L16.5 18.5L13 17L16.5 15.5Z" fill="#fde047" />
        <path d="M47 10L48 12.5L50.5 13.5L48 14.5L47 17L46 14.5L43.5 13.5L46 12.5Z" fill="#38bdf8" />
      </svg>
      <span className={`font-serif italic font-bold tracking-tight text-gradient-wishprise ${textCls}`}>
        Wishprise
      </span>
    </span>
  )
}
