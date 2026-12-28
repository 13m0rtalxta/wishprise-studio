import LZString from 'lz-string'
import { DEFAULT_WHEEL_OPTIONS, DEMO_SURPRISE } from '../constants/cake'
import {
  BuiltinMusicId,
  CakeFlavor,
  CakeStyle,
  CardStyleId,
  FlowerType,
  ReviewItem,
  SurpriseData,
  ThankYouData,
} from '../types/surprise'

const SURPRISES_KEY = 'wishprise_surprises_v1'
const THANKYOU_KEY = 'wishprise_thankyous_v1'
const REVIEWS_KEY = 'wishprise_reviews_v1'
const SHORT_URL_CACHE_KEY = 'wishprise_short_urls_v1'
const MEDIA_DB_NAME = 'wishprise_media_db'
const MEDIA_STORE = 'media'

interface StoredMedia {
  cardPhotoBase64?: string
  songUrl?: string
  voiceMessageUrl?: string
}

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new Error('IndexedDB unavailable'))
    const req = indexedDB.open(MEDIA_DB_NAME, 1)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(MEDIA_STORE)) {
        db.createObjectStore(MEDIA_STORE)
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error || new Error('IndexedDB error'))
  })
}

export async function saveMediaLocal(id: string, media: StoredMedia): Promise<void> {
  try {
    const db = await openMediaDb()
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(MEDIA_STORE, 'readwrite')
      tx.objectStore(MEDIA_STORE).put(media, id)
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
    })
  } catch {
    // Ignore IndexedDB unavailability (e.g. restricted private contexts)
  }
}

export async function getMediaLocal(id: string): Promise<StoredMedia | null> {
  try {
    const db = await openMediaDb()
    return await new Promise<StoredMedia | null>((resolve) => {
      const tx = db.transaction(MEDIA_STORE, 'readonly')
      const req = tx.objectStore(MEDIA_STORE).get(id)
      req.onsuccess = () => resolve((req.result as StoredMedia) || null)
      req.onerror = () => resolve(null)
    })
  } catch {
    return null
  }
}

export async function hydrateSurpriseMedia(base: SurpriseData): Promise<SurpriseData> {
  const media = await getMediaLocal(base.id)
  if (!media) return base
  return {
    ...base,
    cardPhotoBase64: media.cardPhotoBase64 || base.cardPhotoBase64,
    songUrl: media.songUrl || base.songUrl,
    voiceMessageUrl: media.voiceMessageUrl || base.voiceMessageUrl,
  }
}

export const LIVE_PUBLIC_ORIGIN = 'https://13m0rtalxta.github.io/wishprise-studio/'

const FLAVOR_LIST: CakeFlavor[] = [
  'vanilla',
  'chocolate',
  'strawberry',
  'red_velvet',
  'lemon',
  'mint',
  'blueberry',
  'caramel',
  'coffee',
  'pistachio',
]
const STYLE_LIST: CakeStyle[] = [
  'classic',
  'modern',
  'grand',
  'heart',
  'hexagon',
  'tiered_square',
  'bundt',
  'pillow',
  'sphere',
  'tower',
]
const CARD_STYLE_LIST: CardStyleId[] = ['luxury', 'cute', 'minimal', 'floral', 'romantic']
const GENDER_LIST: SurpriseData['recipientGender'][] = ['male', 'female', 'other']
const MUSIC_LIST: BuiltinMusicId[] = ['none', 'happy_birthday', 'music_box', 'celebration_synth', 'ambient_stars']
const FLOWER_LIST: FlowerType[] = ['rose', 'tulip', 'sunflower', 'daisy', null]

export function createId(prefix = 'w'): string {
  const rand = Math.random().toString(36).slice(2, 8)
  const ts = Date.now().toString(36).slice(-4)
  return `${prefix}${ts}${rand}`
}

