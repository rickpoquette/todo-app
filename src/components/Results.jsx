import { useEffect } from 'react'
import { keyLabel } from '../keyboard.js'
import { Confetti, Stars } from './Art.jsx'

const CHEERS = { 3: 'Checkered flag!', 2: 'Great race!', 1: 'You finished!' }

export default function Results({ name, level, result, nextLevel, message, onAgain, onNext, onHome }) {
  const { stars, hit, miss, tricky } = result
  const primary = nextLevel ? onNext : onHome

  // Enter moves on, but not right away: he may still be mashing keys.
  useEffect(() => {
    let ready = false
    const timer = setTimeout(() => (ready = true), 1200)
    const onKey = (e) => {
      if (e.key === 'Enter' && ready) {
        e.preventDefault()
        primary()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown', onKey)
    }
  }, [primary])

  return (
    <main className="results">
      <Confetti />
      <div className="results-card">
        <p className="results-level">{level.title}</p>
        <h1>{CHEERS[stars]}</h1>
        <Stars count={stars} size="lg" />
        <p className="results-score">
          {name} hit <strong>{hit}</strong> of <strong>{hit + miss}</strong> keys.
        </p>

        {tricky.length > 0 && (
          <p className="results-tricky">
            Tricky today:{' '}
            {tricky.map((k) => (
              <kbd key={k}>{keyLabel(k)}</kbd>
            ))}
          </p>
        )}

        {message && <blockquote className="note">{message}</blockquote>}

        <div className="results-actions">
          <button type="button" className="btn btn-primary" onClick={primary}>
            {nextLevel ? `Next race: ${nextLevel.title}` : 'Back to the races'}
          </button>
          <button type="button" className="btn" onClick={onAgain}>
            Race again
          </button>
          {nextLevel && (
            <button type="button" className="btn btn-ghost" onClick={onHome}>
              All races
            </button>
          )}
        </div>
        <p className="results-enter">Or press Enter to keep going</p>
      </div>
    </main>
  )
}
