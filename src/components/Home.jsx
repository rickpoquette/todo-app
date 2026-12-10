import { Car, Stars } from './Art.jsx'

function LevelCard({ level, number, stars, locked, lockedWhy, onStart }) {
  return (
    <button type="button" className="level" disabled={locked} onClick={() => onStart(level)}>
      <span className="level-num">{number}</span>
      <span className="level-text">
        <span className="level-title">{level.title}</span>
        <span className="level-blurb">{locked ? lockedWhy : level.blurb}</span>
      </span>
      <span className="level-foot">
        {level.newKeys ? (
          <span className="caps">
            {level.newKeys.map((k) => (
              <kbd key={k}>{k.toUpperCase()}</kbd>
            ))}
          </span>
        ) : (
          <span />
        )}
        <Stars count={stars} />
      </span>
    </button>
  )
}

export default function Home({ name, keyLevels, familyLevels, progress, onStart, onParent }) {
  const totalStars = Object.values(progress.stars).reduce((a, b) => a + b, 0)
  const days = progress.days.length

  return (
    <main className="home">
      <header className="hero">
        <div className="hero-inner">
          <div>
            <h1>{name}&rsquo;s Typing Speedway</h1>
            <p>Pick a race. Every right key moves your car.</p>
          </div>
          <div className="hero-car">
            <Car />
          </div>
          <dl className="tally">
            <div>
              <dt>Stars</dt>
              <dd>{totalStars}</dd>
            </div>
            <div>
              <dt>{days === 1 ? 'Race day' : 'Race days'}</dt>
              <dd>{days}</dd>
            </div>
          </dl>
        </div>
      </header>

      <div className="home-body">
        <section>
          <h2>Learn the keys</h2>
          <div className="levels">
            {keyLevels.map((level, i) => (
              <LevelCard
                key={level.id}
                level={level}
                number={i + 1}
                stars={progress.stars[level.id] || 0}
                locked={i > 0 && !progress.stars[keyLevels[i - 1].id]}
                lockedWhy={`Finish race ${i} first`}
                onStart={onStart}
              />
            ))}
          </div>
        </section>

        <section>
          <h2>My words</h2>
          <div className="levels">
            {familyLevels.map((level, i) => (
              <LevelCard
                key={level.id}
                level={level}
                number={'ABC'[i]}
                stars={progress.stars[level.id] || 0}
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
