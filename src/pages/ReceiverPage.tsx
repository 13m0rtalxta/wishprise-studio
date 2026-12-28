import { useEffect, useState } from 'react'
import { useParams, useSearchParams, Link } from 'react-router-dom'
import { ReceiverExperience } from '../components/ReceiverExperience'
import { hydrateSurpriseMedia, resolveSurprise } from '../utils/storageService'

export function ReceiverPage() {
  const { id = 'demo' } = useParams()
  const [searchParams] = useSearchParams()
  const baseSurprise = resolveSurprise(id, searchParams)
  const [surprise, setSurprise] = useState(baseSurprise)

  useEffect(() => {
    setSurprise(baseSurprise)
    if (!baseSurprise) return
    let cancelled = false
    hydrateSurpriseMedia(baseSurprise).then((full) => {
      if (!cancelled) setSurprise(full)
    })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, searchParams.toString()])

  if (!surprise) {
    return (
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-6 text-center space-y-4">
        <h1 className="text-3xl font-serif text-white">Surprise Not Found</h1>
        <p className="text-sm text-slate-400 max-w-md">
          This surprise link may be incomplete, or you can try our full interactive 3D demo or create a new surprise for free.
        </p>
        <div className="flex gap-3">
          <Link to="/view/demo" className="px-6 py-3 rounded-full bg-white/10 text-white text-xs font-bold">
            Try 3D Demo
          </Link>
          <Link to="/create" className="px-6 py-3 rounded-full bg-gradient-to-r from-fuchsia-600 to-purple-600 text-white text-xs font-bold">
            Create Surprise
          </Link>
        </div>
      </div>
    )
  }

  return <ReceiverExperience surprise={surprise} />
}