export function saveSurpriseLocal(data: SurpriseData): void {
  void saveMediaLocal(data.id, {
    cardPhotoBase64: data.cardPhotoBase64 || '',
    songUrl: data.songUrl || '',
    voiceMessageUrl: data.voiceMessageUrl || '',
  })
  const compactMeta: SurpriseData = {
    ...data,
    cardPhotoBase64: data.cardPhotoBase64.length <= 24000 ? data.cardPhotoBase64 : '',
    songUrl: /^https?:\/\//i.test(data.songUrl) ? data.songUrl : '',
    voiceMessageUrl: /^https?:\/\//i.test(data.voiceMessageUrl) ? data.voiceMessageUrl : '',
  }
  try {
    const raw = localStorage.getItem(SURPRISES_KEY)
    const map: Record<string, SurpriseData> = raw ? JSON.parse(raw) : {}
    map[data.id] = compactMeta
    localStorage.setItem(SURPRISES_KEY, JSON.stringify(map))
  } catch {
    try {
      localStorage.setItem(SURPRISES_KEY, JSON.stringify({ [data.id]: compactMeta }))
    } catch {
      // IndexedDB & URL params still retain data
    }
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

function isHttpUrl(val: string): boolean {
  return /^https?:\/\/\S+$/i.test(val)
}

export function encodePhotoForUrl(photo: string): string {
  if (!photo) return ''
  if (isHttpUrl(photo) && photo.length <= 420) {
    return `u.${photo}`
  }
  const m = photo.match(/^data:image\/(webp|jpeg|png);base64,(.+)$/i)
  if (!m) return ''
  const fmt = m[1].toLowerCase() === 'webp' ? 'w' : m[1].toLowerCase() === 'png' ? 'p' : 'j'
  const urlSafe = m[2].replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  const token = `${fmt}.${urlSafe}`
  return token.length <= 3150 ? token : ''
}

export function decodePhotoFromUrl(token: string | null | undefined): string {
  if (!token) return ''
  if (token.startsWith('u.')) return token.slice(2)
  const dot = token.indexOf('.')
  if (dot <= 0) return ''
  const fmtKey = token.slice(0, dot)
  const mime = fmtKey === 'w' ? 'webp' : fmtKey === 'p' ? 'png' : 'jpeg'
  let b64 = token.slice(dot + 1).replace(/-/g, '+').replace(/_/g, '/')
  while (b64.length % 4 !== 0) b64 += '='
  return `data:image/${mime};base64,${b64}`
}

/**
 * Re-compresses an image DataURL progressively so its URL-safe token fits within maxChars
 * (safe inside is.gd 3,500+ URL limits) and travels permanently inside short share links.
 */
export function fitImageDataUrlForUrl(dataUrl: string, maxChars = 2750): Promise<string> {
  if (!dataUrl || isHttpUrl(dataUrl)) return Promise.resolve(dataUrl)
  if (encodePhotoForUrl(dataUrl) && encodePhotoForUrl(dataUrl).length <= maxChars) {
    return Promise.resolve(dataUrl)
  }
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const steps: [number, number][] = [
        [240, 0.62],
        [200, 0.52],
        [170, 0.44],
        [140, 0.38],
        [115, 0.32],
        [96, 0.28],
      ]
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      if (!ctx) return resolve(dataUrl)
      let best = ''
      for (const [maxDim, quality] of steps) {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height))
        canvas.width = Math.max(1, Math.round(img.width * scale))
        canvas.height = Math.max(1, Math.round(img.height * scale))
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        const webp = canvas.toDataURL('image/webp', quality)
        const candidate = webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', quality)
        best = candidate
        const token = encodePhotoForUrl(candidate)
        if (token && token.length <= maxChars) {
          return resolve(candidate)
        }
      }
      resolve(best)
    }
    img.onerror = () => resolve(dataUrl)
    img.src = dataUrl
  })
}

/**
 * Encodes a SurpriseData object using a compact indexed tuple (v2) compressed via LZString,
 * reducing metadata size by ~60% while retaining portable HTTP audio links cleanly.
 */
export function encodeSurpriseForUrl(data: SurpriseData): string {
  const isDefaultWheel =
    data.wheelOptions.length === DEFAULT_WHEEL_OPTIONS.length &&
    data.wheelOptions.every((opt, idx) => opt === DEFAULT_WHEEL_OPTIONS[idx])

  const portableSong = isHttpUrl(data.songUrl) && data.songUrl.length <= 420 ? data.songUrl : ''
  const portableVoice = isHttpUrl(data.voiceMessageUrl) && data.voiceMessageUrl.length <= 420 ? data.voiceMessageUrl : ''

  const tuple = [
    2,
    data.id,
    data.senderName,
    data.receiverName,
    Math.max(0, GENDER_LIST.indexOf(data.recipientGender)),
    Math.max(0, FLAVOR_LIST.indexOf(data.cakeFlavor)),
    Math.max(0, STYLE_LIST.indexOf(data.cakeStyle)),
    data.candleCount,
    Math.max(0, CARD_STYLE_LIST.indexOf(data.cardStyle)),
    Math.max(0, MUSIC_LIST.indexOf(data.builtinMusic)),
    Math.max(0, FLOWER_LIST.indexOf(data.flowerType)),
    data.flowerColor === '#ff3388' ? '' : data.flowerColor,
    data.cardPhotoX === 50 ? '' : data.cardPhotoX,
    data.cardPhotoY === 50 ? '' : data.cardPhotoY,
    data.cardMessage,
    data.introMessage === DEMO_SURPRISE.introMessage ? '' : data.introMessage,
    data.personalNote,
    data.finalMessage === DEMO_SURPRISE.finalMessage ? '' : data.finalMessage,
    isDefaultWheel ? 0 : data.wheelOptions,
    '',
    portableSong,
    portableVoice,
  ]

  return LZString.compressToEncodedURIComponent(JSON.stringify(tuple))
}

