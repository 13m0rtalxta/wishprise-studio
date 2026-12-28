import { Link } from 'react-router-dom'
import { BrandLogo } from './BrandLogo'

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/10 bg-slate-950/75 backdrop-blur-xl py-12 px-6">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 text-sm">
        <div className="space-y-3">
          <BrandLogo size="sm" />
          <p className="text-slate-400 text-xs leading-relaxed">
            Making birthdays magical, one interactive 3D surprise at a time. 100% free forever, no login required.
          </p>
        </div>

        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-widest text-slate-300">Experiences</h4>
          <ul className="space-y-1.5 text-xs text-slate-400">
            <li><Link to="/create" className="hover:text-white transition-colors">Create Surprise</Link></li>
            <li><Link to="/view/demo" className="hover:text-white transition-colors">Interactive 3D Demo</Link></li>
            <li><Link to="/thank/demo" className="hover:text-white transition-colors">Thank-You Cake Slice</Link></li>
            <li><Link to="/ai-wishes" className="hover:text-white transition-colors">AI Wishes ✨</Link></li>
            <li><Link to="/poster" className="hover:text-white transition-colors">Poster Studio 🎨</Link></li>
            <li><Link to="/space-birthday" className="hover:text-white transition-colors">NASA Birthday 🚀</Link></li>
          </ul>
        </div>

        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-widest text-slate-300">Explore</h4>
          <ul className="space-y-1.5 text-xs text-slate-400">
            <li><Link to="/resources" className="hover:text-white transition-colors">Celebration Guides</Link></li>
            <li><Link to="/reviews" className="hover:text-white transition-colors">Moments of Joy (Reviews)</Link></li>
            <li><Link to="/pricing" className="hover:text-white transition-colors">100% Free Plan</Link></li>
            <li><Link to="/birthday-wishes-for/my/friend" className="hover:text-white transition-colors">Wishes for Best Friend</Link></li>
            <li><Link to="/birthday-wishes-for/my/girlfriend" className="hover:text-white transition-colors">Wishes for Girlfriend</Link></li>
          </ul>
        </div>

        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-widest text-slate-300">Company</h4>
          <ul className="space-y-1.5 text-xs text-slate-400">
            <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-white transition-colors">Contact</Link></li>
            <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
          </ul>
        </div>
      </div>

      <div className="max-w-6xl mx-auto mt-10 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <p>Wishprise Studio © 2026. Crafted with love.</p>
        <p>Zero ads · Zero paywalls · Instant 3D surprise links</p>
      </div>
    </footer>
  )
}
