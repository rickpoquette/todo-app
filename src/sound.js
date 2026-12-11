// Tiny synthesized sounds, so there are no audio files to load.

let ctx = null
let enabled = true

export function setSoundEnabled(on) {
  enabled = on
}

/** Browsers only allow sound after a click, so call this from one. */
export function unlockSound() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext
    ctx = ctx || new AudioContext()
    if (ctx.state === 'suspended') ctx.resume()
  } catch {
    ctx = null
  }
}

function tone(freq, duration, { type = 'triangle', gain = 0.07, delay = 0 } = {}) {
  if (!enabled || !ctx) return
  try {
    const start = ctx.currentTime + delay
    const osc = ctx.createOscillator()
    const amp = ctx.createGain()
    osc.type = type
    osc.frequency.value = freq
    amp.gain.setValueAtTime(gain, start)
    amp.gain.exponentialRampToValueAtTime(0.0001, start + duration)
    osc.connect(amp).connect(ctx.destination)
    osc.start(start)
    osc.stop(start + duration)
  } catch {
    // Sound is a nice-to-have.
  }
}

export const sfx = {
  good: () => tone(620, 0.07),
  bad: () => tone(150, 0.16, { type: 'sawtooth', gain: 0.04 }),
  lap: () => {
    tone(784, 0.09)
    tone(1047, 0.14, { delay: 0.08 })
  },
  win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.22, { delay: i * 0.11 })),
}
