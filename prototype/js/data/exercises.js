/* t = type: wr weight×reps · bw body weight±load×reps · iso hold±load · jump height×reps · cardio time+distance
 z = target range · st = weight step */
export const EXERCISES = [
  {
    id: 'bank',
    n: 'Bankdrücken',
    g: 'Brust',
    t: 'wr',
    z: [6, 8],
    st: 2.5,
    tips: [
      'Schulterblätter nach hinten unten ziehen und dort halten',
      'Höchstens etwa 1,5-mal schulterbreit greifen',
      'Stange zur unteren Brust führen, Ellbogen etwa 45 bis 70 Grad vom Körper weg',
      'Füße fest am Boden, Gesäß bleibt auf der Bank',
    ],
    v: ['Mit Pause auf der Brust'],
  },
  {
    id: 'knie',
    n: 'Kniebeuge',
    g: 'Beine',
    t: 'wr',
    z: [5, 8],
    st: 2.5,
    tips: [
      'Vor dem Absenken tief einatmen und Rumpf anspannen',
      'Ganzer Fuß bleibt am Boden, Zehen etwas nach außen, Knie folgen ihnen',
      'Knie dürfen über die Zehen hinaus nach vorn',
      'So tief, wie du die Position stabil halten kannst',
    ],
    v: ['Pausenkniebeuge', 'Fersen erhöht'],
  },
  {
    id: 'kreuz',
    n: 'Kreuzheben',
    g: 'Rücken',
    t: 'wr',
    z: [3, 5],
    st: 5,
    tips: [
      'Stange startet über der Mitte des Fußes',
      'Einatmen, Rumpf anspannen und Spannung aufbauen, bevor die Stange den Boden verlässt',
      'Boden wegdrücken, Stange nah am Körper führen',
      'Rückenhaltung vom Start beibehalten, unter Last nicht weiter einrunden',
    ],
    v: [],
  },
  {
    id: 'rdl',
    n: 'Rumänisches Kreuzheben',
    g: 'Beine',
    t: 'wr',
    z: [8, 10],
    st: 2.5,
    tips: [
      'Hüfte nach hinten schieben, Knie leicht gebeugt lassen',
      'Gewicht dicht an den Beinen führen',
      'Absenken, bis die Beinrückseite deutlich zieht, nicht bis zum Boden erzwingen',
      'Rücken bleibt stabil, die Bewegung kommt aus der Hüfte',
    ],
    v: [],
  },
  {
    id: 'press',
    n: 'Schulterdrücken',
    g: 'Schultern',
    t: 'wr',
    z: [6, 10],
    st: 2.5,
    tips: [
      'Etwas weiter als schulterbreit greifen, Unterarme senkrecht',
      'Gesäß und Bauch anspannen, kein Hohlkreuz',
      'Kopf kurz zurück, damit die Stange senkrecht steigt',
      'Oben Arme strecken, Stange über der Mitte des Fußes',
    ],
    v: [],
  },
  {
    id: 'seit',
    n: 'Seitheben',
    g: 'Schultern',
    t: 'wr',
    uni: 1,
    z: [10, 15],
    st: 1,
    tips: [
      'Arme leicht gebeugt, seitlich und etwas nach vorn anheben',
      'Bis etwa Schulterhöhe heben, Schultern nicht hochziehen',
      'Langsam ablassen, nicht schwingen',
    ],
    v: ['Einarmig'],
  },
  {
    id: 'rudern',
    n: 'Langhantelrudern',
    g: 'Rücken',
    t: 'wr',
    z: [8, 10],
    st: 2.5,
    tips: [
      'Hüfte beugen, Rumpf anspannen, Rücken stabil halten',
      'Stange zum Bauch ziehen, Ellbogen nach hinten führen',
      'Oberkörper bleibt während des Satzes ruhig',
      'Belastet den unteren Rücken stark, sonst brustgestützt rudern',
    ],
    v: [],
  },
  {
    id: 'khr',
    n: 'Kurzhantelrudern einarmig',
    g: 'Rücken',
    t: 'wr',
    uni: 1,
    z: [8, 12],
    st: 2,
    tips: [
      'Mit Hand und Knie auf der Bank abstützen, Rücken gerade',
      'Schulter unten bewusst nach vorn dehnen lassen',
      'Ellbogen Richtung Hüfte ziehen, Oberkörper nicht mitdrehen',
      'Gewicht einer Hantel eintragen',
    ],
    v: ['Auf der Bank abgestützt'],
  },
  {
    id: 'klimm',
    n: 'Klimmzug',
    g: 'Rücken',
    t: 'bw',
    z: [5, 8],
    st: 2.5,
    tips: [
      'Etwas weiter als schulterbreit greifen, nicht sehr breit, aus dem kontrollierten Hang starten',
      'Erst Schulterblätter nach unten, dann ziehen',
      'Kinn über die Stange, ohne zu schwingen, dann langsam ganz ablassen',
      'Unterstützung als Minus-Gewicht eintragen',
    ],
    v: [],
  },
  {
    id: 'latzug',
    n: 'Latzug',
    g: 'Rücken',
    t: 'wr',
    z: [8, 12],
    st: 5,
    tips: [
      'Oberschenkel fest unter das Polster, Brust aufrichten',
      'Stange vor dem Kopf zur oberen Brust ziehen, nicht in den Nacken',
      'Oben Arme ganz strecken lassen',
      'Griffbreite nach Gefühl wählen, nicht mit Schwung zurücklehnen',
    ],
    v: [],
  },
  {
    id: 'dip',
    n: 'Dips',
    g: 'Brust',
    t: 'bw',
    z: [6, 10],
    st: 2.5,
    tips: [
      'Mit gestreckten Armen stützen, Schultern unten halten',
      'Oberkörper leicht nach vorn neigen',
      'Nur so tief, wie die Schulter schmerzfrei bleibt, Oberarme höchstens etwa waagerecht',
    ],
    v: [],
  },
  {
    id: 'bss',
    n: 'Bulgarian Split Squat',
    g: 'Beine',
    t: 'wr',
    uni: 1,
    z: [8, 12],
    st: 2,
    tips: [
      'Hinterer Fuß auf der Bank, vorderer Fuß bleibt ganz am Boden',
      'Gerade nach unten senken, Knie folgt den Zehen',
      'Größerer Schritt und leicht vorgeneigter Oberkörper fordern das Gesäß mehr',
      'Gewicht einer Hantel eintragen',
    ],
    v: ['Vorderer Fuß erhöht'],
  },
  {
    id: 'presse',
    n: 'Beinpresse',
    g: 'Beine',
    t: 'wr',
    z: [8, 12],
    st: 10,
    tips: [
      'Füße etwa schulterbreit mittig auf die Platte, Fersen bleiben liegen',
      'So tief, wie das Becken am Polster bleibt',
      'Knie folgen den Zehen, oben nicht hart durchstrecken',
    ],
    v: ['Füße hoch oder tief'],
  },
  {
    id: 'curl',
    n: 'Bizepscurl',
    g: 'Arme',
    t: 'wr',
    uni: 1,
    z: [8, 12],
    st: 1,
    tips: [
      'Ellbogen bleiben neben dem Körper, Handflächen drehen nach oben',
      'Unten Arme ganz strecken',
      'Langsam ablassen, nicht aus dem Rücken schwingen',
      'Gewicht einer Hantel eintragen',
    ],
    v: [],
  },
  {
    id: 'triz',
    n: 'Trizepsdrücken am Kabel',
    g: 'Arme',
    t: 'wr',
    z: [10, 15],
    st: 2.5,
    tips: [
      'Ellbogen am Körper, Oberarme bleiben ruhig',
      'Unten Arme ganz strecken',
      'Langsam zurück, bis die Unterarme über waagerecht stehen',
      'Für den langen Kopf zusätzlich über Kopf trainieren',
    ],
    v: [],
  },
  {
    id: 'hang',
    n: 'Dead Hang',
    g: 'Mobilität',
    t: 'iso',
    z: [30, 60],
    st: 2.5,
    tips: [
      'Etwa schulterbreit greifen, Daumen um die Stange',
      'Schultern dürfen sich kontrolliert dehnen, ohne Schmerz',
      'Ruhig weiteratmen, nicht pendeln',
      'Zusatzlast mit Plus, Unterstützung mit Minus',
    ],
    v: [],
  },
  {
    id: 'hocke',
    n: 'Tiefe Hocke halten',
    g: 'Mobilität',
    t: 'iso',
    z: [45, 90],
    st: 2.5,
    tips: [
      'Füße etwa schulterbreit, Fersen bleiben am Boden',
      'Brust aufrichten, Knie sanft nach außen',
      'Heben die Fersen ab, etwas Flaches unterlegen oder festhalten',
    ],
    v: ['Mit Gewicht vor der Brust', 'Fersen erhöht'],
  },
  {
    id: 'hueft',
    n: 'Hüftbeuger-Dehnung',
    g: 'Mobilität',
    t: 'iso',
    uni: 1,
    z: [30, 60],
    st: 2.5,
    tips: [
      'Halb knien, hinteres Knie weich lagern',
      'Becken aufrichten und Gesäß der hinteren Seite anspannen',
      'Erst dann das Becken nach vorn schieben, nicht ins Hohlkreuz fallen',
    ],
    v: ['Mit Zusatzgewicht'],
  },
  {
    id: 'plank',
    n: 'Plank',
    g: 'Rumpf',
    t: 'iso',
    z: [30, 60],
    st: 2.5,
    tips: [
      'Ellbogen unter den Schultern, Körper in einer Linie',
      'Becken leicht nach hinten kippen, Gesäß und Bauch fest anspannen',
      'Weiteratmen, beenden, wenn die Hüfte absinkt',
      'Mehr Spannung zählt mehr als längeres Halten, schwerer: Ellbogen weiter vorn',
    ],
    v: ['Mit Zusatzgewicht'],
  },
  {
    id: 'box',
    n: 'Box Jump',
    g: 'Athletik',
    t: 'jump',
    z: [3, 5],
    st: 5,
    tips: [
      'Arme zurückschwingen, dann explosiv abspringen',
      'Mit ganzem Fuß leise und weich landen, Knie und Hüfte gebeugt',
      'Knie fallen bei der Landung nicht nach innen',
      'Heruntersteigen, volle Pausen, die Box muss nicht hoch sein',
    ],
    v: [],
  },
  {
    id: 'lauf',
    n: 'Laufen',
    g: 'Cardio',
    t: 'cardio',
    z: [20, 40],
    st: 1,
    tips: [
      'Locker heißt: Du kannst dich noch unterhalten',
      'Aufrecht mit leichter Vorlage, Schultern locker',
      'Fuß setzt nah unter dem Körper auf, lieber kürzere und schnellere Schritte',
      'Umfang langsam steigern',
    ],
    v: ['Laufband', 'Intervalle'],
  },
];
/* EXTRA(id, name, group, type, target range, weight step, {options}, cues, variations)
 part = only part of the body weight is moved, hence no estimated 1RM
 teile = three movements in a row in one set, each with its own reps (r, rT, rW) and its own image */