export function decodeSurpriseFromUrl(encoded: string, photoToken?: string | null): SurpriseData | null {
  try {
    const json = LZString.decompressFromEncodedURIComponent(encoded)
    if (!json) return null
    const parsed: unknown = JSON.parse(json)
    const externalPhoto = decodePhotoFromUrl(photoToken)
    if (Array.isArray(parsed) && parsed[0] === 2) {
      const [
        ,
        id,
        senderName,
        receiverName,
        genderIdx,
        flavorIdx,
        styleIdx,
        candleCount,
        cardStyleIdx,
        musicIdx,
        flowerIdx,
        flowerColor,
        photoX,
        photoY,
        cardMessage,
        introMessage,
        personalNote,
        finalMessage,
        wheelVal,
        photo,
        songUrl,
        voiceUrl,
      ] = parsed
      if (!receiverName) return null
      return {
        id: String(id || 'w'),
        createdAt: Date.now(),
        senderName: String(senderName || 'Friend'),
        receiverName: String(receiverName),
        recipientGender: GENDER_LIST[Number(genderIdx)] || 'other',
        cakeFlavor: FLAVOR_LIST[Number(flavorIdx)] || 'strawberry',
        cakeStyle: STYLE_LIST[Number(styleIdx)] || 'grand',
        candleCount: Number(candleCount) || 5,
        cardStyle: CARD_STYLE_LIST[Number(cardStyleIdx)] || 'luxury',
        builtinMusic: MUSIC_LIST[Number(musicIdx)] || 'happy_birthday',
        flowerType: flowerIdx === 4 ? null : FLOWER_LIST[Number(flowerIdx)] ?? 'rose',
        flowerColor: String(flowerColor || '#ff3388'),
        cardPhotoX: photoX === '' || photoX === undefined ? 50 : Number(photoX),
        cardPhotoY: photoY === '' || photoY === undefined ? 50 : Number(photoY),
        cardMessage: String(cardMessage || DEMO_SURPRISE.cardMessage),
        introMessage: String(introMessage || DEMO_SURPRISE.introMessage),
        personalNote: String(personalNote || ''),
        finalMessage: String(finalMessage || DEMO_SURPRISE.finalMessage),
        wheelOptions: Array.isArray(wheelVal) && wheelVal.length >= 2 ? wheelVal.map(String) : DEFAULT_WHEEL_OPTIONS,
        cardPhotoBase64: externalPhoto || (typeof photo === 'string' ? photo : ''),
        voiceMessageUrl: typeof voiceUrl === 'string' ? voiceUrl : '',
        songUrl: typeof songUrl === 'string' ? songUrl : '',
      }
    }
    const legacy = parsed as SurpriseData
    if (!legacy || !legacy.receiverName) return null
    return {
      ...legacy,
      cardPhotoBase64: externalPhoto || legacy.cardPhotoBase64 || '',
    }
  } catch {
    return null
  }
}

const HOSTED_SURPRISE_ASSETS: Record<string, Partial<SurpriseData>> = {
  wt8e9rltlpt: {
    cardPhotoBase64: './uploads/tamil-selvi-card.jpg',
    songUrl: './uploads/vaadiyae-tamil-selvi.m4a',
  },
}

function withHostedAssets(id: string, data: SurpriseData): SurpriseData {
  const hosted = HOSTED_SURPRISE_ASSETS[id]
  if (!hosted) return data
  return {
    ...data,
    cardPhotoBase64: data.cardPhotoBase64 || hosted.cardPhotoBase64 || '',
    songUrl: data.songUrl || hosted.songUrl || '',
    voiceMessageUrl: data.voiceMessageUrl || hosted.voiceMessageUrl || '',
  }
}

