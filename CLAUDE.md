# Workout-Tracker

- The repo is in English: README, docs, issues, pull requests, commit messages, new comments. The app is bilingual, its texts are written in German in `prototype/js/` and translated in `prototype/js/data/english.js`.
- Workflow: issue, branch, pull request into the release branch (`release/0.3`), release branch into `main` by pull request. Never commit to `main` directly. Changes that only touch README, docs or workflows go into `main` by pull request without a release. Every other merge into `main` publishes the web app and a release with APK. Details: [docs/decisions.md](docs/decisions.md), "Workflow and releases".
- Whatever users notice gets a line at the top of `CHANGELOG.md` and the German one at the same position in `CHANGELOG.de.md`, in the same pull request.
- Read [docs/decisions.md](docs/decisions.md) before changing the user interface or behavior. It holds all decisions and what is not implemented yet. Add new decisions there and update sections once implemented.
- Visible changes: take the README pictures again with `npm run readme:images` in `app/` and look at them.
- References (screenshots of Hevy and Strong): `docs/referenz/`, only on the development machine. Never commit material from other companies, the repo is public. Market research: `docs/market-research.md`.
- The only source of the user interface is `prototype/`. `app/www/` and `app/web/` are generated from it, do not edit them directly.
- Layers in `prototype/js/`: `data` < `core` < `ui` < `pages`, never import upwards. Rebuilding code: `node app/scripts/compare.mjs` must find no difference.
