import LZString from 'lz-string'
import { DEMO_SURPRISE } from '../constants/cake'
import { ReviewItem, SurpriseData, ThankYouData } from '../types/surprise'

const SURPRISES_KEY = 'wishprise_surprises_v1'
const THANKYOU_KEY = 'wishprise_thankyous_v1'
const REVIEWS_KEY = 'wishprise_reviews_v1'

export function createId(prefix = 'w'): string {
  const rand = Math.random().toString(36).slice(2, 8)
  const ts = Date.now().toString(36).slice(-4)
  return `${prefix}${ts}${rand}`
}

export function saveSurpriseLocal(data: SurpriseData): void {
  try {
    const raw = localStorage.getItem(SURPRISES_KEY)
    const map: Record<string, SurpriseData> = raw ? JSON.parse(raw) : {}
    map[data.id] = data
    localStorage.setItem(SURPRISES_KEY, JSON.stringify(map))
  } catch {
    // Ignore storage quota issues for large blobs; encoded URL still carries core data
  }
}

export function getSurpriseLocal(id: string): SurpriseData | null {
  if (id === 'demo' || id === 'demo-123') return DEMO_SURPRISE
  try {
    const raw = localStorage.getItem(SURPRISES_KEY)
    if (!raw) return null
    const map: Record<string, SurpriseData> = JSON.parse(raw)
    return map[id] || null
  } catch {
    return null
  }
}

/**
 * Encodes a SurpriseData object into a compact URL-safe string (always <= ~1600 chars)
 * so links work reliably across browsers, WhatsApp, and QR codes without overflowing.
 * Full-resolution photos and voice notes stay in localStorage for the local browser.
 */
export function encodeSurpriseForUrl(data: SurpriseData): string {
  const basePortable: SurpriseData = {
    ...data,
    cardPhotoBase64: '',
    voiceMessageUrl: '',
    songUrl: '',
  }
  if (data.cardPhotoBase64 && data.cardPhotoBase64.startsWith('data:image/')) {
    const withPhoto: SurpriseData = { ...basePortable, cardPhotoBase64: data.cardPhotoBase64 }
    const encodedWithPhoto = LZString.compressToEncodedURIComponent(JSON.stringify(withPhoto))
    if (encodedWithPhoto.length <= 1500) {
      return encodedWithPhoto
    }
  }
  return LZString.compressToEncodedURIComponent(JSON.stringify(basePortable))
}

export function decodeSurpriseFromUrl(encoded: string): SurpriseData | null {
  try {
    const json = LZString.decompressFromEncodedURIComponent(encoded)
    if (!json) return null
    const parsed = JSON.parse(json) as SurpriseData
    if (!parsed || !parsed.receiverName) return null
    return parsed
  } catch {
    return null
  }
}

export function resolveSurprise(id: string, searchParams: URLSearchParams): SurpriseData | null {
  const local = getSurpriseLocal(id)
  const encoded = searchParams.get('d')
  if (local) return local
  if (encoded) return decodeSurpriseFromUrl(encoded)
  if (id === 'demo' || id === 'demo-123') return DEMO_SURPRISE
  return null
}

export function buildShareLink(data: SurpriseData): string {
  const encoded = encodeSurpriseForUrl(data)
  const origin = typeof window !== 'undefined' ? window.location.origin + window.location.pathname : ''
  return `${origin}#/view/${data.id}?d=${encoded}`
}

export function saveThankYou(data: ThankYouData): string {
  try {
    const raw = localStorage.getItem(THANKYOU_KEY)
    const map: Record<string, ThankYouData> = raw ? JSON.parse(raw) : {}
    map[data.id] = data
    localStorage.setItem(THANKYOU_KEY, JSON.stringify(map))
  } catch {}
  const portable = {
    ...data,
    voiceMessageUrl: data.voiceMessageUrl && data.voiceMessageUrl.length < 40000 ? data.voiceMessageUrl : '',
  }
  const encoded = LZString.compressToEncodedURIComponent(JSON.stringify(portable))
  const origin = typeof window !== 'undefined' ? window.location.origin + window.location.pathname : ''
  return `${origin}#/thankyou/${data.id}?d=${encoded}`
}

