# Exercise technique: sources and evidence

As of 2026-12-30, second pass on technique and cues included. All 225 exercises were reviewed, the cues under "How to do it" rewritten (setup, movement, most common mistake) and the images of 28 exercises corrected. The cues do not replace coaching on site or medical advice.

## How good is the evidence?

Three levels, so that nobody reads more into it than there is:

- **A, study read** (full text or abstract) that covers exactly this exercise or its variant: 48 exercises
  bank schraeg kreuz knie rudern invrow latzug aufrud aufrudk shrug aussen aussenl seitbein bandgang ausfall thrust strecker triz ueberkopf trizk wadest wadesi scott schraegcurl dip dipbank dipring punch scappush plank copen nordic rdl1 box rad wallslide jeff swing swingus klimm chin lhcurl lauf bss liegeeng clam crunchball situp
- **B, only the search result read**, not the source itself (study, professional body or coaching site): 27 exercises
  seit kabelseit beugersi beugerli ruderg jerk cleanh pushp tibwand pike pikehoch hspu liegering hueft taube taubrueck sissy unterarm unterob wickler zottman beinheb revcrunch ytw negbank weit vert
- **C, carried over**: the remaining 150 exercises. The cue follows from a related exercise of level A or B, from anatomy or from common coaching practice. No separate source was read for these.

The words in the lists are the exercise IDs in `prototype/js/data/exercises.js`. One row per exercise, with name and sources: [exercise-sources.md](exercise-sources.md).

Even level A mostly means small groups, muscle activity (EMG) or model calculations. Muscle activity predicts muscle growth only to a limited degree. That a certain technique prevents injuries is shown directly almost nowhere.

## General rules

