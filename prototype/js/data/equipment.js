export const KETTLEBELL = ['swing', 'swing1', 'swingus', 'halo'];
export const MEDICINE_BALL = ['slam', 'slams', 'rotwurf'];
/* The band alone is the resistance, body weight plays no role */
export const BANDS = ['rotband', 'bandgang'];
/* Equipment per exercise, for the filter. Own exercises have it in k */
export const GEAR_NAMES = {
  lh: 'Langhantel',
  kh: 'Kurzhantel',
  ma: 'Maschine',
  ka: 'Kabelzug',
  ko: 'Ohne Gerät',
  kb: 'Kettlebell',
  bd: 'Band',
  mb: 'Ball',
  so: 'Sonstiges',
};
export const GEAR = {};
`lh bank knie kreuz rdl press rudern schraeg tbar shrug front thrust sumo trapbar aufrud lhcurl scottsz skull engbank jeff clean pushp negbank rudunter pendlay goodm presssitz szcurl obcurl unterhr cleanh jerk
kh khbank khschraeg schraegfly khr brustrud seit frontheb revfly khpress curl hammer scott ueberkopf unterarm goblet bss ausfall stepup wadest farmer flachfly shrugkh yheb khpressst arnold aussenl punch schraegcurl konz spider hammerx zottman unterob skullkh kickback rdlkh rdl1 ausfallr ausfallg ausfalls wadeein wadekn koffer
ma brustm butterfly schraegm brustiso dipm latm ruderm hack presse strecker beugersi beugerli wadesi addukt abdukt pressm crunchm rad ruderg cross tbarbrust revbutter scottm presse1 beugerst wadem wadepr
ka kabelfly latzug latein kabelrud latdr kabelseit facepull aussen triz trizk kabelcurl hammerk kabelcr pallof kabelflyu kabelflyo latzugeng kabelrudw kabelrud1 fronthebk revkabel innenrot aufrudk bayes trizseil triz1 abduktk adduktk kniehebk holzh
ko klimm chin klimmband invrow dip liege liegegr pike hyper bridge nordic pistol cossack knieheb wandsitz hocke ytw beinheb crunch crossc situp negcrunch plank seitst hollow lsit hang hang1 hueft vorbeuge taube couch frosch pancake spagat brustd bruecke waded box weit vert lauf gehen schwimm liegehoch liegefuss liegeeng dipbank klimmneu aktivhang superman pikehoch hspu scappush wallslide sissy thrust1 bridge1 seitbein clam kneiau slraussen fersezug wandwad tibwand tibsitz fersengang kniehang toesbar bicycle revcrunch copen hollowrock vorbsitz taubrueck wadedso boxsitz box1
kb halo swing swing1 swingus goblet russian
bd klimmband rotband bandgang
mb slam slams rotwurf crunchball russian
so abwheel liegering dipring ruderring wickler`
  .split('\n')
  .forEach(l => {
    const [k, ...I] = l.split(' ');
    I.forEach(i => (GEAR[i] ??= []).push(k));
  });
