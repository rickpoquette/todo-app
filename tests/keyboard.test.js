import { describe, expect, it } from 'vitest'
import { ROWS, fingerOf, hintFor, keyFor, matches, sanitize, spokenKey } from '../src/keyboard.js'

describe('the keyboard', () => {
  it('gives every key a finger', () => {
    for (const key of ROWS.flat()) expect(fingerOf(key), key).toBeTruthy()
    expect(fingerOf(' ')).toBe('thumb')
  })

  it('asks for Shift with the other hand', () => {
    expect(keyFor('f', false)).toMatchObject({ base: 'f', shift: false, finger: 'L-index' })
    expect(keyFor('O', false)).toMatchObject({ base: 'o', shift: false })
    expect(keyFor('O', true)).toMatchObject({ base: 'o', shift: true, shiftSide: 'L' })
    expect(keyFor('?', false)).toMatchObject({ base: '/', shift: true, shiftSide: 'L' })
    expect(keyFor('A', true).shiftSide).toBe('R')
  })

  it('is forgiving about capitals unless told not to be', () => {
    expect(matches('o', 'O', false)).toBe(true)
    expect(matches('o', 'O', true)).toBe(false)
    expect(matches('O', 'O', true)).toBe(true)
    expect(matches('p', 'o', false)).toBe(false)
  })

  it('explains itself', () => {
    expect(hintFor('j', false)).toBe('Right pointer finger')
    expect(hintFor(' ', false)).toBe('Press Space with your thumb')
    expect(hintFor('A', true)).toBe('Hold Shift with your right pinky, then press A')
    expect(spokenKey(';')).toBe('semicolon')
    expect(spokenKey('a')).toBe('A')
  })

  it('keeps only what can be typed', () => {
    expect(sanitize('  Owen’s   “dog” — Max\n')).toBe('Owen\'s "dog" - Max')
    expect(sanitize('café ☕')).toBe('caf')
    expect(sanitize(null)).toBe('')
  })
})
