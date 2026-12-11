import { useEffect, useMemo, useRef, useState } from 'react'
import { keyFor, matches, hintFor, spokenKey } from '../keyboard.js'
import { sfx } from '../sound.js'
import { speak, stopSpeaking } from '../speech.js'
import Keyboard from './Keyboard.jsx'
import Hand from './Hands.jsx'
import { CREATURES } from '../creatures.js'
import Animal from './Animal.jsx'

const LAP_PAUSE_MS = 500

export default function Play({ level, prompts, settings, onFinish, onQuit, onToggleSound }) {
  const strict = settings.strictCapitals || Boolean(level.strict)
  const creature = CREATURES[level.animal]
  const [lap, setLap] = useState(0)
  const [pos, setPos] = useState(0)
  const [wrong, setWrong] = useState({ key: null, count: 0, at: null })
  const [betweenLaps, setBetweenLaps] = useState(false)
  const stats = useRef({ hit: 0, miss: 0, keys: {} })
  const timers = useRef([])
  const coachedAt = useRef(null)

  const text = prompts[lap].text
  const totalChars = useMemo(() => prompts.reduce((n, p) => n + p.text.length, 0), [prompts])
  const doneChars = prompts.slice(0, lap).reduce((n, p) => n + p.text.length, 0) + pos
  const expected = text[pos]
  const next = expected && !betweenLaps ? keyFor(expected, strict) : null

  useEffect(() => {
    const pending = timers.current
    return () => {
      pending.forEach(clearTimeout)
      stopSpeaking()
    }
  }, [])

  // Read each step's words aloud as it starts.
  useEffect(() => {
    speak(prompts[lap].say)
  }, [prompts, lap])

  useEffect(() => {
    const later = (fn, ms) => timers.current.push(setTimeout(fn, ms))

    const record = (base, field) => {
      const s = stats.current
      s[field] += 1
      s.keys[base] = s.keys[base] || { hit: 0, miss: 0, seq: '' }
      s.keys[base][field] += 1
      s.keys[base].seq += field === 'hit' ? '1' : '0'
    }

    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'Escape') return onQuit()
      if (e.key.length !== 1) return // Shift, Tab, arrows and friends
      e.preventDefault() // stop Space from scrolling the page
      if (e.repeat || betweenLaps || !expected) return

      const { base } = keyFor(expected, strict)
      if (!matches(e.key, expected, strict)) {
        record(base, 'miss')
        sfx.bad()
        // Coach out loud on the first slip at each letter, not every mash.
        const here = `${lap}:${pos}`
        if (coachedAt.current !== here) {
          coachedAt.current = here
          speak(`${spokenKey(expected)}. ${hintFor(expected, strict)}.`)
        }
        setWrong((w) => ({ key: e.key.toLowerCase(), count: w.count + 1, at: `${lap}:${pos}` }))
        later(() => setWrong((w) => ({ ...w, key: null })), 350)
        return
      }

      record(base, 'hit')
      if (pos + 1 < text.length) {
        sfx.good()
        setPos(pos + 1)
        return
      }

      // Lap finished.
      sfx.lap()
      setPos(pos + 1)
      setBetweenLaps(true)
      later(() => {
        if (lap + 1 < prompts.length) {
          setLap(lap + 1)
          setPos(0)
          setBetweenLaps(false)
        } else {
          onFinish(stats.current)
        }
      }, LAP_PAUSE_MS)
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [betweenLaps, expected, lap, pos, prompts, strict, text, onFinish, onQuit])

  // Group letters into words so a long sentence wraps between words.
  const words = useMemo(() => {
    const out = [[]]
    ;[...text].forEach((ch, i) => {
      out[out.length - 1].push({ ch, i })
      if (ch === ' ') out.push([])
    })
    return out.filter((w) => w.length)
  }, [text])

  const activeFingers = next
    ? [next.finger, next.shift ? `${next.shiftSide}-pinky` : null].filter(Boolean)
    : []

  return (
    <main className="play">
      <header className="play-bar">
        <button type="button" className="btn btn-ghost" onClick={onQuit}>
          ← Back to camp
        </button>
        <h1>
          {creature.habitat} <small>{level.title}</small>
        </h1>
        <div className="play-bar-right">
          <span className="lap-count">
            Step {lap + 1} of {prompts.length}
          </span>
          <button type="button" className="btn btn-ghost" onClick={onToggleSound} aria-pressed={settings.sound}>
            Sound {settings.sound ? 'on' : 'off'}
          </button>
        </div>
      </header>

      <div
        className={`scene trail${creature.water ? ' scene-water' : ''}${creature.night ? ' scene-night' : ''}`}
        style={{ '--p': totalChars ? doneChars / totalChars : 0, '--sky': creature.sky, '--ground': creature.ground }}
      >
        <div className="scene-sun" />
        <div className="scene-ground" />
        <div className="trail-goal" />
        <div className={`runner${creature.lift ? ' lifted' : ''}`}>
          <div className="runner-hop" key={doneChars}>
            <Animal id={level.animal} label={creature.name} />
          </div>
        </div>
      </div>

      <section className="prompt-area" aria-live="polite">
        {prompts[lap].label && <p className="prompt-label">{prompts[lap].label}</p>}
        <div className={`prompt${text.length > 16 ? ' prompt-long' : ''}${betweenLaps ? ' prompt-done' : ''}`} aria-label={text}>
          {words.map((word, w) => (
            <span className="word" key={w}>
              {word.map(({ ch, i }) => {
                const state = i < pos ? ' done' : i === pos ? ' current' : ''
                const shake = wrong.at === `${lap}:${i}` && i === pos ? ' shake' : ''
                return (
                  <span
                    key={i === pos ? `${i}-${wrong.count}` : i}
                    className={`tile${ch === ' ' ? ' tile-space' : ''}${state}${shake}`}
                  >
                    {ch === ' ' ? '' : ch}
                  </span>
                )
              })}
            </span>
          ))}
        </div>
      </section>

      <section className="coach">
        <Hand side="L" active={activeFingers} />
        <p className="hint">{betweenLaps ? 'Great tracking!' : hintFor(expected, strict)}</p>
        <Hand side="R" active={activeFingers} />
      </section>

      <Keyboard next={next} wrongKey={wrong.key} />
    </main>
  )
}
