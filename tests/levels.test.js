import { describe, expect, it } from 'vitest'
import { CREATURES } from '../src/creatures.js'
import {
  KEY_LEVELS, familyLevels, buildPrompts, dailyLevel, dayStreak, isLocked,
  keyAccuracy, mergeKeyStats, starsFor, weakKeys,
} from '../src/levels.js'
import family from '../src/family.js'

const typeable = (text, pool) =>
  [...text.toLowerCase()].every((ch) => ' .,?'.includes(ch) || pool.includes(ch))

describe('the key trail', () => {
  it('only asks for keys that have been taught', () => {
    for (const level of KEY_LEVELS) {
      for (const text of [...(level.words || []), ...(level.sentences || [])]) {
        expect(typeable(text, level.pool), `${level.id}: ${text}`).toBe(true)
      }
    }
  })

  it('teaches every letter by the end', () => {
    const letters = KEY_LEVELS.at(-1).pool.filter((k) => /[a-z]/.test(k))
    expect(letters.sort().join('')).toBe('abcdefghijklmnopqrstuvwxyz')
  })

  it('gives every expedition an animal with two facts', () => {
    for (const level of [...KEY_LEVELS, ...familyLevels(family)]) {
      expect(CREATURES[level.animal]?.facts, level.id).toHaveLength(2)
    }
    const animals = [...KEY_LEVELS, ...familyLevels(family)].map((l) => l.animal)
    expect(new Set(animals).size).toBe(animals.length)
  })

  it('builds steps that are never empty, many times over', () => {
    const struggling = Object.fromEntries(KEY_LEVELS.at(-1).pool.map((k) => [k, { recent: '0000011' }]))
    for (let run = 0; run < 30; run++) {
      for (const level of [...KEY_LEVELS, ...familyLevels(family)]) {
        const prompts = buildPrompts(level, run % 2 ? struggling : {})
        expect(prompts.length, level.id).toBeGreaterThan(3)
        // Random letter drills must not spell anything rude
        // (real words such as "glass" are read aloud, so they carry `say`)
        for (const p of prompts.filter((p) => !p.say)) expect(p.text).not.toMatch(/ass|sex|tit|cum|die|kil/)
        for (const p of prompts) {
          expect(p.text, level.id).toMatch(/^\S.*\S$/)
          expect(p.text).not.toContain('undefined')
          if (level.pool) expect(typeable(p.text, level.pool), `${level.id}: ${p.text}`).toBe(true)
        }
      }
    }
  })

  it('opens the next expedition at two paw prints', () => {
    expect(isLocked(0, {})).toBe(false)
    expect(isLocked(1, {})).toBe(true)
    expect(isLocked(1, { k1: 1 })).toBe(true)
    expect(isLocked(1, { k1: 2 })).toBe(false)
    expect(isLocked(2, { k1: 3, k3: 1 })).toBe(false) // already played stays open
  })
})

describe('key history', () => {
  it('judges a key on recent presses', () => {
    expect(keyAccuracy(undefined)).toBe(null)
    expect(keyAccuracy({ hit: 2, miss: 1 })).toBe(null)
    expect(keyAccuracy({ hit: 9, miss: 1 })).toBe(0.9)
    expect(keyAccuracy({ hit: 0, miss: 50, recent: '11111' })).toBe(1)
    expect(keyAccuracy({ recent: '00000' })).toBe(0)
  })

  it('keeps the last 30 presses', () => {
    const merged = mergeKeyStats({ hit: 40, miss: 0, recent: '1'.repeat(30) }, { hit: 0, miss: 3, seq: '000' })
    expect(merged).toEqual({ hit: 40, miss: 3, recent: '1'.repeat(27) + '000' })
    expect(mergeKeyStats(undefined, { hit: 1, miss: 0, seq: '1' })).toEqual({ hit: 1, miss: 0, recent: '1' })
  })

  it('finds the weakest keys first', () => {
    const stats = { f: { recent: '1111100000' }, j: { recent: '1111111111' }, d: { recent: '0000000001' } }
    expect(weakKeys(stats, ['f', 'j', 'd', 'k'])).toEqual(['d', 'f'])
  })

  it('awards paw prints by accuracy', () => {
    expect([starsFor(1), starsFor(0.95), starsFor(0.9), starsFor(0.5)]).toEqual([3, 3, 2, 1])
  })
})

describe("today's visit", () => {
  it('waits until he has met an animal', () => {
    expect(dailyLevel({}, '2026-12-11')).toBe(null)
    expect(dailyLevel({ f1: 3 }, '2026-12-11')).toBe(null)
  })

  it('uses only what he has learned', () => {
    const stars = { k1: 3, k2: 2, k3: 2, k4: 2 }
    for (const date of ['2026-12-11', '2026-12-12', '2027-01-01']) {
      const level = dailyLevel(stars, date)
      expect(['rabbit', 'fox', 'frog', 'cheetah']).toContain(level.animal)
      for (const p of buildPrompts(level, {})) expect(typeable(p.text, level.pool), p.text).toBe(true)
    }
    for (const p of buildPrompts(dailyLevel({ k1: 1 }, '2026-12-11'), {})) expect(p.text).toMatch(/^[fj ]+$/)
  })

  it('builds typeable steps from any mix of finished expeditions', () => {
    const struggling = Object.fromEntries(KEY_LEVELS.at(-1).pool.map((k) => [k, { recent: '0000011' }]))
    const mixes = [
      ...KEY_LEVELS.map((level) => ({ [level.id]: 2 })), // one alone, even a late one
      ...KEY_LEVELS.map((_, i) => Object.fromEntries(KEY_LEVELS.slice(0, i + 1).map((l) => [l.id, 3]))),
    ]
    for (const stars of mixes) {
      for (const stats of [{}, struggling]) {
        const level = dailyLevel(stars, '2026-12-11')
        const prompts = buildPrompts(level, stats)
        expect(prompts.length).toBeGreaterThan(1)
        for (const p of prompts) {
          expect(p.text).toMatch(/^\S.*\S$/)
          expect(typeable(p.text, level.pool), `${Object.keys(stars)}: ${p.text}`).toBe(true)
        }
      }
    }
  })

  it('counts days in a row', () => {
    expect(dayStreak([], '2026-12-11')).toBe(0)
    expect(dayStreak(['2026-12-11'], '2026-12-11')).toBe(1)
    expect(dayStreak(['2026-12-09', '2026-12-10'], '2026-12-11')).toBe(2)
    expect(dayStreak(['2026-12-08', '2026-12-10', '2026-12-11'], '2026-12-11')).toBe(2)
    expect(dayStreak(['2026-12-31', '2027-01-01'], '2027-01-01')).toBe(2)
    expect(dayStreak(['2026-12-01'], '2026-12-11')).toBe(0)
  })
})
