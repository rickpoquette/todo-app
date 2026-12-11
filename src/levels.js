import { sanitize, spokenKey } from './keyboard.js'

// The key trail. Each expedition adds two keys or practices words made only
// from keys learned so far, and meets one animal (see creatures.js).
export const KEY_LEVELS = [
  { id: 'k1', animal: 'rabbit', title: 'F and J', newKeys: ['f', 'j'] },
  { id: 'k2', animal: 'fox', title: 'D and K', newKeys: ['d', 'k'] },
  { id: 'k3', animal: 'frog', title: 'S and L', newKeys: ['s', 'l'] },
  {
    id: 'k4', animal: 'cheetah', title: 'A and ;', newKeys: ['a', ';'],
    words: ['dad', 'sad', 'lad', 'add', 'all', 'ask'],
  },
  {
    id: 'k5', animal: 'turtle', title: 'Home row words',
    words: ['dad', 'sad', 'lad', 'add', 'all', 'ask', 'fall', 'salad', 'flask', 'alas', 'falls', 'dads', 'asks', 'lads'],
  },
  { id: 'k6', animal: 'toucan', title: 'G and H', newKeys: ['g', 'h'] },
  {
    id: 'k7', animal: 'polarbear', title: 'More home row words',
    words: ['had', 'has', 'gas', 'glad', 'hall', 'flash', 'dash', 'half', 'shall', 'glass', 'hash', 'flags', 'slash', 'ash', 'lash'],
  },
  // From here on there are enough letters for animal words.
  {
    id: 'k8', animal: 'eagle', title: 'E and I', newKeys: ['e', 'i'],
    words: ['eagle', 'seal', 'fish', 'shell', 'gills', 'leaf', 'lake', 'field', 'glide', 'eel', 'flies', 'hide', 'jellies'],
  },
  {
    id: 'k9', animal: 'shark', title: 'R and O', newKeys: ['r', 'o'],
    words: ['frog', 'shark', 'deer', 'hare', 'horse', 'gorilla', 'goose', 'seahorse', 'koala', 'hedgehog', 'dog', 'lark', 'roar'],
  },
  {
    id: 'k10', animal: 'tiger', title: 'T and N', newKeys: ['t', 'n'],
    words: ['otter', 'tiger', 'rhino', 'snake', 'heron', 'ant', 'goat', 'toad', 'stork', 'lion', 'giraffe', 'kitten', 'sloth', 'nest', 'den'],
  },
  {
    id: 'k11', animal: 'owl', title: 'U and W', newKeys: ['u', 'w'],
    words: ['wolf', 'owl', 'walrus', 'gull', 'skunk', 'turtle', 'tuna', 'swan', 'wren', 'weasel', 'kangaroo', 'seagull', 'wings', 'howl', 'hunt'],
  },
]

// Every level knows all the keys learned up to and including it.
{
  let pool = []
  for (const level of KEY_LEVELS) {
    pool = [...pool, ...(level.newKeys || [])]
    level.pool = pool
    level.track = 'keys'
  }
}

const FAMILY_LEVELS = [
  { id: 'f1', animal: 'wolf', title: 'My family', source: 'familyWords' },
  { id: 'f2', animal: 'otter', title: 'My favorite things', source: 'favoriteWords' },
  { id: 'f4', animal: 'butterfly', title: 'Wild things we have seen', source: 'natureWords' },
  { id: 'f3', animal: 'whale', title: 'My sentences', source: 'sentences' },
]

export function familyLevels(family) {
  return FAMILY_LEVELS.map((level) => ({
    ...level,
    track: 'family',
    items: (family[level.source] || []).map(sanitize).filter(Boolean),
  }))
}

const rand = (n) => Math.floor(Math.random() * n)
const pick = (list) => list[rand(list.length)]

function shuffle(list) {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = rand(i + 1)
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

function clump(keys, length) {
  let out = ''
  for (let i = 0; i < length; i++) out += pick(keys)
  return out
}

const clumps = (keys, length, count) =>
  Array.from({ length: count }, () => clump(keys, length)).join(' ')

/** Keys from this pool that have been missed a lot, worst first. */
export function weakKeys(keyStats, pool, limit = 3) {
  return pool
    .map((key) => {
      const { hit = 0, miss = 0 } = keyStats[key] || {}
      return { key, miss, rate: hit + miss ? miss / (hit + miss) : 0 }
    })
    .filter((k) => k.miss >= 2 && k.rate > 0.15)
    .sort((a, b) => b.rate - a.rate)
    .slice(0, limit)
    .map((k) => k.key)
}

function keyLevelPrompts(level, keyStats) {
  const prompts = []
  if (level.newKeys) {
    const [a, b] = level.newKeys
    const older = level.pool.length > level.newKeys.length
    prompts.push(
      `${a}${a}${a} ${b}${b}${b}`,
      `${a}${b} ${a}${b} ${a}${b}`,
      `${b}${a} ${b}${a} ${b}${a}`,
      `${a}${a}${b} ${b}${b}${a}`,
      older ? clumps(level.pool, 3, 3) : clumps(level.newKeys, 3, 3),
    )
    if (level.words) {
      const words = shuffle(level.words)
      for (let i = 0; i < 6; i += 2) prompts.push(`${words[i]} ${words[i + 1]}`)
    } else {
      prompts.push(
        older ? clumps(level.pool, 4, 2) : clumps(level.newKeys, 4, 2),
        clumps(level.newKeys, 3, 3),
      )
    }
  } else {
    const words = shuffle(level.words)
    for (let i = 0; i + 1 < words.length && prompts.length < 7; i += 2) {
      prompts.push(`${words[i]} ${words[i + 1]}`)
    }
  }

  // `say` is what gets read aloud when the step starts: the new keys on
  // the first step, and any real words. Letter drills are not read.
  const isWords = (text) => text.split(' ').every((w) => level.words?.includes(w))
  const out = prompts.map((text, i) => {
    if (i === 0 && level.newKeys) return { text, say: `Find ${level.newKeys.map(spokenKey).join(' and ')}.` }
    return isWords(text) ? { text, say: text.replace(' ', ', ') } : { text }
  })
  const weak = weakKeys(keyStats, level.pool)
  if (weak.length) {
    const keys = weak.length > 1 ? weak : [weak[0], pick(level.pool.filter((k) => k !== weak[0]))]
    out.push({ text: keys.map((k) => k.repeat(3)).join(' '), label: 'Follow the tracks' })
  }
  return out
}

function familyLevelPrompts(level) {
  if (level.source === 'sentences') {
    return shuffle(level.items).slice(0, 5).map((text) => ({ text, say: text }))
  }
  return shuffle(level.items)
    .slice(0, 8)
    .map((word) => ({ text: word.length <= 5 ? `${word} ${word}` : word, say: word }))
}

export function buildPrompts(level, keyStats) {
  return level.track === 'family' ? familyLevelPrompts(level) : keyLevelPrompts(level, keyStats)
}

export function starsFor(accuracy) {
  if (accuracy >= 0.95) return 3
  if (accuracy >= 0.85) return 2
  return 1
}
