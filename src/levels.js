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
  {
    id: 'k12', animal: 'camel', title: 'C and M', newKeys: ['c', 'm'],
    words: ['camel', 'cat', 'mouse', 'moose', 'cow', 'crow', 'raccoon', 'cricket', 'mole', 'clam', 'mink', 'mule', 'mammoth', 'cougar'],
  },
  {
    id: 'k13', animal: 'penguin', title: 'P and Y', newKeys: ['p', 'y'],
    words: ['penguin', 'puppy', 'pony', 'python', 'monkey', 'panda', 'parrot', 'pig', 'yak', 'osprey', 'spider', 'pelican', 'turkey', 'coyote', 'donkey'],
  },
  {
    id: 'k14', animal: 'beaver', title: 'B and V', newKeys: ['b', 'v'],
    words: ['beaver', 'bat', 'bear', 'bee', 'bird', 'rabbit', 'vulture', 'bobcat', 'viper', 'dove', 'raven', 'bison', 'crab', 'butterfly', 'lobster', 'bunny'],
  },
  {
    id: 'k15', animal: 'axolotl', title: 'Q, X and Z', newKeys: ['q', 'x', 'z'],
    words: ['zebra', 'fox', 'quail', 'ox', 'lynx', 'lizard', 'gazelle', 'axolotl', 'squirrel', 'squid', 'zoo', 'buzz', 'mosquito', 'quokka'],
  },
  // The whole alphabet is learned. These two need Shift, whatever the
  // "Capital letters need Shift" setting says.
  {
    id: 'k16', animal: 'giraffe', title: 'Capital letters', strict: true, badge: ['Shift'],
    words: ['Africa', 'Asia', 'Arctic', 'Amazon', 'Pacific', 'Nile', 'Earth', 'Sahara', 'Alaska', 'Mars', 'Texas', 'Ohio', 'Peru', 'Kenya'],
  },
  {
    id: 'k17', animal: 'dolphin', title: 'Periods and commas', strict: true, badge: ['.', ',', '?'],
    sentences: [
      'Owls hoot at night.',
      'Frogs hop, swim, and dive.',
      'Can a tiger swim? Yes.',
      'Wolves howl, yip, and bark.',
      'Sharks grow new teeth.',
      'Is a bat a bird? No.',
      'Bees buzz, dance, and dig.',
      'Camels walk on hot sand.',
      'Otters float, dive, and play.',
      'Do penguins fly? No, they swim.',
    ],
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

// Random letters sometimes spell things a child should not be typing.
// (One key repeated, like the "kkk" in a first drill, is left alone.)
const NOT_FOR_KIDS = /ass|sex|fuk|fuc|fag|dik|dic|tit|cum|nig|sht|kil|die|gay|jew|hel|dam/

function clump(keys, length) {
  for (let attempt = 0; attempt < 20; attempt++) {
    let out = ''
    for (let i = 0; i < length; i++) out += pick(keys)
    if (!NOT_FOR_KIDS.test(out)) return out
  }
  return keys[0].repeat(length)
}

const clumps = (keys, length, count) =>
  Array.from({ length: count }, () => clump(keys, length)).join(' ')

const RECENT_PRESSES = 30

/** Add one expedition's presses to the saved history of a key. */
export function mergeKeyStats(old = {}, run) {
  return {
    hit: (old.hit || 0) + run.hit,
    miss: (old.miss || 0) + run.miss,
    // '1' for a hit, '0' for a miss, newest last. Judging a key on its
    // recent presses lets the chart show him getting better.
    recent: ((old.recent || '') + (run.seq || '')).slice(-RECENT_PRESSES),
  }
}

/** How well a key is going, 0 to 1, or null if it is too early to say. */
export function keyAccuracy(stat) {
  if (!stat) return null
  const recent = stat.recent || ''
  if (recent.length >= 5) return (recent.split('1').length - 1) / recent.length
  const { hit = 0, miss = 0 } = stat
  return hit + miss >= 5 ? hit / (hit + miss) : null
}

/** Keys from this pool that are going badly, worst first. */
export function weakKeys(keyStats, pool, limit = 3) {
  return pool
    .map((key) => ({ key, accuracy: keyAccuracy(keyStats[key]) }))
    .filter((k) => k.accuracy !== null && k.accuracy < 0.85)
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, limit)
    .map((k) => k.key)
}

