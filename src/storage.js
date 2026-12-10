// Progress lives in this browser only. Storage can be missing or full, so
// every call is guarded and the app still works without it.

const PROGRESS_KEY = 'owen-typing:v1'
const FAMILY_KEY = 'owen-typing:family'

const EMPTY = {
  stars: {}, // levelId → best stars (1 to 3)
  keys: {}, // key → { hit, miss }
  days: [], // 'YYYY-MM-DD' for each day with a finished race
  settings: { sound: true, strictCapitals: false },
}

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null
  }
}

function write(key, value) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Nothing to do: the app keeps running from memory.
  }
}

export function loadProgress() {
  const saved = read(PROGRESS_KEY) || {}
  return {
    ...EMPTY,
    ...saved,
    settings: { ...EMPTY.settings, ...saved.settings },
  }
}

export const saveProgress = (progress) => write(PROGRESS_KEY, progress)
export const emptyProgress = (settings) => ({ ...EMPTY, settings: { ...EMPTY.settings, ...settings } })

export const loadFamilyEdits = () => read(FAMILY_KEY)
export const saveFamilyEdits = (family) => write(FAMILY_KEY, family)

export function today() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
