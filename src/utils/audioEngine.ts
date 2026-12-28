import { BuiltinMusicId } from '../types/surprise'

class WishAudioEngine {
  private audioContext: AudioContext | null = null
  private analyser: AnalyserNode | null = null
  private microphone: MediaStreamAudioSourceNode | null = null
  private dataArray: Uint8Array<ArrayBuffer> | null = null
  private stream: MediaStream | null = null
  private smoothedBlowLevel = 0
  private spinTimeout: number | null = null
  private chimeInterval: number | null = null
  private musicTimeout: number | null = null
  private isMusicPlaying = false

  ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    if (!this.audioContext) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (Ctx) this.audioContext = new Ctx()
    }
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume().catch(() => {})
    }
    return this.audioContext
  }

  async startMicrophone(): Promise<boolean> {
    try {
      const ctx = this.ensureContext()
      if (!ctx || !navigator.mediaDevices?.getUserMedia) return false
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      this.microphone = ctx.createMediaStreamSource(this.stream)
      this.analyser = ctx.createAnalyser()
      this.analyser.fftSize = 256
      this.microphone.connect(this.analyser)
      this.dataArray = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount))
      this.smoothedBlowLevel = 0
      return true
    } catch {
      return false
    }
  }

  getBlowLevel(): number {
    if (!this.analyser || !this.dataArray) return 0
    this.analyser.getByteTimeDomainData(this.dataArray)
    let sum = 0
    for (let i = 0; i < this.dataArray.length; i++) {
      const norm = (this.dataArray[i] - 128) / 128
      sum += norm * norm
    }
    const rms = Math.sqrt(sum / this.dataArray.length)
    this.smoothedBlowLevel = this.smoothedBlowLevel * 0.78 + rms * 0.22
    return this.smoothedBlowLevel
  }

  isBlowing(threshold = 0.065): boolean {
    return this.getBlowLevel() > threshold
  }

  stopMicrophone() {
    if (this.microphone) {
      try { this.microphone.disconnect() } catch {}
      this.microphone = null
    }
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop())
      this.stream = null
    }
    this.analyser = null
    this.dataArray = null
    this.smoothedBlowLevel = 0
  }

  playTone(freq: number, duration = 0.25, type: OscillatorType = 'sine', gainVal = 0.12) {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, now)
    gain.gain.setValueAtTime(0.001, now)
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + duration + 0.02)
  }

  playPop() {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(220, now)
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.06)
    gain.gain.setValueAtTime(0.22, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.1)
  }

  playBowRelease() {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(360, now)
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.22)
    gain.gain.setValueAtTime(0.18, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.25)
  }

  playTick() {
    this.playTone(950, 0.04, 'triangle', 0.08)
  }

  playConfettiBurst() {
    const ctx = this.ensureContext()
    if (!ctx) return
    const bufferSize = ctx.sampleRate * 0.28
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.08))
    }
    const noise = ctx.createBufferSource()
    noise.buffer = buffer
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = 1400
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.24, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28)
    noise.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    noise.start()

    // Fanfare arpeggio
    ;[523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.35, 'triangle', 0.12), idx * 75)
    })
  }

  startWheelSpin(durationMs = 3500) {
    this.ensureContext()
    this.stopWheelSpin()
    const start = Date.now()
    const tick = () => {
      this.playTick()
      const elapsed = Date.now() - start
      const progress = elapsed / durationMs
      const nextDelay = 30 + progress * progress * 400
      if (elapsed < durationMs) {
        this.spinTimeout = window.setTimeout(tick, nextDelay)
      }
    }
    tick()
  }

  stopWheelSpin() {
    if (this.spinTimeout !== null) {
      clearTimeout(this.spinTimeout)
      this.spinTimeout = null
    }
  }

  startMagicChime() {
    this.stopMagicChime()
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5]
    let i = 0
    this.chimeInterval = window.setInterval(() => {
      this.playTone(notes[i % notes.length], 0.45, 'sine', 0.06)
      i++
    }, 380)
  }

  stopMagicChime() {
    if (this.chimeInterval !== null) {
      clearInterval(this.chimeInterval)
      this.chimeInterval = null
    }
  }

  startBuiltinMusic(track: BuiltinMusicId) {
    this.stopBuiltinMusic()
    if (track === 'none') return
    this.ensureContext()
    this.isMusicPlaying = true

    // Happy Birthday melody (C major) [freq, durationMs]
    const melodies: Record<Exclude<BuiltinMusicId, 'none'>, Array<[number, number]>> = {
      happy_birthday: [
        [261.63, 300], [261.63, 180], [293.66, 450], [261.63, 450], [349.23, 450], [329.63, 800],
        [261.63, 300], [261.63, 180], [293.66, 450], [261.63, 450], [392.0, 450], [349.23, 800],
        [261.63, 300], [261.63, 180], [523.25, 450], [440.0, 450], [349.23, 450], [329.63, 450], [293.66, 750],
        [466.16, 300], [466.16, 180], [440.0, 450], [349.23, 450], [392.0, 450], [349.23, 950],
      ],
      music_box: [
        [659.25, 420], [783.99, 420], [987.77, 420], [783.99, 420],
        [698.46, 420], [880.0, 420], [1046.5, 650], [783.99, 420],
        [523.25, 420], [659.25, 420], [783.99, 420], [659.25, 420],
      ],
      celebration_synth: [
        [392.0, 220], [493.88, 220], [587.33, 220], [783.99, 420],
        [659.25, 220], [783.99, 220], [987.77, 500],
        [523.25, 220], [659.25, 220], [783.99, 220], [1046.5, 550],
      ],
      ambient_stars: [
        [261.63, 900], [329.63, 900], [392.0, 900], [493.88, 1200],
        [293.66, 900], [349.23, 900], [440.0, 900], [523.25, 1200],
      ],
    }

    const seq = melodies[track]
    let idx = 0
    const wave: OscillatorType = track === 'celebration_synth' ? 'triangle' : 'sine'
    const gain = track === 'ambient_stars' ? 0.05 : 0.085

    const playNext = () => {
      if (!this.isMusicPlaying) return
      const [freq, dur] = seq[idx % seq.length]
      this.playTone(freq, (dur / 1000) * 0.9, wave, gain)
      idx++
      this.musicTimeout = window.setTimeout(playNext, dur)
    }
    playNext()
  }

  stopBuiltinMusic() {
    this.isMusicPlaying = false
    if (this.musicTimeout !== null) {
      clearTimeout(this.musicTimeout)
      this.musicTimeout = null
    }
  }

  stopAll() {
    this.stopWheelSpin()
    this.stopMagicChime()
    this.stopBuiltinMusic()
    this.stopMicrophone()
  }
}

export const audioEngine = new WishAudioEngine()
