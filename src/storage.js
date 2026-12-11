// Where progress is kept.
//
// The browser always has a copy (localStorage). When the app runs from the
// local server on the Mac, the same save is also written to a file,
// data/progress.json, and whichever copy is newer wins at startup. Storage
// can be missing or full, so every call is guarded and the app still works
// from memory without it.

const PROGRESS_KEY = 'owen-typing:v1'
const FAMILY_KEY = 'owen-typing:family'
const SAVED_AT_KEY = 'owen-typing:savedAt'
const FILE_URL = 'api/state'

const EMPTY = {
  stars: {}, // levelId → best paw prints (1 to 3)
  keys: {}, // key → { hit, miss }
  days: [], // 'YYYY-MM-DD' for each day with a finished expedition
  settings: { sound: true, speech: true, strictCapitals: false },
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
    if (value === null || value === undefined) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Nothing to do: the app keeps running from memory.
  }
}

const isObject = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v)

/** Fill in anything an older or damaged save is missing. */
export function normalizeProgress(saved) {
  const p = isObject(saved) ? saved : {}
  return {
    ...EMPTY,
    ...p,
    stars: isObject(p.stars) ? p.stars : {},
    keys: isObject(p.keys) ? p.keys : {},
    days: Array.isArray(p.days) ? p.days : [],
    settings: { ...EMPTY.settings, ...(isObject(p.settings) ? p.settings : {}) },
  }
}

export const emptyProgress = (settings) => normalizeProgress({ settings })

export function loadLocal() {
  const familyEdits = read(FAMILY_KEY)
  return {
    progress: normalizeProgress(read(PROGRESS_KEY)),
    familyEdits: isObject(familyEdits) ? familyEdits : null,
    savedAt: Number(read(SAVED_AT_KEY)) || 0,
  }
}

export function saveLocal({ progress, familyEdits, savedAt }) {
  write(PROGRESS_KEY, progress)
  write(FAMILY_KEY, familyEdits)
  write(SAVED_AT_KEY, savedAt)
}

/**
 * Ask the local server for the save file.
 * Resolves to { available, state }: `available` says whether a save file
 * can be used at all; `state` is its contents, or null if there is none yet.
 */
export async function loadFile() {
  try {
    const res = await fetch(FILE_URL, { cache: 'no-store' })
    if (res.status === 204) return { available: true, state: null }
    const isJson = (res.headers.get('content-type') || '').includes('application/json')
    if (res.status !== 200 || !isJson) return { available: false, state: null }
    const file = await res.json()
    if (!isObject(file) || !isObject(file.progress)) return { available: false, state: null }
    return {
      available: true,
      state: {
        progress: normalizeProgress(file.progress),
        familyEdits: isObject(file.familyEdits) ? file.familyEdits : null,
        savedAt: Number(file.savedAt) || 0,
      },
    }
  } catch {
    return { available: false, state: null }
  }
}

/** Write the save file. Resolves to true if the server accepted it. */
export async function saveFile(state) {
  try {
    const res = await fetch(FILE_URL, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ version: 1, ...state }),
      keepalive: true,
    })
    return res.ok
  } catch {
    return false
  }
}

export function today() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
