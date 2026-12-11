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
`progress.json.bak`, and the Grown-ups page can bring that backup back.
Copy the `data` folder to back it up or move it to another computer.

The app reads to Owen using the Mac's built-in voice: the words he is about
to type, which finger to use after a slip, and the animal facts. Turn it
off under Sounds on the Grown-ups page.

## Check it

`npm test` runs the checks on the lessons, the keyboard map and the save
logic. `npm run lint` checks the code style.

## Make it ours

- `src/family.js` is the family file: Owen's name, family words, favorite
  things, wild things we have seen, sentences and the note he sees at the
  end of an expedition.
- The Grown-ups page in the app edits the same lists without touching code.
  Those edits are saved in the browser and win over the file.
- `src/creatures.js` holds every animal's habitat and facts.

## What's inside

- **The key trail**: seventeen expeditions that cover the whole keyboard.
  The first seven teach the home row two keys at a time; the next eight
  add the other letters and use animal words; the last two practice
  capital letters with Shift, then periods, commas and question marks.
  He needs two paw prints (85% of keys right) to open the next one. Keys
  he has been missing lately come back as "Follow the tracks" steps.
- **Today's visit**: a short mixed review of the keys he knows, with a
  different animal he has met waiting each day. The home screen counts
  the days in a row he has practiced.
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
| `tests/` | Automated checks |

`vercel.json` turns off Vercel's automatic deploys for this repo, so the app
stays local.
