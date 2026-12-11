import { CREATURES } from '../creatures.js'
import { isLocked, dayStreak, PAWS_TO_UNLOCK } from '../levels.js'
import { Paws, Ridge, Scene } from './Art.jsx'

function LevelCard({ level, number, paws, locked, lockedWhy, onStart }) {
  const creature = CREATURES[level.animal]
  const met = paws > 0
  return (
    <button type="button" className="level" disabled={locked} onClick={() => onStart(level)}>
      <Scene id={level.animal} hidden={!met} />
      <span className="level-num">{number}</span>
      <span className="level-text">
        <span className="level-title">{level.title}</span>
        <span className="level-blurb">
          {locked ? lockedWhy : met ? `${creature.habitat} · ${creature.name}` : `${creature.habitat} · Who lives here?`}
        </span>
      </span>
      <span className="level-foot">
        {level.newKeys || level.badge ? (
          <span className="caps">
            {(level.newKeys || level.badge).map((k) => (
              <kbd key={k}>{k.toUpperCase()}</kbd>
            ))}
          </span>
        ) : (
          <span />
        )}
        <Paws count={paws} />
      </span>
    </button>
  )
}

export default function Home({
  name, keyLevels, familyLevels, daily, today, progress, onStart, onJournal, onParent,
}) {
  const totalPaws = Object.values(progress.stars).reduce((a, b) => a + b, 0)
  const met = Object.keys(progress.stars).length
  const total = keyLevels.length + familyLevels.length
  const streak = dayStreak(progress.days, today)
  const visitedToday = progress.visits.includes(today)

  return (
    <main className="home">
      <header className="hero">
        <div className="hero-inner">
          <div className="hero-words">
            <h1>{name}&rsquo;s Animal Expedition</h1>
            <p>Pick an expedition. Every right key moves your animal.</p>
          </div>
          <dl className="tally">
            <div>
              <dt>Animals met</dt>
              <dd>{met} <small>of {total}</small></dd>
            </div>
            <div>
              <dt>Paw prints</dt>
              <dd>{totalPaws}</dd>
            </div>
            <div>
              <dt>Days in a row</dt>
              <dd>{streak}</dd>
            </div>
          </dl>
          <button type="button" className="btn btn-journal" onClick={onJournal}>
            My field journal
          </button>
        </div>
        <Ridge />
      </header>

      <div className="home-body">
        {daily && (
          <button type="button" className="visit" onClick={() => onStart(daily)}>
            <Scene id={daily.animal} />
            <span className="visit-text">
              <span className="visit-title">
                {visitedToday ? 'You visited today!' : `Today's visit: the ${CREATURES[daily.animal].name.toLowerCase()}`}
              </span>
              <span className="visit-blurb">
                {visitedToday
                  ? `Come back tomorrow to see who is waiting. Visits so far: ${progress.visits.length}`
                  : 'A quick mix of the keys you know. A different animal waits every day.'}
              </span>
            </span>
            <span className="visit-go">{visitedToday ? 'Visit again' : 'Go'}</span>
          </button>
        )}

        <section>
          <h2>The key trail</h2>
          <div className="levels">
            {keyLevels.map((level, i) => (
              <LevelCard
                key={level.id}
                level={level}
                number={i + 1}
                paws={progress.stars[level.id] || 0}
                locked={isLocked(i, progress.stars)}
                lockedWhy={`Earn ${PAWS_TO_UNLOCK} paw prints on expedition ${i} first`}
                onStart={onStart}
              />
            ))}
          </div>
        </section>

        <section>
          <h2>My own words</h2>
          <div className="levels">
            {familyLevels.map((level, i) => (
              <LevelCard
                key={level.id}
                level={level}
                number={'ABCD'[i]}
                paws={progress.stars[level.id] || 0}
                locked={level.items.length === 0}
                lockedWhy="A grown-up needs to add words"
                onStart={onStart}
              />
            ))}
          </div>
        </section>

        <footer className="home-foot">
          <button type="button" className="btn btn-ghost" onClick={onParent}>
            Grown-ups
          </button>
        </footer>
      </div>
    </main>
  )
}
