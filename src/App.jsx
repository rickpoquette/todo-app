import { useCallback, useEffect, useMemo, useState } from 'react'
import familyFile from './family.js'
import { KEY_LEVELS, familyLevels, buildPrompts, starsFor } from './levels.js'
import { loadLocal, saveLocal, loadFile, saveFile, emptyProgress, today } from './storage.js'
import { setSoundEnabled, unlockSound, sfx } from './sound.js'
import { setSpeechEnabled } from './speech.js'
import Home from './components/Home.jsx'
import Play from './components/Play.jsx'
import Results from './components/Results.jsx'
import Parent from './components/Parent.jsx'
import Journal from './components/Journal.jsx'

export default function App() {
  // Everything that gets saved: progress, the grown-ups' word edits, and
  // when it last changed (so the newer of browser and file can win).
  const [saved, setSaved] = useState(loadLocal)
  const [fileReady, setFileReady] = useState(false)
  const { progress, familyEdits } = saved

  const setProgress = useCallback((change) => {
    setSaved((s) => ({
      ...s,
      progress: typeof change === 'function' ? change(s.progress) : change,
      savedAt: Date.now(),
    }))
  }, [])
  const setFamilyEdits = (edits) => setSaved((s) => ({ ...s, familyEdits: edits, savedAt: Date.now() }))
  const [screen, setScreen] = useState({ name: 'home' })
  const level = screen.level

  const family = useMemo(() => ({ ...familyFile, ...familyEdits }), [familyEdits])
  const myWordLevels = useMemo(() => familyLevels(family), [family])

  // On the Mac, a save file may hold newer progress than this browser.
  useEffect(() => {
    let cancelled = false
    loadFile().then(({ available, state }) => {
      if (cancelled || !available) return
      if (state) setSaved((s) => (state.savedAt > s.savedAt ? state : s))
      setFileReady(true)
    })
    return () => {
      cancelled = true
    }
  }, [])

  // Nothing is written to the file until it has been read, so a fresh
  // browser can never wipe out an existing save.
  useEffect(() => {
    saveLocal(saved)
    if (fileReady) saveFile(saved)
  }, [saved, fileReady])

  useEffect(() => {
    const { sound, speech } = progress.settings
    setSoundEnabled(sound)
    setSpeechEnabled(sound && speech)
  }, [progress.settings])

  const goHome = useCallback(() => setScreen({ name: 'home' }), [])
  const openJournal = () => setScreen({ name: 'journal' })
  const previousBest = level ? progress.stars[level.id] || 0 : 0

  const start = (level) => {
    unlockSound()
    setScreen({ name: 'play', level, prompts: buildPrompts(level, progress.keys), run: Date.now() })
  }

  const finish = useCallback(
    (stats) => {
      const { hit, miss } = stats
      const stars = starsFor(hit / (hit + miss))
      const tricky = Object.entries(stats.keys)
        .filter(([, k]) => k.miss > 0)
        .sort((a, b) => b[1].miss - a[1].miss)
        .slice(0, 4)
        .map(([key]) => key)

      setProgress((p) => {
        const keys = { ...p.keys }
        for (const [key, k] of Object.entries(stats.keys)) {
          const old = keys[key] || { hit: 0, miss: 0 }
          keys[key] = { hit: old.hit + k.hit, miss: old.miss + k.miss }
        }
        return {
          ...p,
          keys,
          stars: { ...p.stars, [level.id]: Math.max(p.stars[level.id] || 0, stars) },
          days: p.days.includes(today()) ? p.days : [...p.days, today()],
        }
      })
      sfx.win()
      setScreen({
        name: 'done',
        level,
        result: { stars, hit, miss, tricky, firstMeeting: !previousBest, best: Math.max(previousBest, stars) },
      })
    },
    [level, previousBest, setProgress],
  )

  const setSettings = (change) =>
    setProgress((p) => ({ ...p, settings: { ...p.settings, ...change } }))

  if (screen.name === 'play') {
    return (
      <Play
        key={screen.run}
        level={screen.level}
        prompts={screen.prompts}
        settings={progress.settings}
        onFinish={finish}
        onQuit={goHome}
        onToggleSound={() => setSettings({ sound: !progress.settings.sound })}
      />
    )
  }

  if (screen.name === 'done') {
    const track = level.track === 'family' ? myWordLevels.filter((l) => l.items.length) : KEY_LEVELS
    const nextLevel = track[track.findIndex((l) => l.id === level.id) + 1]
    return (
      <Results
        name={family.childName}
        level={level}
        result={screen.result}
        nextLevel={nextLevel}
        message={level.track === 'family' ? family.message : ''}
        onAgain={() => start(level)}
        onNext={() => start(nextLevel)}
        onHome={goHome}
        onJournal={openJournal}
      />
    )
  }

  if (screen.name === 'journal') {
    return (
      <Journal
        name={family.childName}
        levels={[...KEY_LEVELS, ...myWordLevels]}
        progress={progress}
        onBack={goHome}
      />
    )
  }

  if (screen.name === 'parent') {
    return (
      <Parent
        key={familyEdits ? 'edited' : 'file'}
        progress={progress}
        family={family}
        familyEdited={Boolean(familyEdits)}
        levelCount={KEY_LEVELS.length + myWordLevels.length}
        savedToFile={fileReady}
        onSaveFamily={setFamilyEdits}
        onResetFamily={() => setFamilyEdits(null)}
        onSettings={setSettings}
        onResetProgress={() => setProgress(emptyProgress(progress.settings))}
        onBack={goHome}
      />
    )
  }

  return (
    <Home
      name={family.childName}
      keyLevels={KEY_LEVELS}
      familyLevels={myWordLevels}
      progress={progress}
      onStart={start}
      onJournal={openJournal}
      onParent={() => setScreen({ name: 'parent' })}
    />
  )
}