/** The letter drills that introduce two (or three) new keys. */
function introDrills(keys) {
  if (keys.length === 3) {
    const [a, b, c] = keys
    return [`${a}${a}${a} ${b}${b}${b} ${c}${c}${c}`, `${a}${b}${c} ${a}${b}${c}`, `${c}${b}${a} ${c}${b}${a}`, `${a}${c} ${b}${a} ${c}${b}`]
  }
  const [a, b] = keys
  return [`${a}${a}${a} ${b}${b}${b}`, `${a}${b} ${a}${b} ${a}${b}`, `${b}${a} ${b}${a} ${b}${a}`, `${a}${a}${b} ${b}${b}${a}`]
}

function keyLevelPrompts(level, keyStats) {
  if (level.sentences) {
    return shuffle(level.sentences).slice(0, 5).map((text) => ({ text, say: text }))
  }

  const prompts = []
  if (level.newKeys) {
    const older = level.pool.length > level.newKeys.length
    prompts.push(
      ...introDrills(level.newKeys),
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
    if (i === 0 && level.newKeys) {
      const names = level.newKeys.map(spokenKey)
      return { text, say: `Find ${names.slice(0, -1).join(', ')} and ${names.at(-1)}.` }
    }
    return isWords(text) ? { text, say: text.replace(' ', ', ') } : { text }
  })

  // Keys that are going badly get two extra steps at the end.
  const weak = weakKeys(keyStats, level.pool)
  if (weak.length) {
    const keys = weak.length > 1 ? weak : [weak[0], pick(level.pool.filter((k) => k !== weak[0]))]
    out.push(
      { text: keys.map((k) => k.repeat(3)).join(' '), label: 'Follow the tracks' },
      { text: clumps(keys, 3, 3), label: 'Follow the tracks' },
    )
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

/**
 * Today's visit: a short mixed review with an animal he has already met.
 * It uses only keys and words from key trail expeditions he has finished,
 * and the animal changes every day. Returns null until he has met one.
 */
export function dailyLevel(stars, date) {
  const done = KEY_LEVELS.filter((level) => stars[level.id])
  if (!done.length) return null
  const dayNumber = [...date].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) % 100003, 7)
  return {
    id: 'daily',
    track: 'daily',
    title: "Today's visit",
    animal: done[dayNumber % done.length].animal,
    // Every key trail level's pool includes the ones before it.
    pool: done.reduce((best, level) => (level.pool.length > best.length ? level.pool : best), []),
    words: done.flatMap((level) => level.words || []),
  }
}

function dailyPrompts(level, keyStats) {
  const out = []
  const words = shuffle([...new Set(level.words)])
  if (words.length >= 4) {
    for (let i = 0; i + 1 < words.length && out.length < 5; i += 2) {
      const text = `${words[i]} ${words[i + 1]}`
      out.push({ text, say: text.replace(' ', ', ') })
    }
  } else {
    for (let i = 0; i < 4; i++) out.push({ text: clumps(level.pool, 3, 3) })
  }
  const weak = weakKeys(keyStats, level.pool)
  if (weak.length > 1) out.push({ text: weak.map((k) => k.repeat(3)).join(' '), label: 'Follow the tracks' })
  return out
}

export function buildPrompts(level, keyStats) {
  if (level.track === 'family') return familyLevelPrompts(level)
  if (level.track === 'daily') return dailyPrompts(level, keyStats)
  return keyLevelPrompts(level, keyStats)
}

/** How many days in a row he has practiced, counting back from today. */
export function dayStreak(days, today) {
  const practiced = new Set(days)
  const day = new Date(`${today}T12:00:00`)
  const stamp = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  // A streak is still alive if he has not practiced yet today.
  if (!practiced.has(stamp(day))) day.setDate(day.getDate() - 1)
  let streak = 0
  while (practiced.has(stamp(day))) {
    streak += 1
    day.setDate(day.getDate() - 1)
  }
  return streak
}

export function starsFor(accuracy) {
  if (accuracy >= 0.95) return 3
  if (accuracy >= 0.85) return 2
  return 1
}

/** Paw prints needed on one key trail expedition to open the next. */
export const PAWS_TO_UNLOCK = 2

/**
 * Is this key trail expedition still closed? One he has already finished
 * stays open, so a rule change never takes a level away from him.
 */
export function isLocked(index, stars) {
  if (index === 0 || stars[KEY_LEVELS[index].id]) return false
  return (stars[KEY_LEVELS[index - 1].id] || 0) < PAWS_TO_UNLOCK
}
