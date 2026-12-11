import { useEffect, useState } from 'react'
import { keyLabel } from '../keyboard.js'
import { keyAccuracy } from '../levels.js'
import Keyboard from './Keyboard.jsx'

const lines = (text) => text.split('\n').map((s) => s.trim()).filter(Boolean)

function keyHeat(keys) {
  const heat = {}
  for (const [key, stat] of Object.entries(keys)) {
    const rate = keyAccuracy(stat)
    if (rate === null) continue
    heat[key] = rate >= 0.95 ? 'good' : rate >= 0.85 ? 'ok' : 'weak'
  }
  return heat
}

export default function Parent({
  progress, family, familyEdited, levelCount, savedToFile,
  onSaveFamily, onResetFamily, onSettings, onResetProgress, onLoadBackup, onRestoreBackup, onBack,
}) {
  const [form, setForm] = useState({
    childName: family.childName,
    familyWords: family.familyWords.join('\n'),
    favoriteWords: family.favoriteWords.join('\n'),
    natureWords: family.natureWords.join('\n'),
    sentences: family.sentences.join('\n'),
    message: family.message,
  })
  const [saved, setSaved] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [backup, setBackup] = useState(null)
  const [confirmRestore, setConfirmRestore] = useState(false)

  // The local server keeps a copy of the save from the start of the day.
  useEffect(() => {
    let cancelled = false
    if (savedToFile) onLoadBackup().then((found) => !cancelled && setBackup(found))
    return () => {
      cancelled = true
    }
  }, [savedToFile, onLoadBackup])
  const backupPaws = backup ? Object.values(backup.progress.stars).reduce((a, b) => a + b, 0) : 0

  const set = (field) => (e) => {
    setForm({ ...form, [field]: e.target.value })
    setSaved(false)
  }

  const save = (e) => {
    e.preventDefault()
    onSaveFamily({
      childName: form.childName.trim() || family.childName,
      familyWords: lines(form.familyWords),
      favoriteWords: lines(form.favoriteWords),
      natureWords: lines(form.natureWords),
      sentences: lines(form.sentences),
      message: form.message.trim(),
    })
    setSaved(true)
  }

  const heat = keyHeat(progress.keys)
  const byHeat = (level) => Object.keys(heat).filter((k) => heat[k] === level).map(keyLabel)
  const weak = byHeat('weak')
  const ok = byHeat('ok')
  const finished = Object.keys(progress.stars).length
  const totalStars = Object.values(progress.stars).reduce((a, b) => a + b, 0)
  const { settings } = progress

  return (
    <main className="parent">
      <header className="page-bar">
        <button type="button" className="btn btn-ghost" onClick={onBack}>
          ← Back to camp
        </button>
        <h1>Grown-ups</h1>
      </header>

      <section>
        <h2>How {family.childName} is doing</h2>
        <dl className="stat-row">
          <div><dt>Days practiced</dt><dd>{progress.days.length}</dd></div>
          <div><dt>Expeditions finished</dt><dd>{finished} of {levelCount}</dd></div>
          <div><dt>Paw prints earned</dt><dd>{totalStars} of {levelCount * 3}</dd></div>
        </dl>

        <p className="muted">
          {savedToFile
            ? 'Progress is saved on this computer in data/progress.json, and in this browser.'
            : 'Progress is saved in this browser only. Run the app from the Mac to also save it to a file.'}
        </p>

        <h3>Key by key</h3>
        {Object.keys(heat).length === 0 ? (
          <p className="muted">Keys fill in after an expedition or two. Each one needs five presses before it is judged, and is judged on its last 30.</p>
        ) : (
          <p>
            {weak.length > 0 ? <>Needs practice: <strong>{weak.join(', ')}</strong>. </> : 'No trouble keys right now. '}
            {ok.length > 0 && <>Getting there: <strong>{ok.join(', ')}</strong>. </>}
            Trouble keys come back as a "Follow the tracks" step at the end of the key trail expeditions.
          </p>
        )}
        <Keyboard heat={heat} />
        <ul className="legend">
          <li><span className="swatch heat-good" /> Solid (95% or better)</li>
          <li><span className="swatch heat-ok" /> Getting there</li>
          <li><span className="swatch heat-weak" /> Needs practice</li>
          <li><span className="swatch heat-none" /> Not enough presses yet</li>
        </ul>
      </section>

      <section>
        <h2>Family words</h2>
        <p className="muted">
          These fill the My own words expeditions. They are saved with his progress.
          {familyEdited ? ' You are using your own edits.' : ' You are using the family file as written.'}
        </p>
        <form className="family-form" onSubmit={save}>
          <label htmlFor="f-name">
            Name
            <input id="f-name" value={form.childName} onChange={set('childName')} maxLength={24} />
          </label>
          <label htmlFor="f-message">
            Your note at the finish line
            <input id="f-message" value={form.message} onChange={set('message')} maxLength={140} />
          </label>
          <label htmlFor="f-family">
            My family (one word per line)
            <textarea id="f-family" rows={7} value={form.familyWords} onChange={set('familyWords')} />
          </label>
          <label htmlFor="f-favorites">
            My favorite things (one word per line)
            <textarea id="f-favorites" rows={7} value={form.favoriteWords} onChange={set('favoriteWords')} />
          </label>
          <label htmlFor="f-nature">
            Wild things we have seen (one word per line)
            <textarea id="f-nature" rows={7} value={form.natureWords} onChange={set('natureWords')} />
          </label>
          <label htmlFor="f-sentences">
            My sentences (one per line, 20 to 40 letters works best)
            <textarea id="f-sentences" rows={7} value={form.sentences} onChange={set('sentences')} />
          </label>
          <div className="form-actions wide">
            <button type="submit" className="btn btn-primary">Save words</button>
            {familyEdited && (
              <button type="button" className="btn" onClick={onResetFamily}>
                Go back to the family file
              </button>
            )}
            {saved && <span className="saved" role="status">Saved</span>}
          </div>
        </form>
      </section>

      <section>
        <h2>Settings</h2>
        <label className="check" htmlFor="s-sound">
          <input
            id="s-sound" type="checkbox" checked={settings.sound}
            onChange={(e) => onSettings({ sound: e.target.checked })}
          />
          Sounds
        </label>
        <label className="check" htmlFor="s-speech">
          <input
            id="s-speech" type="checkbox" checked={settings.speech} disabled={!settings.sound}
            onChange={(e) => onSettings({ speech: e.target.checked })}
          />
          Read aloud
          <span className="muted"> (says the words, the finger to use after a slip, and the animal facts)</span>
        </label>
        <label className="check" htmlFor="s-caps">
          <input
            id="s-caps" type="checkbox" checked={settings.strictCapitals}
            onChange={(e) => onSettings({ strictCapitals: e.target.checked })}
          />
          Capital letters need Shift
          <span className="muted"> (off: typing &ldquo;owen&rdquo; counts for &ldquo;Owen&rdquo;)</span>
        </label>

        <div className="danger">
          {confirmReset ? (
            <>
              <span>Erase all paw prints, journal entries and key history?</span>
              <button
                type="button" className="btn btn-primary"
                onClick={() => { onResetProgress(); setConfirmReset(false) }}
              >
                Yes, erase
              </button>
              <button type="button" className="btn" onClick={() => setConfirmReset(false)}>Keep it</button>
            </>
          ) : (
            <button type="button" className="btn" onClick={() => setConfirmReset(true)}>Start progress over</button>
          )}
        </div>

        {backup && (
          <div className="danger">
            {confirmRestore ? (
              <>
                <span>Replace today&rsquo;s progress and words with the backup?</span>
                <button
                  type="button" className="btn btn-primary"
                  onClick={() => { onRestoreBackup(backup); setConfirmRestore(false) }}
                >
                  Yes, bring it back
                </button>
                <button type="button" className="btn" onClick={() => setConfirmRestore(false)}>Cancel</button>
              </>
            ) : (
              <>
                <button type="button" className="btn" onClick={() => setConfirmRestore(true)}>
                  Bring back the backup
                </button>
                <span className="muted">
                  Saved before today&rsquo;s first change: {backupPaws} paw prints.
                </span>
              </>
            )}
          </div>
        )}
      </section>
    </main>
  )
}