- Controlled through the whole movement, especially in the stretch. About 2 to 8 seconds per rep ([review 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC10801605/)). The same paper says that rules on posture rest mostly on anatomy and biomechanics, not on training studies.
- The start of the movement (muscle long) counts more than the end ([review 2023](https://pubmed.ncbi.nlm.nih.gov/36662126/)).
- The type of equipment makes no reliable difference ([ACSM 2026](https://pubmed.ncbi.nlm.nih.gov/41843416/)). Neither does muscle failure according to the same paper, but a [dose-response analysis](https://pubmed.ncbi.nlm.nih.gov/38970765/) sees slightly more growth the closer a set ends to failure. For strength it does not matter
- Full range or only the stretched half: about the same for growth in trained people ([Wolf 2025](https://pubmed.ncbi.nlm.nih.gov/39959841/), [Plotkin 2026](https://pubmed.ncbi.nlm.nih.gov/42841600/)). Only the shortened half is worse in several studies ([leg extension](https://pubmed.ncbi.nlm.nih.gov/33977835/), [calves](https://pubmed.ncbi.nlm.nih.gov/37015016/), [curls, lower biceps](https://pubmed.ncbi.nlm.nih.gov/36828324/))
- Swinging a little: neither helped nor hurt growth in arm exercises, with much more weight moved ([Augustin 2025](https://pubmed.ncbi.nlm.nih.gov/40191387/)). The cues against swinging stay, because less load on joints and back does the same job, that is a judgment and not a study result
- Thinking of the muscle: elbow flexors +12.4 instead of +6.9 % in 8 weeks, no difference in the quadriceps ([Schoenfeld 2018](https://pubmed.ncbi.nlm.nih.gov/29533715/), 30 untrained men)
- Rest between sets: slightly more growth with over 60 seconds, no noticeable gain beyond 90 ([Singer 2024](https://pubmed.ncbi.nlm.nih.gov/39205815/))
- Holding the breath while bracing raises the pressure in the abdomen, which may help stability, and blood pressure. Health risks are not confirmed ([Hackett 2013](https://pubmed.ncbi.nlm.nih.gov/23222073/))
- Stretching: for lasting effect about 30 to 120 seconds per set (number from the search result). More volume, intensity or frequency made no significant difference to mobility in a [meta-analysis](https://pubmed.ncbi.nlm.nih.gov/37301370/), bouncing was worse than holding. Stretching improves mobility ([expert consensus 2025](https://pubmed.ncbi.nlm.nih.gov/40513717/)).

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

### Second pass (2026-12-30)

| Exercise | Now in the app | Evidence |
|---|---|---|
| Pull-up | Slightly wider than the shoulders, not very wide | [Movement analysis 2016](https://pubmed.ncbi.nlm.nih.gov/26383875/), 11 people: wide and underhand grips lead to shoulder positions linked to impingement. [Pouly 2026](https://pubmed.ncbi.nlm.nih.gov/42950064/): a wide grip raises the moment at the shoulder by 7 % |
| Chin-up | With shoulder pain use a neutral grip | Same analysis: underhand turns the upper arm to the extreme. That neutral is better was not measured, it is carried over |
| External rotation | The towel is comfortable, not a must | [Ryan 2018](https://pubmed.ncbi.nlm.nih.gov/28513278/) and [Sakita 2015](https://pubmed.ncbi.nlm.nih.gov/25611493/): the towel does not make the infraspinatus work harder. Lying down it relieves the side delt, so it stays there |
| Plank | Harder with the elbows further forward | [EMG 2014](https://pubmed.ncbi.nlm.nih.gov/25325773/): longer lever and tilted pelvis raise the activity of abdominals and obliques, the lever more so |
| Box jumps, long jump, vertical jump | Land quietly | [Wernli 2016](https://pubmed.ncbi.nlm.nih.gov/26813751/), 26 men: the quieter the landing, the lower the impact, with more bend in ankle and knee |
| Squat | Toes slightly out. Step "Heels elevated" added | [Lorenzetti 2018](https://pubmed.ncbi.nlm.nih.gov/30026952/): high joint moments in extremes, narrow with feet turned far out or wide with straight feet. [Sayers 2020](https://pubmed.ncbi.nlm.nih.gov/32183616/): raised heels helped beginners, hardly trained lifters |
| Barbell, EZ-bar and cable curl | Focus on squeezing the biceps | Schoenfeld 2018, see general rules |
| Scapular push-up | Hands at shoulder width | [Review 2019](https://pubmed.ncbi.nlm.nih.gov/31584855/): serratus more, upper trapezius less active, with straight elbows on firm ground |

Checked and left as it was:

- Bench press: grip up to 1.5 times shoulder width and shoulder blades back ([Noteboom 2024](https://pubmed.ncbi.nlm.nih.gov/38974522/)); full range better for strength than half ([Martínez-Cava 2022](https://pubmed.ncbi.nlm.nih.gov/31567719/))
- Squat: knees past the toes. Holding them back moves load to the hip ([Fry 2003](https://pubmed.ncbi.nlm.nih.gov/14636100/)). In a [trial of 2026](https://pubmed.ncbi.nlm.nih.gov/42795934/) with bodyweight squats holding them back had no advantage either
- Deadlift: the lower back rounds more with heavier loads ([Shoji 2025](https://pubmed.ncbi.nlm.nih.gov/41195113/)), which fits "do not round further under load"
- Lunge and split squat: a step about as long as the leg, leaning forward for the glutes ([Song 2023](https://pubmed.ncbi.nlm.nih.gov/38026855/), [Farrokhi 2008](https://pubmed.ncbi.nlm.nih.gov/18591759/), [Aygun-Polat 2025](https://pubmed.ncbi.nlm.nih.gov/40867012/))
- Lat pulldown: grip width by feel. No reliable difference for the latissimus ([Buonsenso 2025](https://pubmed.ncbi.nlm.nih.gov/40981044/), [Lu 2026](https://pubmed.ncbi.nlm.nih.gov/43129335/))
- Calf raise: deep stretch. The foot can stay straight; toes out favored the inner, toes in the outer head ([Nunes 2020](https://pubmed.ncbi.nlm.nih.gov/32735428/)), too special for a cue
- Side leg raise: toes forward or slightly down ([Lee 2014](https://pubmed.ncbi.nlm.nih.gov/24560168/), [McBeth 2012](https://pubmed.ncbi.nlm.nih.gov/22488226/)). For the clam McBeth finds the gluteus medius less active than in the side leg raise
- Sit-up on the decline bench: a straight back trains the hip flexors, rolling up the abdominals ([Sullivan 2015](https://pubmed.ncbi.nlm.nih.gov/25970493/))
- Crunch on the ball: ball under the lower back, there the abdominals work about twice as hard as with the ball further up ([Sternlicht 2007](https://pubmed.ncbi.nlm.nih.gov/17530978/))
- Running: shorter, quicker steps lower the load ([review 2025](https://pubmed.ncbi.nlm.nih.gov/40964543/)), whether they prevent injuries is open ([review 2022](https://pubmed.ncbi.nlm.nih.gov/36057913/))
- Kettlebell swing: overhead demands more hip power than to shoulder height ([Murphy 2025](https://pubmed.ncbi.nlm.nih.gov/39758692/)), which fits "master the normal swing first"
- Copenhagen plank: makes the adductors stronger, fewer groin injuries are not proven ([review 2025](https://pubmed.ncbi.nlm.nih.gov/40827942/))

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
- Target rep ranges were left unchanged. Nothing was found that demands a change, but they are not backed individually. The muscles are covered in [muscle-contributions.md](muscle-contributions.md).
