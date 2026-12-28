import { blobToDataUrl, isLocalhostOrigin } from './storageService'

const GH_REPO = '13m0rtalxta/wishprise-studio'
const GH_TOKEN_STORAGE_KEY = 'wishprise_gh_pat_v1'

export interface RepoUploadResult {
  url: string | null
  mode: 'dev-git' | 'github-api' | 'needs-token' | 'error'
  error?: string
}

export function getSavedGithubToken(): string {
  try {
    return localStorage.getItem(GH_TOKEN_STORAGE_KEY) || ''
  } catch {
    return ''
  }
}

export function saveGithubToken(token: string): void {
  try {
    const clean = token.trim()
    if (clean) localStorage.setItem(GH_TOKEN_STORAGE_KEY, clean)
    else localStorage.removeItem(GH_TOKEN_STORAGE_KEY)
  } catch {
    // Ignore storage quota issues
  }
}

function buildSafeFilename(rawName: string): string {
  const clean = (rawName || 'song.mp3').toLowerCase()
  const dot = clean.lastIndexOf('.')
  const ext = dot > 0 ? clean.slice(dot + 1).replace(/[^a-z0-9]/g, '') || 'mp3' : 'mp3'
  const stem = (dot > 0 ? clean.slice(0, dot) : clean)
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32) || 'audio'
  return `${Date.now().toString(36)}-${stem}.${ext}`
}

export async function dataUrlOrBlobToBase64(input: Blob | string): Promise<string> {
  const dataUrl = typeof input === 'string' ? input : await blobToDataUrl(input)
  const idx = dataUrl.indexOf('base64,')
  return idx >= 0 ? dataUrl.slice(idx + 7) : dataUrl
}

/**
 * Uploads an audio/image asset into `13m0rtalxta/wishprise-studio/public/uploads/`
 * and returns a public cross-device HTTPS CDN URL via jsDelivr:
 * - On local Vite dev server: pushes automatically via `/api/repo-upload`
 * - On hosted GitHub Pages: uses the owner's local-only fine-grained PAT via GitHub Contents API
 */
export async function uploadMediaToGitHubRepo(
  fileOrDataUrl: Blob | string,
  filename: string
): Promise<RepoUploadResult> {
  const rawBase64 = await dataUrlOrBlobToBase64(fileOrDataUrl)
  if (!rawBase64) return { url: null, mode: 'error', error: 'Empty media payload' }

  // 1. Local Vite dev server middleware (pushes via local authenticated git CLI)
  if (typeof window !== 'undefined' && isLocalhostOrigin(window.location.href)) {
    try {
      const res = await fetch('/api/repo-upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename, base64: rawBase64 }),
      })
      if (res.ok) {
        const json = (await res.json()) as { url?: string }
        if (json.url) return { url: json.url, mode: 'dev-git' }
      }
    } catch {
      // Fall through to GitHub Contents API if dev endpoint isn't mounted
    }
  }

  // 2. Direct GitHub Contents API using owner-supplied local PAT (never hardcoded in source)
  const token = getSavedGithubToken()
  if (!token) {
    return { url: null, mode: 'needs-token' }
  }

  const safeName = buildSafeFilename(filename)
  const repoPath = `public/uploads/${safeName}`
  try {
    const res = await fetch(`https://api.github.com/repos/${GH_REPO}/contents/${repoPath}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: `Upload media asset ${safeName}`,
        content: rawBase64,
        branch: 'main',
      }),
    })
    if (!res.ok) {
      const errBody = await res.text()
      return { url: null, mode: 'error', error: `GitHub API ${res.status}: ${errBody.slice(0, 120)}` }
    }
    return {
      url: `https://cdn.jsdelivr.net/gh/${GH_REPO}@main/${repoPath}`,
      mode: 'github-api',
    }
  } catch (err) {
    return {
      url: null,
      mode: 'error',
      error: err instanceof Error ? err.message : 'GitHub upload failed',
    }
  }
}
