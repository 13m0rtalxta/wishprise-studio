import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, Globe, Sparkles, Menu, X } from 'lucide-react'
import { BrandLogo } from './BrandLogo'
import { LangCode, LANGUAGES, TRANSLATIONS } from '../i18n/translations'
import { RELATIONSHIPS } from '../data/relationships'

interface NavbarProps {
  lang: LangCode
  onChangeLang: (l: LangCode) => void
}

export function Navbar({ lang, onChangeLang }: NavbarProps) {
  const [langOpen, setLangOpen] = useState(false)
  const [wishesOpen, setWishesOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const t = TRANSLATIONS[lang]

  return (
    <header className="fixed top-4 inset-x-0 z-50 px-4">
      <div className="max-w-5xl mx-auto rounded-full bg-slate-950/75 backdrop-blur-2xl border border-white/10 shadow-[0_8px_40px_rgba(0,0,0,0.55)] px-4 sm:px-6 h-14 flex items-center justify-between gap-2 relative">
        <div className="flex items-center gap-2 sm:gap-3">
          <Link to="/" className="hover:opacity-90 transition-opacity shrink-0" aria-label="Wishprise Home">
            <BrandLogo size="sm" />
          </Link>

          {/* Language Picker */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setLangOpen((v) => !v)
                setWishesOpen(false)
              }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-slate-400" />
              <span>{lang.toUpperCase()}</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>
            {langOpen && (
              <div className="absolute left-0 mt-2 w-40 rounded-2xl bg-slate-900/95 backdrop-blur-xl border border-white/10 shadow-2xl p-1.5 z-50">
                {LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => {
                      onChangeLang(l.code)
                      setLangOpen(false)
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-colors ${
                      lang === l.code ? 'bg-magical-500/20 text-magical-300 font-bold' : 'text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <span>{l.native}</span>
                    <span className="text-[10px] opacity-60">{l.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Popular Wishes Dropdown */}
          <div className="relative hidden md:block">
            <button
              type="button"
              onClick={() => {
                setWishesOpen((v) => !v)
                setLangOpen(false)
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-magical-400" />
              <span>{t.navPopular}</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>
            {wishesOpen && (
              <div className="absolute left-0 mt-2 w-80 rounded-2xl bg-slate-900/95 backdrop-blur-xl border border-white/10 shadow-2xl p-4 z-50">
                <p className="text-[10px] uppercase tracking-[0.2em] text-magical-300 font-bold mb-3">{t.navPopular}</p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                  {RELATIONSHIPS.map((rel) => (
                    <Link
                      key={rel.slug}
                      to={`/birthday-wishes-for/my/${rel.slug}`}
                      onClick={() => setWishesOpen(false)}
                      className="text-xs text-slate-300 hover:text-white hover:translate-x-0.5 transition-all py-1"
                    >
                      {rel.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-5 text-xs font-medium text-slate-300">
          <Link to="/ai-wishes" className="hover:text-white italic transition-colors">
            {t.navAi}
          </Link>
          <Link to="/space-birthday" className="hover:text-white italic transition-colors">
            {t.navNasa}
          </Link>
          <Link to="/poster" className="hover:text-white italic transition-colors">
            {t.navPoster}
          </Link>
          <Link
            to="/create"
            className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-fuchsia-600 to-purple-600 hover:brightness-110 text-white font-semibold shadow-glow transition-all"
          >
            {t.navCreate}
          </Link>
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="lg:hidden p-2 rounded-full text-slate-300 hover:text-white hover:bg-white/10"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden max-w-5xl mx-auto mt-2 rounded-3xl bg-slate-950/95 backdrop-blur-2xl border border-white/10 p-5 space-y-3 shadow-2xl">
          <div className="grid grid-cols-2 gap-2.5 text-sm">
            <Link to="/create" onClick={() => setMobileOpen(false)} className="col-span-2 py-3 px-4 rounded-xl bg-gradient-to-r from-fuchsia-600 to-purple-600 text-white font-semibold text-center">
              {t.navCreate} ✨
            </Link>
            <Link to="/ai-wishes" onClick={() => setMobileOpen(false)} className="py-2.5 px-3 rounded-xl bg-white/5 text-slate-200 text-center">
              {t.navAi}
            </Link>
            <Link to="/space-birthday" onClick={() => setMobileOpen(false)} className="py-2.5 px-3 rounded-xl bg-white/5 text-slate-200 text-center">
              {t.navNasa}
            </Link>
            <Link to="/poster" onClick={() => setMobileOpen(false)} className="py-2.5 px-3 rounded-xl bg-white/5 text-slate-200 text-center">
              {t.navPoster}
            </Link>
            <Link to="/view/demo" onClick={() => setMobileOpen(false)} className="py-2.5 px-3 rounded-xl bg-white/5 text-slate-200 text-center">
              {t.demoCta}
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
