# Decisions

Started on 2026-12-27 from a joint walkthrough. Background: [market-research.md](market-research.md). Labels in quotes are the ones the app shows in English.

## Foundation

| Topic | Decision |
|---|---|
| Types of training | Strength, hypertrophy, mobility, athletics; cardio matters less but is included |
| Places | do not matter. Only workouts are tracked, the difference lies in the chosen exercises |
| Users | me and friends, each on their own |
| Platform | Android native. iPhone as a web app in the browser (2026-12-28, see below), no native iOS app |
| Rest alarm | must also work while the phone is locked. Exception web app: only while the app is open |
| Data | local on the device, no account, no server of our own, export as a file, plus the encrypted Android backup (see below) |

## Tracking

- Effort as RIR (0, 1, 2, 3, 4+), always optional
- Supersets/circuits, drop sets/rest-pause, left/right separately, warm-up sets
- Warm-up sets do not count for volume, records and suggestions
- Isometrics (e.g. dead hang) are a type of their own: hold time plus load (added or assisting), with a stopwatch
- Mobility: held stretches only have the time (2026-12-30), any number of sets, the first time one, afterwards as many as last time, no rest by default, no suggestion for weight. They do not count as sets for the muscle, so a chest stretch does not look like chest training. Weights logged before stay in the history. Dead hangs, planks and carries keep the extra weight, the Jefferson curl weight and reps (`isStretch`)
- Cardio (2026-12-30): time, distance and difficulty. Running, walking and cycling have meters climbed by default, the menu of the exercise switches to incline in percent or level (treadmill, exercise bike) and remembers it per exercise, an entry keeps what it was logged with. Rower and cross trainer have the level, swimming nothing. 0 is not shown. The speed is calculated and shown below the name: minutes per km, per 500 m (rowing), per 100 m (swimming), km/h for bike and cross trainer. The chart is in km/h for all, so that up is always faster. Speed is no record because it depends on the distance. Intervals are further entries
- Kinds for the filter (`kindOf`): strength, stretching, cardio, jumps. The choice applies to the page and the selection and stays until it is removed, visible as a chip above the list
- Every exercise has a type that determines its fields

## Flow

