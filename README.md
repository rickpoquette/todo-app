# Owen's Typing Speedway

A typing game made for Owen. Every correct key moves his race car, the
on-screen keyboard shows which key and which finger comes next, and the
words he types come from our own family.

## Run it

On the MacBook, double-click `start.command`. It installs what it needs the
first time, then opens the app in the browser. Close the Terminal window to
stop it.

From a terminal: `npm install`, then `npm run dev`.

Everything runs on this computer. Progress is saved in the browser, so use
the same browser each time.

## Make it ours

- `src/family.js` is the family file: Owen's name, family words, favorite
  things, sentences and the note he sees at the finish line.
- The Grown-ups page in the app edits the same lists without touching code.
  Those edits are saved in the browser and win over the file.

## What's inside

- **Learn the keys**: seven races through the home row, two keys at a time.
  Each race unlocks the next. Keys he misses often come back as a tune-up lap.
- **My words**: three races built from the family file.
- **Grown-ups**: days practiced, stars, a key-by-key chart, settings.

| File | What it does |
| --- | --- |
| `src/family.js` | The family's words |
| `src/levels.js` | The key races and how laps are built |
| `src/keyboard.js` | Keyboard layout and finger map |
| `src/components/` | The screens |
| `src/index.css` | All styling |
