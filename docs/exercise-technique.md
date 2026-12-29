# Exercise technique: sources and evidence

As of 2026-12-28. All 225 exercises were reviewed, the cues under "How to do it" rewritten (setup, movement, most common mistake) and the images of 28 exercises corrected. The cues do not replace coaching on site or medical advice.

## How good is the evidence?

Three levels, so that nobody reads more into it than there is:

- **A, study read** (full text or abstract via Europe PMC) that covers exactly this exercise or its variant: 35 exercises
  bank schraeg kreuz knie rudern invrow latzug aufrud aufrudk shrug aussen aussenl seitbein bandgang ausfall thrust strecker triz ueberkopf trizk wadest wadesi scott schraegcurl dip dipbank dipring punch scappush plank copen nordic rdl1 box rad
- **B, only the search result read**, not the source itself (study, professional body or coaching site): 31 exercises
  seit kabelseit beugersi beugerli jeff ruderg jerk cleanh pushp swing swingus tibwand pike pikehoch hspu liegering hueft taube taubrueck sissy unterarm unterob wickler zottman beinheb revcrunch ytw negbank weit vert lauf
- **C, carried over**: the remaining 159 exercises. The cue follows from a related exercise of level A or B, from anatomy or from common coaching practice. No separate source was read for these.

The words in the lists are the exercise IDs in `prototype/js/data/exercises.js`.

Even level A mostly means small groups, muscle activity (EMG) or model calculations. Muscle activity predicts muscle growth only to a limited degree. That a certain technique prevents injuries is shown directly almost nowhere.

## General rules

