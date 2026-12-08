// Gentle Web Audio API chime and paper-rustle sound effects for toddler-friendly book taps

let audioCtx: AudioContext | null = null
let cachedNoiseBuffer: AudioBuffer | null = null

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext
    if (AudioContextClass) {
      audioCtx = new AudioContextClass()
    }
  }
  return audioCtx
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedNoiseBuffer
  }
  const length = Math.floor(ctx.sampleRate * 0.22)
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1
  }
  cachedNoiseBuffer = buffer
  return buffer
}

export function playGentleChime(): void {
  try {
    const ctx = getAudioContext()
    if (!ctx) return

    const triggerTone = () => {
      const now = ctx.currentTime + 0.01
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      osc.type = 'sine'
      osc.frequency.setValueAtTime(523.25, now) // C5
      osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.09) // E5

      gain.gain.setValueAtTime(0.001, now)
      gain.gain.linearRampToValueAtTime(0.16, now + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24)

      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.start(now)
      osc.stop(now + 0.25)
    }

    if (ctx.state === 'suspended') {
      void ctx.resume().then(triggerTone).catch(() => {})
    } else {
      triggerTone()
    }
  } catch {
    // Ignore audio context restrictions
  }
}

export function playPaperRustle(): void {
  try {
    const ctx = getAudioContext()
    if (!ctx) return

    const triggerRustle = () => {
      const now = ctx.currentTime + 0.005
      const source = ctx.createBufferSource()
      source.buffer = getNoiseBuffer(ctx)

      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.setValueAtTime(1350, now)
      filter.frequency.exponentialRampToValueAtTime(2100, now + 0.14)
      filter.Q.value = 0.85

      const gain = ctx.createGain()
      gain.gain.setValueAtTime(0.001, now)
      gain.gain.linearRampToValueAtTime(0.09, now + 0.035)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19)

      source.connect(filter)
      filter.connect(gain)
      gain.connect(ctx.destination)

      source.start(now)
      source.stop(now + 0.2)
    }

    if (ctx.state === 'suspended') {
      void ctx.resume().then(triggerRustle).catch(() => {})
    } else {
      triggerRustle()
    }
  } catch {
    // Ignore audio context restrictions
  }
}
