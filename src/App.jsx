import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import familyFile from './family.js'
import {
  KEY_LEVELS, PAWS_TO_UNLOCK, familyLevels, dailyLevel, buildPrompts, starsFor, mergeKeyStats,
} from './levels.js'
import {
  loadLocal, saveLocal, loadFile, saveFile, loadBackup, mergeSaves, sameSave, emptyProgress, today,
} from './storage.js'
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
  const [formVersion, setFormVersion] = useState(0)
  const fileSavedAt = useRef(0) // the save file's timestamp as this tab last saw it
  const lastSent = useRef('')
  const hadFile = useRef(false) // the local server answered at least once
  const connecting = useRef(false)
  const { progress, familyEdits } = saved

  const setProgress = useCallback((change) => {
    setSaved((s) => ({
      ...s,
      progress: typeof change === 'function' ? change(s.progress) : change,
      savedAt: Date.now(),
    }))
  }, [])
  const setFamilyEdits = (edits) =>
    setSaved((s) => ({ ...s, familyEdits: edits, familyAt: Date.now(), savedAt: Date.now() }))
  const [screen, setScreen] = useState({ name: 'home' })
  const level = screen.level

  const family = useMemo(() => ({ ...familyFile, ...familyEdits }), [familyEdits])
  const myWordLevels = useMemo(() => familyLevels(family), [family])

  // On the Mac, a save file may hold progress this browser has not seen.
  // Fold it in rather than picking one, so nothing earned is lost.
  const connectFile = useCallback(() => {
    if (connecting.current) return
    connecting.current = true
    loadFile().then(({ available, state }) => {
      connecting.current = false
      if (!available) return
      hadFile.current = true
      if (state) {
        fileSavedAt.current = state.savedAt
        setSaved((s) => mergeSaves(s, state))
      }
      setFileReady(true)
    })
  }, [])

  useEffect(connectFile, [connectFile])

  // Another tab of the app saved: fold its copy in too.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key && !e.key.startsWith('owen-typing:')) return
      setSaved((s) => {
        const merged = mergeSaves(s, loadLocal())
        return sameSave(merged, s) ? s : merged
      })
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  // Nothing is written to the file until it has been read, so a fresh
  // browser can never wipe out an existing save.
  useEffect(() => {
    saveLocal(saved)
    if (!fileReady) {
      // The local server went away earlier: see if it is back.
      if (hadFile.current) connectFile()
      return
    }
    const text = JSON.stringify(saved)
    if (text === lastSent.current) return
    lastSent.current = text

    saveFile(saved, fileSavedAt.current).then(({ ok, conflict, status }) => {
      if (ok) {
        fileSavedAt.current = Math.max(fileSavedAt.current, saved.savedAt)
      } else if (conflict) {
        // Another tab got there first. Fold its save in and write again.
        fileSavedAt.current = conflict.savedAt
        setSaved((s) => ({ ...mergeSaves(conflict, s), savedAt: Math.max(Date.now(), conflict.savedAt + 1) }))
      } else {
        // The local server has gone away. Forget this attempt so the
        // save is sent again once the server is back.
        if (status === 0) lastSent.current = ''
        setFileReady(false)
      }
    })
  }, [saved, fileReady, connectFile])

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
        for (const [key, run] of Object.entries(stats.keys)) keys[key] = mergeKeyStats(keys[key], run)
        const addToday = (list) => (list.includes(today()) ? list : [...list, today()])
        // Today's visit earns a visit, not paw prints: it is not on the trail.
        const isVisit = level.track === 'daily'
        return {
          ...p,
          keys,
          stars: isVisit ? p.stars : { ...p.stars, [level.id]: Math.max(p.stars[level.id] || 0, stars) },
          days: addToday(p.days),
          earnedAt: Date.now(),
          visits: isVisit ? addToday(p.visits) : p.visits,
        }
      })
      sfx.win()
      setScreen({
        name: 'done',
        level,
        result: {
          stars, hit, miss, tricky,
          firstMeeting: !previousBest && level.track !== 'daily',
          best: Math.max(previousBest, stars),
        },
      })
    },
    [level, previousBest, setProgress],
  )

  const setSettings = (change) =>
    setProgress((p) => ({ ...p, settings: { ...p.settings, ...change }, settingsAt: Date.now() }))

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
    const track =
      level.track === 'daily' ? [] : level.track === 'family' ? myWordLevels.filter((l) => l.items.length) : KEY_LEVELS
    const nextLevel = track[track.findIndex((l) => l.id === level.id) + 1]
    // The key trail opens one expedition at a time; his own words are always open.
    const nextIsOpen = level.track === 'family' || screen.result.best >= PAWS_TO_UNLOCK || Boolean(progress.stars[nextLevel?.id])
    return (
      <Results
        name={family.childName}
        level={level}
        result={screen.result}
        nextLevel={nextIsOpen ? nextLevel : undefined}
        needsMorePaws={Boolean(nextLevel) && !nextIsOpen}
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
        key={formVersion}
        progress={progress}
        family={family}
        familyEdited={Boolean(familyEdits)}
        levelCount={KEY_LEVELS.length + myWordLevels.length}
        savedToFile={fileReady}
        onSaveFamily={setFamilyEdits}
        onResetFamily={() => {
          setFamilyEdits(null)
          setFormVersion((v) => v + 1) // refill the form from the family file
        }}
        onSettings={setSettings}
        onResetProgress={() => setProgress(emptyProgress(progress))}
        onLoadBackup={loadBackup}
        onRestoreBackup={(backup) => {
          // Bring the backup back whole. Stamping it as a fresh start
          // lets it win over every older copy still lying around.
          const now = Date.now()
          setSaved((s) => ({
            progress: { ...backup.progress, settings: s.progress.settings, settingsAt: s.progress.settingsAt, resetAt: now },
            familyEdits: backup.familyEdits,
            familyAt: now,
            savedAt: now,
          }))
          setFormVersion((v) => v + 1)
        }}
        onBack={goHome}
      />
    )
  }

  return (
    <Home
      name={family.childName}
      keyLevels={KEY_LEVELS}
      daily={dailyLevel(progress.stars, today())}
      today={today()}
      familyLevels={myWordLevels}
      progress={progress}
      onStart={start}
      onJournal={openJournal}
      onParent={() => setScreen({ name: 'parent' })}
    />
  )
}
