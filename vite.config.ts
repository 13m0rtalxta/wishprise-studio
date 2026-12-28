import { defineConfig, Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const REPO_SLUG = '13m0rtalxta/wishprise-studio'
const ALLOWED_EXTS = new Set(['mp3', 'wav', 'm4a', 'ogg', 'aac', 'webm', 'webp', 'jpg', 'jpeg', 'png'])

function sanitizeUploadName(rawName: string): string {
  const base = path.basename(rawName || 'audio.mp3').toLowerCase()
  const extRaw = path.extname(base).replace('.', '')
  const ext = ALLOWED_EXTS.has(extRaw) ? extRaw : 'mp3'
  const stem = base
    .slice(0, base.length - path.extname(base).length)
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32) || 'track'
  return `${Date.now().toString(36)}-${stem}.${ext}`
}

function repoUploadDevPlugin(): Plugin {
  return {
    name: 'wishprise-repo-upload-dev',
    configureServer(server) {
      server.middlewares.use('/api/repo-upload', (req, res, next) => {
        if (req.method !== 'POST') return next()
        const chunks: Buffer[] = []
        let total = 0
        const maxBytes = 5 * 1024 * 1024

        req.on('data', (chunk: Buffer) => {
          total += chunk.length
          if (total > maxBytes) {
            res.statusCode = 413
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ error: 'File exceeds 5MB limit' }))
            req.destroy()
            return
          }
          chunks.push(chunk)
        })

        req.on('end', () => {
          try {
            const payload = JSON.parse(Buffer.concat(chunks).toString('utf-8')) as {
              filename?: string
              base64?: string
            }
            const rawB64 = String(payload.base64 || '').replace(/^data:[^;]+;base64,/, '')
            if (!rawB64) {
              res.statusCode = 400
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ error: 'Missing base64 content' }))
              return
            }

            const fileBuf = Buffer.from(rawB64, 'base64')
            const safeName = sanitizeUploadName(String(payload.filename || 'song.mp3'))
            const uploadDir = path.resolve(__dirname, 'public', 'uploads')
            fs.mkdirSync(uploadDir, { recursive: true })
            const absPath = path.join(uploadDir, safeName)
            fs.writeFileSync(absPath, fileBuf)

            const relPath = `public/uploads/${safeName}`
            execFileSync('git', ['add', '--', relPath], { cwd: __dirname, stdio: 'pipe' })
            execFileSync('git', ['commit', '-m', `Upload media asset ${safeName}`, '--', relPath], {
              cwd: __dirname,
              stdio: 'pipe',
            })
            try {
              execFileSync('git', ['push', 'origin', 'main'], { cwd: __dirname, stdio: 'pipe' })
            } catch {
              execFileSync('git', ['pull', '--rebase', 'origin', 'main'], { cwd: __dirname, stdio: 'pipe' })
              execFileSync('git', ['push', 'origin', 'main'], { cwd: __dirname, stdio: 'pipe' })
            }

            const cdnUrl = `https://cdn.jsdelivr.net/gh/${REPO_SLUG}@main/${relPath}`
            res.statusCode = 200
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ url: cdnUrl, repoPath: relPath }))
          } catch (err) {
            res.statusCode = 500
            res.setHeader('Content-Type', 'application/json')
            res.end(
              JSON.stringify({
                error: err instanceof Error ? err.message : 'Git upload failed',
              })
            )
          }
        })
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), repoUploadDevPlugin()],
  base: './',
  build: {
    outDir: 'dist',
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-core': ['react', 'react-dom', 'react-router-dom'],
          'vendor-three': ['three'],
          'vendor-r3f': ['@react-three/fiber', '@react-three/drei'],
        },
      },
    },
  },
})
