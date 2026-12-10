import { sanitize } from './keyboard.js'

// The "Learn the keys" track. Each level adds two keys or practices words
// made only from keys learned so far.
export const KEY_LEVELS = [
  { id: 'k1', title: 'F and J', blurb: 'Feel the little bumps', newKeys: ['f', 'j'] },
  { id: 'k2', title: 'D and K', blurb: 'Tall fingers', newKeys: ['d', 'k'] },
  { id: 'k3', title: 'S and L', blurb: 'Ring fingers', newKeys: ['s', 'l'] },
  {
    id: 'k4',
    title: 'A and ;',
    blurb: 'Pinkies',
    newKeys: ['a', ';'],
    words: ['dad', 'sad', 'lad', 'add', 'all', 'ask'],
  },
  {
    id: 'k5',
    title: 'Home row words',
    blurb: 'Real words now',
    words: ['dad', 'sad', 'lad', 'add', 'all', 'ask', 'fall', 'salad', 'flask', 'alas', 'falls', 'dads', 'asks', 'lads'],
  },
  { id: 'k6', title: 'G and H', blurb: 'Pointers reach in', newKeys: ['g', 'h'] },
  {
    id: 'k7',
    title: 'More home row words',
    blurb: 'The whole middle row',
    words: ['had', 'has', 'gas', 'glad', 'hall', 'flash', 'dash', 'half', 'shall', 'glass', 'hash', 'flags', 'slash', 'ash', 'lash'],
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
  { id: 'f1', title: 'My family', blurb: 'Names I know', source: 'familyWords' },
  { id: 'f2', title: 'My favorite things', blurb: 'Stuff I like', source: 'favoriteWords' },
  { id: 'f3', title: 'My sentences', blurb: 'Long races', source: 'sentences' },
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
      clumps(level.newKeys, 3, 3),
      older ? clumps(level.pool, 3, 3) : clumps(level.newKeys, 4, 2),
      older ? clumps(level.pool, 4, 2) : clumps(level.newKeys, 3, 3),
    )
    if (level.words) {
      const [w1, w2] = shuffle(level.words)
      prompts.push(`${w1} ${w2}`)
    }
  } else {
    const words = shuffle(level.words)
    for (let i = 0; i + 1 < words.length && prompts.length < 7; i += 2) {
      prompts.push(`${words[i]} ${words[i + 1]}`)
    }
  }

  const out = prompts.map((text) => ({ text }))
  const weak = weakKeys(keyStats, level.pool)
  if (weak.length) {
    const keys = weak.length > 1 ? weak : [weak[0], pick(level.pool.filter((k) => k !== weak[0]))]
    out.push({ text: keys.map((k) => k.repeat(3)).join(' '), label: 'Tune-up lap' })
  }
  return out
}

function familyLevelPrompts(level) {
  if (level.source === 'sentences') {
    return shuffle(level.items).slice(0, 5).map((text) => ({ text }))
  }
  return shuffle(level.items)
    .slice(0, 8)
    .map((word) => ({ text: word.length <= 5 ? `${word} ${word}` : word }))
}

export function buildPrompts(level, keyStats) {
  return level.track === 'family' ? familyLevelPrompts(level) : keyLevelPrompts(level, keyStats)
}

export function starsFor(accuracy) {
  if (accuracy >= 0.95) return 3
  if (accuracy >= 0.85) return 2
  return 1
}
