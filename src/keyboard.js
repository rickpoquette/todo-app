// Keyboard layout and which finger presses each key.

export const ROWS = [
  ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='],
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']', '\\'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'"],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/'],
]

const FINGER_KEYS = {
  'L-pinky': '`1qaz',
  'L-ring': '2wsx',
  'L-middle': '3edc',
  'L-index': '45rtfgvb',
  'R-index': '67yuhjnm',
  'R-middle': '8ik,',
  'R-ring': '9ol.',
  'R-pinky': "0-=p[]\\;'/",
}

const FINGER_OF = { ' ': 'thumb' }
for (const [finger, keys] of Object.entries(FINGER_KEYS)) {
  for (const k of keys) FINGER_OF[k] = finger
}

// Symbols that need Shift, mapped to the key they sit on.
const SHIFTED = {
  '~': '`', '!': '1', '@': '2', '#': '3', $: '4', '%': '5', '^': '6',
  '&': '7', '*': '8', '(': '9', ')': '0', _: '-', '+': '=',
  '{': '[', '}': ']', '|': '\\', ':': ';', '"': "'", '<': ',', '>': '.', '?': '/',
}

const FINGER_WORDS = {
  pinky: 'pinky',
  ring: 'ring finger',
  middle: 'tall finger',
  index: 'pointer finger',
}

export function fingerOf(base) {
  return FINGER_OF[base] || null
}

/** 'L-index' → 'index'. Used for the color of a key. */
export function fingerKind(finger) {
  if (!finger) return null
  return finger === 'thumb' ? 'thumb' : finger.split('-')[1]
}

/**
 * What to press for one character.
 * Capital letters only need Shift when strictCapitals is on.
 */
export function keyFor(ch, strictCapitals) {
  let base = ch.toLowerCase()
  let shift = false
  if (SHIFTED[ch]) {
    base = SHIFTED[ch]
    shift = true
  } else if (strictCapitals && ch !== base) {
    shift = true
  }
  const finger = fingerOf(base)
  // Hold Shift with the hand that is not pressing the key.
  const shiftSide = shift && finger ? (finger[0] === 'L' ? 'R' : 'L') : null
  return { base, shift, shiftSide, finger }
}

export function matches(pressed, expected, strictCapitals) {
  if (pressed === expected) return true
  return !strictCapitals && pressed.toLowerCase() === expected.toLowerCase()
}

const SPOKEN = {
  ' ': 'space', ';': 'semicolon', ',': 'comma', '.': 'period', "'": 'apostrophe',
  '/': 'slash', '?': 'question mark', '!': 'exclamation mark', ':': 'colon',
  '-': 'dash', '"': 'quote',
}

/** How to say a key out loud. A capital letter is read as its name. */
export const spokenKey = (ch) => SPOKEN[ch] || ch.toUpperCase()

export function keyLabel(base) {
  return base === ' ' ? 'Space' : base.toUpperCase()
}

/** A short instruction a new reader can follow. */
export function hintFor(ch, strictCapitals) {
  const { base, shift, shiftSide, finger } = keyFor(ch, strictCapitals)
  if (base === ' ') return 'Press Space with your thumb'
  if (!finger) return `Press ${keyLabel(base)}`
  const [side, kind] = finger.split('-')
  const hand = side === 'L' ? 'Left' : 'Right'
  if (shift) {
    const shiftHand = shiftSide === 'L' ? 'left' : 'right'
    return `Hold Shift with your ${shiftHand} pinky, then press ${keyLabel(base)}`
  }
  return `${hand} ${FINGER_WORDS[kind]}`
}

/** Keep only what the keyboard can type. */
export function sanitize(text) {
  return String(text ?? '')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, '-')
    .replace(/[^\x20-\x7E]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}
