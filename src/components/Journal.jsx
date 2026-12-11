import { CREATURES } from '../creatures.js'
import { useEffect } from 'react'
import { speak, stopSpeaking, canSpeak } from '../speech.js'
import { Paws, Scene } from './Art.jsx'

export default function Journal({ name, levels, progress, onBack }) {
  const met = levels.filter((l) => progress.stars[l.id]).length

  useEffect(() => stopSpeaking, [])

  return (
    <main className="journal">
      <header className="page-bar">
        <button type="button" className="btn btn-ghost" onClick={onBack}>
          ← Back to camp
        </button>
        <h1>{name}&rsquo;s field journal</h1>
        <span className="pill">
          {met} of {levels.length} animals
        </span>
      </header>

      <div className="journal-grid">
        {levels.map((level) => {
          const c = CREATURES[level.animal]
          const paws = progress.stars[level.id] || 0
          if (!paws) {
            return (
              <article className="entry entry-empty" key={level.id}>
                <Scene id={level.animal} hidden />
                <h2>Not met yet</h2>
                <p>Finish the &ldquo;{level.title}&rdquo; expedition to find out who lives in the {c.habitat.toLowerCase()}.</p>
              </article>
            )
          }
          return (
            <article className="entry" key={level.id}>
              <Scene id={level.animal} />
              <div className="entry-head">
                <h2>{c.name}</h2>
                <Paws count={paws} />
              </div>
              <p className="entry-habitat">{c.habitat}</p>
              <p className="fact">{c.facts[0]}</p>
              {paws >= 3 ? (
                <p className="fact">{c.facts[1]}</p>
              ) : (
                <p className="fact fact-locked">Earn 3 paw prints to unlock a secret fact.</p>
              )}
              {canSpeak() && (
                <button
                  type="button"
                  className="btn btn-small"
                  onClick={() => speak([c.name, ...c.facts.slice(0, paws >= 3 ? 2 : 1)].join('. '))}
                >
                  Read to me
                </button>
              )}
            </article>
          )
        })}
      </div>
    </main>
  )
}