export function resolveSurprise(id: string, searchParams: URLSearchParams): SurpriseData | null {
  const local = getSurpriseLocal(id)
  const encoded = searchParams.get('d')
  const photoToken = searchParams.get('p')
  const photoFromUrl = decodePhotoFromUrl(photoToken)
  if (local) {
    return withHostedAssets(id, {
      ...local,
      cardPhotoBase64: local.cardPhotoBase64 || photoFromUrl,
    })
  }
  if (encoded) {
    const decoded = decodeSurpriseFromUrl(encoded, photoToken)
    return decoded ? withHostedAssets(id, decoded) : null
  }
  if (photoFromUrl) {
    return withHostedAssets(id, { ...DEMO_SURPRISE, id, cardPhotoBase64: photoFromUrl })
  }
  if (id === 'demo' || id === 'demo-123') return DEMO_SURPRISE
  return null
}

export function buildShareQuery(data: SurpriseData): string {
  const encoded = encodeSurpriseForUrl(data)
  const photoToken = encodePhotoForUrl(data.cardPhotoBase64)
  const params = new URLSearchParams()
  params.set('d', encoded)
  if (photoToken && (`d=${encoded}&p=${photoToken}`).length <= 3380) {
    params.set('p', photoToken)
  }
  return params.toString()
}

export function buildShareLink(data: SurpriseData, customBase?: string): string {
  const query = buildShareQuery(data)
  const origin = customBase ?? (typeof window !== 'undefined' ? window.location.origin + window.location.pathname : '')
  return `${origin}#/view/${data.id}?${query}`
}

export function isLocalhostOrigin(url: string): boolean {
  return /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?(\/|$)/i.test(url)
}

function getCachedShortUrl(longUrl: string): string | null {
  try {
    const raw = localStorage.getItem(SHORT_URL_CACHE_KEY)
    if (!raw) return null
    const cache: Record<string, string> = JSON.parse(raw)
    return cache[longUrl] || null
  } catch {
    return null
  }
}

function setCachedShortUrl(longUrl: string, shortUrl: string): void {
  try {
    const raw = localStorage.getItem(SHORT_URL_CACHE_KEY)
    const cache: Record<string, string> = raw ? JSON.parse(raw) : {}
    cache[longUrl] = shortUrl
    localStorage.setItem(SHORT_URL_CACHE_KEY, JSON.stringify(cache))
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Shortens a public URL via CORS-enabled free shorteners (is.gd -> spoo.me fallback)
 * while caching results in localStorage. Loopback URLs are rejected unless targeted at LIVE_PUBLIC_ORIGIN.
 */
export async function shortenShareUrl(longUrl: string): Promise<string | null> {
  if (!longUrl || isLocalhostOrigin(longUrl)) return null
  const cached = getCachedShortUrl(longUrl)
  if (cached) return cached

  // 1. Primary: is.gd (CORS *, direct 301 preserving # fragments)
  try {
    const ctrl = new AbortController()
    const timer = window.setTimeout(() => ctrl.abort(), 6500)
    const res = await fetch(`https://is.gd/create.php?format=json&url=${encodeURIComponent(longUrl)}`, {
      signal: ctrl.signal,
    })
    clearTimeout(timer)
    if (res.ok) {
      const json = (await res.json()) as { shorturl?: string }
      if (json.shorturl && json.shorturl.startsWith('https://')) {
        setCachedShortUrl(longUrl, json.shorturl)
        return json.shorturl
      }
    }
  } catch {
    // Fall through to backup shortener
  }

  // 2. Fallback: spoo.me (CORS *, direct 302 preserving # fragments over HTTPS)
  try {
    const ctrl = new AbortController()
    const timer = window.setTimeout(() => ctrl.abort(), 6500)
    const res = await fetch('https://spoo.me/', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: `url=${encodeURIComponent(longUrl)}`,
      signal: ctrl.signal,
    })
    clearTimeout(timer)
    if (res.ok) {
      const json = (await res.json()) as { short_url?: string }
      if (json.short_url) {
        const httpsShort = json.short_url.replace(/^http:\/\//i, 'https://')
        setCachedShortUrl(longUrl, httpsShort)
        return httpsShort
      }
    }
  } catch {
    return null
  }

  return null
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