- Controlled through the whole movement, especially in the stretch. About 2 to 8 seconds per rep ([review 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC10801605/)). The same paper says that rules on posture rest mostly on anatomy and biomechanics, not on training studies.
- The start of the movement (muscle long) counts more than the end ([review 2023](https://pubmed.ncbi.nlm.nih.gov/36662126/)).
- Going to muscle failure and the type of equipment make no reliable difference ([ACSM 2026](https://pubmed.ncbi.nlm.nih.gov/41843416/)).
- Stretching: for lasting effect about 30 to 120 seconds per set (number from the search result). Stretching improves mobility ([expert consensus 2025](https://pubmed.ncbi.nlm.nih.gov/40513717/)).

## What changed as a result

| Exercise | Now in the app | Evidence |
|---|---|---|
| Bench press | At most about 1.5 times shoulder width, shoulder blades back, elbows at about 45 to 70 degrees | [Model calculation 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11224528/): a wide grip raises the load on the acromioclavicular joint. Very narrow and 45 degrees raise the upward shear force instead, hence no advice to go "as narrow as possible" |
| Incline bench | About 30 degrees, steeper shifts to the shoulder | [EMG 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7579505/) |
| Squat | Knees may pass the toes, the whole foot stays down | [Review 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC10987311/): knees further forward demand more of the thigh. With pain at the front of the knee, less deep |
| Deadlift | "Keep the posture from the start" instead of "back straight" | [Meta-analysis 2020](https://pubmed.ncbi.nlm.nih.gov/31775556/): no link found between a rounded back when lifting and pain. [Review 2022](https://pubmed.ncbi.nlm.nih.gov/34875981/): the forces in heavy deadlifts are high all the same. Disputed, hence the cautious wording |
| Row | Note on the load on the lower back, chest-supported alternative | [Measurement 2009](https://pubmed.ncbi.nlm.nih.gov/19197209/), only 7 people: bent over the most load, inverted row the least |
| Lat pulldown | In front of the head, not behind the neck | [EMG 2009](https://pubmed.ncbi.nlm.nih.gov/19855327/) |
| Upright row | Wide grip, elbows just below shoulder height | [EMG 2013](https://pubmed.ncbi.nlm.nih.gov/22362088/) on the grip. The height comes from a search result |
| Shrug | Arms slightly away from the body | [EMG 2014](https://pubmed.ncbi.nlm.nih.gov/24342452/) |
| Bench dips | Not deep, close-grip push-ups as an alternative | [Measurement 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9603242/): the shoulder is stretched furthest back here |
| Triceps | Overhead as an addition for the long head | [Training study 2023](https://pubmed.ncbi.nlm.nih.gov/35819335/) |
| Biceps | Incline curl and preacher curl train different regions | [Training study 2025](https://pubmed.ncbi.nlm.nih.gov/39809454/) |
| Calf raise | Knees straight when standing, seated mostly the soleus | [Training study 2023](https://pubmed.ncbi.nlm.nih.gov/38156065/) |
| Leg extension | Backrest further back for the rectus femoris | [Training study 2025](https://pubmed.ncbi.nlm.nih.gov/39699974/) |
| Lunge | Step about one leg length, leaning slightly forward | [Step length 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10667687/), [torso 2008](https://pubmed.ncbi.nlm.nih.gov/18591759/) |
| Hip thrust | Feet further forward shifts the work | [EMG 2020](https://pubmed.ncbi.nlm.nih.gov/30335717/), 7 people |
| Banded lateral walk | Band around the ankles, easier above the knees | [Review 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC12372021/) |
| Side leg raise | Toes forward or slightly down | [Review 2020](https://pubmed.ncbi.nlm.nih.gov/33344003/) |
| External rotation | Towel under the arm, the muscle works hardest lying down | [EMG 2004](https://pubmed.ncbi.nlm.nih.gov/15296366/) |
| Serratus | Scapular punch and scapular push-up | [EMG 2016](https://pubmed.ncbi.nlm.nih.gov/26749459/) |
| Plank | Tilt the pelvis back, tension before duration | [EMG 2017](https://pubmed.ncbi.nlm.nih.gov/27787465/) |
| Single-leg deadlift | Weight opposite the standing leg | [EMG 2023](https://pubmed.ncbi.nlm.nih.gov/38093908/) |
| Nordic curl | Lower slowly, catch yourself with the hands, start with little | [Review 2024](https://pubmed.ncbi.nlm.nih.gov/39120165/) on the effect, technique from level B |
| Copenhagen plank | Knee on the bench as the easier step | [Review 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8486394/) on the effect, steps from level B |
| Box jump | The box need not be high, land softly | [Study 2022](https://pubmed.ncbi.nlm.nih.gov/32187147/) |
| Cycling | Knee bent about 25 to 35 degrees at the bottom | [Review 2011](https://pubmed.ncbi.nlm.nih.gov/21615188/) says 25 to 30, up to 35 comes from a search result. The evidence is contradictory |

## Images

The images of all 225 exercises were compared with the cues, by eye and, where in doubt, with the numbers in `model/poses.js`. Corrected:

- Upright row (bar and cable): wide grip, elbows lower
- Bench dips: less deep
- Banded lateral walk: band around the ankles
- Pike push-up: head in front of the hands instead of behind them
- Incline bench (bar, dumbbells, flyes): backrest 30 instead of 40 degrees
- Front squat, power clean, hang clean: elbows in front of the bar, bar in the hands
- Push press, jerk: elbows in front of the bar instead of behind the back
- Ring row: rings at the ribs instead of in front of the face
- Goblet squat: elbows close instead of flared wide
- Cable fly: pulleys at shoulder height
- Barbell shrug: wider grip
- Crunch, cross crunch, on the decline bench, on the ball, bicycle crunch: the lower back stays down, not half a sit-up
- Hollow hold and hollow rocks: flatter
- Hanging leg raise and knee raise: the pelvis curls up
- Superman: only a few centimeters high
- Medicine ball side slam: ball next to the foot

## Progressions

- When to progress: the ACSM recommends 2 to 10 % more load once 1 to 2 reps more than planned are possible ([position stand 2009](https://pubmed.ncbi.nlm.nih.gov/19204579/), since replaced by a [newer one](https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823), of which only an overview was read)
- More reps or more load: about equally good for muscle growth over 8 weeks ([Plotkin 2022](https://pubmed.ncbi.nlm.nih.gov/36199287/))
- Lowering slowly makes an exercise harder, but not demonstrably better: reps of 0.5 to 8 s build a similar amount of muscle ([Schoenfeld 2015](https://pubmed.ncbi.nlm.nih.gov/25601394/))
- Half reps in the stretch: about as good as full ones ([Wolf 2025](https://peerj.com/articles/18904)). Cited there: added after the last full attempt, probably slightly more growth. There is no separate study for lateral raises, that is carried over
- Copenhagen plank: first on the knee, then on the foot ([Polglass 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6797385), [University of Calgary](https://ucalgary.ca/shred-injuries/all-sports/ice-hockey/copenhagen-hip-adduction-knee-supported))
- Nordic curl: steps that make it easier are common ([case report 2023](https://nata.kglmeridian.com/view/journals/attr/58/4/article-p329.xml)), no proven threshold for the next step was found
- Cossack squat: holding on, without weight, weight in front of the chest ([BarBend](https://barbend.com/cossack-squat/), [BoxLife](https://boxlifemagazine.com/cossack-squat-strength-mobility-progressions/)). Pistol squat: an ever lower box, then free ([BarBend](https://barbend.com/pistol-squat-progression-for-beginners/)). Coaching knowledge, no studies
- Push-ups with a plate: between the shoulder blades, not on the lower back ([MasterClass](https://www.masterclass.com/articles/weighted-push-ups-guide)). Sources disagree
- All other ladders (order and instructions) follow general coaching knowledge and were not backed individually

## Open

- No professional (physiotherapy, coaching) has proofread the texts.
- Target rep ranges and the assignment of muscles were left unchanged. Nothing was found that demands a change, but they are not backed individually.