export const EXTRA = (id, n, g, t, z, st, o, tips, v) => EXERCISES.push({ id, n, g, t, z, st, ...o, tips, v });
// Chest
EXTRA(
  'schraeg',
  'Schrägbankdrücken',
  'Brust',
  'wr',
  [6, 10],
  2.5,
  {},
  [
    'Bank auf etwa 30 Grad stellen, steiler arbeitet mehr die Schulter',
    'Schulterblätter nach hinten unten ziehen',
    'Stange zur oberen Brust führen, Unterarme senkrecht',
  ],
  ['Multipresse'],
);
EXTRA(
  'khbank',
  'Kurzhantelbankdrücken',
  'Brust',
  'wr',
  [8, 12],
  2,
  {},
  [
    'Schulterblätter nach hinten unten ziehen',
    'Hanteln neben die Brust senken, Unterarme bleiben senkrecht',
    'Ellbogen schräg zum Körper, nicht weit abspreizen',
    'Gewicht einer Hantel eintragen',
  ],
  ['Neutraler Griff', 'Einarmig'],
);
EXTRA(
  'khschraeg',
  'Kurzhantel-Schrägbankdrücken',
  'Brust',
  'wr',
  [8, 12],
  2,
  {},
  [
    'Bank auf etwa 30 Grad stellen',
    'Schulterblätter bleiben hinten unten',
    'Neben die obere Brust senken, Unterarme senkrecht',
    'Gewicht einer Hantel eintragen',
  ],
  ['Flacherer Winkel', 'Neutraler Griff'],
);
EXTRA(
  'brustm',
  'Brustpresse',
  'Brust',
  'wr',
  [8, 12],
  5,
  {},
  [
    'Sitz so einstellen, dass die Griffe auf Höhe der mittleren Brust sind',
    'Schulterblätter hinten, Rücken bleibt am Polster',
    'Kontrolliert zurück, bis die Brust gedehnt ist',
  ],
  [],
);
EXTRA(
  'kabelfly',
  'Butterfly am Kabel',
  'Brust',
  'wr',
  [10, 15],
  2.5,
  {},
  [
    'Rollen etwa auf Schulterhöhe, einen Schritt nach vorn stehen',
    'Ellbogen leicht gebeugt und im gleichen Winkel lassen',
    'Arme öffnen, bis die Brust gedehnt ist, dann Hände vor der Brust zusammenführen',
  ],
  [],
);
EXTRA(
  'butterfly',
  'Butterfly',
  'Brust',
  'wr',
  [10, 15],
  5,
  {},
  [
    'Sitz so einstellen, dass die Hände auf Brusthöhe sind',
    'Dehnung kontrolliert, ohne Schulterschmerz',
    'Vorn kurz zusammendrücken, langsam zurück',
  ],
  ['Einarmig'],
);
EXTRA(
  'schraegm',
  'Schrägbrustpresse',
  'Brust',
  'wr',
  [8, 12],
  5,
  {},
  [
    'Griffe auf Höhe der oberen Brust einstellen',
    'Schulterblätter bleiben hinten am Polster',
    'Kontrolliert zurück in die Dehnung',
  ],
  ['Einarmig', 'Mit Scheiben beladen'],
);
EXTRA(
  'brustiso',
  'Brustpresse mit getrennten Armen',
  'Brust',
  'wr',
  [8, 12],
  5,
  {},
  [
    'Griffe auf Höhe der mittleren Brust einstellen',
    'Beide Seiten gleich weit drücken, Oberkörper dreht nicht mit',
    'Kontrolliert zurück in die Dehnung',
    'Gewicht beider Seiten zusammen eintragen',
  ],
  ['Abwechselnd', 'Beide zugleich'],
);
EXTRA(
  'schraegfly',
  'Butterfly auf der Schrägbank',
  'Brust',
  'wr',
  [10, 15],
  1,
  {},
  [
    'Bank auf etwa 30 Grad stellen',
    'Ellbogen leicht gebeugt und im gleichen Winkel lassen',
    'Nur so tief, wie die Schulter schmerzfrei bleibt',
    'Gewicht einer Hantel eintragen',
  ],
  [],
);
EXTRA(
  'dipm',
  'Dips an der Maschine',
  'Brust',
  'wr',
  [8, 12],
  5,
  {},
  [
    'Schultern unten halten, Rücken am Polster',
    'Arme unten fast strecken',
    'Langsam zurück, Oberarme höchstens etwa waagerecht',
  ],
  ['Enger Griff', 'Weiter Griff'],
);
EXTRA(
  'liege',
  'Liegestütz',
  'Brust',
  'bw',
  [10, 20],
  2.5,
  { part: 1 },
  [
    'Hände etwas weiter als schulterbreit',
    'Körper bleibt von Kopf bis Ferse eine gerade Linie',
    'Ellbogen etwa 45 Grad zum Körper',
    'Brust bis kurz vor den Boden senken, oben den Boden wegdrücken',
  ],
  [],
);
EXTRA(
  'liegegr',
  'Liegestütz auf Griffen',
  'Brust',
  'bw',
  [8, 15],
  2.5,
  { part: 1, al: 'Push-up Bars Handles Parallettes Liegestützgriffe' },
  [
    'Handgelenke gerade, Griffe fest umfassen',
    'Brust tiefer als die Hände absenken, nur so weit die Schultern es mitmachen',
    'Körper bleibt eine gerade Linie',
  ],
  ['Griffe eng', 'Füße erhöht'],
);
// Back
EXTRA(
  'chin',
  'Klimmzug im Untergriff',
  'Rücken',
  'bw',
  [5, 8],
  2.5,
  {},
  [
    'Schulterbreit greifen, Handflächen zu dir, bei Schulterschmerz lieber neutral greifen',
    'Aus dem kontrollierten Hang Schulterblätter zuerst nach unten ziehen',
    'Kinn über die Stange, dann langsam ganz ablassen',
    'Unterstützung als Minus-Gewicht eintragen',
  ],
  ['Eng', 'Mit Pause oben'],
);
EXTRA(
  'invrow',
  'Rudern im Hang',
  'Rücken',
  'bw',
  [8, 15],
  2.5,
  { part: 1 },
  [
    'Körper von Kopf bis Ferse gestreckt halten, Gesäß anspannen',
    'Brust zur Stange ziehen, Schulterblätter zusammen',
    'Unten Arme ganz strecken',
    'Aufrechter wird es leichter',
  ],
  [],
);
EXTRA(
  'klimmband',
  'Klimmzug mit Band',
  'Rücken',
  'bw',
  [5, 10],
  2.5,
  { part: 1 },
  [
    'Band sicher unter Fuß oder Knie legen, dickeres Band hilft mehr',
    'Aus dem kontrollierten Hang starten, Schulterblätter zuerst nach unten',
    'Langsam ablassen, nicht vom Band hochfedern lassen',
  ],
  ['Dünneres Band', 'Untergriff'],
);
EXTRA(
  'latm',
  'Latzug an der Maschine',
  'Rücken',
  'wr',
  [8, 12],
  5,
  {},
  [
    'Oberschenkel fest unter das Polster',
    'Griffe neben die Schultern ziehen, Ellbogen nach unten',
    'Oben Arme ganz strecken lassen',
  ],
  ['Einarmig', 'Untergriff'],
);
EXTRA(
  'latein',
  'Latzug einarmig',
  'Rücken',
  'wr',
  [8, 12],
  2.5,
  { uni: 1 },
  [
    'Oben Schulter und Arm lang werden lassen',
    'Ellbogen zur Hüfte ziehen',
    'Oberkörper nicht zur Seite kippen oder drehen',
  ],
  ['Kniend', 'Neutraler Griff'],
);
EXTRA(
  'ruderm',
  'Rudern an der Maschine',
  'Rücken',
  'wr',
  [8, 12],
  5,
  {},
  [
    'Brust bleibt am Polster, Griffe mit gestreckten Armen erreichen',
    'Ellbogen nach hinten führen, kurz halten',
    'Vorn die Schulterblätter kontrolliert auseinandergleiten lassen',
  ],
  ['Einarmig', 'Weiter Griff'],
);
EXTRA(
  'kabelrud',
  'Kabelrudern sitzend',
  'Rücken',
  'wr',
  [8, 12],
  5,
  {},
  [
    'Knie leicht gebeugt, Oberkörper bleibt aufrecht',
    'Griff zum Bauch ziehen, Ellbogen nah am Körper',
    'Vorn Arme und Schulterblätter lang werden lassen, nicht mit dem Rücken schwingen',
  ],
  ['Enger Griff'],
);
EXTRA(
  'tbar',
  'T-Bar-Rudern',
  'Rücken',
  'wr',
  [8, 12],
  5,
  {},
  [
    'Hüfte beugen, Rumpf anspannen, Rücken stabil halten',
    'Griff zum Bauch ziehen, Ellbogen nach hinten',
    'Oberkörper nicht mit hochreißen',
  ],
  ['Enger Griff'],
);
EXTRA(
  'brustrud',
  'Brustgestütztes Rudern',
  'Rücken',
  'wr',
  [8, 12],
  2,
  {},
  [
    'Brust bleibt am Polster, das entlastet den unteren Rücken',
    'Ellbogen nach hinten führen, kurz halten',
    'Unten Arme und Schulterblätter lang werden lassen',
    'Gewicht einer Hantel eintragen',
  ],
  ['Weiter Griff'],
);
EXTRA(
  'latdr',
  'Latdrücken gestreckt',
  'Rücken',
  'wr',
  [10, 15],
  2.5,
  {},
  [
    'Leicht vorbeugen, Arme fast gestreckt lassen',
    'Aus der Schulter in einem Bogen bis zu den Oberschenkeln ziehen',
    'Oben in die Dehnung gehen, Rippen nicht hochdrücken',
  ],
  ['Mit Seil', 'Einarmig'],
);
EXTRA(
  'shrug',
  'Schulterheben',
  'Rücken',
  'wr',
  [8, 15],
  5,
  {},
  [
    'Etwas weiter greifen, sodass die Arme leicht abgespreizt sind',
    'Schultern gerade nach oben ziehen, nicht kreisen',
    'Oben kurz halten, langsam ganz ablassen',
  ],
  ['Trap Bar'],
);
EXTRA(
  'hyper',
  'Rückenstrecker',
  'Rücken',
  'bw',
  [10, 15],
  2.5,
  { part: 1 },
  [
    'Polster knapp unter den Hüftknochen, damit die Hüfte frei beugt',
    'Bis zur geraden Linie heben, nicht überstrecken',
    'Oben Gesäß anspannen, langsam ablassen',
  ],
  ['Einbeinig'],
);
// Legs
EXTRA(
  'front',
  'Frontkniebeuge',
  'Beine',
  'wr',
  [5, 8],
  2.5,
  {},
  [
    'Stange liegt auf den vorderen Schultern, Ellbogen hoch halten',
    'Oberkörper bleibt möglichst aufrecht',
    'Knie dürfen über die Zehen nach vorn, Fersen bleiben am Boden',
  ],
  ['Verschränkte Arme', 'Mit Zughilfen'],
);
EXTRA(
  'goblet',
  'Goblet Squat',
  'Beine',
  'wr',
  [8, 15],
  2,
  {},
  [
    'Gewicht nah an der Brust halten: Kettlebell seitlich am Griff, Kurzhantel mit beiden Handflächen unter dem oberen Ende',
    'Zwischen die Knie absenken, Ellbogen innen an den Knien vorbei',
    'Ganzer Fuß bleibt am Boden, Brust aufrecht',
  ],
  ['Mit Pause unten', 'Fersen erhöht'],
);
EXTRA(
  'hack',
  'Hackenschmidt-Kniebeuge',
  'Beine',
  'wr',
  [8, 12],
  5,
  {},
  [
    'Füße mittig auf der Platte, Fersen bleiben liegen',
    'Rücken und Becken bleiben am Polster',
    'Kontrolliert tief gehen, Knie folgen den Zehen',
  ],
  ['Enger Stand', 'Füße tief'],
);
EXTRA(
  'ausfall',
  'Ausfallschritt',
  'Beine',
  'wr',
  [8, 12],
  2,
  { uni: 1 },
  [
    'Schritt etwa so lang wie dein Bein',
    'Hinteres Knie sinkt Richtung Boden, vorderer Fuß bleibt ganz stehen',
    'Knie folgt den Zehen, Oberkörper leicht nach vorn geneigt',
    'Gewicht einer Hantel eintragen',
  ],
  [],
);
EXTRA(
  'stepup',
  'Step-up',
  'Beine',
  'wr',
  [8, 12],
  2,
  { uni: 1 },
  [
    'Ganzer Fuß steht auf der Erhöhung',
    'Mit dem oberen Bein drücken, nicht vom Boden abstoßen',
    'Kontrolliert absteigen, Knie fällt nicht nach innen',
    'Gewicht einer Hantel eintragen',
  ],
  ['Höhere Box', 'Ohne Gewicht'],
);
EXTRA(
  'strecker',
  'Beinstrecker',
  'Beine',
  'wr',
  [10, 15],
  5,
  {},
  [
    'Drehpunkt der Maschine auf Kniehöhe einstellen',
    'Lehne weiter zurück trainiert den geraden Oberschenkelmuskel stärker',
    'Oben kurz halten, langsam weit zurücklassen',
  ],
  ['Einbeinig'],
);
EXTRA(
  'beugersi',
  'Beinbeuger sitzend',
  'Beine',
  'wr',
  [8, 12],
  5,
  {},
  [
    'Drehpunkt der Maschine auf Kniehöhe, Oberschenkel fest unter das Polster',
    'Fersen unter den Sitz ziehen',
    'Langsam zurücklassen, bis die Beine fast gestreckt sind',
  ],
  ['Einbeinig'],
);
EXTRA(
  'beugerli',
  'Beinbeuger liegend',
  'Beine',
  'wr',
  [8, 12],
  5,
  {},
  [
    'Knie knapp hinter der Polsterkante, Hüfte bleibt liegen',
    'Fersen zum Gesäß ziehen, nicht mit Schwung arbeiten',
    'Langsam ablassen, bis die Beine fast gestreckt sind',
  ],
  ['Einbeinig'],
);
EXTRA(
  'thrust',
  'Hip Thrust',
  'Beine',
  'wr',
  [6, 12],
  5,
  {},
  [
    'Unterkante der Schulterblätter liegt an der Bank',
    'Oben stehen die Unterschenkel etwa senkrecht',
    'Gesäß anspannen, Rippen und Kinn unten lassen, kein Hohlkreuz',
    'Füße weiter vorn trainiert die Beinrückseite stärker',
  ],
  ['Mit Pause', 'Maschine'],
);
EXTRA(
  'bridge',
  'Glute Bridge',
  'Beine',
  'bw',
  [10, 20],
  2.5,
  { part: 1 },
  [
    'Füße nah ans Gesäß, Knie gebeugt',
    'Über die ganzen Füße hochdrücken, bis Schultern, Hüfte und Knie eine Linie bilden',
    'Oben Gesäß kurz anspannen, kein Hohlkreuz',
  ],
  ['Mit Gewicht'],
);
EXTRA(
  'wadest',
  'Wadenheben stehend',
  'Beine',
  'wr',
  [8, 15],
  5,
  { toe: 1 },
  [
    'Fußballen auf die Kante, Knie bleiben gestreckt',
    'Fersen langsam ganz absenken, unten voll dehnen',
    'Hoch auf die Zehenballen, nicht federn',
  ],
  ['Auf der Stufe'],
);
EXTRA(
  'wadesi',
  'Wadenheben sitzend',
  'Beine',
  'wr',
  [10, 20],
  5,
  { toe: 1 },
  [
    'Fußballen auf die Kante, Polster knapp über den Knien',
    'Fersen langsam in die Dehnung absenken',
    'Trainiert vor allem den Schollenmuskel, für die Zwillingswade zusätzlich im Stand',
  ],
  ['Einbeinig'],
);
EXTRA(
  'addukt',
  'Adduktorenmaschine',
  'Beine',
  'wr',
  [10, 15],
  5,
  {},
  [
    'Startweite so wählen, dass es innen zieht, aber nicht schmerzt',
    'Beine langsam zusammendrücken, Becken bleibt im Sitz',
    'Kontrolliert zurück in die Dehnung',
  ],
  [],
);
EXTRA(
  'abdukt',
  'Abduktorenmaschine',
  'Beine',
  'wr',
  [10, 20],
  5,
  {},
  [
    'Rücken am Polster, Füße locker',
    'Knie nach außen drücken, Becken ruhig halten',
    'Außen kurz halten, langsam zurück',
  ],
  ['Vorgebeugt'],
);
EXTRA(
  'nordic',
  'Nordic Curl',
  'Beine',
  'bw',
  [4, 8],
  2.5,
  { part: 1 },
  [
    'Füße fest verankern, Knie weich lagern',
    'Von Kopf bis Knie gerade bleiben, Gesäß angespannt',
    'So langsam wie möglich ablassen, unten mit den Händen abfangen',
    'Mit wenigen Wiederholungen beginnen, gibt starken Muskelkater',
  ],
  ['Nur ablassen'],
);
EXTRA(
  'pistol',
  'Pistol Squat',
  'Beine',
  'bw',
  [3, 8],
  2.5,
  { part: 1, uni: 1 },
  [
    'Ganzer Fuß bleibt am Boden, Knie folgt den Zehen',
    'Arme nach vorn als Gegengewicht',
    'Zu Beginn auf eine Bank absetzen oder festhalten',
  ],
  ['Mit Festhalten'],
);
EXTRA(
  'cossack',
  'Cossack Squat',
  'Beine',
  'bw',
  [6, 12],
  2.5,
  { part: 1 },
  [
    'Breiter Stand, Gewicht auf ein Bein verlagern, das andere bleibt gestreckt',
    'Ferse des gebeugten Beins bleibt am Boden, Knie folgt den Zehen',
    'Nur so tief, wie du stabil bleibst',
  ],
  [],
);
EXTRA(
  'knieheb',
  'Knieheben im Stand',
  'Beine',
  'bw',
  [10, 15],
  2.5,
  { part: 1 },
  [
    'Aufrecht stehen, bei Bedarf festhalten',
    'Knie über Hüfthöhe ziehen, kurz halten',
    'Oberkörper nicht zurücklehnen, langsam ablassen',
  ],
  ['Mit Band', 'Mit Gewicht am Fuß'],
);
EXTRA(
  'wandsitz',
  'Wandsitz',
  'Beine',
  'iso',
  [30, 60],
  2.5,
  {},
  [
    'Rücken flach an der Wand, Oberschenkel etwa waagerecht',
    'Knie über den Füßen, Fersen bleiben am Boden',
    'Höher ist leichter und schont empfindliche Knie',
  ],
  ['Einbeinig', 'Mit Gewicht'],
);
EXTRA(
  'sumo',
  'Sumo-Kreuzheben',
  'Beine',
  'wr',
  [3, 6],
  5,
  {},
  [
    'Breiter Stand, Zehen nach außen, Hände innen greifen',
    'Knie in Richtung der Zehen drücken, Hüfte nah an die Stange bringen',
    'Spannung aufbauen, dann Boden wegdrücken',
    'Rückenhaltung vom Start beibehalten',
  ],
  ['Halbsumo', 'Mit Pause'],
);
EXTRA(
  'trapbar',
  'Trap-Bar-Kreuzheben',
  'Beine',
  'wr',
  [3, 8],
  5,
  {},
  [
    'In der Mitte der Stange stehen, Griffe mittig fassen',
    'Rumpf anspannen, Spannung aufbauen',
    'Boden wegdrücken, Hüfte und Knie strecken sich zusammen',
  ],
  ['Hohe Griffe', 'Tiefe Griffe'],
);
// Shoulders
EXTRA(
  'khpress',
  'Kurzhantel-Schulterdrücken',
  'Schultern',
  'wr',
  [8, 12],
  2,
  {},
  [
    'Lehne fast senkrecht stellen, Rücken bleibt daran',
    'Hanteln neben den Schultern starten, Unterarme senkrecht',
    'Rippen unten lassen, kein Hohlkreuz',
    'Gewicht einer Hantel eintragen',
  ],
  ['Einarmig'],
);
EXTRA(
  'frontheb',
  'Frontheben',
  'Schultern',
  'wr',
  [10, 15],
  1,
  { uni: 1 },
  [
    'Arme leicht gebeugt nach vorn heben',
    'Bis etwa Schulterhöhe',
    'Nicht zurücklehnen oder schwingen, langsam ablassen',
  ],
  ['Mit Scheibe'],
);
EXTRA(
  'kabelseit',
  'Seitheben am Kabel',
  'Schultern',
  'wr',
  [10, 15],
  1.25,
  { uni: 1 },
  [
    'Rolle unten einstellen, Kabel läuft vor oder hinter dem Körper',
    'Bis etwa Schulterhöhe heben, Schulter nicht hochziehen',
    'Langsam zurück, das Kabel bleibt gespannt',
  ],
  ['Hinter dem Körper', 'Vorgelehnt'],
);
EXTRA(
  'revfly',
  'Vorgebeugtes Seitheben',
  'Schultern',
  'wr',
  [10, 20],
  1,
  { uni: 1 },
  [
    'Hüfte beugen, Rücken stabil, Oberkörper bleibt ruhig',
    'Arme leicht gebeugt weit nach außen führen',
    'Schulterblätter nicht vorzeitig zusammenziehen, langsam ablassen',
    'Gewicht einer Hantel eintragen',
  ],
  [],
);
EXTRA(
  'facepull',
  'Face Pull',
  'Schultern',
  'wr',
  [12, 20],
  2.5,
  {},
  [
    'Rolle etwa auf Gesichtshöhe oder höher',
    'Seil Richtung Stirn ziehen, Ellbogen nach außen',
    'Am Ende Hände nach hinten drehen, kurz halten',
    'Leicht genug, dass der Rücken nicht mitschwingt',
  ],
  ['Mit Band', 'Sitzend'],
);
EXTRA(
  'aussen',
  'Außenrotation am Kabel',
  'Schultern',
  'wr',
  [12, 20],
  1.25,
  { uni: 1 },
  [
    'Rolle auf Ellbogenhöhe, Ellbogen 90 Grad gebeugt',
    'Ein gerolltes Handtuch zwischen Ellbogen und Körper ist oft angenehmer, aber kein Muss',
    'Unterarm langsam nach außen drehen, Rumpf dreht nicht mit',
    'Leichtes Gewicht',
  ],
  [],
);
EXTRA(
  'rotband',
  'Außenrotation mit Band',
  'Schultern',
  'bw',
  [12, 20],
  1,
  { part: 1 },
  [
    'Beidarmig das Band zwischen den Händen halten, einarmig auf Ellbogenhöhe festbinden und im Menü ⋮ „Je Seite getrennt“ wählen',
    'Ellbogen 90 Grad gebeugt am Körper',
    'Hände nach außen drehen, Schultern bleiben unten',
    'Langsam zurückführen, das Band bleibt gespannt',
  ],
  ['Einarmig'],
);
EXTRA(
  'ytw',
  'Y-T-W-Heben',
  'Schultern',
  'bw',
  [8, 12],
  1,
  { part: 1, teile: ['Y', 'T', 'W'] },
  [
    'Auf dem Bauch liegen, Stirn knapp über dem Boden',
    'Schulterblätter nach hinten unten ziehen, dann die Arme anheben',
    'Daumen zeigen bei Y und T nach oben, Schultern nicht zu den Ohren',
    'Ein Satz: erst alle Y, dann alle T, dann alle W',
  ],
  ['Bäuchlings auf der Flach- oder Schrägbank', 'Mit leichten Hanteln'],
);
EXTRA(
  'pressm',
  'Schulterpresse',
  'Schultern',
  'wr',
  [8, 12],
  5,
  {},
  [
    'Griffe starten etwa auf Schulterhöhe',
    'Rücken bleibt am Polster, kein Hohlkreuz',
    'Unterarme bleiben unter den Händen, langsam ablassen',
  ],
  ['Einarmig', 'Neutraler Griff'],
);
EXTRA(
  'halo',
  'Kettlebell Halo',
  'Schultern',
  'wr',
  [8, 12],
  2,
  {},
  [
    'Kettlebell am Griff vor der Brust halten, die Kugel zeigt immer nach oben, leicht beginnen',
    'Eng um den Kopf führen, der Kopf bleibt still',
    'Rippen unten halten, kein Hohlkreuz',
    'Richtung abwechseln',
  ],
  ['Kniend', 'Mit Scheibe'],
);
EXTRA(
  'aufrud',
  'Aufrechtes Rudern',
  'Schultern',
  'wr',
  [8, 15],
  2.5,
  {},
  [
    'Weiter als schulterbreit greifen, das trainiert die Schulter stärker',
    'Ellbogen führen die Bewegung',
    'Ellbogen höchstens bis knapp unter Schulterhöhe',
    'Bei Schulterschmerz niedriger ziehen oder Seitheben wählen',
  ],
  ['Kurzhanteln'],
);
EXTRA(
  'pike',
  'Pike Push-up',
  'Schultern',
  'bw',
  [5, 12],
  2.5,
  { part: 1 },
  [
    'Hüfte hoch, Körper bildet ein umgedrehtes V',
    'Kopf vor die Hände absenken, Hände und Kopf bilden ein Dreieck',
    'Ellbogen schräg nach hinten, nicht weit nach außen',
  ],
  [],
);
// Arms
EXTRA(
  'hammer',
  'Hammercurl',
  'Arme',
  'wr',
  [8, 12],
  1,
  { uni: 1 },
  [
    'Handflächen zeigen die ganze Zeit zueinander',
    'Ellbogen bleiben neben dem Körper',
    'Unten Arme strecken, nicht schwingen',
    'Gewicht einer Hantel eintragen',
  ],
  [],
);
EXTRA(
  'lhcurl',
  'Langhantelcurl',
  'Arme',
  'wr',
  [6, 12],
  2.5,
  {},
  [
    'Etwa schulterbreit greifen, Ellbogen neben dem Körper',
    'Oberkörper bleibt ruhig',
    'Langsam ablassen, unten Arme ganz strecken',
    'Aufs Anspannen des Bizeps achten, nicht nur aufs Gewicht',
  ],
  ['Enger Griff'],
);
EXTRA(
  'scott',
  'Preacher Curl',
  'Arme',
  'wr',
  [8, 12],
  1,
  { uni: 1, al: 'Scottcurl Scott Curl Kurzhantel' },
  [
    'Achsel schließt oben am Polster ab, Oberarm liegt ganz auf',
    'Unten langsam fast ganz strecken, nicht fallen lassen',
    'Schulter bleibt ruhig',
    'Gewicht einer Hantel eintragen',
  ],
  ['Am Kabel'],
);
EXTRA(
  'scottsz',
  'Preacher Curl mit SZ-Stange',
  'Arme',
  'wr',
  [8, 12],
  2.5,
  { al: 'Scottcurl Scott Curl EZ Langhantel' },
  [
    'Achseln schließen oben am Polster ab, Oberarme liegen ganz auf',
    'Unten langsam fast ganz strecken, nicht fallen lassen',
    'Handgelenke gerade halten',
  ],
  ['Langhantel', 'Enger Griff'],
);
EXTRA(
  'kabelcurl',
  'Bizepscurl am Kabel',
  'Arme',
  'wr',
  [10, 15],
  2.5,
  { uni: 1 },
  [
    'Rolle unten, einen kleinen Schritt Abstand nehmen',
    'Ellbogen bleiben am Körper',
    'Unten Arme ganz strecken, das Kabel bleibt gespannt',
    'Aufs Anspannen des Bizeps achten, nicht nur aufs Gewicht',
  ],
  ['Beidarmig', 'Mit Seil'],
);
EXTRA(
  'hammerk',
  'Hammercurl am Kabel',
  'Arme',
  'wr',
  [8, 12],
  2.5,
  {},
  [
    'Seil mit neutralem Griff halten, Rolle unten',
    'Ellbogen bleiben neben dem Körper',
    'Langsam ablassen, unten Arme strecken',
  ],
  ['Einarmig'],
);
EXTRA(
  'skull',
  'Trizepsdrücken liegend',
  'Arme',
  'wr',
  [8, 12],
  2.5,
  {},
  [
    'Oberarme leicht nach hinten geneigt und ruhig halten',
    'Stange zur Stirn oder dahinter führen, dahinter dehnt stärker',
    'Ellbogen zeigen nach oben, nicht nach außen',
  ],
  ['Schrägbank'],
);
EXTRA(
  'ueberkopf',
  'Trizepsdrücken über Kopf',
  'Arme',
  'wr',
  [10, 15],
  2,
  {},
  [
    'Beide Handflächen von unten gegen das obere Ende der Hantel, der Griff hängt dazwischen',
    'Oberarme neben dem Kopf, Ellbogen zeigen nach vorn',
    'Unten tief in die Dehnung gehen',
    'Rippen unten lassen, kein Hohlkreuz',
  ],
  ['Einarmig'],
);
EXTRA(
  'trizk',
  'Trizepsstrecken am Kabel',
  'Arme',
  'wr',
  [10, 15],
  2.5,
  {},
  [
    'Mit dem Rücken zum Kabelzug stehen, Schrittstellung',
    'Oberarme bleiben ruhig neben dem Kopf',
    'Hinten tief dehnen, dann Arme ganz strecken',
  ],
  ['Mit Stange', 'Einarmig'],
);
EXTRA(
  'engbank',
  'Enges Bankdrücken',
  'Arme',
  'wr',
  [6, 10],
  2.5,
  {},
  [
    'Etwa schulterbreit greifen, nicht enger, sonst leiden die Handgelenke',
    'Schulterblätter hinten unten, Ellbogen nah am Körper',
    'Stange zur unteren Brust führen',
    'Bei Schmerz oben an der Schulter etwas weiter greifen',
  ],
  ['Multipresse', 'Vom Brett'],
);
EXTRA(
  'unterarm',
  'Unterarmcurl',
  'Arme',
  'wr',
  [12, 20],
  1,
  { uni: 1 },
  [
    'Unterarm liegt auf dem Oberschenkel, Handfläche nach oben',
    'Hand langsam ganz absenken, dann einrollen',
    'Nur das Handgelenk bewegt sich',
  ],
  [],
);
// Core
EXTRA(
  'beinheb',
  'Hängendes Beinheben',
  'Rumpf',
  'bw',
  [6, 15],
  2.5,
  { part: 1 },
  [
    'Aus dem ruhigen Hang Schulterblätter leicht nach unten ziehen',
    'Beine heben und am Ende das Becken einrollen, erst das trainiert den Bauch',
    'Langsam ablassen, nicht schwingen',
    'Leichter: Knie beugen',
  ],
  [],
);
EXTRA(
  'crunch',
  'Crunch',
  'Rumpf',
  'bw',
  [10, 20],
  2.5,
  { part: 1 },
  [
    'Knie gebeugt, Hände nur leicht am Kopf',
    'Rippen Richtung Becken ziehen, Schulterblätter heben ab',
    'Nicht am Kopf ziehen, langsam ablassen',
  ],
  ['Mit Gewicht'],
);
EXTRA(
  'crossc',
  'Crunch über Kreuz',
  'Rumpf',
  'bw',
  [10, 20],
  2.5,
  { part: 1 },
  [
    'Schulter zum gegenüberliegenden Knie drehen, nicht nur den Ellbogen',
    'Nicht am Kopf ziehen',
    'Langsam ablassen, dann Seite wechseln',
  ],
  [],
);
EXTRA(
  'situp',
  'Hüftbeuger auf der Schrägbank',
  'Rumpf',
  'bw',
  [8, 15],
  2.5,
  { part: 1, al: 'Sit-up auf der Schrägbank, Hüftbeuger liegend' },
  [
    'Füße fest einhaken, leicht beginnen',
    'Rumpf steif und Rücken gerade lassen, nur die Hüfte beugt sich',
    'Nicht einrollen, sonst arbeitet der Bauch statt der Hüftbeuger',
    'Zieht es im unteren Rücken, stattdessen Crunch wählen',
  ],
  ['Mit Scheibe vor der Brust', 'Steilere Bank'],
);
EXTRA(
  'negcrunch',
  'Crunch auf der Schrägbank',
  'Rumpf',
  'bw',
  [8, 15],
  2.5,
  { part: 1 },
  [
    'Oberkörper Wirbel für Wirbel einrollen, Rippen zum Becken',
    'Unterer Rücken bleibt liegen',
    'Langsam ablassen, nicht am Kopf ziehen',
  ],
  ['Mit Scheibe', 'Steilere Bank'],
);
EXTRA(
  'crunchm',
  'Crunch an der Maschine',
  'Rumpf',
  'wr',
  [10, 15],
  5,
  {},
  [
    'Sitz so einstellen, dass der Drehpunkt auf Höhe der unteren Rippen liegt',
    'Aus dem Bauch einrollen, nicht mit den Armen ziehen',
    'Langsam zurück, bis der Bauch gedehnt ist',
  ],
  ['Schräg für die seitlichen Bauchmuskeln'],
);
EXTRA(
  'kabelcr',
  'Crunch am Kabel',
  'Rumpf',
  'wr',
  [10, 15],
  2.5,
  {},
  [
    'Knien, Seil neben dem Kopf festhalten',
    'Hüfte bleibt ruhig, der Rumpf rollt ein, Rippen zum Becken',
    'Langsam zurück, nicht mit den Armen ziehen',
  ],
  ['Stehend', 'Schräg'],
);
EXTRA(
  'seitst',
  'Seitstütz',
  'Rumpf',
  'iso',
  [30, 60],
  2.5,
  { uni: 1 },
  [
    'Ellbogen unter der Schulter',
    'Hüfte hoch, Körper von Kopf bis Fuß in einer Linie',
    'Schulter vom Ohr wegdrücken, weiteratmen',
    'Leichter: Knie am Boden',
  ],
  [],
);
EXTRA(
  'hollow',
  'Hollow Hold',
  'Rumpf',
  'iso',
  [20, 45],
  2.5,
  {},
  [
    'Unterer Rücken bleibt fest am Boden',
    'Schultern und Beine nur so tief, wie das gelingt',
    'Weiteratmen, leichter mit angewinkelten Knien',
  ],
  ['Knie gebeugt'],
);
EXTRA(
  'abwheel',
  'Bauchroller',
  'Rumpf',
  'bw',
  [6, 12],
  2.5,
  { part: 1 },
  [
    'Knien, Becken leicht nach hinten kippen, Bauch und Gesäß anspannen',
    'Nur so weit rollen, wie kein Hohlkreuz entsteht',
    'Mit gestreckten Armen zurückziehen, zu Beginn vor einer Wand üben',
  ],
  ['Kürzerer Weg', 'Aus dem Stand'],
);
EXTRA(
  'pallof',
  'Pallof Press',
  'Rumpf',
  'wr',
  [8, 15],
  2.5,
  { uni: 1 },
  [
    'Seitlich zum Kabel stehen, Griff auf Brusthöhe, Knie leicht gebeugt',
    'Gerade nach vorn drücken, der Rumpf dreht nicht mit',
    'Gestreckt kurz halten, weiteratmen',
  ],
  ['Kniend', 'Mit Band'],
);
EXTRA(
  'lsit',
  'L-Sit',
  'Rumpf',
  'iso',
  [10, 30],
  2.5,
  {},
  [
    'Arme gestreckt, Schultern nach unten drücken',
    'Becken leicht anheben, Beine waagerecht nach vorn',
    'Leichter: Knie anziehen oder nur ein Bein strecken',
  ],
  ['Einbeinig', 'Am Boden'],
);
EXTRA(
  'farmer',
  'Farmer’s Walk',
  'Rumpf',
  'iso',
  [30, 60],
  2,
  {},
  [
    'Gewichte mit geradem Rücken aus den Beinen aufnehmen',
    'Aufrecht gehen, Rippen über dem Becken, kurze Schritte',
    'Fest greifen, vor dem Loslassen abstellen',
    'Gewicht einer Hand eintragen',
  ],
  ['Trap Bar'],
);
// Mobility
EXTRA(
  'hang1',
  'Dead Hang einarmig',
  'Mobilität',
  'iso',
  [10, 30],
  2.5,
  { uni: 1 },
  [
    'Erst beidarmig sicher hängen können',
    'Schulter leicht aktiv halten, nicht ins Gelenk fallen lassen',
    'Bei Schmerz sofort beenden',
    'Unterstützung als Minus eintragen',
  ],
  ['Mit Fußhilfe', 'Mit Band'],
);
EXTRA(
  'vorbeuge',
  'Vorbeuge halten',
  'Mobilität',
  'iso',
  [30, 90],
  2.5,
  {},
  [
    'Aus der Hüfte beugen, Knie dürfen leicht gebeugt sein',
    'Nur so weit, wie es in der Beinrückseite deutlich zieht',
    'Ruhig atmen, nicht federn',
  ],
  ['Einbeinig', 'Mit Gewicht'],
);
EXTRA(
  'jeff',
  'Jefferson Curl',
  'Mobilität',
  'wr',
  [5, 8],
  2.5,
  {},
  [
    'Ohne oder mit sehr leichtem Gewicht beginnen, langsam steigern',
    'Vom Kopf an Wirbel für Wirbel abrollen, genauso zurück',
    'Langsam und ohne Schwung',
    'Bei Bandscheibenproblemen oder Schmerz beim Beugen auslassen',
  ],
  ['Auf der Erhöhung', 'Mit Kurzhantel'],
);
EXTRA(
  'taube',
  'Taube',
  'Mobilität',
  'iso',
  [30, 90],
  2.5,
  { uni: 1 },
  [
    'Becken gerade ausrichten, bei Bedarf etwas unterlegen',
    'Vorderen Fuß anziehen, das schützt das Knie',
    'Zug gehört ins Gesäß, bei Druck im Knie die Taube auf dem Rücken wählen',
  ],
  ['Oberkörper ablegen'],
);
EXTRA(
  'couch',
  'Couch Stretch',
  'Mobilität',
  'iso',
  [30, 90],
  2.5,
  { uni: 1 },
  [
    'Knie weich lagern, Schienbein an Wand oder Sofa',
    'Becken aufrichten und Gesäß anspannen',
    'Oberkörper erst dann langsam aufrichten, kein Hohlkreuz',
  ],
  ['Fuß tiefer', 'Mit Kissen unter dem Knie'],
);
EXTRA(
  'frosch',
  'Frosch',
  'Mobilität',
  'iso',
  [30, 90],
  2.5,
  {},
  [
    'Knie weit auseinander und weich gelagert, Innenkanten der Füße am Boden',
    'Hüfte langsam nach hinten schieben',
    'Zug gehört in die Innenseite der Oberschenkel, nicht ins Knie',
  ],
  ['Einseitig', 'Mit Bewegung'],
);
EXTRA(
  'pancake',
  'Grätsche im Sitzen',
  'Mobilität',
  'iso',
  [30, 90],
  2.5,
  {},
  [
    'Becken nach vorn kippen, bei Bedarf auf ein Kissen setzen',
    'Kniescheiben zeigen nach oben',
    'Mit langem Rücken nach vorn beugen, nicht federn',
  ],
  ['Auf der Erhöhung', 'Mit Gewicht'],
);
EXTRA(
  'spagat',
  'Längsspagat',
  'Mobilität',
  'iso',
  [30, 60],
  2.5,
  { uni: 1 },
  [
    'Vorher aufwärmen',
    'Hüfte zeigt nach vorn',
    'Hände oder Blöcke nehmen Gewicht ab, langsam tiefer',
    'Zug im Muskel ist gut, Schmerz in Knie oder Leiste nicht',
  ],
  ['Mit Blöcken', 'Vorderer Fuß erhöht'],
);
EXTRA(
  'brustd',
  'Brustdehnung am Türrahmen',
  'Mobilität',
  'iso',
  [30, 60],
  2.5,
  { uni: 1 },
  [
    'Unterarm von hinten an den Rahmen legen, Ellbogen etwa auf Schulterhöhe',
    'Einen Schritt durch die Tür machen, der Unterarm bleibt am Rahmen und hält dagegen',
    'Schulter unten lassen, Oberkörper sanft wegdrehen',
    'Zug gehört in die Brust, nicht vorn ins Schultergelenk',
  ],
  ['Arm höher', 'Arm tiefer'],
);
EXTRA(
  'bruecke',
  'Brücke',
  'Mobilität',
  'iso',
  [15, 45],
  2.5,
  {},
  [
    'Schultern und Handgelenke vorher aufwärmen',
    'Durch Hände und Füße hochdrücken, Gesäß anspannen',
    'Bewegung auf den ganzen Rücken verteilen, Schultern öffnen',
    'Leichter: Hände auf eine Erhöhung',
  ],
  ['Hände erhöht'],
);
EXTRA(
  'waded',
  'Wadendehnung',
  'Mobilität',
  'iso',
  [30, 60],
  2.5,
  { uni: 1 },
  [
    'Schrittstellung vor der Wand, hinteres Knie gestreckt',
    'Hintere Ferse bleibt am Boden, Fuß zeigt nach vorn',
    'Hüfte nach vorn schieben, bis die Wade zieht',
  ],
  ['Auf der Stufe'],
);
// Athletics
EXTRA(
  'weit',
  'Standweitsprung',
  'Athletik',
  'jump',
  [3, 5],
  5,
  { weit: 1 },
  [
    'Hüftbreit stehen, mit den Armen Schwung holen',
    'Mit beiden Beinen abspringen, Hüfte ganz strecken',
    'Leise und weich mit gebeugten Knien landen, Knie fallen nicht nach innen',
    'Weite bis zur hinteren Ferse messen',
  ],
  ['Aus dem Lauf', 'Einbeinig'],
);
EXTRA(
  'vert',
  'Vertikalsprung',
  'Athletik',
  'jump',
  [3, 5],
  1,
  {},
  [
    'Kurz in die Knie, mit den Armen Schwung holen, explosiv abspringen',
    'Leise und weich mit gebeugten Knien und Hüften landen',
    'Immer gleich messen, sonst sind Werte nicht vergleichbar',
  ],
  ['Ohne Armschwung', 'Einbeinig'],
);
EXTRA(
  'swing',
  'Kettlebell Swing',
  'Athletik',
  'wr',
  [10, 20],
  4,
  {},
  [
    'Kugel etwa eine Fußlänge vor dir, nach hinten durchschwingen',
    'Hüfte beugen statt in die Hocke gehen, Knie nur wenig gebeugt',
    'Hüfte explosiv strecken, die Arme führen nur',
    'Oben aufrecht stehen, nicht zurücklehnen',
  ],
  [],
);
EXTRA(
  'clean',
  'Power Clean',
  'Athletik',
  'wr',
  [2, 5],
  2.5,
  {},
  [
    'Technik mit leichter Stange lernen, am besten mit Trainer',
    'Stange nah am Körper, bis zum Oberschenkel zügig, dann explosiv strecken',
    'Ellbogen schnell nach vorn, Stange auf den Schultern fangen',
    'Mit gebeugten Knien auffangen, dann aufstehen',
  ],
  ['Mit Kurzhanteln'],
);
EXTRA(
  'pushp',
  'Push Press',
  'Athletik',
  'wr',
  [3, 6],
  2.5,
  {},
  [
    'Stange liegt auf den Schultern, Rumpf fest',
    'Kurz und senkrecht einknicken, Fersen bleiben am Boden',
    'Aus den Beinen explosiv strecken und Arme durchdrücken',
    'Beine bleiben danach gestreckt, kein zweites Einknicken',
  ],
  ['Kurzhanteln'],
);
EXTRA(
  'slam',
  'Medizinball-Slam',
  'Athletik',
  'wr',
  [5, 10],
  1,
  {},
  [
    'Ball ohne starken Rückprall verwenden',
    'Ball mit gestreckten Armen über den Kopf führen',
    'Mit ganzem Körper auf den Boden werfen, Hüfte beugt mit',
    'Zum Aufheben in die Knie gehen',
  ],
  [],
);
// Cardio
EXTRA(
  'rad',
  'Radfahren',
  'Cardio',
  'cardio',
  [20, 60],
  1,
  {},
  [
    'Sattel so hoch, dass das Knie unten etwa 25 bis 35 Grad gebeugt ist',
    'Knie bleiben über den Füßen',
    'Locker heißt: Du kannst dich noch unterhalten',
  ],
  ['Ergometer', 'Intervalle'],
);
EXTRA(
  'ruderg',
  'Rudergerät',
  'Cardio',
  'cardio',
  [10, 30],
  1,
  {},
  [
    'Zug: erst Beine, dann Oberkörper, dann Arme',
    'Zurück: erst Arme, dann Oberkörper, dann Knie beugen',
    'Vorn stehen die Unterschenkel senkrecht, nicht weiter',
    'Aus der Hüfte vorneigen, nicht im Rücken einsinken',
  ],
  ['Intervalle'],
);
EXTRA(
  'cross',
  'Crosstrainer',
  'Cardio',
  'cardio',
  [15, 40],
  1,
  {},
  [
    'Aufrecht bleiben, nicht auf den Griffen abstützen',
    'Ganzer Fuß bleibt auf der Platte',
    'Mit Armen und Beinen zugleich arbeiten',
  ],
  ['Intervalle', 'Rückwärts'],
);
EXTRA(
  'gehen',
  'Gehen',
  'Cardio',
  'cardio',
  [20, 60],
  1,
  {},
  ['Zügig gehen, sodass du etwas schneller atmest', 'Aufrecht, Blick nach vorn', 'Arme locker mitschwingen'],
  ['Bergauf', 'Mit Rucksack'],
);
EXTRA(
  'schwimm',
  'Schwimmen',
  'Cardio',
  'cardio',
  [20, 45],
  1,
  {},
  [
    'Ruhig ins Wasser ausatmen, zum Einatmen nur den Kopf drehen',
    'Körper lang und flach im Wasser halten',
    'Lieber lange, ruhige Züge als viele schnelle',
  ],
  ['Kraul', 'Brust', 'Rücken'],
);
/* Different technique, posture or equipment. Whatever only changes a detail (rest, added weight) stays text within the exercise */
// Chest
EXTRA(
  'negbank',
  'Negativbankdrücken',
  'Brust',
  'wr',
  [6, 10],
  2.5,
  {},
  [
    'Füße fest unter die Rolle klemmen',
    'Schulterblätter nach hinten unten ziehen',
    'Stange zur unteren Brust führen, Unterarme senkrecht',
    'Mit Sicherung oder Helfer trainieren',
  ],
  [],
);
EXTRA(
  'flachfly',
  'Butterfly auf der Flachbank',
  'Brust',
  'wr',
  [10, 15],
  1,
  {},
  [
    'Schulterblätter hinten unten halten',
    'Ellbogen leicht gebeugt und im gleichen Winkel lassen',
    'Nur so tief, wie die Schulter schmerzfrei bleibt',
    'Gewicht einer Hantel eintragen',
  ],
  [],
);
EXTRA(
  'kabelflyu',
  'Butterfly am Kabel von unten nach oben',
  'Brust',
  'wr',
  [10, 15],
  2.5,
  {},
  [
    'Rollen ganz unten einstellen',
    'Ellbogen leicht gebeugt, Hände in einem Bogen nach vorn oben',
    'Vor der oberen Brust zusammenführen, Schultern nicht hochziehen',
  ],
  [],
);
EXTRA(
  'kabelflyo',
  'Butterfly am Kabel von oben nach unten',
  'Brust',
  'wr',
  [10, 15],
  2.5,
  {},
  [
    'Rollen ganz oben einstellen, leicht vorneigen',
    'Ellbogen leicht gebeugt lassen',
    'Hände vor der Hüfte zusammenführen, langsam zurück in die Dehnung',
  ],
  [],
);
EXTRA(
  'liegehoch',
  'Liegestütz mit erhöhten Händen',
  'Brust',
  'bw',
  [10, 20],
  2.5,
  { part: 1 },
  [
    'Je höher die Hände, desto leichter',
    'Körper bleibt eine gerade Linie',
    'Untere Brust zur Kante senken, Ellbogen schräg zum Körper',
  ],
  [],
);
EXTRA(
  'liegefuss',
  'Liegestütz mit erhöhten Füßen',
  'Brust',
  'bw',
  [8, 15],
  2.5,
  { part: 1 },
  [
    'Je höher die Füße, desto mehr arbeiten obere Brust und Schulter',
    'Gesäß und Bauch anspannen, Hüfte nicht durchhängen lassen',
    'Ellbogen etwa 45 Grad zum Körper',
  ],
  [],
);
EXTRA(
  'liegering',
  'Liegestütz an Ringen',
  'Brust',
  'bw',
  [6, 12],
  2.5,
  { part: 1 },
  [
    'Ringe ruhig halten, bevor du absenkst',
    'Ringe nah am Körper, Körper bleibt gerade',
    'Oben Arme strecken und Handflächen leicht nach vorn drehen',
    'Je höher die Ringe, desto leichter',
  ],
  [],
);
EXTRA(
  'dipring',
  'Dips an Ringen',
  'Brust',
  'bw',
  [4, 8],
  2.5,
  {},
  [
    'Erst 20 bis 30 Sekunden ruhig stützen können',
    'Ringe nah am Körper halten',
    'Nur so tief, wie Schulter und Ringe ruhig bleiben',
    'Oben Arme strecken und Ringe leicht nach außen drehen',
  ],
  [],
);
// Back
EXTRA(
  'rudunter',
  'Langhantelrudern im Untergriff',
  'Rücken',
  'wr',
  [8, 10],
  2.5,
  {},
  [
    'Handflächen zeigen nach vorn, etwa schulterbreit greifen',
    'Hüfte beugen, Rücken stabil',
    'Stange zum Bauchnabel ziehen, Ellbogen nah am Körper',
  ],
  [],
);
EXTRA(
  'pendlay',
  'Pendlay Row',
  'Rücken',
  'wr',
  [5, 8],
  2.5,
  {},
  [
    'Jede Wiederholung beginnt mit der Stange am Boden',
    'Oberkörper bleibt waagerecht, Rumpf fest',
    'Zügig zur unteren Brust ziehen, dann kontrolliert ablegen',
  ],
  [],
);
EXTRA(
  'klimmneu',
  'Klimmzug im neutralen Griff',
  'Rücken',
  'bw',
  [5, 8],
  2.5,
  {},
  [
    'Handflächen zeigen zueinander, aus dem kontrollierten Hang starten',
    'Erst Schulterblätter nach unten, dann ziehen',
    'Langsam ganz ablassen',
    'Unterstützung als Minus-Gewicht eintragen',
  ],
  [],
);
EXTRA(
  'aktivhang',
  'Schulterblatt-Klimmzug',
  'Rücken',
  'bw',
  [8, 12],
  2.5,
  { part: 1 },
  [
    'Im Hang beginnen, Arme bleiben gestreckt',
    'Nur die Schulterblätter nach unten ziehen, der Körper steigt wenige Zentimeter',
    'Oben kurz halten, langsam ablassen',
  ],
  [],
);
EXTRA(
  'latzugeng',
  'Latzug im engen Griff',
  'Rücken',
  'wr',
  [8, 12],
  2.5,
  {},
  [
    'Handflächen zeigen zueinander, Brust aufrichten',
    'Griff zur oberen Brust ziehen, Ellbogen nah am Körper',
    'Oben Arme ganz strecken lassen',
  ],
  [],
);
EXTRA(
  'ruderring',
  'Rudern an Ringen',
  'Rücken',
  'bw',
  [8, 15],
  2.5,
  { part: 1 },
  [
    'Je flacher der Körper, desto schwerer',
    'Körper bleibt gestreckt, Gesäß angespannt',
    'Ringe seitlich an die Rippen ziehen, langsam ganz ablassen',
  ],
  [],
);
EXTRA(
  'kabelrudw',
  'Kabelrudern mit weitem Griff',
  'Rücken',
  'wr',
  [10, 12],
  2.5,
  {},
  [
    'Ellbogen nach außen führen, das trainiert oberen Rücken und hintere Schulter stärker',
    'Griff zur unteren Brust ziehen',
    'Schulterblätter hinten kurz zusammenziehen, Oberkörper bleibt ruhig',
  ],
  [],
);
EXTRA(
  'kabelrud1',
  'Kabelrudern einarmig',
  'Rücken',
  'wr',
  [8, 12],
  2.5,
  { uni: 1 },
  ['Schulter vorn dehnen lassen', 'Ellbogen nah am Körper nach hinten ziehen', 'Oberkörper nicht mitdrehen'],
  [],
);
EXTRA(
  'tbarbrust',
  'T-Bar-Rudern brustgestützt',
  'Rücken',
  'wr',
  [8, 12],
  2.5,
  {},
  [
    'Brust bleibt am Polster, das entlastet den unteren Rücken',
    'Ellbogen nach hinten führen, kurz halten',
    'Unten Arme und Schulterblätter lang werden lassen',
  ],
  [],
);
EXTRA(
  'shrugkh',
  'Schulterheben mit Kurzhanteln',
  'Rücken',
  'wr',
  [10, 15],
  2,
  {},
  [
    'Hanteln seitlich halten, Arme leicht abgespreizt',
    'Schultern gerade hoch, nicht kreisen',
    'Oben kurz halten, langsam ganz ablassen',
    'Gewicht einer Hantel eintragen',
  ],
  [],
);
EXTRA(
  'goodm',
  'Good Morning',
  'Rücken',
  'wr',
  [8, 12],
  2.5,
  {},
  [
    'Sehr leicht anfangen, Stange fest auf dem oberen Rücken',
    'Hüfte weit nach hinten schieben, Knie leicht gebeugt',
    'Nur so tief, wie der Rücken seine Haltung behält',
  ],
  [],
);
EXTRA(
  'superman',
  'Superman',
  'Rücken',
  'bw',
  [10, 15],
  2.5,
  { part: 1 },
  [
    'Arme und Beine gleichzeitig wenige Zentimeter anheben',
    'Gesäß anspannen, kurz halten',
    'Blick bleibt zum Boden, nicht mit Schwung überstrecken',
  ],
  [],
);
// Shoulders
EXTRA(
  'yheb',
  'Y-Heben auf der Schrägbank',
  'Schultern',
  'wr',
  [10, 15],
  1,
  {},
  [
    'Brust auf die Schrägbank, sehr leichte Hanteln reichen',
    'Arme schräg nach vorn oben heben, Daumen nach oben',
    'Schulterblätter dabei nach hinten unten, nicht zu den Ohren',
  ],
  [],
);
EXTRA(
  'presssitz',
  'Schulterdrücken sitzend',
  'Schultern',
  'wr',
  [6, 10],
  2.5,
  {},
  [
    'Lehne fast senkrecht stellen, Rücken bleibt daran',
    'Etwas weiter als schulterbreit greifen, Unterarme senkrecht',
    'Stange dicht am Gesicht vorbei drücken, vor dem Kopf ablassen',
  ],
  [],
);
EXTRA(
  'khpressst',
  'Kurzhantel-Schulterdrücken stehend',
  'Schultern',
  'wr',
  [8, 12],
  2,
  {},
  [
    'Gesäß und Bauch anspannen, nicht ins Hohlkreuz gehen',
    'Hanteln neben den Schultern starten, Unterarme senkrecht',
    'Oben Arme strecken, langsam ablassen',
    'Gewicht einer Hantel eintragen',
  ],
  [],
);
EXTRA(
  'arnold',
  'Arnold Press',
  'Schultern',
  'wr',
  [8, 12],
  2,
  {},
  [
    'Unten zeigen die Handflächen zu dir',
    'Beim Drücken Ellbogen nach außen führen und Handflächen nach vorn drehen',
    'Flüssig und langsam, kein Hohlkreuz',
    'Gewicht einer Hantel eintragen',
  ],
  [],
);
EXTRA(
  'fronthebk',
  'Frontheben am Kabel',
  'Schultern',
  'wr',
  [10, 15],
  2.5,
  {},
  [
    'Rolle unten, Kabel läuft zwischen den Beinen durch',
    'Arme leicht gebeugt bis etwa Schulterhöhe heben',
    'Rumpf bleibt ruhig, langsam ablassen',
  ],
  [],
);
EXTRA(
  'revbutter',
  'Butterfly Reverse',
  'Schultern',
  'wr',
  [10, 15],
  5,
  {},
  [
    'Griffe auf Schulterhöhe einstellen, Brust am Polster',
    'Arme fast gestreckt weit nach außen führen',
    'Schultern unten lassen, langsam zurück',
  ],
  [],
);
EXTRA(
  'revkabel',
  'Reverse Fly am Kabel',
  'Schultern',
  'wr',
  [10, 15],
  2.5,
  {},
  [
    'Rollen etwa auf Schulterhöhe, Kabel über Kreuz greifen',
    'Arme fast gestreckt auf Schulterhöhe nach außen ziehen',
    'Langsam zurück, Rumpf bleibt ruhig',
  ],
  [],
);
EXTRA(
  'aussenl',
  'Außenrotation liegend',
  'Schultern',
  'wr',
  [12, 15],
  1,
  { uni: 1 },
  [
    'Auf der Seite liegen, Handtuch zwischen Ellbogen und Körper',
    'Ellbogen 90 Grad gebeugt, Unterarm langsam nach oben drehen',
    'Sehr leichte Hantel, Schulter rollt nicht nach vorn',
  ],
  [],
);
EXTRA(
  'innenrot',
  'Innenrotation am Kabel',
  'Schultern',
  'wr',
  [12, 15],
  1,
  { uni: 1 },
  [
    'Rolle auf Ellbogenhöhe, Ellbogen 90 Grad gebeugt an der Seite',
    'Unterarm langsam vor den Bauch ziehen',
    'Schulter rollt nicht nach vorn, Rumpf dreht nicht mit',
  ],
  [],
);
EXTRA(
  'aufrudk',
  'Aufrechtes Rudern am Kabel',
  'Schultern',
  'wr',
  [10, 15],
  2.5,
  {},
  [
    'Weiter Griff, Kabel nah am Körper',
    'Ellbogen führen die Bewegung',
    'Ellbogen höchstens bis knapp unter Schulterhöhe',
    'Bei Schulterschmerz niedriger ziehen oder Seitheben wählen',
  ],
  [],
);
EXTRA(
  'pikehoch',
  'Pike Push-up mit erhöhten Füßen',
  'Schultern',
  'bw',
  [5, 10],
  2.5,
  { part: 1 },
  [
    'Füße auf eine Erhöhung, Hüfte bleibt hoch über den Schultern',
    'Kopf vor den Händen absenken, Hände und Kopf bilden ein Dreieck',
    'Ellbogen schräg nach hinten, nicht weit nach außen',
  ],
  [],
);
EXTRA(
  'hspu',
  'Handstand-Liegestütz an der Wand',
  'Schultern',
  'bw',
  [3, 8],
  2.5,
  {},
  [
    'Handstand an der Wand sicher halten können',
    'Kopf vor den Händen absenken, Hände und Kopf bilden ein Dreieck',
    'Gesäß und Bauch anspannen, kein Hohlkreuz',
    'Kissen unter den Kopf legen, bis die Kraft reicht',
  ],
  [],
);
EXTRA(
  'scappush',
  'Schulterblatt-Liegestütz',
  'Schultern',
  'bw',
  [10, 15],
  2.5,
  { part: 1 },
  [
    'Liegestützposition, Hände schulterbreit, Ellbogen bleiben gestreckt',
    'Brust zwischen die Schultern sinken lassen',
    'Dann den Boden so weit wie möglich wegdrücken, kurz halten',
    'Leichter: auf den Knien',
  ],
  [],
);
EXTRA(
  'punch',
  'Schulterblatt-Drücken liegend',
  'Schultern',
  'wr',
  [10, 15],
  2,
  {},
  [
    'Auf dem Rücken, Arme senkrecht und gestreckt',
    'Hanteln nur aus den Schulterblättern zur Decke schieben',
    'Kurz halten, langsam absinken lassen',
    'Gewicht einer Hantel eintragen',
  ],
  [],
);
EXTRA(
  'wallslide',
  'Arme an der Wand hochschieben',
  'Schultern',
  'bw',
  [10, 15],
  2.5,
  { part: 1 },
  [
    'Unterarme an die Wand, Ellbogen etwa auf Schulterhöhe',
    'Leicht gegen die Wand drücken und schräg nach oben schieben',
    'Schulterblätter drehen mit, Rippen bleiben unten',
  ],
  [],
);
// Arms
EXTRA(
  'liegeeng',
  'Enger Liegestütz',
  'Arme',
  'bw',
  [8, 15],
  2.5,
  { part: 1 },
  [
    'Hände etwa schulterbreit oder etwas enger aufsetzen',
    'Ellbogen nah am Körper führen',
    'Körper bleibt eine gerade Linie',
    'Bei Handgelenkschmerz weiter greifen oder Griffe nehmen',
  ],
  [],
);
EXTRA(
  'dipbank',
  'Dips an der Bank',
  'Arme',
  'bw',
  [10, 15],
  2.5,
  { part: 1 },
  [
    'Rücken bleibt nah an der Bank, Schultern unten',
    'Nicht tief gehen, die Schulter wird hier sehr weit nach hinten gedehnt',
    'Füße näher heran macht es leichter',
    'Bei Schulterschmerz enge Liegestütze wählen',
  ],
  [],
);
EXTRA(
  'schraegcurl',
  'Bizepscurl auf der Schrägbank',
  'Arme',
  'wr',
  [8, 12],
  1,
  { uni: 1 },
  [
    'Lehne auf etwa 45 bis 60 Grad, Arme hängen senkrecht',
    'Oberarme bleiben hinten, unten voll dehnen',
    'Langsam ablassen, leichter als im Stand beginnen',
    'Gewicht einer Hantel eintragen',
  ],
  [],
);
EXTRA(
  'szcurl',
  'Bizepscurl mit SZ-Stange',
  'Arme',
  'wr',
  [8, 12],
  2.5,
  {},
  [
    'Der gewinkelte Griff ist oft angenehmer für die Handgelenke',
    'Ellbogen bleiben am Körper, Oberkörper ruhig',
    'Unten Arme ganz strecken',
    'Aufs Anspannen des Bizeps achten, nicht nur aufs Gewicht',
  ],
  [],
);
EXTRA(
  'konz',
  'Konzentrationscurl',
  'Arme',
  'wr',
  [10, 12],
  1,
  { uni: 1 },
  [
    'Oberarm an die Innenseite des Oberschenkels lehnen',
    'Nur der Unterarm bewegt sich',
    'Unten Arm ganz strecken, langsam ablassen',
  ],
  [],
);
EXTRA(
  'spider',
  'Spider Curl',
  'Arme',
  'wr',
  [10, 12],
  1,
  {},
  [
    'Brust liegt auf der Schrägbank, Arme hängen senkrecht',
    'Oberarme bleiben senkrecht, oben kurz anspannen',
    'Unten Arme ganz strecken',
    'Gewicht einer Hantel eintragen',
  ],
  [],
);
EXTRA(
  'hammerx',
  'Hammercurl vor dem Körper',
  'Arme',
  'wr',
  [8, 12],
  1,
  { uni: 1 },
  [
    'Handfläche zeigt zum Körper',
    'Hantel zur gegenüberliegenden Schulter führen',
    'Ellbogen bleibt am Körper, Oberkörper dreht nicht mit',
    'Gewicht einer Hantel eintragen',
  ],
  [],
);
EXTRA(
  'scottm',
  'Preacher Curl an der Maschine',
  'Arme',
  'wr',
  [8, 12],
  2.5,
  {},
  [
    'Achseln schließen oben am Polster ab, Ellbogen auf Höhe des Drehpunkts',
    'Unten langsam fast ganz strecken, nicht fallen lassen',
    'Schultern bleiben ruhig',
  ],
  [],
);
EXTRA(
  'bayes',
  'Bizepscurl am Kabel hinter dem Körper',
  'Arme',
  'wr',
  [10, 12],
  1,
  { uni: 1 },
  [
    'Rolle unten, Rücken zum Kabelturm, einen Schritt nach vorn',
    'Arm hinter dem Körper, der Ellbogen bleibt hinten',
    'Unten voll dehnen, langsam ablassen',
  ],
  [],
);
EXTRA(
  'obcurl',
  'Langhantelcurl im Obergriff',
  'Arme',
  'wr',
  [8, 12],
  2.5,
  {},
  [
    'Handflächen zeigen nach unten, Handgelenke gerade halten',
    'Ellbogen bleiben am Körper',
    'Leichter als beim normalen Curl anfangen',
  ],
  [],
);
EXTRA(
  'zottman',
  'Zottman Curl',
  'Arme',
  'wr',
  [8, 12],
  1,
  {},
  [
    'Mit Handflächen nach oben hochcurlen',
    'Oben drehen und mit Handflächen nach unten langsam ablassen',
    'Gewicht so wählen, dass das Ablassen kontrolliert bleibt',
    'Gewicht einer Hantel eintragen',
  ],
  [],
);
EXTRA(
  'unterob',
  'Unterarmcurl im Obergriff',
  'Arme',
  'wr',
  [12, 20],
  1,
  {},
  [
    'Unterarme liegen auf den Oberschenkeln, Handflächen nach unten',
    'Handrücken langsam heben, ganz absenken',
    'Leichter als beim Curl mit Handflächen nach oben',
  ],
  [],
);
EXTRA(
  'unterhr',
  'Unterarmcurl hinter dem Rücken',
  'Arme',
  'wr',
  [12, 20],
  2.5,
  {},
  [
    'Stange hinter dem Gesäß halten, Arme gestreckt',
    'Bis in die Finger rollen lassen, dann einrollen',
    'Nur Finger und Handgelenke bewegen sich',
  ],
  [],
);
EXTRA(
  'wickler',
  'Handgelenkroller',
  'Arme',
  'wr',
  [2, 4],
  1,
  {},
  [
    'Arme gestreckt vor dem Körper, Schultern unten',
    'Abwechselnd mit großer Bewegung aus dem Handgelenk aufrollen',
    'Genauso langsam abrollen, nicht fallen lassen',
    'Eine Wiederholung ist einmal ganz auf und ab',
  ],
  [],
);
EXTRA(
  'skullkh',
  'Trizepsdrücken liegend mit Kurzhanteln',
  'Arme',
  'wr',
  [8, 12],
  1,
  {},
  [
    'Oberarme leicht nach hinten geneigt und ruhig halten',
    'Hanteln neben den Kopf absenken, Handflächen zueinander',
    'Ellbogen zeigen nach oben, nicht nach außen',
    'Gewicht einer Hantel eintragen',
  ],
  [],
);
EXTRA(
  'trizseil',
  'Trizepsdrücken mit Seil',
  'Arme',
  'wr',
  [10, 15],
  2.5,
  {},
  [
    'Ellbogen bleiben am Körper, leicht vorneigen',
    'Unten Arme ganz strecken, die Seilenden dürfen auseinandergehen',
    'Langsam zurück, Schultern bleiben unten',
  ],
  [],
);
EXTRA(
  'triz1',
  'Trizepsdrücken einarmig',
  'Arme',
  'wr',
  [10, 15],
  1,
  { uni: 1 },
  ['Ellbogen bleibt am Körper', 'Arm unten ganz strecken', 'Langsam zurück, Oberkörper dreht nicht mit'],
  [],
);
EXTRA(
  'kickback',
  'Trizeps-Kickback',
  'Arme',
  'wr',
  [10, 15],
  1,
  { uni: 1 },
  [
    'Vorbeugen und abstützen, Oberarm bleibt parallel zum Rumpf',
    'Arm hinten ganz strecken, kurz halten',
    'Langsam zurück, nicht schwingen',
  ],
  [],
);
// Legs
EXTRA(
  'rdlkh',
  'Rumänisches Kreuzheben mit Kurzhanteln',
  'Beine',
  'wr',
  [8, 12],
  2,
  {},
  [
    'Hüfte nach hinten schieben, Knie leicht gebeugt lassen',
    'Hanteln dicht an den Beinen führen',
    'Absenken, bis die Beinrückseite deutlich zieht, Rücken bleibt stabil',
    'Gewicht einer Hantel eintragen',
  ],
  [],
);
EXTRA(
  'rdl1',
  'Rumänisches Kreuzheben einbeinig',
  'Beine',
  'wr',
  [8, 12],
  2,
  { uni: 1 },
  [
    'Standbein leicht gebeugt, Hüfte nach hinten schieben',
    'Hüfte bleibt waagerecht und dreht nicht auf',
    'Hinteres Bein und Rücken bilden eine Linie',
    'Gewicht in der Hand gegenüber dem Standbein fordert das Gesäß mehr',
  ],
  [],
);
EXTRA(
  'presse1',
  'Beinpresse einbeinig',
  'Beine',
  'wr',
  [8, 12],
  5,
  { uni: 1 },
  [
    'Fuß mittig auf die Platte, Ferse bleibt liegen',
    'Becken bleibt gerade am Polster',
    'Knie folgt den Zehen, oben nicht hart durchstrecken',
  ],
  [],
);
EXTRA(
  'sissy',
  'Sissy Squat',
  'Beine',
  'bw',
  [8, 15],
  2.5,
  { part: 1 },
  [
    'Mit einer Hand festhalten, Fersen heben ab',
    'Hüfte bleibt gestreckt, Knie schieben nach vorn, Oberkörper lehnt zurück',
    'Mit kleiner Bewegung beginnen und langsam vergrößern',
    'Bei Knieschmerzen Beinstrecker wählen',
  ],
  [],
);
EXTRA(
  'ausfallr',
  'Ausfallschritt rückwärts',
  'Beine',
  'wr',
  [8, 12],
  2,
  { uni: 1 },
  [
    'Großer Schritt nach hinten, Gewicht bleibt auf dem vorderen Fuß',
    'Hinteres Knie sinkt Richtung Boden',
    'Über den ganzen vorderen Fuß hochdrücken',
    'Gewicht einer Hantel eintragen',
  ],
  [],
);
EXTRA(
  'ausfallg',
  'Ausfallschritte im Gehen',
  'Beine',
  'wr',
  [10, 20],
  2,
  {},
  [
    'Schritt etwa so lang wie dein Bein, Füße hüftbreit',
    'Hinteres Knie sinkt Richtung Boden, vorderes folgt den Zehen',
    'Ruhig stehen, bevor der nächste Schritt kommt',
    'Jeder Schritt zählt als Wiederholung',
  ],
  [],
);
EXTRA(
  'ausfalls',
  'Ausfallschritt seitlich',
  'Beine',
  'wr',
  [8, 12],
  2,
  { uni: 1 },
  [
    'Weiter Schritt zur Seite, Hüfte nach hinten schieben',
    'Ganzer Fuß bleibt am Boden, Knie folgt den Zehen',
    'Anderes Bein bleibt gestreckt, dann zurückdrücken',
  ],
  [],
);
EXTRA(
  'beugerst',
  'Beinbeuger stehend',
  'Beine',
  'wr',
  [10, 15],
  2.5,
  { uni: 1 },
  [
    'Oberschenkel bleibt am Polster, Knie auf Höhe des Drehpunkts',
    'Ferse zum Gesäß ziehen, oben kurz anspannen',
    'Langsam ablassen, kein Hohlkreuz',
  ],
  [],
);
EXTRA(
  'thrust1',
  'Hip Thrust einbeinig',
  'Beine',
  'bw',
  [8, 15],
  2.5,
  { part: 1, uni: 1 },
  [
    'Unterkante der Schulterblätter liegt an der Bank',
    'Unterschenkel des Standbeins steht oben etwa senkrecht',
    'Becken oben waagerecht halten, Gesäß anspannen, kein Hohlkreuz',
  ],
  [],
);
EXTRA(
  'bridge1',
  'Glute Bridge einbeinig',
  'Beine',
  'bw',
  [10, 15],
  2.5,
  { part: 1, uni: 1 },
  [
    'Ein Bein bleibt gestreckt in der Luft',
    'Über den ganzen Fuß hochdrücken',
    'Becken bleibt waagerecht, kein Hohlkreuz',
  ],
  [],
);
EXTRA(
  'seitbein',
  'Seitliches Beinheben liegend',
  'Beine',
  'bw',
  [12, 20],
  2.5,
  { part: 1, uni: 1 },
  [
    'Auf der Seite liegen, Körper in einer Linie',
    'Zehen zeigen nach vorn oder leicht nach unten, nie nach oben',
    'Bein etwas nach hinten und gestreckt anheben, Becken kippt nicht',
  ],
  [],
);
EXTRA(
  'clam',
  'Muschel',
  'Beine',
  'bw',
  [12, 20],
  2.5,
  { part: 1, uni: 1 },
  [
    'Auf der Seite liegen, Knie gebeugt, Füße bleiben zusammen',
    'Oberes Knie öffnen, Becken rollt nicht nach hinten',
    'Oben kurz halten, langsam zurück',
    'Schwerer: Band über die Knie',
  ],
  [],
);
EXTRA(
  'bandgang',
  'Seitgang mit Band',
  'Beine',
  'bw',
  [10, 20],
  2.5,
  { part: 1 },
  [
    'Band um die Knöchel, leichter ist es über den Knien',
    'Leicht in die Knie und Hüfte gehen, Oberkörper ruhig',
    'Kontrollierte Schritte, das Band bleibt immer gespannt',
    'Je Seite zählen',
  ],
  [],
);
EXTRA(
  'abduktk',
  'Beinabspreizen am Kabel',
  'Beine',
  'wr',
  [12, 15],
  2.5,
  { uni: 1 },
  [
    'Manschette am äußeren Knöchel, festhalten',
    'Bein gestreckt zur Seite führen, Zehen zeigen nach vorn',
    'Oberkörper kippt nicht zur anderen Seite',
  ],
  [],
);
EXTRA(
  'adduktk',
  'Beinheranziehen am Kabel',
  'Beine',
  'wr',
  [12, 15],
  2.5,
  { uni: 1 },
  [
    'Manschette am inneren Knöchel, festhalten',
    'Bein vor dem Standbein vorbeiziehen',
    'Langsam zurück, bis es innen dehnt, Becken bleibt ruhig',
  ],
  [],
);
EXTRA(
  'kniehebk',
  'Knieheben am Kabel',
  'Beine',
  'wr',
  [10, 15],
  2.5,
  { uni: 1 },
  [
    'Manschette am Fuß, Rücken zum Kabel, festhalten',
    'Knie über Hüfthöhe ziehen, kurz halten',
    'Langsam zurück, nicht zurücklehnen oder ins Hohlkreuz gehen',
  ],
  [],
);
EXTRA(
  'kneiau',
  'Knieheben nach außen',
  'Beine',
  'bw',
  [10, 15],
  2.5,
  { part: 1, uni: 1 },
  [
    'Knie beugen und schräg nach außen heben',
    'Ferse zeigt dabei nach innen zum anderen Bein',
    'Oberkörper bleibt aufrecht, langsam ablassen',
  ],
  [],
);
EXTRA(
  'slraussen',
  'Beinheben gestreckt mit Fuß nach außen',
  'Beine',
  'bw',
  [10, 15],
  2.5,
  { part: 1, uni: 1 },
  [
    'Auf dem Rücken, anderes Knie gebeugt',
    'Fußspitze zeigt nach außen, Knie bleibt gestreckt',
    'Bein nur bis Höhe des anderen Knies heben, langsam ablassen',
  ],
  [],
);
EXTRA(
  'fersezug',
  'Ferse am Schienbein hochziehen',
  'Beine',
  'bw',
  [10, 15],
  2.5,
  { part: 1, uni: 1 },
  [
    'Auf dem Rücken, Knie fällt nach außen',
    'Ferse gleitet am anderen Schienbein bis zum Knie',
    'Langsam zurück, Becken bleibt ruhig',
  ],
  [],
);
EXTRA(
  'wadeein',
  'Wadenheben einbeinig',
  'Beine',
  'wr',
  [10, 15],
  2,
  { uni: 1 },
  [
    'Fußballen auf die Stufe, leicht festhalten',
    'Knie bleibt gestreckt',
    'Ferse langsam ganz absenken, dann hoch auf den Ballen',
  ],
  [],
);
EXTRA(
  'wadem',
  'Wadenheben an der Maschine',
  'Beine',
  'wr',
  [10, 15],
  5,
  {},
  [
    'Schultern unter die Polster, Knie gestreckt, aber nicht überstreckt',
    'Fersen langsam ganz absenken, unten voll dehnen',
    'Nicht federn, Knie arbeiten nicht mit',
  ],
  [],
);
EXTRA(
  'wadepr',
  'Wadendrücken an der Beinpresse',
  'Beine',
  'wr',
  [10, 15],
  5,
  {},
  [
    'Nur die Fußballen auf die Platte, Sicherung bleibt eingerastet',
    'Knie fast gestreckt, aber nicht hart durchgedrückt',
    'Fersen langsam in die Dehnung absenken',
  ],
  [],
);
EXTRA(
  'wadekn',
  'Wadenheben mit gebeugten Knien',
  'Beine',
  'wr',
  [12, 20],
  2,
  {},
  [
    'Knie bleiben die ganze Zeit gleich gebeugt',
    'Hoch auf die Fußballen, langsam absenken',
    'Trainiert vor allem den Schollenmuskel, für die Zwillingswade Knie strecken',
  ],
  [],
);
EXTRA(
  'wandwad',
  'Wadenheben im Wandsitz',
  'Beine',
  'bw',
  [12, 20],
  2.5,
  { part: 1 },
  ['Rücken an der Wand, Knie gebeugt', 'Fersen heben, Hüfte bleibt auf gleicher Höhe', 'Fersen langsam absenken'],
  [],
);
EXTRA(
  'tibwand',
  'Zehenheben an der Wand',
  'Beine',
  'bw',
  [15, 25],
  2.5,
  { part: 1 },
  [
    'Gesäß und Rücken an die Wand, Füße etwa 20 bis 30 cm davor',
    'Knie gestreckt, Zehen so hoch wie möglich ziehen',
    'Langsam ablassen',
    'Füße weiter vor macht es schwerer',
  ],
  [],
);
EXTRA(
  'tibsitz',
  'Zehenheben im Sitzen',
  'Beine',
  'bw',
  [15, 25],
  2.5,
  { part: 1 },
  [
    'Fersen bleiben am Boden, Zehen hoch zum Schienbein ziehen',
    'Oben kurz halten, langsam ablassen',
    'Für mehr Last ein Gewicht auf die Zehen legen',
  ],
  [],
);
EXTRA(
  'fersengang',
  'Fersengang',
  'Beine',
  'iso',
  [30, 60],
  2.5,
  {},
  [
    'Auf den Fersen gehen, Zehen bleiben oben',
    'Kleine, ruhige Schritte, Knie fast gestreckt',
    'Bei Unsicherheit neben einer Wand gehen',
  ],
  [],
);
// Core
EXTRA(
  'kniehang',
  'Hängendes Knieheben',
  'Rumpf',
  'bw',
  [8, 15],
  2.5,
  { part: 1 },
  [
    'Aus dem ruhigen Hang Schulterblätter leicht nach unten ziehen',
    'Knie heben und am Ende das Becken nach oben rollen',
    'Langsam ablassen, nicht schwingen',
  ],
  [],
);
EXTRA(
  'toesbar',
  'Zehen zur Stange',
  'Rumpf',
  'bw',
  [5, 10],
  2.5,
  { part: 1 },
  [
    'Schulterblätter nach unten ziehen, Rumpf fest',
    'Beine so gestreckt wie möglich zur Stange führen, Becken rollt ein',
    'Langsam ablassen, ohne Schwung',
    'Vorher hängendes Knieheben beherrschen',
  ],
  [],
);
EXTRA(
  'crunchball',
  'Crunch auf dem Ball',
  'Rumpf',
  'bw',
  [12, 20],
  2.5,
  { part: 1 },
  [
    'Unterer Rücken liegt auf dem Ball, Füße fest am Boden',
    'Unten leicht über den Ball dehnen',
    'Rippen zum Becken einrollen, nicht am Kopf ziehen',
  ],
  [],
);
EXTRA(
  'bicycle',
  'Fahrrad-Crunch',
  'Rumpf',
  'bw',
  [15, 30],
  2.5,
  { part: 1 },
  [
    'Unterer Rücken bleibt am Boden',
    'Schulter und gegenüberliegendes Knie zueinander drehen, anderes Bein strecken',
    'Langsam wechseln, nicht am Kopf ziehen',
  ],
  [],
);
EXTRA(
  'revcrunch',
  'Reverse Crunch',
  'Rumpf',
  'bw',
  [10, 20],
  2.5,
  { part: 1 },
  [
    'Knie gebeugt, Arme neben dem Körper',
    'Becken vom Boden rollen, Knie Richtung Brust, nicht schwingen',
    'Langsam wieder ablegen, unterer Rücken bleibt am Boden',
  ],
  [],
);
EXTRA(
  'copen',
  'Copenhagen Plank',
  'Rumpf',
  'iso',
  [15, 40],
  2.5,
  { uni: 1 },
  [
    'Ellbogen unter der Schulter, oberes Bein liegt auf der Bank',
    'Leichter: Knie auf die Bank statt Fuß',
    'Becken hochdrücken, Körper bleibt gerade',
    'Bei deutlichem Leistenschmerz leichtere Stufe wählen',
  ],
  [],
);
EXTRA(
  'hollowrock',
  'Hollow Rocks',
  'Rumpf',
  'bw',
  [10, 20],
  2.5,
  { part: 1 },
  [
    'Erst den Hollow Hold sicher beherrschen',
    'Unterer Rücken bleibt rund am Boden',
    'Der ganze Körper wippt als ein Stück, klein und ruhig',
  ],
  [],
);
EXTRA(
  'russian',
  'Russian Twist',
  'Rumpf',
  'wr',
  [16, 30],
  1,
  {},
  [
    'Leicht zurücklehnen, Rücken lang, Füße am Boden machen es leichter',
    'Aus dem Rumpf drehen, nicht nur mit den Armen',
    'Langsam und ohne Schwung, bei Rückenschmerz Pallof Press wählen',
  ],
  [],
);
EXTRA(
  'holzh',
  'Holzhacker am Kabel',
  'Rumpf',
  'wr',
  [10, 15],
  2.5,
  { uni: 1 },
  [
    'Rolle oben, seitlich zum Kabel stehen',
    'Arme fast gestreckt schräg nach unten zur anderen Hüfte ziehen',
    'Hüfte und Rumpf drehen gemeinsam, der hintere Fuß dreht mit',
    'Langsam zurück',
  ],
  [],
);
EXTRA(
  'koffer',
  'Koffertragen einseitig',
  'Rumpf',
  'iso',
  [30, 60],
  2,
  { uni: 1 },
  [
    'Nur eine Seite trägt Gewicht',
    'Aufrecht bleiben, nicht zur Seite kippen, Schultern waagerecht',
    'Kurze, ruhige Schritte, danach Seite wechseln',
  ],
  [],
);
// Mobility
EXTRA(
  'vorbsitz',
  'Vorbeuge im Sitzen halten',
  'Mobilität',
  'iso',
  [30, 90],
  2.5,
  {},
  [
    'Aus der Hüfte nach vorn kippen, bei Bedarf auf ein Kissen setzen',
    'Knie dürfen leicht gebeugt sein',
    'Nur bis es deutlich zieht, ruhig atmen',
  ],
  [],
);
EXTRA(
  'taubrueck',
  'Taube auf dem Rücken',
  'Mobilität',
  'iso',
  [30, 60],
  2.5,
  { uni: 1 },
  [
    'Knöchel auf das andere Knie legen, Fuß anziehen',
    'Oberschenkel zur Brust ziehen, bis es im Gesäß dehnt',
    'Kopf und Rücken bleiben entspannt liegen',
  ],
  [],
);
EXTRA(
  'wadedso',
  'Wadendehnung mit gebeugtem Knie',
  'Mobilität',
  'iso',
  [30, 60],
  2.5,
  { uni: 1 },
  [
    'Schrittstellung vor der Wand, hinteres Knie beugen',
    'Hintere Ferse bleibt am Boden, Fuß zeigt nach vorn',
    'Dehnt die tiefe Wade, der Zug sitzt weiter unten',
  ],
  [],
);
// Athletics
EXTRA(
  'boxsitz',
  'Box Jump aus dem Sitz',
  'Athletik',
  'jump',
  [3, 5],
  5,
  {},
  [
    'Ruhig sitzen, Füße stehen fest',
    'Ohne Schwung aus dem Sitz explosiv abspringen',
    'Leise und weich landen, Knie und Hüfte gebeugt, Knie fallen nicht nach innen',
    'Heruntersteigen',
  ],
  [],
);
EXTRA(
  'box1',
  'Box Jump einbeinig',
  'Athletik',
  'jump',
  [3, 5],
  5,
  { uni: 1 },
  [
    'Erst den beidbeinigen Box Jump sicher beherrschen',
    'Mit einem Bein abspringen, auf beiden leise und weich landen',
    'Mit niedriger Box anfangen',
    'Knie fällt nicht nach innen, heruntersteigen',
  ],
  [],
);
EXTRA(
  'swing1',
  'Kettlebell Swing einarmig',
  'Athletik',
  'wr',
  [8, 15],
  2,
  { uni: 1 },
  [
    'Hüfte beugen statt in die Hocke gehen',
    'Hüfte explosiv strecken, der Arm führt nur',
    'Schultern bleiben gerade ausgerichtet, Rumpf dreht nicht mit',
  ],
  [],
);
EXTRA(
  'swingus',
  'Kettlebell Swing über Kopf',
  'Athletik',
  'wr',
  [10, 15],
  2,
  {},
  [
    'Erst den normalen Swing beherrschen',
    'Kugel mit dem Schwung der Hüfte über den Kopf führen, nicht mit den Armen heben',
    'Oben Rippen unten halten, kein Hohlkreuz',
    'Kommen die Arme nicht frei über den Kopf, beim normalen Swing bleiben',
  ],
  [],
);
EXTRA(
  'cleanh',
  'Hang Clean',
  'Athletik',
  'wr',
  [3, 5],
  2.5,
  {},
  [
    'Start mit der Stange über den Knien, Rücken stabil',
    'Stange nah am Körper, Hüfte explosiv strecken',
    'Ellbogen schnell nach vorn, mit gebeugten Knien auffangen',
    'Erst mit leichter Stange lernen',
  ],
  [],
);
EXTRA(
  'jerk',
  'Push Jerk',
  'Athletik',
  'wr',
  [3, 5],
  2.5,
  {},
  [
    'Kurz und senkrecht einknicken, dann explosiv abdrücken',
    'Unter die Stange gehen, mit gestreckten Armen und leicht gebeugten Knien auffangen',
    'Erst sicher stehen, dann ganz aufrichten',
    'Erst mit leichter Stange lernen',
  ],
  [],
);
EXTRA(
  'slams',
  'Medizinball-Slam seitlich',
  'Athletik',
  'wr',
  [6, 10],
  1,
  {},
  [
    'Ball ohne starken Rückprall verwenden',
    'Ball über den Kopf führen, neben dem Fuß aufschlagen',
    'Hüfte und Füße drehen mit',
    'Seiten abwechseln',
  ],
  [],
);
EXTRA(
  'rotwurf',
  'Rotationswurf mit Medizinball',
  'Athletik',
  'wr',
  [5, 8],
  1,
  { uni: 1 },
  [
    'Seitlich zur Wand stehen, Knie leicht gebeugt',
    'Aus Hüfte und Rumpf drehen, der hintere Fuß dreht mit',
    'Ball so schnell wie möglich werfen, leichter Ball reicht',
  ],
  [],
);
/* Exercise: main strands | assisting | stabilizing (only hold, e.g. grip, core, shoulder blade). What they count is in SHARES */
export const ASSISTING = `bank bm bu|bo dv ts td|rota sa;schraeg bo dv|bm ts td|rota sa;khbank bm bu|bo dv ts td|rota sa;khschraeg bo dv|bm ts td|rota sa;brustm bm|bo bu dv ts td|sa;kabelfly bm|bo bu dv|sa rota bk ao;butterfly bm|bo bu dv|sa bk;liege bm bu|bo dv td ts|ao au sa rota;liegegr bm bu|bo dv td ts|ao au sa rota;dip bu ts td|bm dv tl|sa tu rota
kreuz gm uruecken bf se|vl vm to adduktoren|lat tm fb ao obl;rdl bf se gm|uruecken|fb lat ao;knie vl vm gm|adduktoren uruecken|ao gd so rf;front vl vm gm|uruecken adduktoren|ao tm so rf;goblet vl vm gm|adduktoren|ao uruecken fb bl rf;hack vl vm gm|adduktoren|ga rf;presse vl vm gm|adduktoren|rf;strecker rf vl vm|;ausfall vl vm gm|gd adduktoren|bf so ao rf;bss vl vm gm|gd adduktoren|bf so ao rf;stepup vl vm gm|gd adduktoren|ga so ao rf;pistol vl vm gm|gd adduktoren|au ao so rf;wandsitz vl vm|gm|adduktoren rf
beugersi bf se|ga sar;beugerli bf se|ga sar;nordic bf se|ga sar|gm uruecken ao;thrust gm||gd vl vm ao bf se;bridge gm|bf se|gd uruecken ao;wadest ga|so;wadesi so||ga;addukt adduktoren|;abdukt gd|gm;sumo gm adduktoren|vl vm uruecken bf|to fb lat tm ao;trapbar gm vl vm|bf uruecken adduktoren|to fb lat tm ao;hyper uruecken gm bf se|
press dv|ds ts td bo|to sa rota ao uruecken;khpress dv|ds ts td|to sa rota;seit ds|to|dv rota sa dh;kabelseit ds|to|dv rota sa dh;frontheb dv|bo ds|to sa ao;revfly dh|tm rota|to ds uruecken;facepull dh tm|rota tu to|ds bl bk;aussen rota|dh|tm;aufrud ds to|dv bl bk|bra fb;pike dv ts|ds bo td|to sa ao rota
rudern lat tm|dh tu bl bk uruecken bra|fb bf gm;khr lat|tmj tm dh bl bk bra|fb obl;klimm lat tmj|tu bl bk bra tm dh rota|fb ao;chin lat|tmj bra bl bk dh rota|fb tu ao tm;latzug lat tmj|tu tm bl bk bra dh|fb rota;invrow tm lat|dh bl bk bra tu|fb ao gm;kabelrud lat tm|tmj tu dh bl bk bra|fb uruecken;tbar lat tm|dh bl bk uruecken bra|fb bf gm;brustrud tm lat|dh bl bk bra|fb;latdr lat tmj|tl|ao fb dh;shrug to||fb tm
curl bl bk bra|brr|fb dv;hammer bra brr|bl bk|fb dv;lhcurl bl bk bra|brr|fb dv;scott bk bra bl brr||fb;scottsz bk bra bl brr||fb;kabelcurl bl bk bra|brr|fb;triz ts td tl||ao fb;skull tl|td ts|fb;ueberkopf tl ts td||ao fb;engbank ts td|bm dv tl|sa rota;unterarm fb|brr
plank ao au|obl|dv sa gm rf;beinheb au hueftb|ao obl sar|fb lat rf;crunch ao|au|obl;kabelcr ao|au obl|hueftb lat;seitst obl|gd|ds au adduktoren;hollow au ao|hueftb rf obl|dv;abwheel ao au|obl lat|sa tl dv gm;pallof obl|au|dv ts gd;lsit au hueftb|rf ts ao|lat sa vl;farmer fb to|obl gd|tm uruecken ao ga tu
hang fb lat|tu|dv ao;hang1 fb lat|tu|obl rota;hocke gm vl vm|so adduktoren|uruecken ao ti;hueft hueftb|rf sar|gm ao;vorbeuge bf se|ga uruecken;jeff uruecken bf se|gm|fb lat;taube gm gd|hueftb;couch rf hueftb||gm;frosch adduktoren|;pancake adduktoren se|bf;spagat bf se hueftb|rf adduktoren;brustd bm|bo bl dv;bruecke gm uruecken|dv bf|ts to;waded ga|so
box gm vl vm|rf ga so|bf ao;weit gm vl vm|rf ga bf|so ao uruecken;vert gm vl vm|rf ga so|bf ao;swing gm bf se|uruecken|fb lat ao vl;clean gm vl vm to|bf uruecken ga|fb dv ao tm;pushp dv vl vm|ds ts td|gm ga to sa ao;slam ao lat|au obl tl|dv gm
lauf vl vm ga|gm bf se so hueftb|ti sar gd ao;rad vl vm|gm sar hueftb se|so bf rf ga;ruderg vl vm lat|gm tm bl bk|uruecken bf dh fb ao rf;cross vl vm gm|bf|ga lat dv;gehen ga so|gm vl vm bf se|ti gd;schwimm lat dv|tl bo|ao gm dh rota
schraegm bo dv|bm ts td|sa;brustiso bm|bo bu dv ts td|sa;schraegfly bo|bm dv|sa rota bk;dipm bu ts td|bm dv tl|tu;klimmband lat tmj|tu bl bk bra tm dh rota|fb;latm lat tmj|tu tm bl bk bra dh|fb rota;latein lat tmj|tu bl bk bra dh|fb obl rota;ruderm lat tm|tmj tu dh bl bk bra|fb;cossack vl vm gm adduktoren|gd|se so ao rf;knieheb hueftb|rf au sar|gd
rotband rota|dh|tm;ytw tu tm dh|rota ds|to uruecken;pressm dv|ds ts td|to sa;halo dv ds|rota to|ts ao fb;hammerk bra brr|bl bk|fb;trizk tl ts td|;crossc obl ao|au|hueftb;negcrunch ao|au hueftb;situp hueftb|rf ao au obl;crunchm ao|au obl rf
negbank bu bm|dv ts td|rota sa;flachfly bm|bo bu dv|rota sa bk;kabelflyu bo dv|bm|sa bk;kabelflyo bu|bm dv|sa bk;liegehoch bu bm|ts dv td|ao sa rota;liegefuss bo dv|bm td ts|ao sa rota;liegeeng ts td bm bu|dv|ao sa;liegering bm bu|bo dv td ts ao obl|sa rota
dipring bu ts td|bm dv tl|sa rota tu bk;dipbank ts td|tl dv bu|sa tu;rudunter lat|tm tmj dh uruecken bl bk bra|fb bf gm;pendlay tm lat|dh tu bl bk uruecken bra|fb bf gm;klimmneu lat tmj|tu bl bk brr bra dh rota|fb ao tm;aktivhang tu lat|tm|fb ao;latzugeng lat tmj|bra bl bk tm dh|fb rota;ruderring tm lat|dh bl bk bra tu|fb ao gm
kabelrudw tm dh|lat tu bl bk bra|fb uruecken;kabelrud1 lat tm|tmj dh bl bk bra|fb obl;tbarbrust tm lat|dh tu bl bk bra|fb;shrugkh to||fb tm;goodm uruecken bf se|gm|ao adduktoren;superman uruecken gm|tu dh|bf;yheb tu ds|tm dh|rota to;presssitz dv|ds ts td|to sa rota
khpressst dv|ds ts td|ao uruecken to sa rota obl;arnold dv ds|ts td|to sa rota bo;fronthebk dv|bo ds|to sa ao;revbutter dh|tm rota|to ds;revkabel dh|tm rota|to ds;aussenl rota|dh;innenrot rota|bm lat|dv;aufrudk ds to|dv bl bk|bra fb
pikehoch dv ts|ds bo td|to sa ao rota;hspu dv ts|ds to td|sa rota ao;scappush sa|bm dv|ao;punch sa|dv bm;wallslide sa||rota dv tu ds;schraegcurl bl bk bra|brr|fb;szcurl bl bk bra|brr|fb dv;konz bk bra bl|brr
spider bk bra bl|brr|fb;hammerx bra brr|bl bk|fb;scottm bk bra bl brr|;bayes bl bk bra|brr|fb;obcurl brr fs|bra bl bk|fb dv;zottman brr bl bk|bra fs fb|dv;unterob fs|brr;unterhr fb|
wickler fs fb|brr|dv;skullkh tl|td ts|fb;trizseil ts td tl||ao fb;triz1 ts td tl||ao fb;kickback tl ts|td|dh uruecken;rdlkh bf se gm|uruecken|fb lat ao;rdl1 bf se gm|gd uruecken|fb obl ga;presse1 vl vm gm|adduktoren|gd rf
sissy rf vl vm||ao;ausfallr vl vm gm|gd adduktoren|bf so ao rf;ausfallg vl vm gm|gd adduktoren|bf so ao rf;ausfalls vl vm gm adduktoren|gd|so ao rf;beugerst bf se|ga sar;thrust1 gm|gd|vl vm ao obl bf se;bridge1 gm|gd bf se|uruecken ao obl;seitbein gd|gm|obl
clam gd|gm;bandgang gd|gm|vl vm;abduktk gd|gm|obl ao;adduktk adduktoren|sar|gd ao;kniehebk hueftb|rf sar|au gd;kneiau sar hueftb|gd|rf au;slraussen sar rf|hueftb vm|au;fersezug sar|hueftb adduktoren|gd
wadeein ga|so|gd;wadem ga|so;wadepr ga|so;wadekn so||vl vm ga;wandwad so|vl vm|rf ga;tibwand ti|;tibsitz ti|;fersengang ti|
kniehang au hueftb|ao sar obl|fb lat rf;toesbar au ao hueftb|lat rf sar obl|fb;crunchball ao|au obl;bicycle obl ao|au hueftb|rf;revcrunch au|ao hueftb obl|rf;copen adduktoren|gd obl|ds ao;hollowrock au ao|hueftb rf obl|dv;russian obl|ao au hueftb|uruecken
holzh obl|ao lat|dv gm;koffer obl fb|gd to|uruecken ao ga tu;vorbsitz bf se|ga uruecken;taubrueck gm gd|;wadedso so|ga;boxsitz gm vl vm|rf ga so|bf ao;box1 gm vl vm|rf ga gd so|bf ao;swing1 gm bf se|obl uruecken|fb lat ao
swingus gm bf se dv|uruecken ds|fb lat ao;cleanh gm vl vm to|bf uruecken ga|fb dv ao tm;jerk dv vl vm|ds ts td ga|gm to sa ao;slams obl ao lat|au gm|dv tl;rotwurf obl gm|ao|dv ts gd`;
{
  const w = t => t.split(' ').filter(Boolean),
    m = {};
  ASSISTING.split(/[;\n]/).forEach(l => {
    const i = l.indexOf(' '),
      [a, b, c = ''] = l.slice(i + 1).split('|');
    m[l.slice(0, i)] = [w(a), w(b), w(c)];
  });
  EXERCISES.forEach(e => {
    if (!m[e.id]) throw Error('Stränge fehlen: ' + e.id);
    [e.P, e.Q, e.T] = m[e.id];
  });
}
export function builtIn(id) {
  return EXERCISES.find(e => e.id == id);
}
/* Share of the body weight moved per rep. Push-up measured (Wurm et al. 2010), whole-body exercises 1, the rest estimated from the shares of the body segments (de Leva 1996).
   Without an entry only the load counts: band (help unknown), Y-T-W, own exercises */
export const BODY_SHARE = {
  klimm: 1,
  chin: 1,
  dip: 1,
  liege: 0.64,
  liegegr: 0.64,
  pike: 0.7,
  invrow: 0.6,
  hyper: 0.6,
  bridge: 0.5,
  nordic: 0.9,
  pistol: 0.95,
  cossack: 0.9,
  knieheb: 0.2,
  beinheb: 0.4,
  crunch: 0.35,
  crossc: 0.35,
  negcrunch: 0.35,
  situp: 0.6,
  abwheel: 0.5,
  liegehoch: 0.5,
  liegefuss: 0.72,
  liegeeng: 0.64,
  liegering: 0.64,
  dipring: 1,
  dipbank: 0.5,
  klimmneu: 1,
  ruderring: 0.6,
  pikehoch: 0.8,
  hspu: 1,
  sissy: 0.8,
  thrust1: 0.5,
  bridge1: 0.5,
  kneiau: 0.2,
  kniehang: 0.3,
  toesbar: 0.45,
  crunchball: 0.35,
  bicycle: 0.35,
  revcrunch: 0.35,
};
