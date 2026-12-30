# Workout-Tracker

An app for strength training, mobility and athletics: log sets, time your rests, see your progress and which muscles you trained. All data stays on your phone, there is no account and no server behind it. Available in English and German, in kg or lb.

<picture><img src="docs/images/overview.webp" alt="Training page, running workout, summary with a record, how-to of an exercise"></picture>

[Features](#features) · [Examples](#examples) · [Install](#install) · [Develop](#develop) · [Build](#build) · [Contribute](#contribute) · [Credits and licenses](#credits-and-licenses)

## Features

| Area | What it does |
|---|---|
| **Logging** | Last values and suggested progressions right in the set, own number pad, plate calculator, effort as RIR, supersets, warm-up and drop sets, holds with a stopwatch, left and right separately or together |
| **Rests** | Timer in a fixed bar with −10, +10 and Skip, a boxing bell and vibration at the end, on Android also while the phone is locked. Music only gets quieter |
| **Exercises** | 225 exercises with images, cues, variants, progressions from easy to hard and the muscles they train, plus your own exercises. The muscles are [compared with studies](docs/exercise-sources.md) |
| **Suggestions** | When you add an exercise, the best fit is at the top: what your week still lacks, what you do often and what has recovered. Your goal, your split and the muscles you focus on steer it |
| **More than strength** | Stretches by time, cardio with speed, meters climbed, incline or level, jumps by height |
| **Muscles** | Every workout and every week colors a body figure, for 39 muscles and muscle parts. The app says what falls short and suggests exercises for it |
| **Progress** | Records, charts per exercise, calendar, body weight |
| **Plans** | Four ready-made plans and their 13 workouts as templates, or your own |
| **Language and units** | German or English, exercise and muscle names separately if you like. Kilograms or pounds |
| **Your data** | Import from Strong, export and restore as a file. No account, works offline |

## Examples

The pictures show invented sample data.

### Log a workout

Type weight and reps, check off the set, and the rest starts by itself. "Previous" shows what you did last time; tap it to take the values over. After "Finish" the summary shows new records first.

<picture><img src="docs/images/log-a-workout.webp" alt="Number pad with the rest bar, second set checked off, summary with a new record"></picture>

### See which muscles you trained

The training page sums up the last 7 days and says what is due. Tapping it opens weeks, months or the whole time, on the figure and as a table with one row per muscle. The darker, the more work.

<picture><img src="docs/images/muscle-load.webp" alt="Last 7 days, muscle figure for a month, table over time"></picture>

### Get suggestions that fit

"Best fit" sorts the exercises whenever you add one to a workout, a plan or a template. Under "My goals" in the settings you choose what matters to you, for example strength or a split. Nothing is locked, you can always pick any exercise. Progressions show the next harder version.

<picture><img src="docs/images/suggestions.webp" alt="Exercises sorted by best fit, goals in the settings, progression of the push-up"></picture>

### Follow your progress

Volume, sets or duration per week, the estimated one-rep max and every past workout per exercise, and a calendar of your training days.

<picture><img src="docs/images/progress.webp" alt="Volume per week, history of the bench press, calendar"></picture>

### Look up an exercise

Search, or filter by muscle, equipment and kind, for example stretching or cardio. Every exercise shows your records, the muscles it trains and how to do it.

<picture><img src="docs/images/exercises.webp" alt="Exercise list, records and muscles of the bench press, how-to with images"></picture>

### Train by a plan or a template

A plan says which workout is next, regardless of the weekday. A template is a single workout you start with one tap. Weights come from last time.

<picture><img src="docs/images/plans.webp" alt="Ready-made plans, a three-day plan, templates on the training page"></picture>

### Bring your history from Strong

1. In Strong: Settings, export data
2. Here: settings (slider icon at the top right), "Data", "Choose Strong file"
3. Answer the open questions, check the mapping, save. Nothing is dropped silently, and importing the same file again skips what is already there

<picture><img src="docs/images/import.webp" alt="Import button in the settings, open questions, recognized exercises"></picture>

## Install

**Android (8.0 or newer):** download the APK from [Releases](https://github.com/fabiankievelitz/workout-tracker/releases) and open it. Android asks once whether it may install apps from this source. Install new versions right over the old one, your entries stay.

**iPhone (iOS 17.5 or newer):** open <https://workout-tracker.fabiankievelitz.workers.dev> in Safari, then Share and "Add to Home Screen". After that it also runs offline. The end of a rest only reports while the app is open and the screen is on.

The app starts in the language of your phone: German on German phones, English on all others. You can change it in the first setup step or any time in the settings.

Save an export now and then, it is the backup of your entries.

The exercise cues were put together with AI from studies and expert sources and have not been reviewed by trainers or doctors. The app does not replace medical advice.

## Develop

The user interface is plain JavaScript modules, HTML and CSS in `prototype/`, without a framework and without a build step. [Node.js](https://nodejs.org) is enough (version 24 is used here):

```sh
git clone https://github.com/fabiankievelitz/workout-tracker.git
cd workout-tracker
node app/scripts/testserver.mjs
```

Then open <http://127.0.0.1:8124>. The server fills an empty storage with invented workouts, <http://127.0.0.1:8124/?leer> starts without them. Reload the page after a change.

```mermaid
flowchart LR
  M["model/<br>3D figure, poses"] -->|images.mjs| P["prototype/<br>user interface, images"]
  P -->|testserver.mjs| B["Browser<br>local preview"]
  P -->|npm run sync| W["app/www"] -->|gradlew| A["Android APK"]
  P -->|npm run web| I["app/web"] -->|npm run deploy| C["Web app<br>on Cloudflare"]
```

| Folder | Content |
|---|---|
| `prototype/` | User interface (`index.html`, `js/`, `styles/`), muscle map (`body.js`), exercise images (`images/`) |
| `app/` | Android app with [Capacitor](https://capacitorjs.com), web app, scripts for building, testing and publishing |
| `app/android/` | Android project with our own Java code for rest timer, bell and export |
| `model/` | 3D figure from which exercise images and muscle map are drawn |
| `docs/` | [Decisions](docs/decisions.md), [sources per exercise](docs/exercise-sources.md), research and design reviews |

The code in `prototype/js/` has four layers. Each one only uses itself and the ones above it in this table, a test makes sure of that:

| Layer | Content |
|---|---|
| `data/` | Exercises, muscles, equipment, plans, English texts |
| `core/` | Storage, settings, training logic, records, import and export. Never touches the page |
| `ui/` | Reusable parts: buttons, dialogs, set row, number pad, charts, figure, rest bar |
| `pages/` | One file per page or topic. They register their dialogs and actions in `ui/registry.js` |

- A button with `data-a="name:x:y"` calls `ACTIONS.name(x, y)`. `render()` redraws the page, `renderDialog()` the open dialog
- `app/www/` and `app/web/` are generated, never edit them
- Tests for calculations and data: `npm run test:core` in `app/`
- Every menu in many situations: `npm run menu:test` in `app/`. It presses the buttons of every screen it finds, walks through long chains of linked exercises while data changes, and checks after every tap for errors, dead ends, cut-off texts and untranslated words. `ALL=1 LIMIT=300 ROUNDS=20` is the thorough run before a release. New dialogs are found by themselves, new situations go into the list at the top of `menu-test.mjs`
- The texts in the code are German. Every new one needs a line in `prototype/js/data/english.js`, otherwise it stays German in the English app
- Read [docs/decisions.md](docs/decisions.md) before changing the user interface or behavior, and add new decisions there
- Rebuilding code without changing the app: `node app/scripts/compare.mjs` taps through `main` and the working copy in the same random way and reports the first difference in page, saved data, styles or picture
- After visible changes: `npm run readme:images` in `app/` takes the pictures of this page again
- Redraw exercise images: `node model/images.mjs <exercise>`, needs Edge or Chrome (path in the environment variable `BROWSER`)

## Build

Get the packages once:

```sh
cd app
npm ci
```

### Android

Needs JDK 21 and the Android SDK with platform 37, easiest through [Android Studio](https://developer.android.com/studio). The path to the SDK is in `ANDROID_HOME` or in `app/android/local.properties` (`sdk.dir=C:/path/to/sdk`).

```powershell
npm run sync
cd android
.\gradlew assembleDebug
```

This is for PowerShell, on macOS and Linux the last line is `./gradlew assembleDebug`. The APK is then at `app/android/app/build/outputs/apk/debug/app-debug.apk`. `adb install -r <file>` puts it on a connected phone.

With an emulator running, `npm run android:test` in `app/` uses the APK like a person would: update, workout, rest timer, restart, large type. It uninstalls the app in the emulator first and never touches a connected phone.

An APK you built yourself carries the key of your computer, so Android does not install it over the version from the release page: save an export, uninstall the old app, then restore the export.

### Web app

In `app/`:

```sh
npm run web
npm run web:test
```

The result is in `app/web/`. The test runs in a hidden Edge on Windows (another path in the environment variable `EDGE`) and checks start, offline use, security policy, version and import.

For your own version on Cloudflare, change the name in `app/wrangler.jsonc` and `ZIEL` in `app/scripts/deploy.mjs`, then run `npm run cloudflare:login` and `npm run deploy`.

## Contribute

```mermaid
flowchart LR
  I[Issue] --> B[Branch] -->|pull request<br>all tests| R["release/0.3"]
  R -->|pull request<br>all tests| M[main]
  M --> T["All tests"] --> W["Web app online"] --> G["Release 0.3<br>APK, source, notes"]
```

1. Open an issue
2. Create a branch for it and a pull request into the current release branch, for example `release/0.3`. Whatever users notice gets a line at the top of [CHANGELOG.md](CHANGELOG.md) and the German one in [CHANGELOG.de.md](CHANGELOG.de.md)
3. When the version is done: a pull request from the release branch into `main`

Changes that only touch the README, `docs/` or the workflows skip the release branch: pull request straight into `main`, no new version.

Every pull request runs all tests. A merge from a release branch into `main` builds and tests the APK with the published key, publishes the web app and creates a release with APK, source code and update notes. The version number is the top heading in `CHANGELOG.md`; the app shows it with the notes in the settings under "About".

## Credits and licenses

The code is under the [MIT license](LICENSE). These parts are not, they keep the licenses of their sources:

- Muscles and bones of the figure: [Z-Anatomy](https://github.com/LluisV/Z-Anatomy), The open source atlas of anatomy (CC BY-SA 4.0), and BodyParts3D, The Database Center for Life Science (CC BY-SA 2.1 Japan), modified
- Everything made from them is under the same terms: `model/z-anatomy/*.npz`, `model/figure-model*.js`, `prototype/body.js`, `prototype/images/` and the figures in `docs/images/`
- Body of the figure: MakeHuman (CC0)
- Font: Hanken Grotesk (SIL Open Font License 1.1)
- All license texts of what the app contains: [prototype/licenses.txt](prototype/licenses.txt), also in the app under Settings > About
