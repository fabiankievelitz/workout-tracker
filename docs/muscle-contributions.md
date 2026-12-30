# Muscle contributions: sources and evidence

As of 2026-12-30. The muscles of all 225 exercises were compared with studies, 98 exercises changed. A second pass searched for the 96 exercises that had no measurement behind them after the first one. The assignment is in `prototype/js/data/exercises.js` (`ASSISTING`), how much each level counts in `SHARES` (main 1, assisting 0.5, stabilizing 0.2).

## Rules

1. **Measured growth decides:** training studies that measured the muscle before and after (MRI, ultrasound). Grows about as much as the main muscles of the exercise or as with a direct exercise: main. Clearly less: assisting. Measured and did not grow: at most stabilizing.
2. **Activity during one session** (EMG, activation MRI, force models) only decides between assisting, stabilizing and nothing. It never makes a muscle a main one, because it predicts growth poorly: in [Plotkin 2023](https://pubmed.ncbi.nlm.nih.gov/37877099/) the hip thrust activated the glutes more, yet they grew the same as with squats.
3. **No study found:** the assignment stays and is listed as unproven below.

## How good is the evidence?

- **A, growth measured in this exercise:** 26 exercises. This does not mean that every muscle of it was measured
  bank schraeg liege liegering khr knie presse presse1 strecker beugersi beugerli nordic hyper thrust wadest wadesi abduktk triz trizk skull scott schraegcurl bayes seit kabelseit rad
- **B, growth measured in a close relative**, carried over: 70 exercises. For the rows this only covers the elbow flexors, for the jumps only the quadriceps (bouncing on a sled), for walking only the front and back of the thigh in older adults, for the wrist curls an eccentric wrist flexion on a measuring device
  front goblet hack bss ausfall ausfallr ausfallg ausfalls stepup pistol cossack wandsitz thrust1 bridge bridge1 beugerst rdl rdlkh rdl1 wadeein wadem wadepr wadekn wandwad abdukt khbank khschraeg brustm schraegm brustiso liegegr liegefuss liegehoch ueberkopf trizseil triz1 skullkh curl lhcurl kabelcurl szcurl scottsz scottm konz spider rudern invrow ruderm kabelrud tbar brustrud rudunter pendlay kabelrudw kabelrud1 tbarbrust ruderring liegeeng engbank negbank unterarm unterhr tibwand tibsitz box weit vert boxsitz box1 gehen
- **C, only activity or model calculations**, for the exercise or a close relative: 91 exercises
  kreuz sumo trapbar goodm klimm klimmneu klimmband chin latzug latm latzugeng latein swing swing1 swingus copen seitst clam seitbein bandgang press flachfly dip dipbank dipring revbutter aussen aussenl aufrud shrug punch scappush ytw yheb superman abwheel crunch crossc situp beinheb kniehang toesbar plank hammer obcurl clean kabelfly butterfly schraegfly kabelflyu kabelflyo dipm khpress khpressst presssitz pressm arnold revfly revkabel facepull latdr addukt adduktk knieheb kniehebk rotband innenrot wallslide aktivhang shrugkh aufrudk hammerk hammerx kickback crunchball crunchm negcrunch kabelcr revcrunch bicycle jeff ruderg lauf cross farmer koffer rotwurf cleanh frontheb fronthebk slraussen
- **Stretches:** 14 exercises. They do not count as sets, see "Confirmed"
  hocke hueft vorbeuge taube couch frosch pancake spagat brustd bruecke waded vorbsitz taubrueck wadedso
- **No measurement found**, training knowledge as before: 24 exercises
  pike hollow pallof lsit hang hang1 pushp slam schwimm halo pikehoch hspu zottman unterob wickler sissy kneiau fersezug fersengang hollowrock russian holzh jerk slams

The words in the lists are the exercise IDs. One row per exercise, with name and sources: [exercise-sources.md](exercise-sources.md). Mostly the abstracts were read, not the full texts. The groups are small (mostly 7 to 80 people) and mostly untrained, the training studies ran 4 to 26 weeks.

## What changed

| Exercise | Change | Evidence |
|---|---|---|
| Squats, lunges, step-ups | Rectus femoris: assisting → stabilizing | [Kubo 2019](https://pubmed.ncbi.nlm.nih.gov/31230110/), MRI, 10 weeks: knee extensors +4.9 % as a group, but rectus femoris and hamstrings did not grow. [Zabaleta-Korta 2021](https://pubmed.ncbi.nlm.nih.gov/34743671/): only the leg extension made the rectus femoris grow |
| Leg press, hack squat, front squat | Glutes: assisting → main. Rectus femoris: assisting → stabilizing. Adductors: assisting | [Kinoshita 2026](https://pubmed.ncbi.nlm.nih.gov/41630124/), MRI, 12 weeks leg press: gluteus maximus +15.4 %, adductor magnus +6.2 %, vasti +4.4 to 6.2 %, rectus femoris +1.1 % (not significant). Hack and front squat are carried over |
| Deadlift, trap bar, step-up, pistol squat | Adductors added as assisting | [Collings 2026](https://pubmed.ncbi.nlm.nih.gov/41931009/), force model: deadlift, squat and step-up are in the top tier for part of the adductor magnus. [Kubo 2019](https://pubmed.ncbi.nlm.nih.gov/31230110/): adductors +6.2 % after full, +2.7 % after half squats |
| Hip thrust | Hamstrings: assisting → stabilizing | [Plotkin 2023](https://pubmed.ncbi.nlm.nih.gov/37877099/), MRI, 9 weeks: glutes grew as with squats, hamstrings little to not at all |
| Back extension | Hamstrings: assisting → main | [Bourne 2017](https://pubmed.ncbi.nlm.nih.gov/27660368/), MRI, 10 weeks hip extension: long biceps femoris and semitendinosus grew clearly, the former more than with Nordics. That it was the 45° back extension follows from their [activation MRI](https://pubmed.ncbi.nlm.nih.gov/27467123/) |
| Leg curls, Nordic curl | Sartorius added as assisting | [Maeo 2021](https://pubmed.ncbi.nlm.nih.gov/33009197/), MRI: +7.8 % seated, +11.8 % prone. [Maeo 2024](https://pubmed.ncbi.nlm.nih.gov/38857522/): about +18 % with Nordics (both numbers as quoted in [this review](https://pmc.ncbi.nlm.nih.gov/articles/PMC12951042/)) |
| Calf raises with bent knees | Gastrocnemius: assisting → stabilizing | [Kinoshita 2023](https://pubmed.ncbi.nlm.nih.gov/38156065/), MRI, 12 weeks: +0.6 and +1.7 % seated (not significant), +9.2 and +12.4 % standing. Soleus similar in both |
| Cycling | Rectus femoris: main → stabilizing. Gastrocnemius: assisting → stabilizing. Sartorius added as assisting | [Naruse 2023](https://pubmed.ncbi.nlm.nih.gov/37606179/), MRI, older men: vasti +7 %, sartorius +6 %, lower leg unchanged, rectus femoris named as needing other exercises |
| Triceps pushdown (bar, rope, single arm) | Long head: assisting → main | [Maeo 2023](https://pubmed.ncbi.nlm.nih.gov/35819335/), 12 weeks, arm at the side: long head +19.6 %, the other two +10.5 % |
| Triceps overhead (cable, dumbbell) | Lateral and medial head: assisting → main | Same study, arm overhead: long head +28.5 %, the other two +14.6 %, more than with the pushdown |
| Lying triceps extension | Lateral head: main → assisting | [Brandão 2020](https://pubmed.ncbi.nlm.nih.gov/32149887/): long head grew more than with the bench press, lateral head less |
| Presses with dumbbells and machines | Medial triceps head added as assisting | Same study: the medial head grew similarly with bench press and triceps extension. The bar bench press had it already |
| Push-ups | Lateral triceps head: main → assisting. On rings: abdominals and obliques → assisting | [Kikuchi 2017](https://pubmed.ncbi.nlm.nih.gov/29541130/), ultrasound: chest 17.0 → 20.8 mm, triceps 27.7 → 30.4 mm. [Kohiruimaki 2019](https://pubmed.ncbi.nlm.nih.gov/31466083/), suspended push-ups: rectus abdominis +27 %, external oblique +14 % (8 men, no comparison group mentioned, hence only assisting) |
| Curls, palms up | Both biceps heads and brachialis: main. Brachioradialis: main in the preacher curl, else assisting | [Kobayashi 2026](https://pubmed.ncbi.nlm.nih.gov/42829982/), MRI, 12 weeks: incline curl biceps +22.1, brachialis +17.1, brachioradialis +13.5 %; preacher curl +18.9, +21.1, +17.6 %. [Attarieh 2025](https://pubmed.ncbi.nlm.nih.gov/40082069/): cable curl behind the body biceps +9, brachialis +8 %. These studies do not separate the two biceps heads, the split was a guess |
| Rows | Brachialis added as assisting. Underhand row: biceps main → assisting | [Mannarino 2021](https://pubmed.ncbi.nlm.nih.gov/31268995/), ultrasound: elbow flexors +5.2 % from dumbbell rows, +11.1 % from curls, so about half. [Lehman 2004](https://pubmed.ncbi.nlm.nih.gov/15228624/): none of the pulldowns and rows tested, underhand pulldown included, changed biceps activity |
| Pull-ups, chin-ups, lat pulldown | Rear delt added as assisting, rotator cuff as assisting (pulldown: stabilizing), middle trapezius as assisting (chin-up and neutral grip: stabilizing). Chin-up biceps and neutral grip brachialis: main → assisting | [Youdas 2010](https://pubmed.ncbi.nlm.nih.gov/21068680/), EMG: infraspinatus 71 to 79 %, biceps 78 to 96 % of maximum. [Rabello 2024](https://pubmed.ncbi.nlm.nih.gov/39593452/), review: pull-ups activate the rear delt most. [Dickie 2017](https://pubmed.ncbi.nlm.nih.gov/28011412/): middle trapezius more active overhand than neutral. That chin-ups train the elbow flexors about half, like rows, is carried over |
| Inverted row, ring row | Lower trapezius added as assisting | [Youdas 2016](https://pubmed.ncbi.nlm.nih.gov/26422610/), EMG: over 61 % of maximum |
| Lateral raise | Rear delt added as stabilizing | [Campos 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7706677/), EMG: 24 % of maximum, more than in bench press, fly and shoulder press |
| Copenhagen plank | Obliques: main → assisting | [Serner 2014](https://pubmed.ncbi.nlm.nih.gov/23511698/), EMG over eight adduction exercises: adductor longus up to 108 %, abdominals and glutes 5 to 48 % |
| Cross crunch | Hip flexors: assisting → stabilizing | [Juker 1998](https://pubmed.ncbi.nlm.nih.gov/9502361/), needle EMG: psoas under 10 % in curl-ups, 15 to 35 % in sit-ups |
| Leg raises, knee raises, toes to bar | Sartorius added as assisting, also in the standing knee raise. Obliques added as assisting to the hanging knee raise and toes to bar | [Andersson 1997](https://pubmed.ncbi.nlm.nih.gov/9118976/): leg lifts activate iliacus and sartorius more than sit-ups. [Escamilla 2006](https://pubmed.ncbi.nlm.nih.gov/16649890/), EMG: external oblique among the most active in the hanging knee-up |
| Reverse crunch | Obliques added as assisting, rectus femoris as stabilizing | [Escamilla 2006](https://pubmed.ncbi.nlm.nih.gov/16649890/), EMG on a 30° incline: internal oblique and rectus femoris among the most active. On the floor it is easier, so the rectus femoris only stabilizes |
| Crunch machine | Rectus femoris added as assisting | [Sundstrup 2012](https://pubmed.ncbi.nlm.nih.gov/22893857/), EMG, 42 people: 65 % of maximum on the machine, 27 % on the ball. One machine model, others may differ |
| Close-grip push-up | Chest: assisting → main | [Kikuchi 2017](https://pubmed.ncbi.nlm.nih.gov/29541130/) measured chest growth from push-ups. With narrow hands the chest works at least as hard: [Cogley 2005](https://pubmed.ncbi.nlm.nih.gov/16095413/), EMG, 40 people, and [Marcolin 2015](https://pubmed.ncbi.nlm.nih.gov/26488636/) |
| Walking | Vasti: stabilizing → assisting. Hamstrings added as assisting | [Ozaki 2019](https://pubmed.ncbi.nlm.nih.gov/31827357/), 17 weeks, 15 older adults: front and back of the thigh became thicker. No group without training, hence not more than assisting |
| Cycling | Hip flexors: stabilizing → assisting. Semitendinosus added as assisting | [Ema 2016](https://pubmed.ncbi.nlm.nih.gov/26148051/), MRI, 12 cyclists over 6 months: psoas, semitendinosus and vasti grew, rectus femoris did not |
| Rowing machine | Rectus femoris added as stabilizing | [Gerževič 2011](https://pubmed.ncbi.nlm.nih.gov/21747297/), EMG, 11 people: clearly active, most of all when going all out. As in squats and the leg press it only counts as stabilizing |
| Jefferson curl | Glutes added as assisting | [Yona 2026](https://pubmed.ncbi.nlm.nih.gov/42974576/), EMG: glutes not measurably different from the Romanian deadlift, back extensors and biceps femoris higher |
| Wall slide | Lower trapezius: main → stabilizing. Side delt: assisting → stabilizing | [Uysal 2022](https://pubmed.ncbi.nlm.nih.gov/36356616/), EMG, 20 people: only the serratus works moderately (32 %), the side delt little. [Hardwick 2006](https://pubmed.ncbi.nlm.nih.gov/17193867/) confirms the serratus |
| Face pull | Upper trapezius added as assisting | [Youdas 2021](https://pubmed.ncbi.nlm.nih.gov/32940548/), EMG, 28 people, high row with straps: over 60 % of maximum. Carried over from the straps to the cable |
| Reverse fly (machine, cable) | Side delt added as stabilizing | [Franke 2015](https://pubmed.ncbi.nlm.nih.gov/24947920/), EMG, 12 people: more active than in the pulldown. The bent-over version had it already |
| Seated dumbbell press | Abdominals removed. Standing: obliques added as stabilizing | [Saeterbakken 2012](https://pubmed.ncbi.nlm.nih.gov/21877146/), EMG, 15 people: with both arms seated about 81 % less in the rectus abdominis than standing, about 58 % less in the external oblique |
| Farmer's walk, suitcase carry | Lower trapezius added as stabilizing | [Ellestad 2024](https://pubmed.ncbi.nlm.nih.gov/38665162/), EMG: more active than when only holding the weight |

Two ready-made plans were adapted so that every large muscle still gets at least 5 sets: leg extension instead of leg press in "Ganzkörper C", close-grip instead of incline push-ups and one more set of chin-ups in "Zu Hause C".

## Confirmed

- Bench press: front delt and triceps grow too, the side delt does not ([Lanza 2024](https://pubmed.ncbi.nlm.nih.gov/39593465/), MRI). The triceps grows later than the chest ([Ogasawara 2012](https://pubmed.ncbi.nlm.nih.gov/24265879/))
- Incline press for the upper chest ([Chaves 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7449336/), ultrasound)
- Leg extension for the whole quadriceps, standing calf raise for the gastrocnemius, squat for vasti and glutes (studies above)
- Lateral raise for the side delt, cable and dumbbell alike ([Larsen 2025](https://pubmed.ncbi.nlm.nih.gov/40692697/))
- Tibialis raises: tibialis anterior +8 % thickness in 6 weeks ([Nunes 2025](https://pubmed.ncbi.nlm.nih.gov/41427667/), ultrasound, 12 people, on a measuring device)
- Wrist curls: wrist flexors +7.1 % thickness, control group -3.7 % ([Andrushko 2018](https://pubmed.ncbi.nlm.nih.gov/29357520/), ultrasound, 4 weeks)
- Jumps: quadriceps +5.8 %, of it vastus lateralis +9.6 %, in 6 weeks of bouncing on a sled with a trampoline ([Monti 2020](https://pubmed.ncbi.nlm.nih.gov/32848873/), 8 men, no comparison group). A [review](https://pubmed.ncbi.nlm.nih.gov/32579911/) finds a similar effect as with weights in the legs, only for untrained and recreationally active people
- Shrug: trapezius 102 % of maximum, more than in the lateral raise and upright row ([Andersen 2008](https://pubmed.ncbi.nlm.nih.gov/18339796/), women with neck pain)
- Reverse fly on the machine: rear delt more active than in the seated row and the pulldown (Franke 2015)
- Suitcase carry: gluteus medius works harder on the side opposite the weight ([Graber 2021](https://pubmed.ncbi.nlm.nih.gov/34051700/))
- Stretches do not count as sets: on average a small growth effect ([Warneke 2024](https://pubmed.ncbi.nlm.nih.gov/38637473/)), at low doses not significant. [Wohlann 2024](https://pubmed.ncbi.nlm.nih.gov/38240811/) did find as much chest growth as with weights, but from 15 minutes of stretching a day, 4 days a week
- Hip abduction: gluteus medius and minimus +4 %, maximus +5 %, against +9 % for the maximus with hip extension ([Attarieh 2026](https://pubmed.ncbi.nlm.nih.gov/42842490/))

## Open

- **Front delt in the bench press:** in Lanza 2024 the chest grew more than the triceps and the pectoralis minor, for the front delt no difference to the chest is reported. With 13 people that does not prove equal growth, and the abstract gives no numbers (the full text is not free). It stays assisting.
- **Adductors in squats:** after full squats they grew at least as much as the quadriceps, after half squats about half as much. They stay assisting because the app does not know the depth.
- **Side delt in the shoulder press:** as active as in the lateral raise (Campos 2020), but no growth study was found. Stays assisting.
- **Hamstrings in the stiff-leg deadlift:** studies disagree on which head grows ([Morin 2025](https://pubmed.ncbi.nlm.nih.gov/40586278/), [Frouin 2024](https://pubmed.ncbi.nlm.nih.gov/38515303/)). Both stay main muscles.
- **Squat or hip thrust for the glutes:** [Barbalho 2020](https://pubmed.ncbi.nlm.nih.gov/31975359/) found the squat clearly better, Plotkin 2023 (MRI) the same. Main muscle in both either way.
- No training study was found that measured trapezius, rear delt, rotator cuff, serratus or back extensors for single exercises. For the latissimus none was found that reports it on its own.
- **Swimming:** a [review](https://pubmed.ncbi.nlm.nih.gov/25556010/) found no uniform activity pattern, the assignment stays.
- **Hamstrings in cycling:** Ema 2016 saw the semitendinosus grow, Naruse 2023 a tendency of the long biceps femoris to shrink. Assisting is a compromise.
- 1, 0.5 and 0.2 are coarse. Half for assisting muscles fits the rows (Mannarino 2021), 0.2 is not backed by any study.
