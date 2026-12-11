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
const FAMILY_AT_KEY = 'owen-typing:familyAt'
const FILE_URL = 'api/state'

const EMPTY = {
  stars: {}, // levelId → best paw prints (1 to 3)
  keys: {}, // key → { hit, miss }
  days: [], // 'YYYY-MM-DD' for each day with a finished expedition
  visits: [], // 'YYYY-MM-DD' for each day he finished Today's visit
  settings: { sound: true, speech: true, strictCapitals: false },
  settingsAt: 0, // when the settings were last changed
  resetAt: 0, // when progress was last started over
  earnedAt: 0, // when an expedition was last finished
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

/** A clean slate that keeps the settings. `resetAt` lets it win over copies saved before it. */
export const emptyProgress = ({ settings, settingsAt }) =>
  normalizeProgress({ settings, settingsAt, resetAt: Date.now() })

export function loadLocal() {
  const familyEdits = read(FAMILY_KEY)
  return {
    progress: normalizeProgress(read(PROGRESS_KEY)),
    familyEdits: isObject(familyEdits) ? familyEdits : null,
    familyAt: Number(read(FAMILY_AT_KEY)) || 0,
    savedAt: Number(read(SAVED_AT_KEY)) || 0,
  }
}

export function saveLocal({ progress, familyEdits, familyAt, savedAt }) {
  write(PROGRESS_KEY, progress)
  write(FAMILY_KEY, familyEdits)
  write(FAMILY_AT_KEY, familyAt)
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
    familyAt: Number(file.familyAt) || 0,
    savedAt: Number(file.savedAt) || 0,
  }
}

/** The copy of the save kept from the start of the day, or null. */
export async function loadBackup() {
  try {
    const res = await fetch(`${FILE_URL}?backup=1`, { cache: 'no-store' })
    if (res.status !== 200) return null
    const file = await res.json()
    return isObject(file) && isObject(file.progress) ? fromFile(file) : null
  } catch {
    return null
  }
}

/**
 * Write the save file. `basedOn` is the file's savedAt as this tab last
 * saw it. Resolves to { ok: true }, or { ok: false, conflict } with the
 * newer save another tab wrote, or { ok: false, status } if it failed
 * (status 0 means the server could not be reached).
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
    return { ok: res.ok, status: res.status }
  } catch {
    return { ok: false, status: 0 } // could not reach the server at all
  }
}

const presses = (stat) => (stat?.hit || 0) + (stat?.miss || 0)

/**
 * Fold two copies of the save into one, so that nothing earned in either
 * is lost: the best paw prints for each expedition, every practice day,
 * and the fuller history of each key.
 *
 * Settings and the grown-ups' word edits each carry their own "changed
 * at" time, and the copy that changed them last wins. Finishing an
 * expedition in an old tab therefore cannot undo a newer word edit.
 *
 * Starting progress over wipes what a copy earned before the reset. A
 * copy that has not heard of the reset keeps its progress only if it
 * finished an expedition after it. (Saves from before `earnedAt` existed
 * fall back to when they were last saved.)
 */
export function mergeSaves(a, b) {
  const newer = b.savedAt >= a.savedAt ? b : a
  const latest = (stampA, stampB) => (stampA === stampB ? newer : stampA > stampB ? a : b)

  const resetAt = Math.max(a.progress.resetAt, b.progress.resetAt)
  const earned = (copy) =>
    copy.progress.resetAt < resetAt && (copy.progress.earnedAt || copy.savedAt) < resetAt
      ? { stars: {}, keys: {}, days: [], visits: [] }
      : copy.progress
  const [x, y] = [earned(a), earned(b)]

  const stars = { ...x.stars }
  for (const [id, n] of Object.entries(y.stars)) stars[id] = Math.max(stars[id] || 0, n)
  const keys = { ...x.keys }
  for (const [key, stat] of Object.entries(y.keys)) {
    if (!keys[key] || presses(stat) > presses(keys[key])) keys[key] = stat
  }
  const union = (field) => [...new Set([...x[field], ...y[field]])].sort()

  return {
    progress: {
      ...a.progress,
      stars,
      keys,
      days: union('days'),
      visits: union('visits'),
      settings: latest(a.progress.settingsAt, b.progress.settingsAt).progress.settings,
      settingsAt: Math.max(a.progress.settingsAt, b.progress.settingsAt),
      resetAt,
      earnedAt: Math.max(a.progress.earnedAt, b.progress.earnedAt),
    },
    familyEdits: latest(a.familyAt, b.familyAt).familyEdits,
    familyAt: Math.max(a.familyAt, b.familyAt),
    savedAt: Math.max(a.savedAt, b.savedAt),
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
