/* Variants: exercises of a group refer to each other under "How to". An exercise may be in several groups */
export const VARIANTS =
  `bank schraeg negbank engbank khbank;schraeg khschraeg schraegm;khbank khschraeg;brustm schraegm brustiso;kabelfly kabelflyu kabelflyo butterfly;schraegfly flachfly kabelfly
liege liegehoch liegefuss liegeeng liegering liegegr scappush pike pikehoch hspu;dip dipring dipbank dipm;klimm chin klimmneu klimmband aktivhang;latzug latzugeng latein latm
rudern rudunter pendlay brustrud;khr kabelrud1;kabelrud kabelrudw kabelrud1 ruderm;tbar tbarbrust brustrud;invrow ruderring;shrug shrugkh;hyper goodm superman
kreuz sumo rdl trapbar;rdl rdlkh rdl1 goodm;press presssitz khpress pushp;khpress khpressst arnold pressm;seit kabelseit revfly;frontheb fronthebk;revfly revbutter revkabel;aufrud aufrudk
aussen rotband aussenl innenrot;ytw yheb wallslide aktivhang;scappush punch wallslide;curl schraegcurl konz szcurl hammer zottman;lhcurl szcurl obcurl;hammer hammerx hammerk;scott scottsz scottm spider;kabelcurl bayes
unterarm unterob unterhr wickler;skull skullkh kickback;ueberkopf trizk;triz trizseil triz1;knie front goblet hack;goblet cossack pistol;strecker sissy;presse presse1;ausfall ausfallr ausfallg ausfalls bss stepup
beugersi beugerli beugerst nordic;thrust thrust1 bridge bridge1;abdukt abduktk bandgang seitbein clam;addukt adduktk copen;knieheb kniehebk kneiau;slraussen fersezug kneiau;wadest wadeein wadem wadepr;wadesi wadekn wandwad;tibwand tibsitz fersengang
beinheb kniehang toesbar;crunch crunchball bicycle crossc revcrunch;negcrunch situp;kabelcr crunchm;plank seitst;seitst copen;hollow hollowrock;pallof holzh russian;farmer koffer
hang hang1;hueft couch;vorbeuge vorbsitz;taube taubrueck;waded wadedso;bruecke bridge;box boxsitz box1;swing swing1 swingus;clean cleanh;pushp jerk;slam slams rotwurf;weit vert;wandsitz wandwad`
    .split(/[;\n]/)
    .map(l => l.split(' '));
/* Progressions: from easy to hard, an exercise is only in one, so that its step has one number. Extra weight comes last because it can grow without end. A name with _ is a step of the same exercise (PROGRESSION_STEPS: name, instructions, image if none of its own), it is entered there with its weight */
export const PROGRESSIONS =
  `liegehoch liege liegefuss liegering liege_last;dipbank dip dipring dip_last;pike pikehoch hspu;schraegm khschraeg khschraeg_pause
klimmband klimm klimm_last;invrow_knie invrow invrow_hoch;superman hyper hyper_last;hang hang_last hang1;ytw yheb yheb_pause;shrugkh shrug shrug_pause
seit seit_pause seit_halb;revbutter revfly revfly_pause;rotband aussen aussen_langsam;wallslide scappush scappush_hoch
curl schraegcurl schraegcurl_langsam;scottm scott scott_langsam;hammer obcurl obcurl_langsam;trizk ueberkopf ueberkopf_pause;unterob unterob_langsam wickler
cossack_fest cossack cossack_last;ausfall bss pistol_box pistol pistol_last;strecker sissy sissy_last;beugerli nordic_band nordic;rdlkh rdl1;bridge bridge1 thrust1
clam seitbein bandgang;copen_knie copen;kneiau slraussen slraussen_last;wadest wadeein wadeein_pause;wandwad wadekn wadesi;tibwand tibsitz tibsitz_last
crunch crunchball crunchball_last;hollow hollowrock;kniehang beinheb toesbar;lsit_knie lsit;seitst_knie seitst seitst_bein`
    .split(/[;\n]/)
    .map(l => l.split(' '));
