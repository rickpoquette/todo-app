import { describe, expect, it } from 'vitest'
import { emptyProgress, mergeSaves, normalizeProgress, sameSave } from '../src/storage.js'

const save = (progress, savedAt, familyEdits = null, familyAt = 0) => ({
  progress: normalizeProgress(progress), familyEdits, familyAt, savedAt,
})

describe('saved progress', () => {
  it('repairs old or damaged saves', () => {
    const p = normalizeProgress({ stars: { k1: 3 }, days: 'oops', settings: { sound: false } })
    expect(p.stars).toEqual({ k1: 3 })
    expect(p.days).toEqual([])
    expect(p.visits).toEqual([])
    expect(p.settings).toEqual({ sound: false, speech: true, strictCapitals: false })
    expect(normalizeProgress(null).stars).toEqual({})
  })

  it('never loses anything earned in either copy', () => {
    const tabA = save({ stars: { k1: 3, k2: 1 }, days: ['2026-12-10'], keys: { f: { hit: 20, miss: 1 } } }, 100)
    const tabB = save({ stars: { k2: 2, k3: 2 }, days: ['2026-12-11'], visits: ['2026-12-11'], keys: { f: { hit: 5, miss: 0 }, j: { hit: 3, miss: 0 } } }, 200)
    for (const merged of [mergeSaves(tabA, tabB), mergeSaves(tabB, tabA)]) {
      expect(merged.progress.stars).toEqual({ k1: 3, k2: 2, k3: 2 })
      expect(merged.progress.days).toEqual(['2026-12-10', '2026-12-11'])
      expect(merged.progress.visits).toEqual(['2026-12-11'])
      expect(merged.progress.keys.f).toEqual({ hit: 20, miss: 1 })
      expect(merged.progress.keys.j).toEqual({ hit: 3, miss: 0 })
      expect(merged.savedAt).toBe(200)
    }
  })

  it('takes settings and word edits from the copy that changed them last', () => {
    // A grown-up edits words and settings in one browser at time 100...
    const edited = save({ settings: { sound: false }, settingsAt: 100 }, 100, { childName: 'New' }, 100)
    // ...then Owen finishes an expedition in an old tab at time 200.
    const oldTab = save({ stars: { k1: 3 }, settings: { sound: true }, settingsAt: 10 }, 200, { childName: 'Old' }, 10)
    for (const merged of [mergeSaves(edited, oldTab), mergeSaves(oldTab, edited)]) {
      expect(merged.familyEdits).toEqual({ childName: 'New' })
      expect(merged.progress.settings.sound).toBe(false)
      expect(merged.progress.stars).toEqual({ k1: 3 })
    }
  })

  it('falls back to the last-saved copy for saves from before change times existed', () => {
    const older = save({ settings: { sound: false } }, 100, { childName: 'Old' })
    const newer = save({ settings: { sound: true } }, 200, null)
    expect(mergeSaves(older, newer).progress.settings.sound).toBe(true)
    expect(mergeSaves(newer, older).familyEdits).toBe(null)
  })

  it('lets a file win over a browser that has never saved', () => {
    const fresh = save({}, 0)
    const file = save({ stars: { k1: 2 }, settings: { speech: false } }, 0, { childName: 'Owen' })
    const merged = mergeSaves(fresh, file)
    expect(merged.progress.stars).toEqual({ k1: 2 })
    expect(merged.progress.settings.speech).toBe(false)
    expect(merged.familyEdits).toEqual({ childName: 'Owen' })
  })

  it('does not bring back progress after starting over', () => {
    const before = save({ stars: { k1: 3 }, days: ['2026-12-10'] }, 100)
    const now = Date.now()
    const reset = { progress: emptyProgress(before.progress), familyEdits: null, familyAt: 0, savedAt: now }
    expect(mergeSaves(before, reset).progress.stars).toEqual({})
    expect(mergeSaves(reset, before).progress.stars).toEqual({})
    expect(mergeSaves(reset, before).progress.days).toEqual([])
  })

  it('keeps what was earned after starting over, in any copy', () => {
    const reset = { progress: emptyProgress(normalizeProgress({})), familyEdits: null, familyAt: 0, savedAt: Date.now() }
    const later = save({ stars: { k1: 2 } }, Date.now() + 5000)
    expect(mergeSaves(reset, later).progress.stars).toEqual({ k1: 2 })
    expect(mergeSaves(later, reset).progress.stars).toEqual({ k1: 2 })
  })

  it('settles: merging the result back in changes nothing', () => {
    const a = save({ stars: { k1: 3 }, days: ['2026-12-10'] }, 100)
    const b = save({ stars: { k2: 2 }, days: ['2026-12-11'] }, 200)
    const merged = mergeSaves(a, b)
    expect(sameSave(mergeSaves(merged, a), merged)).toBe(true)
    expect(sameSave(mergeSaves(merged, b), merged)).toBe(true)
  })
})
