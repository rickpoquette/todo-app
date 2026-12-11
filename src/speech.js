// Reading aloud, using the voices built into the computer. Owen may not
// read yet, so the app says the words he is about to type, the finger to
// use when he slips, and the animal facts.

let enabled = true
let voice = null

const PREFERRED = ['Samantha', 'Ava', 'Allison', 'Google US English', 'Microsoft Aria']

const synth = () => (typeof window !== 'undefined' && window.speechSynthesis) || null

export const canSpeak = () => Boolean(synth()) && typeof window.SpeechSynthesisUtterance === 'function'

function pickVoice() {
  const voices = synth().getVoices()
  const english = voices.filter((v) => v.lang?.startsWith('en'))
  return (
    PREFERRED.map((name) => english.find((v) => v.name.includes(name))).find(Boolean) ||
    english.find((v) => v.lang === 'en-US') ||
    english[0] ||
    null
  )
}

export function setSpeechEnabled(on) {
  enabled = on
  if (!on) stopSpeaking()
}

export function stopSpeaking() {
  try {
    synth()?.cancel()
  } catch {
    // Speech is a nice-to-have.
  }
}

/** Say something, replacing whatever was being said. */
export function speak(text) {
  if (!enabled || !text || !canSpeak()) return
  try {
    synth().cancel()
    const words = new window.SpeechSynthesisUtterance(text)
    voice = voice || pickVoice() // voices can load late, so keep trying
    if (voice) words.voice = voice
    words.lang = voice?.lang || 'en-US'
    words.rate = 0.9
    synth().speak(words)
  } catch {
    // Speech is a nice-to-have.
  }
}