export const PROGRESSION_STEPS = {
  liege_last: [
    'Mit Gewicht',
    'Hantelscheibe zwischen die Schulterblätter legen lassen, nicht auf den unteren Rücken. Eine Gewichtsweste geht auch.',
  ],
  dip_last: [
    'Mit Gewicht',
    'Scheibe an einen Dipgürtel hängen, sie bleibt vorn zwischen den Beinen. Klein anfangen und nicht tiefer gehen als ohne Gewicht.',
  ],
  khschraeg_pause: [
    'Pause unten',
    'Unten in der Dehnung 2 Sekunden stillhalten, Spannung behalten, dann ohne Schwung hochdrücken.',
    'khschraeg-b',
  ],
  klimm_last: [
    'Mit Gewicht',
    'Scheibe an einen Dipgürtel hängen oder eine Kurzhantel zwischen die Füße klemmen. Weiter ganz aushängen und bis über die Stange ziehen.',
  ],
  invrow_knie: [
    'Knie gebeugt',
    'Füße näher ans Gesäß stellen, Knie gebeugt. Eine höhere Stange macht es noch leichter.',
  ],
  invrow_hoch: [
    'Füße erhöht',
    'Fersen auf eine Bank oder Kiste legen, der Körper bleibt eine gerade Linie. Danach mit Gewichtsweste.',
  ],
  hyper_last: [
    'Mit Gewicht',
    'Hantelscheibe mit verschränkten Armen vor der Brust halten. Oben nur bis zur geraden Linie, nicht ins Hohlkreuz.',
  ],
  hang_last: [
    'Mit Gewicht',
    'Scheibe an einen Dipgürtel hängen. Erst danach einarmig, am Anfang mit der anderen Hand helfen.',
  ],
  yheb_pause: [
    'Oben halten',
    'Arme oben 2 Sekunden halten, Schultern bleiben weg von den Ohren. Gewicht dafür verringern.',
    'yheb-b',
  ],
  shrug_pause: ['Oben halten', 'Schultern oben 2 bis 3 Sekunden halten, dann langsam ganz ablassen.', 'shrug-b'],
  seit_pause: [
    'Oben halten',
    'Auf Schulterhöhe 2 Sekunden halten, ohne die Schultern hochzuziehen. Gewicht dafür verringern.',
    'seit-b',
  ],
  seit_halb: [
    'Halbe Wiederholungen anhängen',
    'Wenn keine ganze Wiederholung mehr geht, noch einige halbe in der unteren Hälfte machen. Nur im letzten Satz.',
    'seit-a',
  ],
  revfly_pause: [
    'Oben halten',
    'Arme oben 2 Sekunden halten, der Rücken bleibt still. Gewicht dafür verringern.',
    'revfly-b',
  ],
  aussen_langsam: [
    'Langsam zurück',
    'Den Arm in 3 bis 4 Sekunden zurücklassen, der Ellbogen bleibt am Körper. Gewicht erst danach erhöhen.',
    'aussen-b',
  ],
  scappush_hoch: [
    'Füße erhöht',
    'Füße auf eine Kiste, dadurch liegt mehr Gewicht auf den Schultern. Arme bleiben gestreckt, nur die Schulterblätter bewegen sich.',
  ],
  schraegcurl_langsam: [
    'Langsam ablassen',
    'In 3 bis 4 Sekunden ablassen, bis die Arme ganz gestreckt sind. Oberarme bleiben hinten.',
    'schraegcurl-a',
  ],
  scott_langsam: [
    'Langsam ablassen',
    'In 3 bis 4 Sekunden ablassen, unten nicht in die Streckung fallen lassen.',
    'scott-a',
  ],
  obcurl_langsam: ['Langsam ablassen', 'In 3 bis 4 Sekunden ablassen, die Handgelenke bleiben gerade.', 'obcurl-a'],
  ueberkopf_pause: [
    'Pause unten',
    'Unten in der Dehnung 2 Sekunden halten, die Ellbogen zeigen weiter nach oben.',
    'ueberkopf-a',
  ],
  unterob_langsam: [
    'Langsam ablassen',
    'Den Handrücken in 3 bis 4 Sekunden sinken lassen, beim Heben darf die andere Hand helfen.',
    'unterob-a',
  ],
  cossack_fest: [
    'Mit Festhalten',
    'An einem Pfosten oder Türrahmen festhalten. Die Hände sichern nur das Gleichgewicht, sie ziehen dich nicht hoch.',
  ],
  cossack_last: [
    'Mit Gewicht',
    'Gewicht eng vor der Brust halten, Ellbogen nach unten. Kettlebell seitlich am Griff fassen, Kurzhantel mit beiden Handflächen unter dem oberen Ende. Leicht anfangen, das hilft beim Gleichgewicht.',
  ],
  pistol_box: [
    'Auf die Kiste',
    'Langsam auf eine Kiste setzen und mit einem Bein wieder aufstehen. Die Kiste nach und nach niedriger wählen.',
  ],
  pistol_last: [
    'Mit Gewicht',
    'Gewicht eng vor der Brust halten. Kettlebell seitlich am Griff fassen, Kurzhantel mit beiden Handflächen unter dem oberen Ende. Erst wenn die Ferse unten sicher am Boden bleibt.',
  ],
  sissy_last: [
    'Mit Gewicht',
    'Hantelscheibe mit einer Hand vor die Brust drücken, mit der anderen festhalten. Nur, wenn die Knie dabei schmerzfrei sind.',
  ],
  nordic_band: [
    'Mit Bandhilfe',
    'Band hinter dir hoch befestigen und vor der Brust herumführen, es trägt dich unten am meisten. Mit der Zeit ein dünneres Band nehmen.',
  ],
  copen_knie: [
    'Auf dem Knie',
    'Das obere Knie statt des Fußes auf die Bank legen. Der kürzere Hebel macht es deutlich leichter.',
  ],
  slraussen_last: [
    'Mit Gewicht',
    'Leichte Gewichtsmanschette ans Fußgelenk. Das Knie bleibt gestreckt und der Fuß nach außen gedreht.',
  ],
  wadeein_pause: [
    'Pause unten',
    'Unten in der Dehnung 2 Sekunden halten, dann ohne Schwung hoch. Am Ende noch halbe Wiederholungen unten anhängen.',
    'wadeein-a',
  ],
  tibsitz_last: [
    'Mit Gewicht',
    'Erhöht sitzen und eine leichte Kettlebell über den Fußrücken hängen, am besten mit Schuhen. Eine Seite nach der anderen.',
  ],
  crunchball_last: [
    'Mit Gewicht',
    'Hantelscheibe mit verschränkten Armen vor der Brust halten. Der untere Rücken bleibt am Ball.',
  ],
  lsit_knie: ['Knie angezogen', 'Knie zur Brust ziehen und halten. Dann erst ein Bein strecken, später beide.'],
  seitst_knie: [
    'Auf den Knien',
    'Knie beugen und auf dem unteren Knie abstützen. Schulter, Hüfte und Knie bilden eine Linie.',
  ],
  seitst_bein: [
    'Oberes Bein angehoben',
    'Oberes Bein gestreckt anheben und oben halten, das Becken sinkt dabei nicht ab.',
  ],
};
