# Sources per exercise

As of 2026-12-30. One row for each of the 225 exercises: where its muscles and its cues come from and how strong that is. The reasoning, the numbers and what is still open are in [muscle-contributions.md](muscle-contributions.md) and [exercise-technique.md](exercise-technique.md).

| | Muscles | Technique and cues |
|---|---|---|
| **A** | Growth measured in this exercise (26) | A source on this exercise or its variant was read (48) |
| **B** | Growth measured in a close relative (70) | Only the search result was read, not the source (27) |
| **C** | Only muscle activity or model calculations (91) | Carried over from a related exercise, anatomy or coaching practice (150) |
| **S** | Stretch (14) | |
| **–** | No measurement found (24) | |

- The letter rates the exercise, not every muscle of it. Levels of muscles that the named study did not measure are training knowledge.
- "from X" means that the study tested exercise X, not this one. A note in brackets says what else limits the source.
- Mostly the abstracts were read, not the full texts.
- A source rarely covers all cues of an exercise. It backs the point named in exercise-technique.md, the rest is coaching practice.
- `app/tests/sources.test.mjs` checks that no exercise is missing here and that the letters match the other two documents.

## Chest

| Exercise | ID | Muscles | Sources, muscles | Cues | Sources, cues |
|---|---|---|---|---|---|
| Bench Press | `bank` | A | [Lanza 2024](https://pubmed.ncbi.nlm.nih.gov/39593465/), [Ogasawara 2012](https://pubmed.ncbi.nlm.nih.gov/24265879/), [Brandão 2020](https://pubmed.ncbi.nlm.nih.gov/32149887/) | A | [Model calculation 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11224528/), [Noteboom 2024](https://pubmed.ncbi.nlm.nih.gov/38974522/), [Martínez-Cava 2022](https://pubmed.ncbi.nlm.nih.gov/31567719/) |
| Dips | `dip` | C | [McKenzie 2022](https://pubmed.ncbi.nlm.nih.gov/36293792/) | A | [McKenzie 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9603242/) |
| Incline Bench Press | `schraeg` | A | [Chaves 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7449336/) | A | [EMG 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7579505/) |
| Dumbbell Bench Press | `khbank` | B | from Bench Press: [Lanza 2024](https://pubmed.ncbi.nlm.nih.gov/39593465/) | C | no source of its own |
| Incline Dumbbell Bench Press | `khschraeg` | B | from Incline Bench Press: [Chaves 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7449336/) | C | no source of its own |
| Chest Press Machine | `brustm` | B | from Bench Press: [Lanza 2024](https://pubmed.ncbi.nlm.nih.gov/39593465/) | C | no source of its own |
| Cable Fly | `kabelfly` | C | from Flat Dumbbell Fly: [Solstad 2020](https://pubmed.ncbi.nlm.nih.gov/33239937/) | C | no source of its own |
| Pec Deck | `butterfly` | C | from Flat Dumbbell Fly: [Solstad 2020](https://pubmed.ncbi.nlm.nih.gov/33239937/) | C | no source of its own |
| Incline Chest Press Machine | `schraegm` | B | from Incline Bench Press: [Chaves 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7449336/) | C | no source of its own |
| Iso-Lateral Chest Press | `brustiso` | B | from Bench Press: [Lanza 2024](https://pubmed.ncbi.nlm.nih.gov/39593465/) | C | no source of its own |
| Incline Dumbbell Fly | `schraegfly` | C | from Flat Dumbbell Fly: [Solstad 2020](https://pubmed.ncbi.nlm.nih.gov/33239937/) | C | no source of its own |
| Dip Machine | `dipm` | C | from Dips: [McKenzie 2022](https://pubmed.ncbi.nlm.nih.gov/36293792/) | C | no source of its own |
| Push-up | `liege` | A | [Kikuchi 2017](https://pubmed.ncbi.nlm.nih.gov/29541130/), [Kotarsky 2018](https://pubmed.ncbi.nlm.nih.gov/29466268/) | C | no source of its own |
| Push-up on Handles | `liegegr` | B | from Push-up: [Kikuchi 2017](https://pubmed.ncbi.nlm.nih.gov/29541130/) | C | no source of its own |
| Decline Bench Press | `negbank` | B | from Bench Press: [Lanza 2024](https://pubmed.ncbi.nlm.nih.gov/39593465/) | B | search result only, link not recorded |
| Flat Dumbbell Fly | `flachfly` | C | [Solstad 2020](https://pubmed.ncbi.nlm.nih.gov/33239937/) | C | no source of its own |
| Low-to-High Cable Fly | `kabelflyu` | C | from Flat Dumbbell Fly: [Solstad 2020](https://pubmed.ncbi.nlm.nih.gov/33239937/) | C | no source of its own |
| High-to-Low Cable Fly | `kabelflyo` | C | from Flat Dumbbell Fly: [Solstad 2020](https://pubmed.ncbi.nlm.nih.gov/33239937/) | C | no source of its own |
| Incline Push-up | `liegehoch` | B | from Push-up: [Kikuchi 2017](https://pubmed.ncbi.nlm.nih.gov/29541130/) | C | no source of its own |
| Decline Push-up | `liegefuss` | B | from Push-up: [Kikuchi 2017](https://pubmed.ncbi.nlm.nih.gov/29541130/) | C | no source of its own |
| Ring Push-up | `liegering` | A | [Kohiruimaki 2019](https://pubmed.ncbi.nlm.nih.gov/31466083/) | B | search result only, link not recorded |
| Ring Dip | `dipring` | C | [McKenzie 2022](https://pubmed.ncbi.nlm.nih.gov/36293792/) | A | [McKenzie 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9603242/) |

## Back

| Exercise | ID | Muscles | Sources, muscles | Cues | Sources, cues |
|---|---|---|---|---|---|
| Deadlift | `kreuz` | C | [Andersen 2018](https://pubmed.ncbi.nlm.nih.gov/28151780/), [Escamilla 2002](https://pubmed.ncbi.nlm.nih.gov/11932579/), [Collings 2026](https://pubmed.ncbi.nlm.nih.gov/41931009/) | A | [Saraceni 2020](https://pubmed.ncbi.nlm.nih.gov/31775556/), [Review 2022](https://pubmed.ncbi.nlm.nih.gov/34875981/), [Shoji 2025](https://pubmed.ncbi.nlm.nih.gov/41195113/) |
| Barbell Row | `rudern` | B | from Single-Arm Dumbbell Row: [Mannarino 2021](https://pubmed.ncbi.nlm.nih.gov/31268995/) (elbow flexors only) | A | [Fenwick 2009](https://pubmed.ncbi.nlm.nih.gov/19197209/) |
| Single-Arm Dumbbell Row | `khr` | A | [Mannarino 2021](https://pubmed.ncbi.nlm.nih.gov/31268995/) (elbow flexors only) | C | no source of its own |
| Pull-up | `klimm` | C | [Youdas 2010](https://pubmed.ncbi.nlm.nih.gov/21068680/), [Dickie 2017](https://pubmed.ncbi.nlm.nih.gov/28011412/) | A | [Prinold 2016](https://pubmed.ncbi.nlm.nih.gov/26383875/), [Pouly 2026](https://pubmed.ncbi.nlm.nih.gov/42950064/) |
| Lat Pulldown | `latzug` | C | [Andersen 2014](https://pubmed.ncbi.nlm.nih.gov/24662157/), [Buonsenso 2025](https://pubmed.ncbi.nlm.nih.gov/40981044/) | A | [EMG 2009](https://pubmed.ncbi.nlm.nih.gov/19855327/), [Buonsenso 2025](https://pubmed.ncbi.nlm.nih.gov/40981044/), [Lu 2026](https://pubmed.ncbi.nlm.nih.gov/43129335/) |
| Chin-up | `chin` | C | [Youdas 2010](https://pubmed.ncbi.nlm.nih.gov/21068680/), [Dickie 2017](https://pubmed.ncbi.nlm.nih.gov/28011412/) | A | [Prinold 2016](https://pubmed.ncbi.nlm.nih.gov/26383875/) |
| Inverted Row | `invrow` | B | from Single-Arm Dumbbell Row: [Mannarino 2021](https://pubmed.ncbi.nlm.nih.gov/31268995/), [Youdas 2016](https://pubmed.ncbi.nlm.nih.gov/26422610/) (Mannarino: elbow flexors only, Youdas: activity in the inverted row itself) | A | [Fenwick 2009](https://pubmed.ncbi.nlm.nih.gov/19197209/) |
| Band-Assisted Pull-up | `klimmband` | C | from Pull-up: [Youdas 2010](https://pubmed.ncbi.nlm.nih.gov/21068680/) | C | no source of its own |
| Lat Pulldown Machine | `latm` | C | from Lat Pulldown: [Andersen 2014](https://pubmed.ncbi.nlm.nih.gov/24662157/), [Buonsenso 2025](https://pubmed.ncbi.nlm.nih.gov/40981044/) | C | no source of its own |
| Single-Arm Lat Pulldown | `latein` | C | from Lat Pulldown: [Andersen 2014](https://pubmed.ncbi.nlm.nih.gov/24662157/), [Buonsenso 2025](https://pubmed.ncbi.nlm.nih.gov/40981044/) | C | no source of its own |
| Row Machine | `ruderm` | B | from Single-Arm Dumbbell Row: [Mannarino 2021](https://pubmed.ncbi.nlm.nih.gov/31268995/) (elbow flexors only) | C | no source of its own |
| Seated Cable Row | `kabelrud` | B | from Single-Arm Dumbbell Row: [Mannarino 2021](https://pubmed.ncbi.nlm.nih.gov/31268995/) (elbow flexors only) | C | no source of its own |
| T-Bar Row | `tbar` | B | from Single-Arm Dumbbell Row: [Mannarino 2021](https://pubmed.ncbi.nlm.nih.gov/31268995/) (elbow flexors only) | C | no source of its own |
| Chest-Supported Row | `brustrud` | B | from Single-Arm Dumbbell Row: [Mannarino 2021](https://pubmed.ncbi.nlm.nih.gov/31268995/) (elbow flexors only) | C | no source of its own |
| Straight-Arm Pulldown | `latdr` | C | [Teixeira 2022](https://pubmed.ncbi.nlm.nih.gov/35992501/) (pullover and pulldown, held still) | C | no source of its own |
| Shrug | `shrug` | C | [Andersen 2008](https://pubmed.ncbi.nlm.nih.gov/18339796/), [Pizzari 2014](https://pubmed.ncbi.nlm.nih.gov/24342452/) | A | [Pizzari 2014](https://pubmed.ncbi.nlm.nih.gov/24342452/) |
| Back Extension | `hyper` | A | [Bourne 2017](https://pubmed.ncbi.nlm.nih.gov/27660368/) | C | no source of its own |
| Underhand Barbell Row | `rudunter` | B | from Single-Arm Dumbbell Row: [Mannarino 2021](https://pubmed.ncbi.nlm.nih.gov/31268995/) (elbow flexors only) | C | no source of its own |
| Pendlay Row | `pendlay` | B | from Single-Arm Dumbbell Row: [Mannarino 2021](https://pubmed.ncbi.nlm.nih.gov/31268995/) (elbow flexors only) | C | no source of its own |
| Neutral-Grip Pull-up | `klimmneu` | C | [Dickie 2017](https://pubmed.ncbi.nlm.nih.gov/28011412/) | C | no source of its own |
| Scapular Pull-up | `aktivhang` | C | [McCabe 2007](https://pubmed.ncbi.nlm.nih.gov/21522201/) (pressing the shoulder blade down) | C | no source of its own |
| Close-Grip Lat Pulldown | `latzugeng` | C | from Lat Pulldown: [Andersen 2014](https://pubmed.ncbi.nlm.nih.gov/24662157/), [Buonsenso 2025](https://pubmed.ncbi.nlm.nih.gov/40981044/) | C | no source of its own |
| Ring Row | `ruderring` | B | from Single-Arm Dumbbell Row and Inverted Row: [Mannarino 2021](https://pubmed.ncbi.nlm.nih.gov/31268995/), [Youdas 2016](https://pubmed.ncbi.nlm.nih.gov/26422610/) | C | no source of its own |
| Wide-Grip Cable Row | `kabelrudw` | B | from Single-Arm Dumbbell Row: [Mannarino 2021](https://pubmed.ncbi.nlm.nih.gov/31268995/) (elbow flexors only) | C | no source of its own |
| Single-Arm Cable Row | `kabelrud1` | B | from Single-Arm Dumbbell Row: [Mannarino 2021](https://pubmed.ncbi.nlm.nih.gov/31268995/) (elbow flexors only) | C | no source of its own |
| Chest-Supported T-Bar Row | `tbarbrust` | B | from Single-Arm Dumbbell Row: [Mannarino 2021](https://pubmed.ncbi.nlm.nih.gov/31268995/) (elbow flexors only) | C | no source of its own |
| Dumbbell Shrug | `shrugkh` | C | from Shrug: [Andersen 2008](https://pubmed.ncbi.nlm.nih.gov/18339796/) | C | no source of its own |
| Good Morning | `goodm` | C | [McAllister 2014](https://pubmed.ncbi.nlm.nih.gov/24149748/), [Ebben 2009](https://pubmed.ncbi.nlm.nih.gov/19417230/) | C | no source of its own |
| Superman | `superman` | C | [Ekstrom 2008](https://pubmed.ncbi.nlm.nih.gov/19195137/), [Behm 2005](https://pubmed.ncbi.nlm.nih.gov/15705034/) | C | no source of its own |

## Legs

| Exercise | ID | Muscles | Sources, muscles | Cues | Sources, cues |
|---|---|---|---|---|---|
| Squat | `knie` | A | [Kubo 2019](https://pubmed.ncbi.nlm.nih.gov/31230110/), [Plotkin 2023](https://pubmed.ncbi.nlm.nih.gov/37877099/) | A | [Review 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC10987311/), [Lorenzetti 2018](https://pubmed.ncbi.nlm.nih.gov/30026952/), [Sayers 2020](https://pubmed.ncbi.nlm.nih.gov/32183616/), [Fry 2003](https://pubmed.ncbi.nlm.nih.gov/14636100/) |
| Romanian Deadlift | `rdl` | B | [Morin 2025](https://pubmed.ncbi.nlm.nih.gov/40586278/), [Frouin 2024](https://pubmed.ncbi.nlm.nih.gov/38515303/) (stiff-leg deadlift, hamstrings only) | C | no source of its own |
| Bulgarian Split Squat | `bss` | B | from Squat: [Kubo 2019](https://pubmed.ncbi.nlm.nih.gov/31230110/) | A | [Song 2023](https://pubmed.ncbi.nlm.nih.gov/38026855/), [Aygun-Polat 2025](https://pubmed.ncbi.nlm.nih.gov/40867012/) |
| Leg Press | `presse` | A | [Kinoshita 2026](https://pubmed.ncbi.nlm.nih.gov/41630124/) | C | no source of its own |
| Front Squat | `front` | B | from Leg Press and Squat: [Kinoshita 2026](https://pubmed.ncbi.nlm.nih.gov/41630124/), [Kubo 2019](https://pubmed.ncbi.nlm.nih.gov/31230110/) | C | no source of its own |
| Goblet Squat | `goblet` | B | from Squat: [Kubo 2019](https://pubmed.ncbi.nlm.nih.gov/31230110/) | C | no source of its own |
| Hack Squat | `hack` | B | from Leg Press and Squat: [Kinoshita 2026](https://pubmed.ncbi.nlm.nih.gov/41630124/), [Kubo 2019](https://pubmed.ncbi.nlm.nih.gov/31230110/) | C | no source of its own |
| Lunge | `ausfall` | B | from Squat: [Kubo 2019](https://pubmed.ncbi.nlm.nih.gov/31230110/) | A | [Song 2023](https://pubmed.ncbi.nlm.nih.gov/38026855/), [Farrokhi 2008](https://pubmed.ncbi.nlm.nih.gov/18591759/) |
| Step-up | `stepup` | B | from Squat: [Kubo 2019](https://pubmed.ncbi.nlm.nih.gov/31230110/), [Collings 2026](https://pubmed.ncbi.nlm.nih.gov/41931009/) (Collings: force model of the step-up itself) | C | no source of its own |
| Leg Extension | `strecker` | A | [Kinoshita 2026](https://pubmed.ncbi.nlm.nih.gov/41630124/), [Zabaleta-Korta 2021](https://pubmed.ncbi.nlm.nih.gov/34743671/) | A | [Larsen 2025](https://pubmed.ncbi.nlm.nih.gov/39699974/) |
| Seated Leg Curl | `beugersi` | A | [Maeo 2021](https://pubmed.ncbi.nlm.nih.gov/33009197/) | B | search result only, link not recorded |
| Lying Leg Curl | `beugerli` | A | [Maeo 2021](https://pubmed.ncbi.nlm.nih.gov/33009197/) | B | search result only, link not recorded |
| Hip Thrust | `thrust` | A | [Plotkin 2023](https://pubmed.ncbi.nlm.nih.gov/37877099/) | A | [EMG 2020](https://pubmed.ncbi.nlm.nih.gov/30335717/) |
| Glute Bridge | `bridge` | B | from Hip Thrust: [Plotkin 2023](https://pubmed.ncbi.nlm.nih.gov/37877099/) | C | no source of its own |
| Standing Calf Raise | `wadest` | A | [Kinoshita 2023](https://pubmed.ncbi.nlm.nih.gov/38156065/) | A | [Kinoshita 2023](https://pubmed.ncbi.nlm.nih.gov/38156065/), [Nunes 2020](https://pubmed.ncbi.nlm.nih.gov/32735428/) |
| Seated Calf Raise | `wadesi` | A | [Kinoshita 2023](https://pubmed.ncbi.nlm.nih.gov/38156065/) | A | [Kinoshita 2023](https://pubmed.ncbi.nlm.nih.gov/38156065/) |
| Hip Adduction Machine | `addukt` | C | [Serner 2014](https://pubmed.ncbi.nlm.nih.gov/23511698/) (other adduction exercises, elastic band among them) | C | no source of its own |
| Hip Abduction Machine | `abdukt` | B | from Cable Hip Abduction: [Attarieh 2026](https://pubmed.ncbi.nlm.nih.gov/42842490/) | C | no source of its own |
| Nordic Curl | `nordic` | A | [Maeo 2024](https://pubmed.ncbi.nlm.nih.gov/38857522/), [Bourne 2017](https://pubmed.ncbi.nlm.nih.gov/27660368/) | A | [Review 2024](https://pubmed.ncbi.nlm.nih.gov/39120165/) |
| Pistol Squat | `pistol` | B | from Squat: [Kubo 2019](https://pubmed.ncbi.nlm.nih.gov/31230110/) | C | no source of its own |
| Cossack Squat | `cossack` | B | from Squat: [Kubo 2019](https://pubmed.ncbi.nlm.nih.gov/31230110/) | C | no source of its own |
| Standing Knee Raise | `knieheb` | C | [Andersson 1997](https://pubmed.ncbi.nlm.nih.gov/9118976/) (leg lifts) | C | no source of its own |
| Wall Sit | `wandsitz` | B | from Squat: [Kubo 2019](https://pubmed.ncbi.nlm.nih.gov/31230110/) | C | no source of its own |
| Sumo Deadlift | `sumo` | C | [Escamilla 2002](https://pubmed.ncbi.nlm.nih.gov/11932579/) | C | no source of its own |
| Trap Bar Deadlift | `trapbar` | C | [Andersen 2018](https://pubmed.ncbi.nlm.nih.gov/28151780/) | C | no source of its own |
| Dumbbell Romanian Deadlift | `rdlkh` | B | [Morin 2025](https://pubmed.ncbi.nlm.nih.gov/40586278/), [Frouin 2024](https://pubmed.ncbi.nlm.nih.gov/38515303/) (stiff-leg deadlift, hamstrings only) | C | no source of its own |
| Single-Leg Romanian Deadlift | `rdl1` | B | [Morin 2025](https://pubmed.ncbi.nlm.nih.gov/40586278/), [Frouin 2024](https://pubmed.ncbi.nlm.nih.gov/38515303/) (stiff-leg deadlift, hamstrings only) | A | [Mo 2023](https://pubmed.ncbi.nlm.nih.gov/38093908/) |
| Single-Leg Press | `presse1` | A | [Kinoshita 2026](https://pubmed.ncbi.nlm.nih.gov/41630124/) | C | no source of its own |
| Sissy Squat | `sissy` | – | none found, training knowledge | B | search result only, link not recorded |
| Reverse Lunge | `ausfallr` | B | from Squat: [Kubo 2019](https://pubmed.ncbi.nlm.nih.gov/31230110/) | C | no source of its own |
| Walking Lunge | `ausfallg` | B | from Squat: [Kubo 2019](https://pubmed.ncbi.nlm.nih.gov/31230110/) | C | no source of its own |
| Lateral Lunge | `ausfalls` | B | from Squat: [Kubo 2019](https://pubmed.ncbi.nlm.nih.gov/31230110/) | C | no source of its own |
| Standing Leg Curl | `beugerst` | B | from Lying Leg Curl: [Maeo 2021](https://pubmed.ncbi.nlm.nih.gov/33009197/) | C | no source of its own |
| Single-Leg Hip Thrust | `thrust1` | B | from Hip Thrust: [Plotkin 2023](https://pubmed.ncbi.nlm.nih.gov/37877099/) | C | no source of its own |
| Single-Leg Glute Bridge | `bridge1` | B | from Hip Thrust: [Plotkin 2023](https://pubmed.ncbi.nlm.nih.gov/37877099/) | C | no source of its own |
| Side-Lying Leg Raise | `seitbein` | C | [Distefano 2009](https://pubmed.ncbi.nlm.nih.gov/19574661/), [Collings 2023](https://pubmed.ncbi.nlm.nih.gov/36918403/) | A | [Review 2020](https://pubmed.ncbi.nlm.nih.gov/33344003/), [Lee 2014](https://pubmed.ncbi.nlm.nih.gov/24560168/), [McBeth 2012](https://pubmed.ncbi.nlm.nih.gov/22488226/) |
| Clamshell | `clam` | C | [Distefano 2009](https://pubmed.ncbi.nlm.nih.gov/19574661/), [McBeth 2012](https://pubmed.ncbi.nlm.nih.gov/22488226/) | A | [McBeth 2012](https://pubmed.ncbi.nlm.nih.gov/22488226/) |
| Banded Side Walk | `bandgang` | C | [Collings 2023](https://pubmed.ncbi.nlm.nih.gov/36918403/) | A | [Review 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC12372021/) |
| Cable Hip Abduction | `abduktk` | A | [Attarieh 2026](https://pubmed.ncbi.nlm.nih.gov/42842490/) | C | no source of its own |
| Cable Hip Adduction | `adduktk` | C | [Serner 2014](https://pubmed.ncbi.nlm.nih.gov/23511698/) (other adduction exercises, elastic band among them) | C | no source of its own |
| Cable Knee Raise | `kniehebk` | C | [Andersson 1997](https://pubmed.ncbi.nlm.nih.gov/9118976/) (leg lifts) | C | no source of its own |
| Outward Knee Raise | `kneiau` | – | none found, training knowledge | C | no source of its own |
| Straight-Leg Raise, Foot Turned Out | `slraussen` | C | [Yamane 2019](https://pubmed.ncbi.nlm.nih.gov/32789254/) | C | no source of its own |
| Heel-to-Shin Slide | `fersezug` | – | none found, training knowledge | C | no source of its own |
| Single-Leg Calf Raise | `wadeein` | B | from Standing Calf Raise: [Kinoshita 2023](https://pubmed.ncbi.nlm.nih.gov/38156065/) | C | no source of its own |
| Machine Calf Raise | `wadem` | B | from Standing Calf Raise: [Kinoshita 2023](https://pubmed.ncbi.nlm.nih.gov/38156065/) | C | no source of its own |
| Calf Press | `wadepr` | B | from Standing Calf Raise: [Kinoshita 2023](https://pubmed.ncbi.nlm.nih.gov/38156065/) | C | no source of its own |
| Bent-Knee Calf Raise | `wadekn` | B | from Seated Calf Raise: [Kinoshita 2023](https://pubmed.ncbi.nlm.nih.gov/38156065/) | C | no source of its own |
| Wall-Sit Calf Raise | `wandwad` | B | from Seated Calf Raise: [Kinoshita 2023](https://pubmed.ncbi.nlm.nih.gov/38156065/) | C | no source of its own |
| Tibialis Raise | `tibwand` | B | [Nunes 2025](https://pubmed.ncbi.nlm.nih.gov/41427667/) (foot lifts on a measuring device) | B | search result only, link not recorded |
| Seated Toe Raise | `tibsitz` | B | [Nunes 2025](https://pubmed.ncbi.nlm.nih.gov/41427667/) (foot lifts on a measuring device) | C | no source of its own |
| Heel Walk | `fersengang` | – | none found, training knowledge | C | no source of its own |

## Shoulders

| Exercise | ID | Muscles | Sources, muscles | Cues | Sources, cues |
|---|---|---|---|---|---|
| Overhead Press | `press` | C | [Coratella 2022](https://pubmed.ncbi.nlm.nih.gov/35936912/) | C | no source of its own |
| Lateral Raise | `seit` | A | [Larsen 2025](https://pubmed.ncbi.nlm.nih.gov/40692697/) | B | search result only, link not recorded |
| Dumbbell Shoulder Press | `khpress` | C | [Saeterbakken 2012](https://pubmed.ncbi.nlm.nih.gov/21877146/) (trunk muscles only) | C | no source of its own |
| Front Raise | `frontheb` | C | [Jakobsen 2012](https://pubmed.ncbi.nlm.nih.gov/22067242/) (the front delt itself was not measured) | C | no source of its own |
| Cable Lateral Raise | `kabelseit` | A | [Larsen 2025](https://pubmed.ncbi.nlm.nih.gov/40692697/) | B | search result only, link not recorded |
| Bent-Over Reverse Fly | `revfly` | C | [Andersen 2008](https://pubmed.ncbi.nlm.nih.gov/18339796/), [Jakobsen 2012](https://pubmed.ncbi.nlm.nih.gov/22067242/) | C | no source of its own |
| Face Pull | `facepull` | C | [Youdas 2021](https://pubmed.ncbi.nlm.nih.gov/32940548/) (high row with straps) | C | no source of its own |
| Cable External Rotation | `aussen` | C | [Reinold 2004](https://pubmed.ncbi.nlm.nih.gov/15296366/), [Alizadehkhaiyat 2015](https://pubmed.ncbi.nlm.nih.gov/26740950/) | A | [Reinold 2004](https://pubmed.ncbi.nlm.nih.gov/15296366/), [Ryan 2018](https://pubmed.ncbi.nlm.nih.gov/28513278/), [Sakita 2015](https://pubmed.ncbi.nlm.nih.gov/25611493/) |
| Band External Rotation | `rotband` | C | from Cable External Rotation: [Reinold 2004](https://pubmed.ncbi.nlm.nih.gov/15296366/) | C | no source of its own |
| Y-T-W Raise | `ytw` | C | [Ekstrom 2003](https://pubmed.ncbi.nlm.nih.gov/12774999/) (overhead arm raise lying face down) | B | search result only, link not recorded |
| Shoulder Press Machine | `pressm` | C | [Coratella 2022](https://pubmed.ncbi.nlm.nih.gov/35936912/) | C | no source of its own |
| Kettlebell Halo | `halo` | – | none found, training knowledge | C | no source of its own |
| Upright Row | `aufrud` | C | [McAllister 2013](https://pubmed.ncbi.nlm.nih.gov/22362088/), [Andersen 2008](https://pubmed.ncbi.nlm.nih.gov/18339796/) | A | [McAllister 2013](https://pubmed.ncbi.nlm.nih.gov/22362088/) |
| Pike Push-up | `pike` | – | none found, training knowledge | B | search result only, link not recorded |
| Incline Y Raise | `yheb` | C | [Ekstrom 2003](https://pubmed.ncbi.nlm.nih.gov/12774999/) (overhead arm raise lying face down) | C | no source of its own |
| Seated Overhead Press | `presssitz` | C | from Overhead Press: [Coratella 2022](https://pubmed.ncbi.nlm.nih.gov/35936912/) | C | no source of its own |
| Standing Dumbbell Press | `khpressst` | C | [Saeterbakken 2012](https://pubmed.ncbi.nlm.nih.gov/21877146/), [Busch 2024](https://pubmed.ncbi.nlm.nih.gov/38432822/) | C | no source of its own |
| Arnold Press | `arnold` | C | from Standing Dumbbell Press: [Busch 2024](https://pubmed.ncbi.nlm.nih.gov/38432822/) | C | no source of its own |
| Cable Front Raise | `fronthebk` | C | from Front Raise: [Jakobsen 2012](https://pubmed.ncbi.nlm.nih.gov/22067242/) | C | no source of its own |
| Reverse Pec Deck | `revbutter` | C | [Franke 2015](https://pubmed.ncbi.nlm.nih.gov/24947920/), [Schoenfeld 2013](https://pubmed.ncbi.nlm.nih.gov/23302754/) | C | no source of its own |
| Cable Reverse Fly | `revkabel` | C | from Reverse Pec Deck: [Franke 2015](https://pubmed.ncbi.nlm.nih.gov/24947920/) | C | no source of its own |
| Side-Lying External Rotation | `aussenl` | C | [Reinold 2004](https://pubmed.ncbi.nlm.nih.gov/15296366/), [Alizadehkhaiyat 2015](https://pubmed.ncbi.nlm.nih.gov/26740950/) | A | [Reinold 2004](https://pubmed.ncbi.nlm.nih.gov/15296366/), [Sakita 2015](https://pubmed.ncbi.nlm.nih.gov/25611493/) |
| Cable Internal Rotation | `innenrot` | C | [Alizadehkhaiyat 2015](https://pubmed.ncbi.nlm.nih.gov/26491615/) | C | no source of its own |
| Cable Upright Row | `aufrudk` | C | from Upright Row: [McAllister 2013](https://pubmed.ncbi.nlm.nih.gov/22362088/) | A | from Upright Row: [McAllister 2013](https://pubmed.ncbi.nlm.nih.gov/22362088/) |
| Elevated Pike Push-up | `pikehoch` | – | none found, training knowledge | B | search result only, link not recorded |
| Wall Handstand Push-up | `hspu` | – | none found, training knowledge | B | search result only, link not recorded |
| Scapular Push-up | `scappush` | C | [Kang 2019](https://pubmed.ncbi.nlm.nih.gov/31584855/), [Decker 1999](https://pubmed.ncbi.nlm.nih.gov/10569366/) | A | [EMG 2016](https://pubmed.ncbi.nlm.nih.gov/26749459/), [Kang 2019](https://pubmed.ncbi.nlm.nih.gov/31584855/) |
| Dumbbell Serratus Punch | `punch` | C | [Decker 1999](https://pubmed.ncbi.nlm.nih.gov/10569366/) | A | [EMG 2016](https://pubmed.ncbi.nlm.nih.gov/26749459/) |
| Wall Slide | `wallslide` | C | [Uysal 2022](https://pubmed.ncbi.nlm.nih.gov/36356616/), [Hardwick 2006](https://pubmed.ncbi.nlm.nih.gov/17193867/) | A | [Uysal 2022](https://pubmed.ncbi.nlm.nih.gov/36356616/), [Hardwick 2006](https://pubmed.ncbi.nlm.nih.gov/17193867/) |

## Arms

| Exercise | ID | Muscles | Sources, muscles | Cues | Sources, cues |
|---|---|---|---|---|---|
| Biceps Curl | `curl` | B | from Incline Dumbbell Curl: [Kobayashi 2026](https://pubmed.ncbi.nlm.nih.gov/42829982/) | C | no source of its own |
| Triceps Pushdown | `triz` | A | [Maeo 2023](https://pubmed.ncbi.nlm.nih.gov/35819335/) | A | [Maeo 2023](https://pubmed.ncbi.nlm.nih.gov/35819335/) |
| Hammer Curl | `hammer` | C | [Coratella 2023](https://pubmed.ncbi.nlm.nih.gov/36976950/) | C | no source of its own |
| Barbell Curl | `lhcurl` | B | from Incline Dumbbell Curl: [Kobayashi 2026](https://pubmed.ncbi.nlm.nih.gov/42829982/) | A | [Schoenfeld 2018](https://pubmed.ncbi.nlm.nih.gov/29533715/) |
| Preacher Curl | `scott` | A | [Kobayashi 2026](https://pubmed.ncbi.nlm.nih.gov/42829982/), [Nunes 2020](https://pubmed.ncbi.nlm.nih.gov/32823490/), [Attarieh 2025](https://pubmed.ncbi.nlm.nih.gov/40082069/) | A | [Training study 2025](https://pubmed.ncbi.nlm.nih.gov/39809454/) |
| EZ-Bar Preacher Curl | `scottsz` | B | from Preacher Curl: [Kobayashi 2026](https://pubmed.ncbi.nlm.nih.gov/42829982/) | C | no source of its own |
| Cable Curl | `kabelcurl` | B | from Bayesian Curl: [Attarieh 2025](https://pubmed.ncbi.nlm.nih.gov/40082069/) | C | no source of its own |
| Cable Hammer Curl | `hammerk` | C | from Hammer Curl: [Coratella 2023](https://pubmed.ncbi.nlm.nih.gov/36976950/) | C | no source of its own |
| Skull Crusher | `skull` | A | [Brandão 2020](https://pubmed.ncbi.nlm.nih.gov/32149887/) | C | no source of its own |
| Overhead Triceps Extension | `ueberkopf` | B | from Overhead Cable Triceps Extension: [Maeo 2023](https://pubmed.ncbi.nlm.nih.gov/35819335/) | A | [Maeo 2023](https://pubmed.ncbi.nlm.nih.gov/35819335/) |
| Overhead Cable Triceps Extension | `trizk` | A | [Maeo 2023](https://pubmed.ncbi.nlm.nih.gov/35819335/) | A | [Maeo 2023](https://pubmed.ncbi.nlm.nih.gov/35819335/) |
| Close-Grip Bench Press | `engbank` | B | from Bench Press: [Lanza 2024](https://pubmed.ncbi.nlm.nih.gov/39593465/), [Brandão 2020](https://pubmed.ncbi.nlm.nih.gov/32149887/) | C | no source of its own |
| Wrist Curl | `unterarm` | B | [Andrushko 2018](https://pubmed.ncbi.nlm.nih.gov/29357520/) (eccentric wrist flexion on a measuring device) | B | search result only, link not recorded |
| Close-Grip Push-up | `liegeeng` | B | from Push-up: [Kikuchi 2017](https://pubmed.ncbi.nlm.nih.gov/29541130/), [Cogley 2005](https://pubmed.ncbi.nlm.nih.gov/16095413/), [Marcolin 2015](https://pubmed.ncbi.nlm.nih.gov/26488636/) (the last two: activity with narrow hands) | A | [Cogley 2005](https://pubmed.ncbi.nlm.nih.gov/16095413/), [Marcolin 2015](https://pubmed.ncbi.nlm.nih.gov/26488636/) |
| Bench Dip | `dipbank` | C | [McKenzie 2022](https://pubmed.ncbi.nlm.nih.gov/36293792/) | A | [McKenzie 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9603242/) |
| Incline Dumbbell Curl | `schraegcurl` | A | [Kobayashi 2026](https://pubmed.ncbi.nlm.nih.gov/42829982/) | A | [Training study 2025](https://pubmed.ncbi.nlm.nih.gov/39809454/) |
| EZ-Bar Curl | `szcurl` | B | from Incline Dumbbell Curl: [Kobayashi 2026](https://pubmed.ncbi.nlm.nih.gov/42829982/) | C | no source of its own |
| Concentration Curl | `konz` | B | from Preacher Curl: [Kobayashi 2026](https://pubmed.ncbi.nlm.nih.gov/42829982/) | C | no source of its own |
| Spider Curl | `spider` | B | from Preacher Curl: [Kobayashi 2026](https://pubmed.ncbi.nlm.nih.gov/42829982/) | C | no source of its own |
| Cross-Body Hammer Curl | `hammerx` | C | from Hammer Curl: [Coratella 2023](https://pubmed.ncbi.nlm.nih.gov/36976950/) | C | no source of its own |
| Machine Preacher Curl | `scottm` | B | from Preacher Curl: [Kobayashi 2026](https://pubmed.ncbi.nlm.nih.gov/42829982/) | C | no source of its own |
| Bayesian Curl | `bayes` | A | [Attarieh 2025](https://pubmed.ncbi.nlm.nih.gov/40082069/) | C | no source of its own |
| Reverse Barbell Curl | `obcurl` | C | [Coratella 2023](https://pubmed.ncbi.nlm.nih.gov/36976950/) | C | no source of its own |
| Zottman Curl | `zottman` | – | none found, training knowledge | B | search result only, link not recorded |
| Reverse Wrist Curl | `unterob` | – | none found, training knowledge | B | search result only, link not recorded |
| Behind-the-Back Wrist Curl | `unterhr` | B | [Andrushko 2018](https://pubmed.ncbi.nlm.nih.gov/29357520/) (eccentric wrist flexion on a measuring device) | C | no source of its own |
| Wrist Roller | `wickler` | – | none found, training knowledge | B | search result only, link not recorded |
| Dumbbell Skullcrusher | `skullkh` | B | from Skull Crusher: [Brandão 2020](https://pubmed.ncbi.nlm.nih.gov/32149887/) | C | no source of its own |
| Rope Triceps Pushdown | `trizseil` | B | from Triceps Pushdown: [Maeo 2023](https://pubmed.ncbi.nlm.nih.gov/35819335/) | C | no source of its own |
| Single-Arm Triceps Pushdown | `triz1` | B | from Triceps Pushdown: [Maeo 2023](https://pubmed.ncbi.nlm.nih.gov/35819335/) | C | no source of its own |
| Triceps Kickback | `kickback` | C | [Serbest 2026](https://pubmed.ncbi.nlm.nih.gov/41222890/) | C | no source of its own |

## Core

| Exercise | ID | Muscles | Sources, muscles | Cues | Sources, cues |
|---|---|---|---|---|---|
| Plank | `plank` | C | [Ekstrom 2007](https://pubmed.ncbi.nlm.nih.gov/18560185/), [Schoenfeld 2014](https://pubmed.ncbi.nlm.nih.gov/25325773/) | A | [Cortell-Tormo 2017](https://pubmed.ncbi.nlm.nih.gov/27787465/), [Schoenfeld 2014](https://pubmed.ncbi.nlm.nih.gov/25325773/) |
| Hanging Leg Raise | `beinheb` | C | from Hanging Knee Raise: [Escamilla 2006](https://pubmed.ncbi.nlm.nih.gov/16649890/), [Andersson 1997](https://pubmed.ncbi.nlm.nih.gov/9118976/) (Andersson: leg lifts) | B | search result only, link not recorded |
| Crunch | `crunch` | C | [Escamilla 2006](https://pubmed.ncbi.nlm.nih.gov/16494072/), [Escamilla 2006](https://pubmed.ncbi.nlm.nih.gov/16649890/) | C | no source of its own |
| Cross-Body Crunch | `crossc` | C | [Juker 1998](https://pubmed.ncbi.nlm.nih.gov/9502361/) | C | no source of its own |
| Decline Sit-up | `situp` | C | [Sullivan 2015](https://pubmed.ncbi.nlm.nih.gov/25970493/), [Escamilla 2006](https://pubmed.ncbi.nlm.nih.gov/16494072/) (sit-up on the floor) | A | [Sullivan 2015](https://pubmed.ncbi.nlm.nih.gov/25970493/) |
| Decline Crunch | `negcrunch` | C | from Crunch: [Escamilla 2006](https://pubmed.ncbi.nlm.nih.gov/16494072/) | C | no source of its own |
| Crunch Machine | `crunchm` | C | [Sundstrup 2012](https://pubmed.ncbi.nlm.nih.gov/22893857/) | C | no source of its own |
| Cable Crunch | `kabelcr` | C | from Crunch and Crunch Machine: [Escamilla 2006](https://pubmed.ncbi.nlm.nih.gov/16494072/), [Sundstrup 2012](https://pubmed.ncbi.nlm.nih.gov/22893857/) | C | no source of its own |
| Side Plank | `seitst` | C | [Ekstrom 2007](https://pubmed.ncbi.nlm.nih.gov/18560185/), [Nam 2025](https://pubmed.ncbi.nlm.nih.gov/41139328/) | C | no source of its own |
| Hollow Hold | `hollow` | – | none found, training knowledge | C | no source of its own |
| Ab Wheel | `abwheel` | C | [Escamilla 2006](https://pubmed.ncbi.nlm.nih.gov/16649890/) | C | no source of its own |
| Pallof Press | `pallof` | – | none found, training knowledge | C | no source of its own |
| L-Sit | `lsit` | – | none found, training knowledge | C | no source of its own |
| Farmer’s Walk | `farmer` | C | [Ellestad 2024](https://pubmed.ncbi.nlm.nih.gov/38665162/), [McGill 2009](https://pubmed.ncbi.nlm.nih.gov/19528856/) | C | no source of its own |
| Hanging Knee Raise | `kniehang` | C | [Escamilla 2006](https://pubmed.ncbi.nlm.nih.gov/16649890/) | C | no source of its own |
| Toes to Bar | `toesbar` | C | from Hanging Knee Raise: [Escamilla 2006](https://pubmed.ncbi.nlm.nih.gov/16649890/) | C | no source of its own |
| Stability Ball Crunch | `crunchball` | C | [Sternlicht 2007](https://pubmed.ncbi.nlm.nih.gov/17530978/), [Sundstrup 2012](https://pubmed.ncbi.nlm.nih.gov/22893857/) | A | [Sternlicht 2007](https://pubmed.ncbi.nlm.nih.gov/17530978/) |
| Bicycle Crunch | `bicycle` | C | [Olson 2008](https://pubmed.ncbi.nlm.nih.gov/18212709/) (crunch with the elbow to the opposite knee) | C | no source of its own |
| Reverse Crunch | `revcrunch` | C | [Escamilla 2006](https://pubmed.ncbi.nlm.nih.gov/16649890/) | B | search result only, link not recorded |
| Copenhagen Plank | `copen` | C | [Serner 2014](https://pubmed.ncbi.nlm.nih.gov/23511698/), [Schaber 2021](https://pubmed.ncbi.nlm.nih.gov/34631242/) | A | [Review 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8486394/), [Quintana-Cepedal 2025](https://pubmed.ncbi.nlm.nih.gov/40827942/) |
| Hollow Rock | `hollowrock` | – | none found, training knowledge | C | no source of its own |
| Russian Twist | `russian` | – | none found, training knowledge | C | no source of its own |
| Cable Woodchop | `holzh` | – | none found, training knowledge | C | no source of its own |
| Suitcase Carry | `koffer` | C | [Ellestad 2024](https://pubmed.ncbi.nlm.nih.gov/38665162/), [Graber 2021](https://pubmed.ncbi.nlm.nih.gov/34051700/), [McGill 2009](https://pubmed.ncbi.nlm.nih.gov/19528856/) | C | no source of its own |

## Mobility

| Exercise | ID | Muscles | Sources, muscles | Cues | Sources, cues |
|---|---|---|---|---|---|
| Dead Hang | `hang` | – | none found, training knowledge | C | no source of its own |
| Deep Squat Hold | `hocke` | S | stretch, does not count as a set | C | no source of its own |
| Hip Flexor Stretch | `hueft` | S | stretch, does not count as a set | B | search result only, link not recorded |
| Single-Arm Dead Hang | `hang1` | – | none found, training knowledge | C | no source of its own |
| Forward Fold Hold | `vorbeuge` | S | stretch, does not count as a set | C | no source of its own |
| Jefferson Curl | `jeff` | C | [Yona 2026](https://pubmed.ncbi.nlm.nih.gov/42974576/) | A | [Yona 2026](https://pubmed.ncbi.nlm.nih.gov/42974576/) |
| Pigeon | `taube` | S | stretch, does not count as a set | B | search result only, link not recorded |
| Couch Stretch | `couch` | S | stretch, does not count as a set | C | no source of its own |
| Frog Stretch | `frosch` | S | stretch, does not count as a set | C | no source of its own |
| Seated Straddle | `pancake` | S | stretch, does not count as a set | C | no source of its own |
| Front Split | `spagat` | S | stretch, does not count as a set | C | no source of its own |
| Doorway Chest Stretch | `brustd` | S | stretch, does not count as a set | C | no source of its own |
| Bridge | `bruecke` | S | stretch, does not count as a set | C | no source of its own |
| Calf Stretch | `waded` | S | stretch, does not count as a set | C | no source of its own |
| Seated Forward Fold | `vorbsitz` | S | stretch, does not count as a set | C | no source of its own |
| Figure-Four Stretch | `taubrueck` | S | stretch, does not count as a set | B | search result only, link not recorded |
| Bent-Knee Calf Stretch | `wadedso` | S | stretch, does not count as a set | C | no source of its own |

## Athletics

| Exercise | ID | Muscles | Sources, muscles | Cues | Sources, cues |
|---|---|---|---|---|---|
| Box Jump | `box` | B | [Monti 2020](https://pubmed.ncbi.nlm.nih.gov/32848873/) (bouncing on a sled, quadriceps only) | A | [Study 2022](https://pubmed.ncbi.nlm.nih.gov/32187147/), [Wernli 2016](https://pubmed.ncbi.nlm.nih.gov/26813751/) |
| Standing Long Jump | `weit` | B | [Monti 2020](https://pubmed.ncbi.nlm.nih.gov/32848873/) (bouncing on a sled, quadriceps only) | B | [Wernli 2016](https://pubmed.ncbi.nlm.nih.gov/26813751/) (landing only, the rest from search results) |
| Vertical Jump | `vert` | B | [Monti 2020](https://pubmed.ncbi.nlm.nih.gov/32848873/) (bouncing on a sled, quadriceps only) | B | [Wernli 2016](https://pubmed.ncbi.nlm.nih.gov/26813751/) (landing only, the rest from search results) |
| Kettlebell Swing | `swing` | C | [Del Monte 2020](https://pubmed.ncbi.nlm.nih.gov/28930870/), [Andersen 2016](https://pubmed.ncbi.nlm.nih.gov/26473519/), [Zebis 2013](https://pubmed.ncbi.nlm.nih.gov/22736206/) | A | [Murphy 2025](https://pubmed.ncbi.nlm.nih.gov/39758692/) |
| Power Clean | `clean` | C | [Santos 2021](https://pubmed.ncbi.nlm.nih.gov/33803182/), [Nagao 2021](https://pubmed.ncbi.nlm.nih.gov/31453932/) | C | no source of its own |
| Push Press | `pushp` | – | none found, training knowledge | B | search result only, link not recorded |
| Medicine Ball Slam | `slam` | – | none found, training knowledge | C | no source of its own |
| Seated Box Jump | `boxsitz` | B | [Monti 2020](https://pubmed.ncbi.nlm.nih.gov/32848873/) (bouncing on a sled, quadriceps only) | C | no source of its own |
| Single-Leg Box Jump | `box1` | B | [Monti 2020](https://pubmed.ncbi.nlm.nih.gov/32848873/) (bouncing on a sled, quadriceps only) | C | no source of its own |
| Single-Arm Kettlebell Swing | `swing1` | C | [Andersen 2016](https://pubmed.ncbi.nlm.nih.gov/26473519/) | C | no source of its own |
| American Kettlebell Swing | `swingus` | C | [Andersen 2019](https://pubmed.ncbi.nlm.nih.gov/30911671/) | A | [Murphy 2025](https://pubmed.ncbi.nlm.nih.gov/39758692/) |
| Hang Clean | `cleanh` | C | [Geisler 2023](https://pubmed.ncbi.nlm.nih.gov/38045750/) | B | search result only, link not recorded |
| Push Jerk | `jerk` | – | none found, training knowledge | B | search result only, link not recorded |
| Side Medicine Ball Slam | `slams` | – | none found, training knowledge | C | no source of its own |
| Rotational Medicine Ball Throw | `rotwurf` | C | [Ikeda 2009](https://pubmed.ncbi.nlm.nih.gov/19826303/) | C | no source of its own |

## Cardio

| Exercise | ID | Muscles | Sources, muscles | Cues | Sources, cues |
|---|---|---|---|---|---|
| Running | `lauf` | C | [Andersson 1997](https://pubmed.ncbi.nlm.nih.gov/9401589/) (hip flexors only) | A | [Figueiredo 2025](https://pubmed.ncbi.nlm.nih.gov/40964543/), [Anderson 2022](https://pubmed.ncbi.nlm.nih.gov/36057913/) |
| Cycling | `rad` | A | [Naruse 2023](https://pubmed.ncbi.nlm.nih.gov/37606179/), [Ema 2016](https://pubmed.ncbi.nlm.nih.gov/26148051/) | A | [Bini 2011](https://pubmed.ncbi.nlm.nih.gov/21615188/) |
| Rowing Machine | `ruderg` | C | [Gerževič 2011](https://pubmed.ncbi.nlm.nih.gov/21747297/) | B | search result only, link not recorded |
| Elliptical | `cross` | C | [Paquette 2015](https://pubmed.ncbi.nlm.nih.gov/25268277/), [Moreside 2012](https://pubmed.ncbi.nlm.nih.gov/22534321/) | C | no source of its own |
| Walking | `gehen` | B | [Ozaki 2019](https://pubmed.ncbi.nlm.nih.gov/31827357/) (older adults, thigh only) | C | no source of its own |
| Swimming | `schwimm` | – | none found, training knowledge | C | no source of its own |
