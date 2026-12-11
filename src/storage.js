// Where progress is kept.
//
// The browser always has a copy (localStorage). When the app runs from the
// local server on the Mac, the same save is also written to a file,
// data/progress.json, and the two copies are folded together at startup. Storage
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
  visits: [], // 'YYYY-MM-DD' for each day he finished Today's visit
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
    visits: Array.isArray(p.visits) ? p.visits : [],
    settings: { ...EMPTY.settings, ...(isObject(p.settings) ? p.settings : {}) },
  }
}

/** A clean slate. `resetAt` lets a reset win over copies saved before it. */
export const emptyProgress = (settings) => normalizeProgress({ settings, resetAt: Date.now() })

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
    return { available: true, state: fromFile(file) }
  } catch {
    return { available: false, state: null }
  }
}

function fromFile(file) {
  return {
    progress: normalizeProgress(file.progress),
    familyEdits: isObject(file.familyEdits) ? file.familyEdits : null,
    savedAt: Number(file.savedAt) || 0,
  }
}

/**
 * Write the save file. `basedOn` is the file's savedAt as this tab last
 * saw it. Resolves to { ok: true }, or { ok: false, conflict } with the
 * newer save another tab wrote, or { ok: false } if the server is gone.
 */
export async function saveFile(state, basedOn) {
  try {
    const res = await fetch(FILE_URL, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ version: 1, ...state, basedOn }),
      keepalive: true,
    })
    if (res.status === 409) {
      const file = await res.json()
      if (isObject(file) && isObject(file.progress)) return { ok: false, conflict: fromFile(file) }
    }
    return { ok: res.ok }
  } catch {
    return { ok: false }
  }
}

const presses = (stat) => (stat?.hit || 0) + (stat?.miss || 0)

/**
 * Fold two copies of the save into one, so that nothing earned in either
 * is lost: the best paw prints for each expedition, every practice day,
 * and the fuller history of each key. Settings and the grown-ups' word
 * edits come from whichever copy changed last (`b` on a tie). If progress
 * was started over in one copy after the other was saved, the reset wins.
 */
export function mergeSaves(a, b) {
  const newer = b.savedAt >= a.savedAt ? b : a
  const savedAt = Math.max(a.savedAt, b.savedAt)
  const resetA = a.progress.resetAt || 0
  const resetB = b.progress.resetAt || 0

  let progress
  if (resetA !== resetB) {
    progress = (resetA > resetB ? a : b).progress
  } else {
    const stars = { ...a.progress.stars }
    for (const [id, n] of Object.entries(b.progress.stars)) stars[id] = Math.max(stars[id] || 0, n)
    const keys = { ...a.progress.keys }
    for (const [key, stat] of Object.entries(b.progress.keys)) {
      if (presses(stat) > presses(keys[key]) || (!keys[key] && stat)) keys[key] = stat
    }
    const union = (field) => [...new Set([...a.progress[field], ...b.progress[field]])].sort()
    progress = { ...a.progress, stars, keys, days: union('days'), visits: union('visits') }
  }

  return {
    progress: { ...progress, settings: newer.progress.settings },
    familyEdits: newer.familyEdits,
    savedAt,
  }
}

/** Do two copies hold the same things, whatever their timestamps? */
export const sameSave = (a, b) =>
  JSON.stringify([a.progress, a.familyEdits]) === JSON.stringify([b.progress, b.familyEdits])

export function today() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
