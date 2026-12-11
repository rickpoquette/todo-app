#!/bin/bash
# Double-click this file on a Mac to start Owen's Animal Expedition.
# It opens the app in your browser. Close the Terminal window to stop it.
cd "$(dirname "$0")" || exit 1
if ! command -v npm >/dev/null; then
  echo "Node.js is needed to run this. Install it from https://nodejs.org and try again."
  read -r -p "Press Return to close."
  exit 1
fi
[ -d node_modules ] || npm install
npm run dev -- --open
