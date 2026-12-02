# Varshini V — Portfolio

Static site (HTML/CSS/JS, no build step). Works at https://varshiniv-dev.github.io/portfolio/ because every path is relative.

## Deploy
Replace the repo's files with this folder's contents (keep `.nojekyll`), commit, push. Pages serves from the root of `main`.

## Add your real images (filenames matter; each placeholder disappears when the file exists)
- Project screenshots → `assets/projects/`: `pdf-bot.webp`, `codexquest.webp`, `agriconnect.webp`, `campus-transport.webp`, `interestverse.webp` (16:10 works best)
- Creative gallery → `assets/gallery/`: `crochet.webp`, `photography.webp`, `painting.webp`, `drawing.webp`

## Things marked TODO (search `class="todo"` in index.html)
AgriConnect contribution and repo link; book and song of the month; LeetCode and Spotify links.

## Integrations
GitHub stats and contribution chart are live (public API, no key; falls back silently). LeetCode and Spotify need auth or a backend, so they are links only.

## About the images included
- `assets/projects/` codexquest, pdf-bot, campus-transport: real screenshots taken from your own repos' screenshot folders. interestverse: a capture of its login screen. agriconnect: a designed cover graphic (no screenshot available), not a UI screenshot.
- `assets/gallery/*`: decorative placeholder illustrations, NOT your work. Overwrite each with your own photo using the same filename.