- A workout starts empty, exercises are picked along the way. "No plans, no rotation" was lifted on 2026-12-29, see [Week and plans](#week-and-plans). An empty workout always remains possible
- Mobility, athletics and cardio sometimes in the same workout, sometimes as a session of their own
- Exercise picker: best fit first, search, filters, see [Week and plans](#week-and-plans) and [Image sequences, large view and filters](#image-sequences-large-view-and-filters)
- Normal case: last values. A progression only when the data clearly supports it, then with a reason
- Alternatives follow from the exercise group, low priority
- Single sets spread over the day are a normal workout that stays open (0.3.1, 2027-01-01). A mode of its own (button on the start page, later a choice in the empty workout, own input and a daily entry without a duration) was built and removed before the release: one more interface for the same thing. What remained open was the duration, see the average when finishing in [From the UX review](#from-the-ux-review)

## Content

- 225 exercises plus custom ones (planned were 80 to 100); more on request
- Per exercise: image, muscle map, form cues, variations
- The muscle map shows individual muscle strands (e.g. upper/middle/lower chest, three triceps heads), split into primary and assisting muscles
- Images are our own realistic drawings. They only show how to do the exercise. Changed with the 3D figure: it colors the working muscles (primary darkest, stabilizing lightest)

## Analysis

- History per exercise with records, calendar, body weight
- Sets per muscle and week: not chosen at first, included since 2026-12-29, see [Week and plans](#week-and-plans)

## Look

- Live workout: see "Live workout"
- Calm and factual, one accent color, light/dark follows the phone

## Live workout (modeled on Hevy)

Implemented on 2026-12-27. References: `docs/referenz/hevy-*.png` (screenshots of other apps stay on the development machine, they are not in the public repo).

- All exercises are open, finished ones collapse to one line as soon as the next one begins (which leaves time for the RIR of the last set). Replaces the earlier decision "only the active exercise is expanded"
- Sets as a table: set, previous, kg, reps, check mark
- Input through the app's own number pad, laid out as in the references: digits, delete, hide, +/−. For kg with a decimal separator and an arrow to the reps field, for reps without a separator and with a green check mark. The check mark completes the set, starts the rest and hides the number pad
- Set type (warm-up, drop, rest-pause) by tapping the set number. Below the table there are only "+ Set" and "+ Warm-up set"
- RIR: after checking off, a bar from 0 to 4+ appears below the set and can be ignored. Tapping a finished set opens it again, choosing closes it. While the bar is open, tapping kg or reps changes the values
- At the top in one row that stays while scrolling: duration, below it volume and number of sets, a small body figure, "Finish" (one row since 0.3.1)
- The body figure is better than Hevy's; tapping it opens a more detailed view: large front and back, colored by sets per muscle in this workout. Tapping a muscle shows the exercises involved
- Swiping a set to the left deletes it: a red area with a trash can grows behind the row, a visible change marks the threshold, letting go deletes, then "Undo". No vibration. Swiping right does nothing
- Holding and dragging the name row changes the order: all exercises shrink to their name row and open again on release. Supersets move as a block
- "+ Warm-up set": one tap adds a warm-up set with half the working weight before the working sets, another tap adds one more
- Superset: a small link icon between two neighboring exercises, tapping connects or separates them
- Rest time: a small button in the name row (e.g. 3:00), tapping opens a quick selection. Stored per exercise
- Default rest 3 minutes, can be changed in the settings. Exceptions: holds 1 minute, stretches and cardio without rest
- Left/right separately: weight **and** reps (or hold time) per side, as two closely joined fields under a shared heading. Both sides start out equal
- Separate by default: all biceps exercises except with barbell or EZ bar, plus further exercises (see assumptions). Can be switched per exercise in the menu, the choice is stored
- Separately or together applies per entry (2026-12-29, previously for the whole exercise): machines such as the leg curl allow both. The choice in the running workout is also the default for the next one. When editing, an entry appears the way it was stored, and only that entry is switched
- Conversion: 15 kg per side are 30 kg together. When switching during a workout, suggested weights change along, typed and completed ones stay. "Previous", progression, records, chart and the question about a high weight convert the same way. Records and chart are shown the way the exercise was last logged, with a sentence if values were converted. Applies to machine, cable and barbell. Not to dumbbells and kettlebells, where the weight of one always counts, and not to exercises that are one-sided by nature (`sidesFactor` in `prototype/js/core/exercises.js`)
- In the history of an exercise, one tap switches entries ("Split left/right", "Combine sides") as soon as not all of them match the default. The numbers stay as they are there: the Strong export does not know "per side", "15 kg" on the leg curl meant per leg
- Short animations in the live workout (about 0.2 s) that never hold up the next tap. "Reduce motion" in the system turns them off
- Swipe to delete also works right from the right edge: there the app excludes set rows from the back gesture (`EdgeSwipePlugin`). Android allows at most 200 dp per edge, so about 4 rows: first those of the current exercise, then other visible ones. On the left and next to everything else, back works as usual
- Starting weight for exercises never done before: 8 kg per side for separate exercises (rounded to the increment), otherwise 20 kg
- Not chosen: a rest button in a row of its own below the name, notes per exercise. The plate calculator came later, see [Plates, notes, pounds](#plates-notes-pounds)

Assumptions by Claude, not asked individually:

- Columns follow the exercise type (e.g. hold time instead of reps)
- Tapping "Previous" copies the values into the set
- +/− changes kg by the increment of the exercise, reps by 1
- At most 1 minute of rest after a warm-up set
- When a set is checked off, a changed weight also applies to the following working sets that are still unchanged
- Body figure: colors as described under [Structure, timer and summary](#structure-timer-and-summary). Warm-up sets do not count
- Hold time: the stopwatch sits in the number pad
- Left/right: as long as both sides are equal, the right one follows while typing on the left. "Next" stays on the same side, only hold times go from left to right
- Also separate by default: wrist curl, lateral raise, front raise, bent-over lateral raise. Dumbbell press stays together
- Volume counts both sides, records take the stronger side
- Body weight counts toward volume (2026-12-28): share per exercise times body weight plus load, assistance is subtracted. Pull-ups and dips 100 %, push-ups 64 % (measured, Wurm et al. 2010), the others estimated from the shares of the body parts (table `BODY_SHARE`). Only the load counts for band exercises, Y-T-W and custom exercises. Timed holds and cardio have no volume. The body weight of the day of the workout applies, before the first entry the first one. Without an entry only the load counts, with a note instead of a guessed value. The estimated 1RM for pull-ups and dips also uses the weight of the day of the workout and is missing without an entry
- History, body: body weight and height with a chart and a list of all entries. Tapping changes date and value or deletes, "Another day" adds one later. One entry per day, replacing and deleting can be undone
- "Scottcurl" is now called "Preacher Curl" (searching for "Scott" still finds it), plus a new "Preacher Curl" with EZ bar

## Exercise details (modeled on Hevy)

Implemented on 2026-12-27.

- Three tabs: "Overview" (images, records, muscles), "History" (chart at the top, every workout as a card below), "How to" (images, cues, variations). No leaderboard, since there is no account and no server
- Tapping the exercise name in a workout opens the overview, for exercises never done before the how-to
- Still images only, two to four per exercise, see "Image sequences, large view and filters". Animated exercises are dropped for now (2026-12-27), including the switch and pause button. The code is in the Git history (up to `aa7b749`). Do not take over any images from Hevy
- Additional figures for weight × reps: volume per set and per session. Both sides count together, warm-up sets do not count. Records show the date on which the value was first reached
- The look stays as it was (colors, font, light/dark like the phone), only the structure comes from Hevy

## Structure, timer and summary

Implemented on 2026-12-27.

- Rest timer (changed on 2026-12-29, previously a bar between the sets as in Strong and a remaining time next to the clock): while a rest is running, a fixed bar at the bottom shows the remaining time, −10, +10 and "Skip". It sits directly above the navigation on all three pages, above the number pad while typing, and is the only place with the remaining time. An open dialog, e.g. the exercise picker, covers it. Tapping the time still opens the large timer. Between the sets only a line remains, with a time only if it differs from the rest shown at the exercise name, e.g. after warm-up sets
- End of the rest (changed on 2026-12-28, previously three equal pulses and a single long bell): one short pulse each two seconds and one second before, at the end a longer one together with the bell. The bell is two short strikes in quick succession like in a boxing ring (`app/scripts/bell.py`), 3.5 dB louder since 2026-12-29. The app plays it itself (`RestBell`): as a notification sound it came about a second after the vibration in the emulator. A small service (`RestService`) runs during the rest for this, because Android 17 otherwise mutes sound from the background. Also works while the phone is locked
- Bell and music (2026-12-29): if music is playing, it only gets quieter during the bell and comes back afterwards. The bell then plays like a navigation prompt on the same route as the music, so only in the headphones, and follows the media volume. As an alarm sound, as it always was before, Android also plays it through the speaker and mutes the music in the headphones completely. Without music it stays an alarm sound: it also comes when the phone is silent, its volume follows the alarm. Measured in the emulator (Android 16) with simulated wired headphones: music 14 dB quieter for about 2 s. Not checked: Bluetooth, real music apps, Android 17. According to Android, audiobooks and podcasts may pause briefly instead
- Every session and every exercise is a card of its own on a contrasting background. Fixed roles: large bold number = value, small grey line = label, gold = record
- Workouts are named after the two groups with the most sets (e.g. "Back & Chest")
- Three levels per exercise (2026-12-28): primary muscles, assisting ones (move along) and stabilizing ones (only hold, e.g. grip, core, shoulder blade). In separate blocks: primary muscles large and filled, the others smaller with a colored dot. The assignment is in `prototype/js/data/exercises.js`. Since 2026-12-30 it follows studies that measured muscle growth, where there are any. Rules, sources and what is still unproven: [muscle-contributions.md](muscle-contributions.md)
- All charts (history, per exercise, body weight) show the average per period: single, week (default, from Monday) or month. The choice applies everywhere and is stored. The last 30 points are shown, in the history the last 30 weeks or months, gaps stay empty. For the form see [Design](#design). Records and workout cards still show single values
- Training page: main card with your week and the start button, then templates, plans and the last ten workouts as short rows. Without templates of your own, the ready-made ones shrink to one row from five workouts on (0.3.1). "Show more" loads 20 at a time, as in the history. With an active plan, its next workout is in the main card and the week below
- History page: chart at the top (volume, sets or duration), all workouts below. Calendar and body have tabs of their own
- After finishing: summary with the records first (the first one large, others below, each with the old value), then duration, volume, sets, trained muscles, note and "As template", exercises. Edit and repeat are in the ⋮ menu. Opened from the history, these buttons are further up
- Exercise images and muscle map show the same figure, modeled on Strong (`docs/referenz/strong-*.png`): one continuous light skin with the muscles faintly visible below, short dark hair. Without trousers so that glutes, hip flexors, adductors and lower abs can be seen; the crotch is smooth like a doll's. In the exercise images primary muscles are dark red, assisting ones orange, stabilizing ones light orange, the background is always white
- Muscle map (exercise, running workout, summary, history): the figure from the front and back. The app colors the muscles itself. Tapping names the muscle and outlines exactly this one (front and back, both sides), no box around the whole image. Matching entries on the same page are outlined too: muscle names, rows of the set list and the exercises of a stored workout. Tapping again or next to it clears the selection
- Muscle colors are the same everywhere (exercise images, muscle map, workouts, light and dark design): nothing = grey, then light orange, orange, dark red. More work is always darker. Before, assisting muscles were darker than primary ones in the dark design
- Trained muscles of a workout: a set counts 1 for primary muscles, 0.5 for assisting, 0.2 for stabilizing (`SHARES`), warm-up sets do not count. 1 and 0.5 match the usual counting in research ("fractional sets"), 0.2 is our assumption. Color and bars follow the sum, dark red from 8 sets. Little work is only lightly tinted, light orange starts at 2 sets, orange at about 5 (`HEAT`): before, little work looked too similar to a lot and too different from none. A fixed scale keeps workouts comparable. Below, the directly trained muscles as bars in three colors, the ones that only worked along small, both with converted sets. Tapping shows which exercise contributes how much. The same view in the running workout and in the summary
- The muscle filter of the exercise search only shows exercises with the muscle as primary or assisting muscle, stabilizing does not count there
- How the figure is built: muscles and bones from Z-Anatomy (CC BY-SA 4.0, `model/z-anatomy/`), made stronger (`model/muscular.py`, also the width: 8 % slimmer than at first, the neck brought to the width of the head so that the head fits the body), with a skin pulled over it (`model/skin.py`). Head, fists and bone weights from MakeHuman (CC0, `model/human.py`). Rejected: drawn muscle outlines (looked like armor plates), painted muscles (flat), exposed muscles with a head on top (disturbing)
- One figure, a man, a little less muscular than at first; the muscle strands on chest and belly lie under a smooth skin (`model/shape.py`). **Rejected on 2026-12-28: a woman as second figure.** She was reshaped from the male anatomy and looked unnatural. According to our search, an equivalent open muscle model of a woman from body scans only exists for hips and legs; the sculpted model by CheRa (Sketchfab, CC BY) was looked at and not chosen
- Grip: `model/fist.py` fits the fist to a bar. The bar lies in the palm instead of in the front of the fingers, the fingers lie close together, the thumb comes from the opposite side and presses on index and middle finger. The position of the bar is in `GRIFF`, `HOHL` and `SEIT` in `model/figure.js` and is printed when building. The wrist straightens the bar by up to 25°
- Hands without equipment are open (`offen:1` in `model/poses.js`), including crossed arms and supporting hands. In one-armed exercises the free hand stays a loose fist, because an image knows only one hand shape. Do not check images only as small previews: mistakes on hands only show at full size
- If the hand turns during the exercise (Arnold press), an image in between shows half the turn. Otherwise it looks as if the grip changed
- With small dialogs, short messages appear above the dialog, never on its buttons
- Measure the grip instead of eyeballing it: every fist must enclose the bar. In the goblet squat, weighted cossack, weighted pistol and halo the kettlebell is held on both sides of the handle, in the overhead extension the dumbbell rests with its upper plate on both palms
- Wrist and ankle: foot and hand only pull the skin along right at the joint. In between lies a half-rotated bone each (`HALB` in `model/figure.js`), otherwise the joint gets flat when bent. The forearm is turned toward the hand and the wrist is 20 % thicker than in the source (`unterarm`, `handgelenk` in `model/skin.py`)
- Floor: no body part lies more than about 1 cm below floor or mat (exception swimming, in the water). When standing on tiptoe, the toes bend at the ball of the foot (`zh` in `model/poses.js`, weights `fussgewicht` in `model/build.py`). Flat hands need a target height of at least 6 cm, 7 cm on the mat
- `python model/build.py` creates the model with fists, with the environment variable `HAND=offen` the one with flat hands (push-up, stretches). `node model/images.mjs` draws `prototype/images/` and `prototype/body.js` from it (do not change either by hand). Poses and equipment of all exercises are in `model/poses.js`. The app itself contains no 3D, only the finished images
- The code is under the MIT license (`LICENSE`, 2026-12-29). Figure, images made from it and font keep their own licenses, the README lists them
- All license texts are in `prototype/licenses.txt`, the app shows them under Settings > About (2026-12-29). A new font or library needs an entry there
- License: Z-Anatomy and BodyParts3D must be credited in the app (Settings > About), the figure made from them is under the same license. Images from Strong and Hevy are only style references, nothing is taken from them
- All 225 exercises have images of the figure, including the small previews. Holds and endurance (except the rowing machine) have one image, small single-joint exercises start and end, the rest a sequence of three or four images (`zeig` at the end of `model/poses.js`). Exercises with three parts (`teile`) have one image per part. New exercise: an entry in `EXERCISES` and a pose in `model/poses.js`, then `images.mjs`. Custom exercises show their first letter or, with `bild`, the images of another exercise

## Design

Implemented on 2026-12-29. The basis with studies, role models and before/after images: [design-review.md](design-review.md).

- Font sizes only from the variables `--f1` to `--f8`: 13, 14, 16, 18, 22, 28, 60 (timer) and 40 (only the record after a workout). Section headings (22, bold) are larger than card titles (18)
- Radii 8, 12, 16 (`--r1` to `--r3`), plus round. Spacing on the page and in cards 8, 16, 24, inside small components also less or 12
- Turquoise means "tappable" or "selected", nothing else. Gold is only for records
- Secondary buttons: card color with a thin line on the page, grey without a line inside cards
- In the dark design, page, card and grey area are clearly separated, the selected field of a bar is lighter than the bar. Muscle bars have a light track there, otherwise the dark red gets lost
- Bottom bar with icon and word
- Whatever is tapped during a workout is 48 px if possible, otherwise at least 44. Exception on very narrow phones (320 px): check mark and set number 40 px, separate fields for left and right 37 px wide
- History: bars from zero with round axis values, the selected bar turquoise, the rest grey. Lines (per exercise, body weight) without a filled area, because their axis does not start at zero
- Muscles without training in the week get an outline on the large figure
- Exercise, overview: with values of your own, the image sequence is a narrow strip, without them it is large. Always large under "How to". Images in a row are always level, longer captions grow downward
- No explanations for templates and plans on the training page (0.3.1, previously as long as there was nothing of your own). The page shows what is there, not what it is for
- The period switch of the muscles says "Quarter" instead of "3 months"

## Technology

- Android delays alarms that are less than 5 s ahead, so short remainders run directly in the `RestTimerPlugin`
- Code split into modules in four layers, `data`, `core`, `ui`, `pages` (0.2, 2026-12-29), so that new features can reuse parts. Browser modules instead of a framework or bundler: no build step, and the first visit of the web app takes about 0.3 s longer (measured with 120 ms latency), later starts about 0.04 s
- Android app: Capacitor shell in `app/`, the user interface comes from `prototype/` (single source)
- Rest alarm: a module of our own with `AlarmManager.setAlarmClock`. According to its docs, Capacitor's ready-made notification plugin only fires once per 9 minutes in doze mode
- Build: see the [README](../README.md#build)

## Still open

- Threshold for progression suggestions (now: all working sets at the upper target, last set with RIR ≥ 1)
- Several machines for the same exercise in one or more gyms
- On GitHub: smartwatch ([44](https://github.com/fabiankievelitz/workout-tracker/issues/44)) and GPS ([45](https://github.com/fabiankievelitz/workout-tracker/issues/45))

## Hold (iso) and push-ups on handles

- Every exercise with reps also exists with a hold: ⋮ menu, "Hold (iso)", then 1 to 10 seconds or more. It means holding every rep at the hardest point
- With a hold it has its own last values, history and records (plus "Hold time per set" = reps × seconds), because fewer reps would otherwise look like a setback. The exercise list shows every exercise once (0.3.1, 2026-12-31, previously a used hold was a second entry): adding it takes it with or without a hold like last time, ⋮ switches. The page of the exercise opens the same way and has a switch at the top between without and with a hold once there is a hold in the history. Technically: id with the suffix `~h`, seconds as `h` on the set
- Not for Y-T-W, pure holds, jumps and cardio
- "Push-up" is on the floor, the push-up on handles is an exercise of its own because you go deeper

## Editing a stored workout

- History, open a workout, "Edit workout". The same screen as during training, without rests and checking off: all sets count, the trash can deletes a set. Date and duration can be changed
- Also from the history of an exercise: tapping a card opens the workout right at this exercise. After saving, canceling or going back, the same exercise history is open again
- Back gesture while editing: without changes straight back, otherwise the question whether to save or discard
- Takes effect only after saving and can then be undone. Canceling leaves everything as it was. A running workout continues in the background
- "Previous" only shows values from before this workout. Records are recalculated
- "Replace exercise" in the ⋮ menu, also during a running workout. The same type of exercise keeps all values, a different type only keeps the reps, then please check
- ⋮ menu of an exercise in two groups (2026-12-29): at the top "How it is logged" with together or per side and the hold, each with its current state. Below, what only concerns this workout: position, up, down, replace, remove. Icons in front of the rows, remove is red and last. The menu stays open while moving, so an exercise can move several places. A superset counts as one place

## Import from other apps

- Settings: choose the CSV export from Strong. Hevy and others to follow
- All exercises in the file are imported, nothing is dropped silently. Known names are mapped (`prototype/js/data/strong-names.js`), every mapping can be changed before saving
- Unclear exercises are at the top and need a decision, saving is only possible after all answers. Unclear are: holds without a time, dips with more than 60 kg, negative weight, self-named and unknown exercises
- Every exercise from the export that shaped this has an exercise with images, 20 were added for it. Cable, machine and single-arm stay separate because the weights are not comparable
- Workouts longer than twice the usual duration (median) were probably never finished. Choose before saving: average of the others, leave as is or enter one by one
- Y-T-W raise: one set has three rep numbers (Y, T, W in a row), the record is the sum. The import asks whether three rows from Strong are one set
- "hip flexor" is the exercise "Hüftbeuger auf der Schrägbank" (until 2026-12-29 "Sit-up auf der Schrägbank", in English "Decline Sit-up"): feet hooked in, the upper body rises with a straight back. "Sit-up" and "Hüftbeuger liegend" find it in the search. "Beinbeuger liegend" (lying leg curl) is something else, the machine for the hamstrings
- Workouts already imported are skipped next time, the mapping is remembered. Invented sample data from old versions is dropped
- Exercises per side: Strong only knows one value, it applies to both sides. Rest times come along if none is set here yet. Notes are not imported
- Export files contain personal data and do not belong in Git (`.gitignore`)
- Reminder of the export (0.2, 2026-12-29): on the start page once 5 workouts or more are in no export and the last export (without one, the first workout) is 30 days ago or more. "Later" pauses it for 14 days, the settings turn it off and show the date of the last export. A canceled save dialog does not count as an export. A restored export counts as one up to its newest workout (2026-12-30), unless the device has older workouts that are not in the file
- Export: Settings, "Save export" stores everything as a JSON file, the place is chosen in Android's dialog. The chosen mappings are in it under `impz`

## Image sequences, large view and filters

Implemented on 2026-12-28.

- A sequence instead of only start and end: exercises that begin at the top (push-up, squat, bench press) also show the way back. Complex movements (power clean, push press, box jump, jumps, medicine ball slam) have their own intermediate poses and telling names. Small single-joint exercises keep two images, because a third shows nothing new
- Technology: pose `m` is the calculated middle between `a` and `b` or given explicitly. A pose may appear several times in a sequence and is stored only once
- Tapping the image of an exercise opens the exercise everywhere: exercise list, picker, stored workout, also for collapsed exercises in the running workout. In the picker the name still selects
- Inside the exercise, tapping an image opens the large view: swipe to browse, double tap or pinch to zoom. The images for it are 840 instead of 560 pixels wide
- Muscle names below the muscle map can be tapped and mark the muscle in the image, which scrolls into view. Applies to exercises and workouts
- Filter muscles in steps right above the list instead of through a menu (2026-12-28): group (legs), then muscle (quadriceps), then part (rectus femoris). Every step is usable on its own, tapping again goes back one step. From the muscle on, what counts is what the exercise trains, not its group: first as primary muscle, then assisting
- "Show more" loads the cards in the background, the app stays usable meanwhile. Switching tabs starts the list at ten again
- Each of the 39 muscles (every part included) has at least three exercises with it as primary muscle (2026-12-28). 101 exercises were added for this
- Variants with a different movement, position or equipment are exercises of their own with their own history. They are listed in the how-to under "Variants" with an image and can be tapped. `prototype/js/data/progressions.js` defines which exercises refer to each other
- Every exercise has three to four cues under "How to do it": set up, move, most common mistake. Sources and how well each exercise is documented are in [exercise-technique.md](exercise-technique.md). Add new or changed cues there
- Whatever only changes a detail (hold, grip width) stays text under "Small adjustments"
- Each of the 39 muscles has at least one progression with it as primary muscle, most have two or more. They are in the how-to under "Progression", from easy to hard, the current exercise is marked. Every exercise is in one progression only (2026-12-30), two lists that both start at 1 were confusing, and extra weight is the last step. Exercises that are steps are not listed again under "Variants" below. `prototype/js/data/progressions.js`
  - The same movement with load, assistance or a different lever (weighted cossack squat) is a step of the same exercise: its own image (`exercise_step` in `poses.js`) and an explanation of where the weight goes. It is logged with the exercise so that the history stays together
  - A different movement (pistol squat) is an exercise of its own and can be tapped
  - For muscles trained mainly with weights, the next step is a harder way of doing the same exercise (lower slowly, pause). It uses an existing image
  - When to move on is stated for each of the 225 exercises, even without steps of its own. Reps come from the target range of the exercise
- Filter exercises by muscle group (the same rows as above the list), equipment (kettlebell, band and ball separately, rings, ab wheel and wrist roller under "Other", 2026-12-30) and by whether they were trained before, in addition to search. Sorting: "Best fit" (only when adding to a workout, plan or template, default there), "Often lately" (default everywhere else, called "Mine first" until 0.2, which did not say what it does), "Most recent", "Not done in a while", "Most frequent", name. The sorting is a small grey choice right above the list that opens a small menu at the same spot (2026-12-30). Rejected: the native `<select>`, because Android opens a large dialog for it, and inside the filter dialog, as six chips or as a row, because it must not be hidden in a large menu. The sorting is stored, filters apply until the next selection. Custom exercises can have equipment

- Every dialog can be dragged down to close it, like its button (2026-12-30): from the head at any time, from the content while that is at its top. It closes after a third of the height (at least 120 px), with a quick flick after half of that, otherwise it springs back. The first version closed after a flick of 30 px, which happened by accident. Goes back one step when a dialog lies below: that one is visible behind from the start of the drag, at its old scroll position (`dialog-below.js`), so that nothing pops in afterwards. Going back always keeps the scroll position. Not in the setup, in text fields and in the large image view, which has its own gestures
- Exercises in which the band alone is the resistance (`BANDS`: band external rotation, banded side walk) never say "Bodyweight" (2026-12-30). Without a value a set reads "Band × 11", with one it is a plain weight without a sign. The band-assisted pull-up stays a body weight exercise
- The viewing angle shows the movement, not the working muscles, those are in the muscle map (2026-12-30). From behind only where that shows the movement best: pull-ups and hangs, shoulder blade exercises, handstand push-ups, reverse machine fly, wrist curl behind the back. Every image is centered sideways on figure and equipment without the shadow
- The small preview shows the image that tells the most about the exercise, not the first one (2026-12-30): usually the end position, a lunge in the middle of the lunge. Exceptions are in `MINI` in `model/poses.js`
- Kettlebell halo: the weight points up all the way round, four images from the front over left, behind and right (2026-12-30)

## Week and plans

Decided and **implemented** on 2026-12-29.

- Training page: "Last 7 days" with one sentence ("Time for chest, core and shoulders"), six bars per muscle group with a mark at 5 sets, and the figure. The value of a group is the average of its large muscles. Counted as in a workout (1, 0.5, 0.2). Dark red from 12 sets (`WEEK_FULL`), too short below 5 (`WEEK_SHORT`). Both are our own guide values, not rules. For muscles with several parts the average of the parts counts. Small muscles and those that mostly only hold (tibialis, serratus, brachialis, rotators, forearms, hip flexors) are never listed as falling short
- Muscles over time (implemented on 2026-12-29): tapping the card or "Muscles over time" in the history opens week, month, quarter, year or everything, with back and forward. Periods are whole weeks back from today (1, 4, 13, 52), not calendar months, so that week and training card show the same. The average per week always counts, so 12 and 5 apply everywhere. Breaks from training count, the time before the first workout does not. The table "Over time" shows one row per muscle and one column per week or block in the colors of the figure, tapping opens the period. Exercise suggestions only exist for the current period
- Load in sets or volume (implemented on 2026-12-29): a switch in the running workout, in the stored workout and for the muscles over time, the choice is stored. The sets view shows the volume next to it. Volume counts with the same shares (1, 0.5, 0.2). Because kilos of different muscles cannot be compared, every muscle is measured against its own best week or best workout so far, that is dark red. The card on the training page and the muscle groups below the map follow the choice too (0.3.1): in volume the share of the best week, without a line. "Falling short" shows sets and volume of the muscles, because which ones are listed follows the sets. The suggestions, the sentence on the training page, plans, templates and the small figures in lists and at the top of the workout still count sets: there is no general guide value for volume, and plans have no weights
- Sets count by effort (implemented on 2026-12-29). Reason: easy pull-ups spread over the day counted like hard sets. Weight and reps count together: the best performance of the last 90 days (load times 1 + reps/30) gives how many reps would be possible with the load of the set. From 60 % of that (`HARD_SHARE`) it counts fully, below that proportionally. The 60 % are our own choice, because later sets are shorter due to fatigue and still hard. Drop sets, rest-pause, 0 to 3 reps in reserve and sets without a comparison count fully. Without a known load (band, no body weight, holds) the best value with at least this weight applies. This holds wherever muscles are counted in sets, including "Falling short" and the suggestions. Plans and templates count whole sets, the "Sets" tile still shows the ones done
- Sets are the default view of the muscle maps, volume the second (0.3.1, 2027-01-01, previously the other way round). Recommendations and the guide value count sets, in the first week volume is always 100 % of the best week, and holds have no volume. Because the old choice was always stored, everyone starts once with sets, afterwards the choice stays
- A plan has a name, 1 to 14 workouts and a number of workouts per week. A workout is a list of exercises with a number of sets, without weights: those come from last time at the start
- Templates are separate from plans (implemented on 2026-12-29, previously a template was a plan with one workout). A template is a single workout and is directly on the training page with a start button, recently used ones first, at most four, the rest behind a button. It does not count toward the plan and does not move it on. Workouts from a plan can be copied as a template. Old templates (a plan with one workout of the same name) are converted at start and on import, their completed workouts keep the name
- Ready-made templates (implemented on 2026-12-29): the 13 workouts of the four ready-made plans can be viewed and started one by one or copied into your own templates to adapt them. They come from the same list (`READY_PLANS`), so they are not maintained twice. Without templates of your own, four of them are on the training page, otherwise behind "My templates and ready-made ones"
- A plan is on the training page and shows what comes next: in order, regardless of the weekday. Skipped days only shift it, nothing counts as missed
- Every plan shows the muscles per week, what falls short and matching exercises that one tap adds to the shortest workout
- Four ready-made plans to take over and adapt (`READY_PLANS`). Chosen so that no large muscle falls below 5 sets. Put together with AI, not reviewed by trainers
- Stored workouts: "Repeat" starts it again with the last values, "As template" stores it as a template or adds it to a plan
- Suggestions in the exercise picker as long as nothing is searched or filtered. For templates and plans: up to three exercises for what is missing. Known exercises and equipment first, hard body weight exercises (`HARD_EXERCISES`) and custom exercises only if you already do them. Reason for the custom ones (2026-12-30): an unused duplicate of a built-in exercise was suggested
- In a running workout one formula ranks the suggestions (0.3, 2026-12-30), no labels for kinds of exercises. The selection is one continuous list without headings and with the same rows everywhere: the eight best fits, then your exercises by frequency (tired ones further down), then all others. Reason: a block "Fits your week" made everything below it look like a poor choice. The same in templates and plans, there with three. This order is the sorting "Best fit". It also applies within a muscle group and with filters, in a search the best match leads and the fit only decides ties. Another sorting replaces it completely. The selection stores its sorting separately from the page Exercises (`sortP`), so that sorting that page does not hide the best fit. Recovery (`freshness`): 3 weighted hard sets tire a muscle fully, 80 % of that is left after one day, 40 % after two, nothing after three. Small and mostly holding muscles (hip flexors, forearms, brachialis, rotators, serratus, tibialis) recover faster, 60 % and 20 %. They lower the rank of an exercise and only rule it out below 30 %, and such an exercise does not stand in for a similar one. The faster recovery is our own assumption: studies found arm muscles rather slower than the knee extensors ([1](https://jssm.org/jssm-08-107.xml), [2](https://link.springer.com/doi/10.1007/s00421-005-1345-0)), none was found for these small muscles. The most tired muscle limits the exercise, assisting ones with their share, and below half it is not among the best. The same within the workout, so that muscles alternate (no leg press right after squats): fully tired right after an exercise, 70 % after one other, 50 % after two or more. Exercises already in the workout come after all your other ones. Studies find strength mostly back after 48 hours, in the squat after up to 72 ([1](https://pubmed.ncbi.nlm.nih.gov/28965198), [2](https://pubmed.ncbi.nlm.nih.gov/30779596)), the exact steps are our own choice. Every exercise has a size (`exerciseSize`): its muscles with their shares (1, 0.5, 0.2) times the cube root of the muscle volume, so many and large muscles count more (squat 25, bench press 16, curl 6). Score = what of it is still open this week, divided by size to a power that grows from 0 to 1.5 with the sets of the workout, so large exercises lead at the start and small ones for gaps toward the end. Muscles already trained in the workout count as largely done, the exercise done most in 90 days counts three times, the others in proportion (compared with real workouts, this matched the exercises then done at the start best: 35 % instead of 21 % with a cap at five times). The best exercise stands for its kind: of all with a similar muscle load (`similarity` from 0.8, cosine of the weighted shares) the one done most often is suggested. Added with as many sets as last time. Tried and rejected: only 2 sets toward the end of a workout. Volumes (`MUSCLE_VOLUME`): MRI studies for legs, arms, shoulders, chest and latissimus, our own estimates for the trunk. Cube root, 1.5 and the half are our own choices. Tried first and rejected: labels such as "Essentials" and "Quick extras", a separate block of suggestions, and anything about it on the workout screen
- Goals (2026-12-30, `core/goals.js`, numbers in `data/goals.js`), in the settings under "My goals", they only steer the recommendations and add nothing to the picker or the workout screen. Without a choice everything is as before. Goal: "Build muscle" is the formula above, "Strength" prefers large exercises until the end and the usual ones more, "Stay fit" counts a muscle as done after 6 instead of 12 weekly sets. Split: full body, only upper or lower body, upper and lower alternating, push/pull/legs. An exercise belongs to the part whose muscles it trains most, abdominal exercises fit every day. When alternating, the exercises already in the workout decide, in an empty one the part that was longest ago, regardless of the weekday. Focus: any number of groups, their muscles count twice and are done only after 1.5 times the weekly sets, also for the suggestions in plans and templates. Recovery still applies. The numbers are our own choices, checked on real workouts
- Plans and templates are part of export and import. "Delete everything" keeps them, like custom exercises

## Plates, notes, pounds

Decided and **implemented** on 2026-12-29.

- Plate calculator: a key in the number pad for the weight of barbell exercises. A low sheet, not the whole screen (2026-12-30): the weight between minus and plus, which go one step to a weight the plates allow, the bar with its plates and the choice of the bar. Shows as few plates per side as possible. If it does not work out, the next weights below and above can be tapped. Bar per exercise (default 20 kg, EZ bar 10 kg), "My plates" for all exercises. Which plates and bars you own is only edited under "My equipment", the calculator links there (2026-12-30, before that the plates were in the calculator too), with custom sizes. The number per size is not limited. Not for T-bar and landmine, which are loaded at one end only
- "My equipment" in the settings: plates, bars, dumbbells (weight of one, also as a series from, to, step), kettlebells, medicine balls and resistance bands (force as printed), 0.25 to 200 in quarter steps, separately for kg and lb. Except for plates and bars, plus and minus, progressions, warm-up and drop sets follow it. For pull-ups with a band, the band counts as assistance, so it is negative, and the progression goes to the thinner band. Machines and cables have no list because their steps differ per device. At the heaviest weight you own there is no further progression suggestion. Nothing is locked: typing always works, an empty list means any weight. Weighted steps of body weight exercises are not affected
- Note per workout, up to 1000 characters, during training and afterwards. No note per exercise. It is part of export and import and is never translated
- Unit kg or lb in the settings and during setup. Always stored in kg, only display and input are converted, so switching is possible at any time. Steps in pounds are twice as large as in kg (2.5 kg becomes 5 lb). Height stays in cm

## Settings and language

Implemented on 2026-12-28.

- The slider icon at the top right of all three main pages opens the settings. Since 2026-12-30 they are one short list without scrolling, because the single long page had become crowded. Every row shows what is chosen and opens a submenu: My goals; My equipment; When you train (default rest, bell, vibration, keep screen on); Language (app, exercise names, muscle names, room for more); Unit and appearance; Data (export, import from Strong, delete everything); About. A new setting goes into one of the submenus, not on the list
- Languages: "System" (default since 0.3, 2026-12-29), i.e. like the phone, German or English. Phone languages other than German result in English. Until 0.2 German was the default: whoever already has data keeps their language, data without a stored one stays German
- Exercise names and muscle names each have their own language (2026-12-30): same as the app (default), German or English, in any combination. The muscle groups belong to the muscles. Cues, variations and equipment follow the app. It is in the submenu Language, not in the setup. German names in the English app are taken out of the translation (`keep`). The search always finds both languages
- All texts stay in German in the code. `prototype/js/data/english.js` contains the translation: exercises with cues and variations one per line, other texts as "Deutsch = English" with {} for changing parts. An observer translates everything that reaches the page. New text needs a line there, otherwise it stays German in the English app
- What is stored is always the same, regardless of the language (ids, German group names). In English the search also finds the German exercise names. Numbers in English use a point, weights stay in kg
- The rest notifications follow the language of the app. Without the bell, the notification at the end is silent
- "Delete everything" keeps the settings
- "AI disclaimer" under "About": what was made with AI, what was not, and that no professionals reviewed the content. Adapt it when there is new content or a professional review
- The strips behind status and navigation bar take on the color of the page (`AppearancePlugin`), otherwise the icons would be invisible when app and phone differ in brightness

## Setup on first start

Implemented on 2026-12-28.

- Three short steps: language and appearance; height and body weight; rest, bell, vibration, screen, import from Strong. All optional, "Skip" ends it
- Height and weight are stored as today's entry in the history, not as a setting
- Only appears if nothing is stored yet. Whoever already has data does not see it after the update. It does not return after "Delete everything" either
- Back goes back one step. Changing the language reloads the page and stays in the setup

## From the UX review

Implemented on 2026-12-28. The basis with all 17 findings: [ux-review.md](ux-review.md).

- Short dialogs (menu, set type, timer, finish) are only as high as their content and sit at the bottom near the thumb
- The app starts empty and no longer contains sample data, not even on request (2026-12-28). It removes leftovers from earlier versions at start, your own data stays. For local tests `node app/scripts/testserver.mjs` serves the prototype with invented data. "Delete everything" asks first and names the count
- "Restore export" turns the export into a backup. What is missing is added; what is already there stays unchanged. An overview before, undo afterwards. Language, appearance and rest settings are not taken over, nor is a running workout
- Search: all words must occur, in any order, "ue" equals "ü". English names, names from Strong and abbreviations like RDL are searched too. With at most two exact hits, "Similar matches" with typos follow (one from 4 letters, two from 8). The match is bold in full text color, the rest grey. If it is not the name that matches, the line below shows what did. Best hits first, the chosen sorting decides ties
- Implausible weight (more than twice the best value so far, without a history from 500 kg, for body weight exercises from 150 kg added): a question below the set with the likely value or "That's right". Locks nothing, the rest runs. Open questions also appear in the dialog for finishing
- Workouts can be deleted at the bottom while editing, with undo. Custom exercises have "Edit exercise" in their view. Unused ones are deleted, used ones only hidden: they are missing in the picker, old workouts and history stay, "Show again" is in the view of the exercise. The type (weight, time, ...) is fixed once an exercise is used. Same name: a hint, locks nothing
- Linked exercises open on top of each other without a limit, "Back" goes back exactly one. A change on the way shows on all levels below. If something is really deleted, all its levels disappear and the ones between stay (2026-12-30). Deleting a workout opened from the history of an exercise leads back there, like saving
- If the last set was more than 30 minutes ago when finishing, you choose the end: at the last set or now. "Check off all and save" then counts up to the last set
- If the workout ran unusually long (0.3.1), the average duration is offered first, then the real time. Unusual means more than double the usual duration (median), from three stored workouts on, the same rule as when importing from Strong (`longWorkouts`). "Check off all and save" then takes the average
- Finishing with open sets also offers "Check off all and save". Without a completed set the main button is "Keep training"
- Messages with undo stay for 10 seconds. Messages without a button do not displace them, they appear as a line above
- Android asks for notifications only when the first rest starts, and only once. Without permission the bell still rings, the timer then shows a hint with a way to the Android settings
- The rest time between the sets is display only (since 2026-12-29 only for a differing rest), it is changed with the button next to the exercise name. It is no longer dimmed after completed sets
- Switching between together and per side has undo. Tapped exercises stay marked in the picker until they are added or the workout ends
- Unreadable data is not overwritten but kept as a copy (hint on the start page, can be saved as a file). If saving fails, a permanent warning with "Save export" is at the top
- After opening, the app sets the alarm of a running rest again
- Screen reader: the last used button keeps the focus after redrawing, dialogs carry their title as name. Not yet checked with TalkBack itself
- RIR is explained in one sentence the first time. Clock, tabs and dialog titles wrap at very large font sizes

### Android backup

Decided and **implemented** on 2026-12-28, checked in the emulator (Android 16): after uninstalling and reinstalling, workouts and settings are back unchanged. Not checked: the real way through Google and moving to another phone.

- Android stores the data automatically in the user's Google account, about once a night, if backup is turned on in the phone. There is still no server of our own, the export remains
- Encrypted only: without a screen lock and below Android 9 nothing is uploaded
- Only the storage of the user interface is backed up (`backup_rules.xml`). Whether the permission for notifications was already asked is remembered by Android per device, so the app asks again after a restore

## Web app for iPhone

Implemented on 2026-12-28. Checked in Edge with an iPhone user agent, also without a server. Published on Cloudflare (Workers, static files only) at `workout-tracker.fabiankievelitz.workers.dev`, see "Workflow and releases". Cloudflare redirects `/index.html` to `/`, so `sw.js` repackages redirected responses, otherwise the second opening fails. Second opening and start without network checked there in Edge. **Not checked: a real iPhone and Safari.** Do not change the address, the entries are tied to it.

- Build: `npm run web` in `app/`, output in `app/web/` (not in Git). The basis is still `prototype/`; `web-app.mjs` adds manifest, icons and the service worker from `sw.js`. The Android app contains none of this
- Without network: the user interface right away, the images (about 16 MB) are loaded in the background on the first start. Must work completely offline (requirement): the start page shows the progress in percent until everything is there, then the settings say it is ready for offline use. After an interruption the app continues by itself. A new version only applies once the app was fully closed, then only changed images are loaded
- Deliberately weaker than Android: the end of a rest only reports while the app is open and the screen is on, the timer says so. For web apps only notifications through a server are documented, and there is none. The iPhone cannot vibrate in the browser, the switch is missing there
- In Safari the start page shows the hint to add the app to the Home Screen first: Safari may delete data after seven days of use without a visit to the page
- On the iPhone the setup on first start only comes in the app from the Home Screen, not in Safari. Otherwise it covers the hint, and the entries end up in the wrong place
- Updates (0.2, 2026-12-29): a new version is loaded in the background and waits. "Update now" on the start page and in the settings lets it take over, then all open tabs reload. Never by itself and not shown during a workout. Without tapping it takes over once all tabs are closed, as before. When the app comes back to the front it looks for a new version, at most once an hour
- Export on the iPhone through the share menu, there is no automatic backup
- Needs iOS 17.5 (colors with `light-dark()`), older browsers show a hint. Keeping the screen on works from the Home Screen from iOS 18.4 according to WebKit
- To be checked on an iPhone: bell (also in silent mode and next to running music), export and import, spacing at top and bottom, start without network

### Workflow and releases

Decided on 2026-12-29, replaces the manual command of 2026-12-28: whatever reaches `main` goes online by itself after all tests.

- Flow: an issue on GitHub, a branch for it (`12-short-name`), a pull request into the release branch (`release/0.3`). When the version is done, a pull request leads from the release branch to `main`. Its description lists the issues with "Closes #12", GitHub only closes them on a merge into `main`
- Every pull request runs all tests (`checks.yml` and `tests.yml` in `.github/workflows/`): version and notes, web app in Edge (`web-test.mjs`), every menu in many situations (`menu-test.mjs`, a selection of buttons, on the way to `main` all of them, split over several computers), Android build, and the APK in the Android emulator with real taps (`android-test.mjs`). For a release it is installed over the last published version. Only the release branch of a new version may go to `main`
- Exception (2026-12-29): a pull request that only touches `README.md`, `CLAUDE.md`, `LICENSE`, `docs/` or `.github/workflows/` may go straight into `main` after all tests. It needs no version number and starts no release, because nothing in the app changes. Afterwards merge `main` into the current release branch. The list is in both workflows
- Merge into `main` (`release.yml`): the APK is built with the published key and tested, also as an update over the last version. The web app and menu tests are not repeated (2026-12-30), the code is the same as in the pull request. Then the web app to Cloudflare, then the release `v0.2` with APK, source code and update notes. If something fails, the rest does not follow
- Numbers (2026-12-29): small changes raise the third part (0.1.1, 0.1.2)
- Which number is next (2026-12-31): what counts is what people notice, not how much work it was. In doubt the small one, a bigger one only when the maintainer says so. The number is final with the release, until then it can still be renamed
  - Small (0.3.1): the app stays as you know it. Fixes, improvements and additions nobody has to care about, also several at once
  - Big (0.4), one of these is enough: a new area (GPS, smartwatch), familiar steps change so that people have to get used to them, or stored data changes so that older versions no longer read it correctly
  - 1.0: when the app can be handed to strangers without an explanation
  - Never a fourth number (0.3.1.1): an urgent fix right after a release is simply 0.3.2. `version.mjs` rejects it, and `versionCode` has no room for it
- Version and notes: the top section of `CHANGELOG.md`, with the German lines in `CHANGELOG.de.md`. The first pull request of a new version adds the section. The app shows both under Settings > About. `versionCode` follows from it (0.1 is 100, 0.1.1 is 101)
- Credentials are secrets of the repo: `CLOUDFLARE_API_TOKEN` (one account policy: Workers Scripts Edit, Account Settings Read; no zone) and `ANDROID_KEYSTORE` (the `debug.keystore` of the development machine in Base64). That way the APK keeps the key of the previous versions, otherwise the app would have to be deleted first. Back up this file: without it there are no more updates over the installed app
- By hand it still works: `npm run deploy` in `app/`, to practice without uploading `npm run deploy:dry-run`. It always builds the committed state of `main` in a folder of its own, tests it before the upload and then compares it with the site file by file. The pipeline uses the same command
- The name in `app/wrangler.jsonc` is part of the address. Do not change it, the users' entries are tied to the address (renamed once from `fragrant-bread-fd8f` on 2026-12-28)

### Security of import and input

Checked on 2026-12-28 with prepared files and texts in Edge, German and English: no code could be injected.

- Exercise names have at most 80 characters, also from files. The English translation otherwise hung on very long names
- "Restore export" does not accept ids like `__proto__` or `constructor`, exercises with such names from Strong get quotation marks
- The web app only allows its own scripts and only connections to its own address (Content Security Policy from `web-app.mjs`). `npm run web` picks up inline scripts in `index.html` by itself, other addresses would have to be added there. The Android app does not have this policy
- Always write texts from files or input into the page with `escapeHtml()`
