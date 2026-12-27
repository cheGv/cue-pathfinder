# Cue Pathfinder

A web app a parent can add to the phone's home screen. Plain HTML, CSS and JavaScript: nothing to install or build.

- `www/words.js` every question, answer and red warning. Change wording here.
- `www/cloth.js` how a day becomes a cloth.
- `www/app.js` the screens, the intake, saving.
- `www/sw.js` offline use. Raise the number in `CACHE` whenever any file changes.

Run it: `python3 -m http.server 8123 --directory www`, then open http://localhost:8123

Everything a parent enters stays in that phone's browser (`localStorage`, key `cue-pathfinder-1`). There is no server, sign-in, reminder or sharing yet.

Before a real family uses it: a doctor must check `warnings` and every `warn` in `words.js`.
