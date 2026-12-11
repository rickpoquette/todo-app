# Owen's Animal Expedition

A typing game made for Owen. Every correct key moves an animal across its
habitat, the on-screen keyboard shows which key and which finger comes
next, and finishing an expedition adds that animal and a real fact to his
field journal.

## Run it

On the MacBook, double-click `start.command`. It installs what it needs the
first time, then opens the app in the browser. Close the Terminal window to
stop it.

From a terminal: `npm install`, then `npm run dev`.

Everything runs on this computer. Progress is saved to a file,
`data/progress.json`, so it survives clearing the browser or switching to
another one. A copy from the start of the day is kept beside it as
`progress.json.bak`.
Copy the `data` folder to back it up or move it to another computer.

The app reads to Owen using the Mac's built-in voice: the words he is about
to type, which finger to use after a slip, and the animal facts. Turn it
off under Sounds on the Grown-ups page.

## Make it ours

- `src/family.js` is the family file: Owen's name, family words, favorite
  things, wild things we have seen, sentences and the note he sees at the
  end of an expedition.
- The Grown-ups page in the app edits the same lists without touching code.
  Those edits are saved in the browser and win over the file.
- `src/creatures.js` holds every animal's habitat and facts.

## What's inside

- **The key trail**: eleven expeditions. The first seven cover the home
  row two keys at a time; the last four add E I, R O, T N and U W and use
  animal words. Each one unlocks the next. Keys he misses often come back
  as a "Follow the tracks" step.
- **My own words**: four expeditions built from the family file.
- **Field journal**: every animal he has met, with one fact, and a second
  fact for earning three paw prints.
- **Grown-ups**: days practiced, paw prints, a key-by-key chart, settings.

| File | What it does |
| --- | --- |
| `src/family.js` | The family's words |
| `src/creatures.js` | Animals, habitats and facts |
| `src/levels.js` | The expeditions and how their steps are built |
| `src/keyboard.js` | Keyboard layout and finger map |
| `src/storage.js`, `server/saveFile.js` | Saving progress in the browser and to the file |
| `src/speech.js` | Reading aloud |
| `src/components/Animal.jsx` | The animal drawings |
| `src/components/` | The screens |
| `src/index.css` | All styling |

`vercel.json` turns off Vercel's automatic deploys for this repo, so the app
stays local.
