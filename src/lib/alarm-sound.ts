type AudioContextConstructor = typeof AudioContext

let audioContext: AudioContext | null = null

const getAudioContext = (): AudioContext | null => {
  if (audioContext) return audioContext
  if (typeof window === 'undefined') return null

  const Ctor: AudioContextConstructor | undefined =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: AudioContextConstructor }).webkitAudioContext
  if (!Ctor) return null

  try {
    audioContext = new Ctor()
  } catch (error) {
    console.warn('Web Audio is unavailable:', error)
    return null
  }
  return audioContext
}

// Browsers only let audio start after a user gesture, so call this from a click handler
// (e.g. starting the timer) to make sure the alarm can play when the timer later finishes.
export const unlockAlarmSound = (): void => {
  try {
    const ctx = getAudioContext()
    if (ctx && ctx.state !== 'running') {
      ctx.resume().catch(() => {})
    }
  } catch {
    // Audio is optional; ignore failures.
  }
}

const CHIME_NOTES = [
  { frequency: 783.99, offset: 0 }, // G5
  { frequency: 1046.5, offset: 0.25 }, // C6
  { frequency: 1318.51, offset: 0.5 }, // E6
]
const NOTE_DURATION = 0.5
const PEAK_GAIN = 0.25

const scheduleChime = (ctx: AudioContext): void => {
  const start = ctx.currentTime + 0.05

  for (const { frequency, offset } of CHIME_NOTES) {
    const noteStart = start + offset
    const noteEnd = noteStart + NOTE_DURATION
    const oscillator = ctx.createOscillator()
    const gain = ctx.createGain()

    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(frequency, noteStart)
    gain.gain.setValueAtTime(0.0001, noteStart)
    gain.gain.exponentialRampToValueAtTime(PEAK_GAIN, noteStart + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, noteEnd)

    oscillator.connect(gain)
    gain.connect(ctx.destination)
    oscillator.start(noteStart)
    oscillator.stop(noteEnd + 0.05)
  }
}

const warnPlaybackFailed = (error: unknown): void => {
  console.warn('Unable to play alarm sound:', error)
}

/** Plays a short (~1s) generated chime. Never throws; failures are logged and ignored. */
export const playAlarmSound = (): void => {
  try {
    const ctx = getAudioContext()
    if (!ctx) return

    if (ctx.state === 'running') {
      scheduleChime(ctx)
    } else {
      ctx.resume().then(() => scheduleChime(ctx)).catch(warnPlaybackFailed)
    }
  } catch (error) {
    warnPlaybackFailed(error)
  }
}
