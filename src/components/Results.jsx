import { useEffect } from 'react'
import { CREATURES } from '../creatures.js'
import { keyLabel } from '../keyboard.js'
import { speak, stopSpeaking, canSpeak } from '../speech.js'
import { Confetti, Paws, Scene } from './Art.jsx'

const CHEERS = { 3: 'Amazing exploring!', 2: 'Great expedition!', 1: 'You made it!' }

export default function Results({ name, level, result, nextLevel, message, onAgain, onNext, onHome, onJournal }) {
  const { stars, hit, miss, tricky, firstMeeting, best } = result
  const creature = CREATURES[level.animal]
  const primary = nextLevel ? onNext : onHome
  const heading = firstMeeting ? `You met the ${creature.name.toLowerCase()}!` : CHEERS[stars]
  const facts = best >= 3 ? creature.facts : creature.facts.slice(0, 1)
  const readAloud = [heading, ...facts, message].filter(Boolean).join(' ')

  useEffect(() => {
    // Let the fanfare finish first.
    const timer = setTimeout(() => speak(readAloud), 900)
    return () => {
      clearTimeout(timer)
      stopSpeaking()
    }
  }, [readAloud])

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
        <Scene id={level.animal} className="scene-big" />
        <p className="results-level">
          {firstMeeting ? 'New in your field journal' : creature.habitat}
        </p>
        <h1>{heading}</h1>
        <Paws count={stars} size="lg" />

        <p className="fact">{creature.facts[0]}</p>
        {best >= 3 ? (
          <p className="fact">{creature.facts[1]}</p>
        ) : (
          <p className="fact fact-locked">Earn 3 paw prints here to unlock a secret fact.</p>
        )}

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
            {nextLevel ? `Next: ${CREATURES[nextLevel.animal].habitat}` : 'Back to camp'}
          </button>
          <button type="button" className="btn" onClick={onAgain}>
            Go again
          </button>
          <button type="button" className="btn" onClick={onJournal}>
            Open journal
          </button>
          {nextLevel && (
            <button type="button" className="btn btn-ghost" onClick={onHome}>
              Back to camp
            </button>
          )}
        </div>
        <p className="results-enter">
          Or press Enter to keep going
          {canSpeak() && (
            <>
              {' · '}
              <button type="button" className="link" onClick={() => speak(readAloud)}>
                Read it to me again
              </button>
            </>
          )}
        </p>
      </div>
    </main>
  )
}
