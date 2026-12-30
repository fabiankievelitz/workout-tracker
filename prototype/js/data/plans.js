/* Exercises that train the most of what is missing in o. After each chosen one three sets of it are counted, so that the next one covers something else.
 Known exercises and available equipment first, hard body weight exercises only if you already do them */
export const HARD_EXERCISES = new Set(
  'hspu pike pikehoch pistol nordic dipring liegering toesbar copen sissy abwheel ruderring kniehang beinheb hollowrock rdl1 obcurl zottman kneiau slraussen fersezug superman scappush punch wallslide halo ytw'.split(
    ' ',
  ),
);
/* Ready-made plans as a starting point: ID, name, description, workouts per week, workouts (exercise and sets) */
export const READY_PLANS =
  `gk3|Ganzkörper, 3 Tage|Jeder Muskel mehrmals pro Woche, gut für den Einstieg|3|Ganzkörper A:knie 3,bank 3,rudern 3,seit 3,rdl 2,wadest 4,kabelcr 3|Ganzkörper B:rdl 3,schraeg 3,latzug 3,abdukt 3,curl 3,ueberkopf 3,revcrunch 3|Ganzkörper C:strecker 3,press 3,kabelrud 3,facepull 3,addukt 3,dipm 3,wadesi 3,seitst 4
ok4|Oberkörper und Unterkörper, 4 Tage|Zweimal oben, zweimal unten, mit mehr Zeit je Muskel|4|Oberkörper A:bank 4,rudern 4,press 3,latzug 3,curl 3,skull 3|Unterkörper A:knie 4,rdl 3,strecker 3,wadest 4,kabelcr 3,addukt 3|Oberkörper B:schraeg 4,klimm 3,kabelrud 3,seit 4,facepull 3,kabelflyo 3,ueberkopf 2|Unterkörper B:rdl 3,presse 3,beugersi 3,abdukt 3,wadesi 4,revcrunch 3,seitst 4
ppl|Push, Pull, Beine, 6 Tage|Drücken, Ziehen und Beine getrennt, jede Einheit zweimal pro Woche|6|Push:bank 3,schraeg 3,press 3,seit 3,ueberkopf 3|Pull:rudern 3,latzug 3,facepull 3,curl 3,hyper 2,revcrunch 2|Beine:knie 4,rdl 3,addukt 2,abdukt 2,wadest 4,kabelcr 2,seitst 3
zh3|Zu Hause, 3 Tage|Du brauchst eine Klimmzugstange und zwei Kurzhanteln|3|Zu Hause A:liege 4,klimm 3,cossack 3,superman 4,crunch 3,seitst 3|Zu Hause B:liegefuss 3,klimm 3,bss 3,rdlkh 3,seit 4,revcrunch 3,wadeein 4|Zu Hause C:liege 3,chin 4,ausfallr 3,bridge1 3,ytw 4,liegeeng 3,bicycle 3,wandwad 3`
    .split('\n')
    .map(l => {
      const [k, n, d, w, ...t] = l.split('|');
      return {
        k,
        n,
        d,
        w: +w,
        t: t.map((x, i) => {
          const [a, b] = x.split(':');
          return {
            id: 't' + i,
            n: a,
            items: b.split(',').map(y => {
              const [e, s] = y.split(' ');
              return { e, n: +s };
            }),
          };
        }),
      };
    });
export const FIRST_TEMPLATES = ['gk3_t0', 'ok4_t0', 'ok4_t1', 'zh3_t0'];
