import { useEffect, useState } from 'react'
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom'
import { Landing3D } from './components/three/Landing3D'
import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'
import { HomePage } from './pages/HomePage'
import { CreatePage } from './pages/CreatePage'
import { ReceiverPage } from './pages/ReceiverPage'
import { SharePage } from './pages/SharePage'
import { AiWishesPage } from './pages/AiWishesPage'
import { SpaceBirthdayPage } from './pages/SpaceBirthdayPage'
import { PosterStudioPage } from './pages/PosterStudioPage'
import { ThankYouReceivedPage, ThankYouSendPage } from './pages/ThankYouPages'
import {
  PricingPage,
  RelationshipPage,
  ResourcesPage,
  ReviewsPage,
  StaticInfoPage,
} from './pages/ExtraPages'
import { LangCode, LANGUAGES } from './i18n/translations'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function AppShell() {
  const [lang, setLang] = useState<LangCode>('en')

  useEffect(() => {
    const meta = LANGUAGES.find((l) => l.code === lang)
    document.documentElement.lang = lang
    document.documentElement.dir = meta?.dir || 'ltr'
  }, [lang])

  return (
    <div className="min-h-screen flex flex-col bg-[#050312] text-white relative overflow-x-hidden">
      <ScrollToTop />
      <Landing3D />
      <div
        className="fixed inset-0 z-0 pointer-events-none bg-[radial-gradient(circle_at_50%_20%,rgba(139,38,242,0.18),transparent_60%),radial-gradient(circle_at_80%_80%,rgba(56,189,248,0.12),transparent_50%)]"
        aria-hidden="true"
      />
      <Navbar lang={lang} onChangeLang={setLang} />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage lang={lang} />} />
          <Route path="/ar" element={<HomePage lang="ar" />} />
          <Route path="/fil" element={<HomePage lang="fil" />} />
          <Route path="/id" element={<HomePage lang="id" />} />
          <Route path="/ur" element={<HomePage lang="ur" />} />
          <Route path="/create" element={<CreatePage />} />
          <Route path="/share/:id" element={<SharePage />} />
          <Route path="/view/:id" element={<ReceiverPage />} />
          <Route path="/thank/:id" element={<ThankYouSendPage />} />
          <Route path="/thankyou/:id" element={<ThankYouReceivedPage />} />
          <Route path="/ai-wishes" element={<AiWishesPage />} />
          <Route path="/space-birthday" element={<SpaceBirthdayPage />} />
          <Route path="/poster" element={<PosterStudioPage />} />
          <Route path="/birthday-wishes-for/my/:relationship" element={<RelationshipPage />} />
          <Route path="/resources" element={<ResourcesPage />} />
          <Route path="/resources/:slug" element={<ResourcesPage />} />
          <Route path="/reviews" element={<ReviewsPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/about" element={<StaticInfoPage page="about" />} />
          <Route path="/contact" element={<StaticInfoPage page="contact" />} />
          <Route path="/privacy" element={<StaticInfoPage page="privacy" />} />
          <Route path="/cookies" element={<StaticInfoPage page="privacy" />} />
          <Route path="/terms" element={<StaticInfoPage page="terms" />} />
          <Route path="/refunds" element={<PricingPage />} />
          <Route path="*" element={<HomePage lang={lang} />} />
        </Routes>
      </main>

      <Footer />
    </div>
  )
}

export default function App() {
  return (
    <HashRouter>
      <AppShell />
    </HashRouter>
  )
}