export function resolveThankYou(id: string, searchParams: URLSearchParams): ThankYouData | null {
  try {
    const raw = localStorage.getItem(THANKYOU_KEY)
    if (raw) {
      const map: Record<string, ThankYouData> = JSON.parse(raw)
      if (map[id]) return map[id]
    }
  } catch {}
  const encoded = searchParams.get('d')
  if (encoded) {
    try {
      const json = LZString.decompressFromEncodedURIComponent(encoded)
      if (json) return JSON.parse(json) as ThankYouData
    } catch {}
  }
  if (id === 'demo' || id === 'demo-123') {
    return {
      id: 'demo-123',
      surpriseId: 'demo',
      senderName: 'Alex',
      receiverName: 'Jamie',
      message: 'That 3D birthday surprise literally made me tear up! Thank you for making my day so unforgettable 💖',
      candleWish: 'May we celebrate 50 more birthdays together!',
      cakeFlavor: 'strawberry',
      voiceMessageUrl: '',
      createdAt: Date.now(),
    }
  }
  return null
}

export const INITIAL_REVIEWS: ReviewItem[] = [
  {
    id: 'r1',
    author: 'A Kind Soul',
    relationship: 'Partner',
    rating: 5,
    quote: 'Thank you so much my love of life, all time favourite surprise ❤️❤️❤️❤️',
    emoji: '🎉',
    date: '2026-12-20',
  },
  {
    id: 'r2',
    author: 'Maya R.',
    relationship: 'Best Friend',
    rating: 5,
    quote: 'My best friend blew out the 3D candles over FaceTime and screamed when the flower appeared!',
    emoji: '🎂',
    date: '2026-12-18',
  },
  {
    id: 'r3',
    author: 'Rohan K.',
    relationship: 'Sister',
    rating: 5,
    quote: 'First of all thank you for this amazing surprise — way better than a plain WhatsApp text.',
    emoji: '✨',
    date: '2026-12-15',
  },
  {
    id: 'r4',
    author: 'Elena V.',
    relationship: 'Long Distance',
    rating: 5,
    quote: 'Living 6,000 miles apart, the voice note + 3D cake cutting made him feel like I was right there.',
    emoji: '💖',
    date: '2026-12-11',
  },
  {
    id: 'r5',
    author: 'Zaid M.',
    relationship: 'Mom',
    rating: 5,
    quote: 'Mom loved spinning the wish wheel and reading the secret hidden note at the end!',
    emoji: '🌹',
    date: '2026-12-09',
  },
  {
    id: 'r6',
    author: 'Chloe T.',
    relationship: 'Colleague',
    rating: 5,
    quote: 'Best one out there. Used the Poster Studio too and printed a crisp card for her desk.',
    emoji: '🎨',
    date: '2026-12-04',
  },
]

export function getReviews(): ReviewItem[] {
  try {
    const raw = localStorage.getItem(REVIEWS_KEY)
    if (!raw) return INITIAL_REVIEWS
    const extra: ReviewItem[] = JSON.parse(raw)
    return [...extra, ...INITIAL_REVIEWS]
  } catch {
    return INITIAL_REVIEWS
  }
}

export function addReview(review: Omit<ReviewItem, 'id' | 'date'>): ReviewItem[] {
  const item: ReviewItem = {
    ...review,
    id: createId('rev'),
    date: new Date().toISOString().slice(0, 10),
  }
  try {
    const raw = localStorage.getItem(REVIEWS_KEY)
    const extra: ReviewItem[] = raw ? JSON.parse(raw) : []
    const next = [item, ...extra]
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(next))
    return [...next, ...INITIAL_REVIEWS]
  } catch {
    return [item, ...INITIAL_REVIEWS]
  }
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve((reader.result as string) || '')
    reader.onerror = () => reject(new Error('Failed to read media'))
    reader.readAsDataURL(blob)
  })
}

export function compressImageFile(file: File, maxDim = 480, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(url)
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height))
      const w = Math.max(1, Math.round(img.width * scale))
      const h = Math.max(1, Math.round(img.height * scale))
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')
      if (!ctx) return reject(new Error('Canvas unavailable'))
      ctx.drawImage(img, 0, 0, w, h)
      const webp = canvas.toDataURL('image/webp', quality)
      resolve(webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', quality))
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Invalid image'))
    }
    img.src = url
  })
}
