/* Poses and equipment of all exercises for the images (images.mjs). a = start, b = end, without b there is only one image, c = third image for exercises with three parts.
   Lengths in meters: x = sideways (left +), y = up, z = forward, floor at y = 0. All values apply to the left side and mirrored to the right,
   L:{…} and R:{…} override them for one side (on the right, too: x outward +).
   h: hip [y,z], n: tilt of the torso in degrees (− = on the back, 90 = on the belly), r: rounding, k: head against the torso, ro: roll around the spine, hub: shoulders raised
   Arms: g = grip [x,y,z] with e: direction in which the elbow points. Or oa/ua = direction of upper arm and forearm (rel: against the rib cage)
   auf: the bar lies at this place on the rib cage, schoss: on the pelvis, gx = grip width on it
   hand: ob = overhand grip, un = underhand grip, ne = neutral, st = vertical grip forward. hf = direction of the fingers (g is the wrist then), hq = direction to the little finger
   Legs: f = ankle [x,y,z] (frel: from the hip), kn: direction of the knees, aus: feet turned out, fp: toes pointing down, zh: toes raised, am: foot follows the shin, fk: the pelvis
   offen: flat hands (figure-model-open.js), frei: no shadow on the floor, cam: viewing angle [turned left from the front, from above] */
(()=>{
/* ---------- Equipment ---------- */
const lang=(T,c,r=.225)=>{T.profil([c[0]-.92,c[1],c[2]],[1,0,0],[[0,0],[0,.025],[.36,.025],[.36,.032],[.39,.032],[.39,.014],[1.45,.014],[1.45,.032],[1.48,.032],[1.48,.025],[1.84,.025],[1.84,0]],T.STAHL,20);T.beide(s=>T.scheibe([c[0]+.6*s,c[1],c[2]],[1,0,0],r))};
const lh=T=>lang(T,T.last||T.mitte),sz=T=>{const c=T.mitte,h=Math.abs(T.hz[0].p[0]-c[0]),w=T.nrm([0,T.hz[0].f[2],-T.hz[0].f[1]]),k=T.un?1:-1,p=([x,y])=>T.add(T.add(c,[x,0,0]),w,y*k),z=[[h+.33,.02],[h+.045,.02],[h-.045,-.02],[h-.12,.02],[0,-.02]];/* slanted piece exactly in the hand, across the forearm */T.beide(s=>{for(let i=0;i<4;i++)T.stab(p([s*z[i][0],z[i][1]]),p([s*z[i+1][0],z[i+1][1]]),i?.013:.022,T.STAHL);T.scheibe(p([(h+.15)*s,.02]),[1,0,0],.13,.022)})};
const hantel=(T,p,q,x=0)=>{T.profil(p,q,[[-.07-x,.015],[.07+x,.015]],T.STAHL,16);T.beide(s=>T.profil(T.add(p,q,s*x),T.mul(q,s),[[.066,0],[.066,.044],[.074,.052],[.128,.052],[.136,.044],[.136,0]],T.GUMMI,28))};
const kh=T=>T.hz.forEach(h=>hantel(T,h.p,h.q)),khSenk=T=>hantel(T,T.add(T.mitte,[0,-.066,-.02]),[0,1,0],.022) /* hangs with its upper end on both palms */;
const griffe=(T,l=.06)=>T.hz.forEach(h=>T.stab(T.add(h.p,h.q,-l),T.add(h.p,h.q,l),.016,T.STAHL));
const stange=(z=.62,b=.62)=>T=>{const y=T.hz[0].p[1],hz=T.hz[0].p[2];T.stab([-b,y,hz],[b,y,hz],.017,T.STAHL);T.beide(s=>{const x=(b-.1)*s;T.quader([x,(y+.06)/2,z],[.035,(y+.06)/2,.035],T.HELL);T.quader([x,y+.01,(z+hz)/2],[.018,.022,Math.abs(z-hz)/2],T.HELL)})};
const flach=(y,z0,z1,b=.15)=>T=>{T.quader([0,y-.04,(z0+z1)/2],[b,.04,(z1-z0)/2],T.POLSTER,0,.03);for(const z of[z0+.14,z1-.14]){T.quader([0,(y-.08)/2,z],[.03,(y-.08)/2,.03]);T.quader([0,.025,z],[.24,.025,.03])}};
/* Seat with backrest, matching hip h and tilt n (backrest len meters long, 0 = none) */
const sitz=(h,n,len=.78,t=.2)=>T=>{const[y,z]=h,s=y-.105;T.quader([0,s-.035,z+.06],[.17,.035,t],T.POLSTER,0,.025);T.quader([0,(s-.07)/2,z+.04],[.03,(s-.07)/2,.03]);T.quader([0,.025,z-.05],[.03,.025,.42]);T.beide(v=>T.quader([0,.025,z-.05+.42*v],[.24,.025,.03]));
 if(len){const c=T.add([0,y,z],T.app(T.rx(n),[0,len/2-.04,-K_RUECKEN-.03]));T.quader(c,[.15,len/2,.035],T.POLSTER,n,.03);const u=T.add([0,y,z],T.app(T.rx(n),[0,len*.55,-K_RUECKEN-.07]));T.stab(u,[0,.05,Math.min(u[2],z-.12)-.02],.022)}};
const K_RUECKEN=window.KOERPER.ruecken-.012;
/* Cable tower at z with the pulley at height y */
const turm=(z,y,x=0)=>T=>{const q=Math.abs(x)>.5,o_=y<1.3?.68:1.04;T.beide(s=>{const o=q?[x,0,z+.16*s]:[x+.16*s,0,z];T.quader(T.add(o,[0,o_,0]),[.022,o_,.022])});T.quader([x,o_*2,z],q?[.03,.03,.19]:[.19,.03,.03]);T.quader([x,.025,z],q?[.12,.025,.24]:[.24,.025,.12]);T.quader([x,.42,z],q?[.05,.30,.12]:[.12,.30,.05],T.GUMMI);
 const r=q?[x-.05*Math.sign(x),y,z]:[x,y,z-.05];T.profil(T.add(r,q?[0,0,-.015]:[-.015,0,0]),q?[0,0,1]:[1,0,0],[[0,0],[0,.045],[.03,.045],[.03,0]],T.STAHL)};
const rolleAn=(z,y,x=0)=>Math.abs(x)>.5?[x-.05*Math.sign(x),y,z]:[x,y,z-.05];
const kabel=(z,y,x=0,art='stange',b=.25)=>T=>{turm(z,y,x)(T);const r=rolleAn(z,y,x);if(art=='links'){const h=T.hz[0];T.stab(T.add(h.p,h.q,-.06),T.add(h.p,h.q,.06),.016,T.STAHL);T.seil(h.p,r);return}
 if(art=='stange'){const m=T.mitte;T.stab(T.add(m,[-b,0,0]),T.add(m,[b,0,0]),.015,T.STAHL);T.seil(m,r)}
 else if(art=='griffe'){griffe(T);const m=T.add(T.mitte,T.nrm(T.sub(r,T.mitte)),.14);T.hz.forEach(h=>T.stab(h.p,m,.008,T.STAHL));T.seil(m,r)}};
const platte=(c,h,far)=>T=>T.quader(c,h,far||T.POLSTER,0,.02);
/* Padded roller at the ankle, on the shin (1) or on the calf (−1), however the leg lies, with a lever to the knee on the left (x = 1) or right side (−1) */
const rolle=(seite,hebel=1,x=1)=>T=>{const q=T.q,k=T.lerp(q.usL,q.usR,.5),a=T.lerp(q.fussL,q.fussR,.5),d=T.nrm(T.sub(a,k)),v=T.nrm(T.cross([1,0,0],d)),p=T.add(T.add(a,d,-.05),v,-seite*.10);T.stab([-.2,p[1],p[2]],[.2,p[1],p[2]],.05,T.POLSTER);if(hebel){T.stab([.2*x,p[1],p[2]],[.25*x,p[1],p[2]],.018);T.stab([.25*x,p[1],p[2]],[.25*x,k[1],k[2]],.02);T.stab([.25*x,k[1],k[2]],[.25*x,k[1]-.12,k[2]-.22],.02)}};
const wand=(z,h=1.0,b=.6)=>T=>T.quader([0,h,z],[b,h,.02],T.HELL);
const matte=(z0,z1)=>T=>T.quader([0,.006,(z0+z1)/2],[.36,.006,(z1-z0)/2],[.62,.68,.70,.05],0,.004);
const kiste=(z,y,t=.25,b=.3)=>T=>T.quader([0,y/2,z],[b,y/2,t],[.80,.70,.55,.05],0,.01);
/* Lever of a machine: from the grips outward and up to the pivot */
const hebel=(y,z,x=.46)=>T=>{T.hz.forEach((h,i)=>{const s=i?-1:1,o=[x*s,h.p[1],h.p[2]];T.stab(h.p,o,.016,T.STAHL);T.stab(T.add(h.p,h.q,-.05),T.add(h.p,h.q,.05),.02,T.GUMMI);T.stab(o,[x*s,y,z],.022)});T.stab([-x,y,z],[x,y,z],.022);T.beide(s=>T.quader([.2*s,y/2,z-.03],[.025,y/2,.025]));T.quader([0,.42,z-.05],[.14,.32,.06],T.GUMMI)};
/* Lat tower with thigh pad, kettlebell (ri = direction of the ball, otherwise like the hands), resistance band */
const latturm=T=>{T.quader([0,2.08,.42],[.035,.03,.36]);T.quader([0,1.04,.78],[.04,1.04,.04]);T.quader([0,.5,.80],[.14,.36,.06],T.GUMMI);T.quader([0,.025,.55],[.2,.025,.3]);T.stab([-.24,.68,.26],[.24,.68,.26],.055,T.POLSTER);T.stab([0,.68,.26],[0,.68,.78],.02)};
/* Kettlebell by the sides of the handle, each hand holds one. u: ball at the bottom (-1) or top (1) */
const hoerner=(u=-1)=>T=>{const[l,r]=T.hz.map(h=>h.p),o=[0,-.062*u,0],w=[0,.045*u,0],m=T.mitte,c=T.add(m,[0,.148*u,0]);T.kugel(c,.10);for(const p of[l,r]){T.stab(T.add(p,o),T.add(p,w),.015,T.GUMMI);T.stab(T.add(p,w),T.lerp(p,c,.7),.015,T.GUMMI);T.kugel(T.add(p,o),.015)}T.stab(T.add(l,o),T.add(r,o),.015,T.GUMMI)};
const kettle=ri=>T=>{const m=T.mitte,d=ri||T.nrm(T.add(T.hz[0].f,T.hz[1].f)),c=T.add(m,d,.17);T.kugel(c,.105);T.stab([-.075,m[1],m[2]],[.075,m[1],m[2]],.017,T.GUMMI);T.beide(s=>T.stab(T.add(m,[.075*s,0,0]),T.add(c,[.05*s,0,0],1),.016,T.GUMMI))};
const BAND=[.10,.52,.44,.05],band=(T,p,q)=>T.stab(p,q,.013,BAND);

/* Decline bench, head down, feet under the roller */
const schraegab=T=>{const c=T.add([0,.60,0],T.app(T.rx(-112),[0,.33,-K_RUECKEN-.03]));T.quader(c,[.15,.50,.035],T.POLSTER,-112,.03);T.quader([0,.22,-.52],[.03,.12,.03]);T.quader([0,.025,-.52],[.24,.025,.03]);T.quader([0,.26,.20],[.03,.26,.03]);T.quader([0,.025,.20],[.24,.025,.03]);T.quader([0,.025,-.16],[.03,.025,.36]);const f=T.lerp(T.q.fussL,T.q.fussR,.5);T.stab([-.22,f[1]+.03,f[2]+.10],[.22,f[1]+.03,f[2]+.10],.045,T.POLSTER);T.stab([0,f[1]+.03,f[2]+.10],[0,.30,.20],.02)};

/* ---------- Basic poses ---------- */
const hoch=[0,1,0],FEST={h:[.9,0],n:0,f:[.13,.075,0],kn:[.12,0,1]},HAENGT={oa:[.24,-1,-.02],ua:[.22,-1,.16]},RUECKEN={n:-90,h:[.565,0],f:[.21,.075,.44],kn:[.25,1,.3],k:8};
const SITZ={h:[.56,0],n:-6,f:[.17,.075,.42],kn:[.12,.4,1]},SCHRAEG={h:[.54,0],n:-60,k:14,f:[.24,.075,.46],kn:[.25,1,.3]},VORGEBEUGT={h:[.83,-.21],n:62,k:-26,f:[.15,.075,0],kn:[.15,0,1]};
const HOCKE={h:[.44,-.25],n:36,k:-22,f:[.2,.075,0],kn:[.5,0,1]},HANG={h:[1.10,-.02],n:2,k:-6,g:[.42,2.2,0],e:[1,-.4,.35],frel:[.11,-.79,-.24],fp:35},OBEN={h:[1.55,-.22],n:-12,k:-4,g:[.42,2.2,0],e:[.75,-1,.05],frel:[.11,-.76,-.28],fp:35};
const KNIEND={h:[.5,0],n:0,f:[.1,.06,-.38],kn:[0,-.6,1],fp:166},GEKREUZT={rel:1,oa:[-.22,-1,.52],ua:[-1,.74,.05],hf:[-.75,.75,-.80],hq:[-.6,-1,0],R:{oa:[-.22,-1,.70],ua:[-1,.74,.14],hf:[-.75,.75,-.75]}},STUETZE={fp:75,zh:75,kn:[0,-1,.1]};
const BANK=flach(.446,-.86,.26),HALTEN={g:[.27,.46,.02],e:[.6,.2,-1],hand:'ne'},KISTE=[.80,.70,.55,.05];
const VORNSTANGE={auf:'hand',rel:1,oa:[0.12,-0.8,0.587],ua:[0.18,0.983,0],hf:[0.05,-0.3,-1]},VORNHOCH={auf:'hand',rel:1,oa:[0.12,-0.7,0.704],ua:[0.18,0.978,-0.1],hf:[0.05,-0.5,-1]},STEHSTANGE={g:[.26,.75,.10],e:[1,0,-1]};
const HEBEN={h:[.585,-.30],n:52,k:-26,f:[.13,.075,0],kn:[.25,0,1],g:[.27,.24,.05],e:[1,0,-1]};
const KNIEHAND={L:{g:[.13,.60,.27],hf:[-.2,-.22,1]},R:{g:[-.03,.625,.25],hf:[.3,-.22,1]},e:[1,.1,-.7]};

window.POSEN={
/* Chest */
bank:{ger:[lh,BANK],cam:[32,24],aus:12,a:{...RUECKEN,g:[.42,1.165,-.48],e:[1,-.5,.6]},b:{...RUECKEN,g:[.42,.785,-.37],e:[1,-.8,.75]}},
schraeg:{ger:[lh,sitz([.54,0],-60,.86)],cam:[38,14],aus:12,a:{...SCHRAEG,g:[.40,1.35,-.36],e:[1,-1,.2]},b:{...SCHRAEG,g:[.42,.91,-.25],e:[1,-1,.1]}},
khbank:{ger:[kh,BANK],cam:[32,24],aus:12,a:{...RUECKEN,g:[.27,1.17,-.47],e:[1,-.5,.6]},b:{...RUECKEN,g:[.45,.77,-.38],e:[1,-.9,.6]}},
khschraeg:{ger:[kh,sitz([.54,0],-60,.86)],cam:[38,14],aus:12,a:{...SCHRAEG,g:[.24,1.38,-.39],e:[1,-1,.2]},b:{...SCHRAEG,g:[.45,.935,-.29],e:[1,-1,.1]}},
brustm:{ger:[sitz([.56,0],-6),hebel(1.5,-.32)],cam:[48,8],a:{...SITZ,g:[.36,.93,.20],e:[1,-.25,-.8]},b:{...SITZ,g:[.27,.95,.53],e:[1,-.1,-.3]}},
kabelfly:{cam:[16,8],hand:'st',ger:[T=>T.beide(s=>{turm(-.25,1.42,1.12*s)(T);T.seil(T.hz[s>0?0:1].p,rolleAn(-.25,1.42,1.12*s))}),T=>griffe(T)],a:{...FEST,h:[.88,0],n:12,k:-8,L:{f:[.1,.075,.24]},R:{f:[.1,.075,-.26]},oa:[1,-.12,.18],ua:[1,.05,.62]},b:{...FEST,h:[.88,0],n:12,k:-8,L:{f:[.1,.075,.24]},R:{f:[.1,.075,-.26]},oa:[.30,-.22,1],ua:[-.40,.02,1]}},
butterfly:{cam:[30,8],hand:'st',ger:[sitz([.56,0],-4),T=>{griffe(T,.09);T.hz.forEach((h,i)=>{const s=i?-1:1,o=T.add(h.p,[0,.10,0]);T.stab(T.add(h.p,[0,-.09,0]),o,.018,T.STAHL);const u=[h.p[0],1.72,h.p[2]*.96];T.stab(o,u,.02);T.stab(u,[.12*s,1.72,-.22],.022)});T.quader([0,.87,-.26],[.04,.87,.04]);T.quader([0,1.72,-.24],[.17,.035,.05])}],a:{...SITZ,n:-4,oa:[1,-.05,.05],ua:[.75,.08,.7]},b:{...SITZ,n:-4,oa:[.42,-.1,1],ua:[-.30,.05,1]}},
liegegr:{hand:'ne',cam:[62,12],ger:[T=>T.hz.forEach(({p,q})=>{const a=T.add(p,q,-.085),b=T.add(p,q,.085);T.stab(a,b,.017,T.GUMMI);[a,b].forEach(o=>{T.stab(o,[o[0],.014,o[2]],.011,T.STAHL);T.quader([o[0],.01,o[2]],[.055,.01,.016],T.GUMMI)})})],a:{...STUETZE,h:[.495,.01],n:63,k:-12,f:[.08,.165,-.785],g:[.25,.14,.44],e:[.6,.2,-1]},b:{...STUETZE,h:[.235,.03],n:85,k:-12,f:[.08,.165,-.785],g:[.25,.14,.44],e:[.75,.4,-1]}},
liege:{offen:1,cam:[62,12],a:{...STUETZE,h:[.434,0],n:71,k:-12,f:[.08,.165,-.785],g:[.25,.060,.44],hf:[.05,0,1],e:[.6,.2,-1]},b:{...STUETZE,h:[.25,.03],n:84,k:-12,f:[.08,.165,-.785],g:[.25,.060,.44],hf:[.05,0,1],e:[.75,.4,-1]}},
engbank:{ger:[lh,BANK],cam:[32,24],aus:12,a:{...RUECKEN,g:[.20,1.19,-.48],e:[.5,-.5,1]},b:{...RUECKEN,g:[.20,.765,-.30],e:[.35,-.8,1]}},
dip:{cam:[52,8],hand:'ne',ger:[T=>T.beide(s=>{T.stab([.28*s,1.12,-.45],[.28*s,1.12,.38],.02,T.STAHL);for(const z of[-.42,.35]){T.quader([.28*s,.55,z],[.025,.55,.025]);}T.quader([.28*s,.025,-.03],[.03,.025,.52])}),T=>T.quader([0,.06,-.5],[.3,.025,.025])],a:{h:[1.27,-.10],n:10,k:-6,g:[.28,1.12,.02],e:[.3,.1,-1],frel:[.09,-.66,-.40],fp:35},b:{h:[.98,-.17],n:28,k:-16,g:[.28,1.12,.02],e:[.35,.35,-1],frel:[.09,-.62,-.46],fp:35}},
/* Back */
klimm:{ger:[stange()],frei:1,cam:[158,2],a:{...HANG},b:{...OBEN}},
chin:{ger:[stange()],frei:1,hand:'un',cam:[150,2],a:{...HANG,g:[.20,2.2,0],e:[.4,-.3,1]},b:{...OBEN,h:[1.56,-.20],g:[.20,2.2,0],e:[.25,-1,.5]}},
latzug:{hand:'ob',cam:[32,8],ger:[sitz([.52,0],0,0),T=>{const m=T.mitte;T.stab([-.5,m[1],m[2]],[.5,m[1],m[2]],.015,T.STAHL);T.seil(m,[0,2.05,.12]);latturm(T)}],a:{h:[.52,0],n:-4,f:[.17,.075,.36],kn:[.12,.4,1],g:[.40,1.58,.07],e:[1,-.6,.1]},b:{h:[.52,0],n:-16,k:6,f:[.17,.075,.36],kn:[.12,.4,1],g:[.40,1.07,.08],e:[.7,-1,-.25]}},
invrow:{cam:[60,12],ger:[T=>{const h=T.hz[0].p;T.stab([-.62,h[1],h[2]],[.62,h[1],h[2]],.017,T.STAHL);T.beide(s=>{T.quader([.6*s,.55,h[2]],[.03,.55,.03]);T.quader([.6*s,.025,h[2]],[.03,.025,.3])})}],a:{h:[.25,0],n:-79,k:6,f:[.09,.10,.81],kn:[0,1,0],fp:-20,g:[.36,.90,-.30],e:[1,-.4,.2]},b:{h:[.50,.09],n:-60,k:6,f:[.09,.10,.81],kn:[0,1,0],fp:-20,g:[.36,.90,-.30],e:[1,-.8,.1]}},
rudern:{ger:[lh],cam:[46,16],aus:8,a:{...VORGEBEUGT,g:[.32,.50,.20],e:[.35,.3,-1]},b:{...VORGEBEUGT,n:60,g:[.32,.78,.06],e:[.5,1,-.55]}},
khr:{ger:[T=>hantel(T,T.hz[0].p,T.hz[0].q),flach(.44,-.55,.62)],hand:'ne',cam:[52,16],a:{h:[.78,-.20],n:74,k:-20,L:{f:[.16,.075,-.12],oa:[.05,-1,0],ua:[.02,-1,.1]},R:{f:[.02,.50,-.50],kn:[0,-1,.5],fp:166,g:[.13,.49,.30],e:[1,0,-.4]}},b:{h:[.78,-.20],n:72,k:-20,L:{f:[.16,.075,-.12],oa:[.25,.25,-1],ua:[0,-1,.12]},R:{f:[.02,.50,-.50],kn:[0,-1,.5],fp:166,g:[.13,.49,.30],e:[1,0,-.4]}}},
kabelrud:{hand:'st',cam:[82,12],ger:[flach(.31,-.42,.34),kabel(1.12,.62,0,'griffe'),T=>T.quader([0,.27,.80],[.24,.15,.015],T.STAHL,-18)],a:{h:[.42,0],n:14,k:-8,f:[.12,.28,.70],kn:[.15,1,.1],fp:-62,g:[.06,.70,.70],e:[.5,-1,0]},b:{h:[.42,0],n:-5,f:[.12,.28,.70],kn:[.15,1,.1],fp:-62,g:[.07,.64,.21],e:[.4,-.6,-1]}},
tbar:{hand:'ne',cam:[52,14],aus:10,ger:[T=>{const m=T.add(T.mitte,[0,-.05,0]),u=[0,.05,-1.05],d=T.nrm(T.sub(m,u)),e=T.add(m,d,.42);T.stab(u,e,.02,T.STAHL);T.quader([0,.03,-1.05],[.12,.03,.08],T.GUMMI);for(const x of[.20,.26])T.scheibe(T.add(m,d,x),d,.17);T.hz.forEach(h=>T.stab(T.add(h.p,[0,0,-.07]),T.add(h.p,[0,0,.07]),.016,T.STAHL));T.stab(T.add(T.hz[0].p,[0,0,.07]),T.add(T.hz[1].p,[0,0,.07]),.012,T.STAHL)}],a:{...VORGEBEUGT,n:56,f:[.22,.075,0],g:[.09,.55,.16],e:[.3,.3,-1]},b:{...VORGEBEUGT,n:54,f:[.22,.075,0],g:[.09,.80,.10],e:[.4,.6,-1]}},
brustrud:{hand:'ne',cam:[48,14],ger:[kh,T=>{const c=T.add([0,.66,-.20],T.app(T.rx(52),[0,.24,.165]));T.quader(c,[.14,.33,.035],T.POLSTER,52,.03);T.stab(T.add(c,[0,-.03,.03]),[0,.04,c[2]+.10],.024);T.quader([0,.025,c[2]],[.03,.025,.45]);T.beide(s=>T.quader([0,.025,c[2]+.42*s],[.24,.025,.03]))}],a:{h:[.66,-.20],n:52,k:-14,f:[.17,.165,-.72],kn:[.1,-.5,1],fp:75,zh:75,oa:[.08,-1,.02],ua:[.04,-1,.08]},b:{h:[.66,-.20],n:50,k:-14,f:[.17,.165,-.72],kn:[.1,-.5,1],fp:75,zh:75,oa:[.45,.25,-1],ua:[.05,-1,.12]}},
latdr:{cam:[82,8],ger:[kabel(1.12,1.98)],a:{...FEST,h:[.88,-.05],n:22,k:-14,oa:[.02,.10,1],ua:[-.02,.28,1]},b:{...FEST,h:[.88,-.05],n:16,k:-10,oa:[.10,-1,.12],ua:[-.02,-1,.38]}},
shrug:{ger:[lh],cam:[30,6],a:{...FEST,...STEHSTANGE,g:[.36,.76,.08]},b:{...FEST,g:[.36,.825,.08],e:[1,0,-1],hub:.062}},
hyper:{offen:1,cam:[82,8],ger:[T=>{const q=T.lerp(T.q.osL,T.q.osR,.5),a=T.lerp(T.q.fussL,T.q.fussR,.5),d=T.nrm(T.sub(q,a)),v=T.nrm(T.cross([1,0,0],d)),w=v[2]>0?v:T.mul(v,-1),p=T.add(T.add(q,d,-.12),w,.15);T.beide(s=>T.quader(T.add(p,[.09*s,0,0]),[.075,.13,.035],T.POLSTER,45,.03));const r=T.add(T.add(a,d,.06),w,-.10);T.stab([-.2,r[1],r[2]],[.2,r[1],r[2]],.045,T.POLSTER);const u=T.add(p,w,.05);T.stab(u,[0,.05,u[2]+.02],.025);T.stab(u,[0,.10,r[2]+.02],.022);T.quader([0,.03,-.12],[.03,.03,.62]);T.beide(s=>T.quader([0,.025,-.12+.6*s],[.26,.025,.03]));T.quader(T.add(a,d,-.10),[.18,.012,.10],T.RAHMEN,45)}],a:{h:[.86,0],n:128,k:-10,f:[.09,.27,-.58],kn:[0,-1,1],fp:45,...GEKREUZT},b:{h:[.86,0],n:46,k:-6,f:[.09,.27,-.58],kn:[0,-1,1],fp:45,...GEKREUZT}},
/* Shoulders */
press:{ger:[lh],cam:[30,4],aus:8,a:{...FEST,g:[.30,1.40,.15],e:[.45,-1,.35],k:-6},b:{...FEST,g:[.30,1.98,-.02],e:[1,-.2,.3]}},
khpress:{ger:[kh,sitz([.56,0],-6)],cam:[30,6],a:{...SITZ,g:[.38,1.16,.02],e:[1,-1,.1]},b:{...SITZ,g:[.22,1.65,-.03],e:[1,-.2,.1]}},
seit:{ger:[kh],hand:'ne',cam:[20,8],aus:8,a:{...FEST,n:3,oa:[.30,-1,.02],ua:[.28,-1,.22]},b:{...FEST,n:3,oa:[1,.02,.10],ua:[1,0,.30]}},
frontheb:{ger:[kh],cam:[48,6],aus:8,a:{...FEST,...HAENGT},b:{...FEST,n:-2,oa:[.04,.02,1],ua:[-.02,.10,1]}},
kabelseit:{hand:'ne',cam:[14,6],aus:8,ger:[kabel(.10,.14,-1.0,'links')],a:{...FEST,L:{g:[.02,.80,.20],e:[1,.2,-.4]},R:HAENGT},b:{...FEST,L:{oa:[1,.02,.10],ua:[1,.02,.28]},R:HAENGT}},
revfly:{ger:[kh],hand:'ne',cam:[28,24],aus:8,a:{...VORGEBEUGT,h:[.85,-.22],n:72,oa:[.05,-1,.02],ua:[-.05,-1,.12]},b:{...VORGEBEUGT,h:[.85,-.22],n:72,oa:[1,.05,.10],ua:[1,.16,.32]}},
facepull:{cam:[38,8],ger:[kabel(1.25,1.62,0,'griffe')],a:{...FEST,L:{f:[.1,.075,.16]},R:{f:[.1,.075,-.18]},h:[.88,0],n:-2,oa:[.10,.05,1],ua:[-.10,.12,1]},b:{...FEST,h:[.88,0],n:-5,L:{f:[.1,.075,.16]},R:{f:[.1,.075,-.18]},oa:[1,.10,.12],ua:[-.45,.55,.62]}},
aussen:{hand:'st',cam:[32,10],aus:8,ger:[kabel(.22,1.08,-1.0,'links')],a:{...FEST,L:{oa:[.10,-1,.02],ua:[-.72,0,.72]},R:HAENGT},b:{...FEST,L:{oa:[.10,-1,.02],ua:[.90,0,.42]},R:HAENGT}},
aufrud:{ger:[lh],cam:[28,6],aus:8,a:{...FEST,g:[.33,.80,.11],e:[1,0,-.6]},b:{...FEST,g:[.33,1.09,.17],e:[1,.3,.05]}},
pike:{offen:1,cam:[72,8],a:{...STUETZE,h:[.80,0],n:142,k:-6,f:[.09,.165,-.53],g:[.24,.060,.58],hf:[.05,0,1],e:[1,.3,-.4]},b:{...STUETZE,h:[.65,.14],n:140,k:-14,f:[.09,.165,-.53],g:[.24,.060,.58],hf:[.05,0,1],e:[1,.5,-.6]}},
/* Arms */
curl:{ger:[kh],hand:'un',cam:[28,6],aus:8,a:{...FEST,oa:[.22,-1,-.02],ua:[.24,-1,.14]},b:{...FEST,oa:[.20,-1,.12],ua:[.08,1,.60]}},
hammer:{ger:[kh],hand:'ne',cam:[38,6],aus:8,a:{...FEST,...HAENGT},b:{...FEST,oa:[.18,-1,.10],ua:[.06,1,.75]}},
lhcurl:{ger:[lh],hand:'un',cam:[34,6],aus:8,a:{...FEST,oa:[.12,-1,.0],ua:[.10,-1,.22]},b:{...FEST,oa:[.12,-1,.14],ua:[.10,1,.62]}},
scott:{ger:[kh,sitz([.54,-.05],0,0,.16)],hand:'un',cam:[52,10],a:{},b:{}},
scottsz:{sz:1,ger:[sz,sitz([.54,-.05],0,0,.16)],hand:'un',cam:[52,10],a:{},b:{}},
kabelcurl:{hand:'un',cam:[42,8],aus:8,ger:[kabel(.85,.14,0,'stange',.27)],a:{...FEST,oa:[.10,-1,.02],ua:[.04,-1,.35]},b:{...FEST,oa:[.10,-1,.10],ua:[.04,1,.70]}},
unterarm:{ger:[kh,flach(.44,-.45,.2)],hand:'un',cam:[42,14],a:{h:[.55,-.08],n:34,k:-8,f:[.14,.075,.36],kn:[.1,.4,1],oa:[.0,-1,.12],ua:[-.02,-.16,1],hf:[0,-1,.75]},b:{h:[.55,-.08],n:34,k:-8,f:[.14,.075,.36],kn:[.1,.4,1],oa:[.0,-1,.12],ua:[-.02,-.16,1],hf:[0,.62,.8]}},
triz:{cam:[82,8],ger:[kabel(.80,1.98,0,'stange',.2)],a:{...FEST,n:10,oa:[.10,-1,.06],ua:[-.05,.30,1]},b:{...FEST,n:10,oa:[.10,-1,.06],ua:[.02,-1,.26]}},
skull:{sz:1,ger:[sz,BANK],cam:[52,16],aus:12,a:{...RUECKEN,oa:[.05,1,-.12],ua:[-.02,1,-.14]},b:{...RUECKEN,oa:[.05,1,-.22],ua:[-.02,-.10,-1]}},
ueberkopf:{cam:[82,6],offen:1,ger:[khSenk],aus:8,a:{...FEST,k:8,g:[.093,1.60,-.13],e:[.35,1,.35],hq:[1,0,0],hf:[-.5,0,-1]},b:{...FEST,k:4,g:[.093,2.02,.05],e:[1,0,.8],hq:[1,0,0],hf:[-.5,0,-1]}},
/* Legs */
knie:{ger:[lh],cam:[42,8],aus:20,a:{h:[.9,0],n:4,f:[.2,.075,0],kn:[.35,0,1],auf:[0,1.435,-.155],gx:.40,e:[.25,-1,-.55]},b:{...HOCKE,n:38,k:-24,auf:[0,1.435,-.155],gx:.40,e:[.25,-1,-.35]}},
front:{ger:[lh],cam:[34,8],aus:20,a:{...FEST,f:[.2,.075,0],...VORNHOCH},b:{...HOCKE,h:[.42,-.20],n:20,k:-12,...VORNHOCH}},
goblet:{ger:[hoerner()],cam:[34,8],aus:22,hand:'st',a:{...FEST,f:[.2,.075,0],g:[.055,1.20,.24],e:[.25,-1,-.1]},b:{...HOCKE,h:[.40,-.20],n:22,k:-12,g:[.055,.70,.27],e:[.15,-1,-.05]}},
hack:{hand:'ne',cam:[58,10],ger:[T=>{const R=T.rx(-24),o=[0,...T.A.h],p=(x,y,z)=>T.add(o,T.app(R,[x,y,z]));T.quader(p(0,.24,-.155),[.17,.42,.035],T.POLSTER,-24,.03);T.beide(s=>{T.quader(p(.15*s,.57,-.02),[.05,.035,.11],T.POLSTER,-24,.03);const a=[.30*s,.06,.05],b=[.30*s,1.62,-.62];T.stab(a,b,.025);T.quader([.30*s,.80,-.64],[.025,.80,.025]);T.stab(p(.17*s,.02,-.19),p(.30*s,.02,-.19),.02,T.STAHL);T.scheibe(p(.38*s,.1,-.19),[1,0,0],.17)});griffe(T);T.hz.forEach((h,i)=>T.stab(h.p,p((i?-1:1)*.16,.60,.08),.014,T.STAHL));T.quader([0,.08,.36],[.32,.02,.24],T.STAHL,-14);T.quader([0,.025,-.10],[.32,.025,.60])}],a:{h:[.86,.0],n:-24,k:10,f:[.17,.185,.36],fp:-14,kn:[.25,.4,1],rel:1,oa:[.50,-1,.30],ua:[-.12,1,.42]},b:{h:[.53,.14],n:-24,k:10,f:[.17,.185,.36],fp:-14,kn:[.35,.6,1],rel:1,oa:[.50,-1,.30],ua:[-.12,1,.42]}},
presse:{hand:'ne',cam:[64,14],ger:[sitz([.42,0],-52,.84),T=>{const f=T.lerp(T.q.fussL,T.q.fussR,.5),d=[0,.64,.77],p=T.add(f,d,.10);T.quader(p,[.30,.17,.018],T.STAHL,-40);T.stab(p,T.add(p,d,.16),.022,T.STAHL);for(const x of[.06,.11])T.scheibe(T.add(p,d,x),d,.15);T.beide(s=>{T.stab([.34*s,.30,.16],[.34*s,.90,.884],.025);T.quader([.34*s,.45,.884],[.025,.45,.025]);T.quader([.34*s,.025,.39],[.025,.025,.52]);T.stab([.27*s,.312,.038],[.27*s,.434,.168],.016,T.STAHL);T.stab([.27*s,.434,.168],[.34*s,.434,.168],.016,T.STAHL)})}],a:{h:[.42,0],n:-52,k:16,f:[.17,.94,.61],fp:-130,kn:[.25,1,-.6],g:[.27,.37,.10],e:[1,0,-1]},b:{h:[.42,0],n:-52,k:16,f:[.17,.72,.40],fp:-130,kn:[.45,1,-.8],g:[.27,.37,.10],e:[1,0,-1]}},
ausfall:{ger:[kh],hand:'ne',cam:[58,8],a:{...FEST,...HAENGT},m:{h:[.71,0],n:3,kn:[.1,0,1],...HAENGT,L:{f:[.1,.075,.20]},R:{f:[.1,.15,-.25],fp:55,zh:55}},b:{h:[.52,0],n:4,kn:[.1,0,1],...HAENGT,L:{f:[.1,.075,.40]},R:{f:[.1,.165,-.50],fp:75,zh:75,kn:[0,-1,.5]}}},
bss:{ger:[kh,flach(.42,-.98,-.44,.3)],hand:'ne',cam:[58,8],a:{h:[.82,0],n:4,...HAENGT,L:{f:[.1,.075,.26]},R:{f:[.1,.49,-.60],kn:[0,-1,.6],fp:155}},b:{h:[.52,-.06],n:14,k:-8,...HAENGT,L:{f:[.1,.075,.26]},R:{f:[.1,.49,-.60],kn:[0,-1,.4],fp:155}}},
stepup:{ger:[kh,kiste(.42,.42)],hand:'ne',cam:[62,8],a:{h:[.86,.03],n:10,k:-4,...HAENGT,L:{f:[.12,.495,.38],kn:[.1,.3,1]},R:{f:[.12,.075,-.04]}},b:{h:[1.31,.36],n:3,...HAENGT,L:{f:[.12,.495,.38]},R:{f:[.12,.80,.02],kn:[0,-.1,1],am:1,fp:25}}},
strecker:{hand:'ne',cam:[50,8],ger:[sitz([.62,0],-8,.78,.30),rolle(1)],a:{h:[.62,0],n:-8,f:[.10,.24,.38],kn:[.05,1,.6],am:1,g:[.27,.50,.04],e:[.5,.2,-1]},b:{h:[.62,0],n:-8,f:[.10,.64,.81],kn:[.05,1,.3],am:1,g:[.27,.50,.04],e:[.5,.2,-1]}},
beugersi:{hand:'ne',cam:[100,1],ger:[sitz([.62,0],-8,.78,.13),rolle(-1,1,-1),T=>{T.stab([-.24,.77,.30],[.24,.77,.30],.05,T.POLSTER);T.stab([-.24,.77,.30],[-.24,.50,.18],.018)}],a:{h:[.62,0],n:-8,f:[.10,.60,.81],kn:[.05,1,.3],am:1,g:[.27,.50,.04],e:[.5,.2,-1]},b:{h:[.62,0],n:-8,f:[.10,.27,.27],kn:[.05,1,.6],am:1,g:[.27,.50,.04],e:[.5,.2,-1]}},
beugerli:{hand:'ne',cam:[82,18],ger:[flach(.44,-.36,.72,.19),rolle(-1),T=>griffe(T)],a:{h:[.56,0],n:88,k:-12,f:[.09,.56,-.82],kn:[0,-1,0],am:1,g:[.24,.37,.58],e:[1,-.1,-.3]},b:{h:[.56,0],n:88,k:-12,f:[.09,.90,-.52],kn:[0,-1,-.4],am:1,g:[.24,.37,.58],e:[1,-.1,-.3]}},
addukt:{hand:'ne',cam:[12,16],ger:[sitz([.55,0],-18),T=>maschineKnie(T,-1)],a:{h:[.55,0],n:-18,k:8,f:[.46,.20,.44],kn:[1,.5,.8],aus:35,...HALTEN},b:{h:[.55,0],n:-18,k:8,f:[.13,.20,.56],kn:[.10,.6,1],aus:4,...HALTEN}},
abdukt:{hand:'ne',cam:[84,14],ger:[sitz([.55,0],-18),T=>maschineKnie(T,1)],a:{h:[.55,0],n:-18,k:8,f:[.13,.20,.56],kn:[.10,.6,1],aus:4,...HALTEN},b:{h:[.55,0],n:-18,k:8,f:[.46,.20,.44],kn:[1,.5,.8],aus:35,...HALTEN}},
wadest:{ger:[kh,kiste(.10,.09,.12)],hand:'ne',cam:[82,8],a:{...FEST,h:[.965,0],f:[.12,.125,0],fp:-16,zh:-16,...HAENGT},b:{...FEST,h:[1.055,0],f:[.12,.235,0],fp:36,zh:36,...HAENGT}},
wadesi:{offen:1,cam:[82,10],ger:[sitz([.52,0],0,0),kiste(.50,.09,.12,.26),T=>{const k=T.lerp(T.q.usL,T.q.usR,.5),p=[0,k[1]+.10,k[2]-.06];T.quader(p,[.21,.035,.07],T.POLSTER,0,.03);T.stab(p,[0,p[1]+.01,.80],.022);T.stab([0,p[1]+.01,.80],[0,.10,.86],.024);T.stab([-.24,p[1]+.01,.66],[.24,p[1]+.01,.66],.018,T.STAHL);T.beide(s=>T.scheibe([.17*s,p[1]+.01,.66],[1,0,0],.13))}],a:{h:[.52,0],n:6,f:[.12,.125,.40],fp:-14,zh:-14,kn:[.1,1,.6],g:[.13,.70,.33],e:[1,-.3,-.6]},b:{h:[.52,0],n:6,f:[.12,.215,.40],fp:32,zh:32,kn:[.1,1,.6],g:[.13,.76,.33],e:[1,-.3,-.6]}},
nordic:{offen:1,cam:[82,8],ger:[T=>{T.quader([0,.02,-.12],[.26,.02,.38],T.POLSTER,0,.015);T.stab([-.24,.17,-.38],[.24,.17,-.38],.05,T.POLSTER);T.beide(s=>T.stab([.24*s,.17,-.38],[.24*s,.03,-.38],.018))}],a:{...KNIEND,h:[.535,0],f:[.1,.10,-.38],...GEKREUZT},b:{...KNIEND,h:[.36,.345],n:50,k:-6,f:[.1,.10,-.38],...GEKREUZT}},
pistol:{offen:1,cam:[56,8],a:{h:[.88,0],n:4,oa:[.05,0,1],ua:[-.05,.05,1],L:{f:[.07,.075,0]},R:{f:[.08,.30,.58],kn:[0,1,.2],am:1}},b:{h:[.33,-.17],n:34,k:-18,oa:[.05,.05,1],ua:[-.05,.08,1],L:{f:[.07,.075,0],kn:[.2,0,1]},R:{f:[.08,.28,.65],kn:[0,1,.2],am:1}}},
wandsitz:{offen:1,cam:[46,8],ger:[wand(-.15,.76)],a:{h:[.52,0],n:0,f:[.13,.075,.44],kn:[.1,.4,1],g:[.15,.63,.22],hf:[0,-.12,1],e:[1,0,-1]}},
hocke:{offen:1,cam:[30,8],aus:28,a:{h:[.30,-.16],n:24,k:-14,f:[.22,.075,.02],kn:[.6,.1,1],g:[.03,.52,.30],hf:[0,1,.12],hq:[0,0,1],e:[1,-.5,-.2]}},
sumo:{ger:[lh],cam:[24,8],aus:40,a:{h:[.52,-.17],n:44,k:-22,f:[.46,.075,0],kn:[1,.1,.75],g:[.16,.24,.05],e:[1,0,-1]},b:{h:[.80,0],n:0,f:[.46,.075,0],kn:[1,.1,.75],g:[.17,.66,.10],e:[1,0,-1]}},
kreuz:{ger:[lh],cam:[48,12],aus:8,a:HEBEN,b:{...FEST,...STEHSTANGE}},
rdl:{ger:[lh],cam:[56,10],aus:6,a:{...FEST,...STEHSTANGE},b:{h:[.87,-.24],n:74,k:-18,f:[.13,.075,0],kn:[.1,0,1],g:[.27,.43,.05],e:[1,0,-1]}},
trapbar:{hand:'ne',cam:[40,12],aus:8,ger:[T=>{const m=T.mitte,p=(x,z)=>T.add(m,[x,0,z]),k=[[.56,0],[.24,.32],[-.24,.32],[-.56,0],[-.24,-.32],[.24,-.32]];k.forEach((q,i)=>T.stab(p(...q),p(...k[(i+1)%6]),.018,T.STAHL));T.hz.forEach(h=>T.stab([h.p[0],m[1],m[2]-.31],[h.p[0],m[1],m[2]+.31],.015,T.STAHL));T.beide(s=>{T.stab(p(.56*s,0),p(.92*s,0),.024,T.STAHL);T.scheibe(p(.63*s,0),[1,0,0])})}],a:{h:[.56,-.24],n:42,k:-20,f:[.13,.075,0],kn:[.2,0,1],g:[.30,.24,.02],e:[1,0,-1]},b:{...FEST,g:[.30,.76,.02],e:[1,0,-1]}},
thrust:{cam:[68,2],ger:[T=>lang(T,T.last,.16),platte([0,.20,-.62],[.42,.20,.17])],a:{h:[.29,.02],n:-62,k:20,f:[.17,.075,.42],kn:[.25,1,.2],schoss:[0,1.0,.155],gx:.36,e:[1,-.2,-.5]},b:{h:[.50,.02],n:-90,k:34,f:[.17,.075,.42],kn:[.25,1,.2],schoss:[0,1.0,.155],gx:.36,e:[1,-.2,-.5]}},
bridge:{offen:1,cam:[64,10],ger:[matte(-.95,.6)],a:{h:[.15,0],n:-90,k:4,f:[.13,.08,.42],kn:[.1,1,0],g:[.30,.073,.0],hf:[.1,0,1],e:[1,0,-.2]},b:{h:[.37,-.02],n:-116,k:30,f:[.13,.08,.42],kn:[.1,1,0],g:[.30,.073,.0],hf:[.1,0,1],e:[1,0,-.2]}},
swing:{cam:[52,8],aus:18,ger:[kettle()],a:{h:[.74,-.28],n:62,k:-24,f:[.22,.075,0],kn:[.35,0,1],g:[.045,.58,-.14],e:[1,0,-.4]},b:{...FEST,f:[.22,.075,0],n:-3,g:[.045,1.30,.60],e:[1,-.4,0]}},
/* Core */
plank:{offen:1,cam:[60,3],hand:'st',ger:[matte(-1.05,.95)],a:{...STUETZE,h:[.285,0],n:83,k:-10,f:[.08,.175,-.82],oa:[.02,-1,.02],ua:[-.12,0,1]}},
seitst:{offen:1,cam:[-68,12],hand:'st',ger:[matte(-1.05,.75)],a:{h:[.36,0],n:73,ro:-90,k:0,L:{f:[0,.09,-.79],kn:[-1,0,0],fk:1,oa:[0,-1,.02],ua:[-1,0,.12],hq:[0,-1,0]},R:{f:[0,.19,-.79],kn:[1,0,0],fk:1,rel:1,oa:[.22,-1,-.05],ua:[-.12,-1,.10]}}},
hollow:{offen:1,cam:[64,12],ger:[matte(-1.0,.95)],a:{h:[.145,0],n:-91,r:17,k:14,f:[.06,.28,.82],kn:[0,1,0],am:1,fp:40,oa:[.02,.30,-1],ua:[-.06,.24,-1]}},
abwheel:{cam:[62,10],ger:[matte(-.70,.35),T=>{const m=T.mitte;T.stab(T.add(m,[-.16,0,0]),T.add(m,[.16,0,0]),.014,T.STAHL);T.profil(T.add(m,[-.025,0,0]),[1,0,0],[[0,0],[0,.075],[.008,.085],[.042,.085],[.05,.075],[.05,0]],T.GUMMI,40)}],a:{h:[.49,-.06],n:62,r:26,k:-10,f:[.1,.07,-.52],kn:[0,-1,.6],fp:166,g:[.10,.09,.40],e:[1,0,-.4]},m:{h:[.43,.08],n:71,r:13,k:-12,f:[.1,.07,-.52],kn:[0,-1,.45],fp:166,g:[.10,.09,.81],e:[1,.2,-.2]},b:{h:[.31,.22],n:80,k:-14,f:[.1,.07,-.52],kn:[0,-1,.3],fp:166,g:[.10,.09,1.22],e:[1,.4,0]}},
pallof:{hand:'st',cam:[-28,8],ger:[T=>{turm(.24,1.20,1.0)(T);const m=T.mitte;T.stab(T.add(m,[0,-.105,0]),T.add(m,[0,.105,0]),.016,T.STAHL);T.seil(m,rolleAn(.24,1.20,1.0))}],aus:8,a:{...FEST,f:[.17,.075,0],h:[.885,0],L:{g:[0,1.235,.24]},R:{g:[0,1.15,.24]},e:[1,-.6,-.2]},b:{...FEST,f:[.17,.075,0],h:[.885,0],L:{g:[0,1.285,.57]},R:{g:[0,1.20,.57]},e:[1,-.5,0]}},
lsit:{hand:'ne',cam:[54,8],ger:[T=>T.hz.forEach(h=>{T.stab([h.p[0],h.p[1],h.p[2]-.2],[h.p[0],h.p[1],h.p[2]+.2],.018,T.STAHL);for(const z of[-.16,.16]){T.stab([h.p[0],h.p[1],h.p[2]+z],[h.p[0],.02,h.p[2]+z],.016);T.stab([h.p[0]-.09,.02,h.p[2]+z],[h.p[0]+.09,.02,h.p[2]+z],.016)}})],a:{h:[.44,-.03],n:6,f:[.05,.45,.80],kn:[0,1,0],am:1,fp:40,g:[.24,.30,.02],e:[.4,0,-1]}},
beinheb:{ger:[stange(-.62)],frei:1,cam:[58,4],a:{...HANG,frel:[.09,-.82,.04],h:[1.10,0],n:0},b:{...HANG,h:[1.13,.04],n:-26,r:34,frel:[.07,.20,.80],kn:[0,1,0]}},
crunch:{offen:1,cam:[62,12],ger:[matte(-1.0,.65)],a:{h:[.15,0],n:-90,k:6,f:[.13,.08,.42],kn:[.1,1,0],rel:1,oa:[1,.42,.12],ua:[-.92,.50,.02]},b:{h:[.15,0],n:-99,r:38,k:16,f:[.13,.08,.42],kn:[.1,1,0],rel:1,oa:[1,.42,.12],ua:[-.92,.50,.02]}},
kabelcr:{hand:'st',cam:[60,8],ger:[kabel(.85,1.95,0,'griffe'),matte(-.75,.30)],a:{...KNIEND,h:[.49,-.10],n:14,f:[.12,.07,-.50],g:[.10,1.36,.27],e:[.5,-1,.3]},b:{...KNIEND,h:[.485,-.17],n:38,r:46,k:8,f:[.12,.07,-.50],g:[.10,.80,.40],e:[.6,-1,.1]}},
/* Power and jumping */
clean:{ger:[lh],cam:[34,8],aus:12,a:HEBEN,b:{...FEST,h:[.84,-.05],n:6,f:[.18,.075,0],kn:[.3,0,1],...VORNHOCH}},
pushp:{ger:[lh],cam:[36,6],aus:14,a:{h:[.78,-.06],n:4,f:[.16,.075,0],kn:[.35,0,1],...VORNSTANGE},b:{...FEST,f:[.16,.075,0],g:[.30,1.98,-.02],e:[1,-.2,.3]}},
slam:{offen:1,cam:[42,8],aus:16,ger:[T=>T.kugel(T.mitte,.125)],a:{...FEST,h:[.89,0],f:[.18,.075,0],n:-6,oa:[.10,1,.10],ua:[-.12,1,-.12],hq:[0,0,1]},b:{h:[.56,-.30],n:58,k:-14,f:[.20,.075,0],kn:[.35,0,1],oa:[.06,-1,.32],ua:[-.10,-1,.30],hq:[0,.3,-1]}},
box:{ger:[kiste(.80,.50)],offen:1,cam:[58,8],a:{h:[.60,-.24],n:46,k:-26,f:[.14,.075,-.02],kn:[.25,0,1],oa:[.20,-.35,-1],ua:[.12,-.45,-1]},b:{h:[1.12,.62],n:42,k:-22,f:[.14,.575,.80],kn:[.25,0,1],oa:[.12,-.40,1],ua:[-.05,.35,1]}},
weit:{offen:1,cam:[62,8],a:{h:[.60,-.24],n:46,k:-26,f:[.14,.075,-.02],kn:[.25,0,1],oa:[.20,-.35,-1],ua:[.12,-.45,-1]},b:{h:[.86,.55],n:34,k:-12,f:[.12,.42,1.15],kn:[.1,1,.3],fp:-18,oa:[.12,.12,1],ua:[0,.12,1]}},
vert:{offen:1,cam:[36,6],a:{h:[.60,-.24],n:46,k:-26,f:[.14,.075,-.02],kn:[.25,0,1],oa:[.20,-.35,-1],ua:[.12,-.45,-1]},b:{h:[1.24,0],n:-2,f:[.11,.42,-.04],fp:42,oa:[.14,1,.10],ua:[.04,1,.04]}},
/* Holds */
hang:{ger:[stange()],frei:1,cam:[158,2],a:{...HANG,g:[.30,2.2,0],frel:[.08,-.83,-.02]}},
hang1:{ger:[stange()],frei:1,cam:[158,2],a:{...HANG,frel:[.08,-.83,-.02],h:[1.10,0],hx:-.08,L:{g:[.10,2.2,0]},R:{oa:[.25,-1,0],ua:[.12,-1,.15]}}},
farmer:{ger:[kh],hand:'ne',cam:[40,6],a:{h:[.875,0],n:3,...HAENGT,L:{f:[.09,.09,.30],fp:-14},R:{f:[.09,.19,-.33],fp:48,zh:44}}},
/* Stretching */
hueft:{offen:1,cam:[62,8],ger:[matte(-.80,.62)],a:{h:[.52,.02],n:-2,e:KNIEHAND.e,L:{...KNIEHAND.L,f:[.1,.085,.44]},R:{...KNIEHAND.R,f:[.1,.07,-.52],kn:[0,-1,.5],fp:166}}},
couch:{offen:1,cam:[62,8],ger:[wand(-.50,.70,.5),matte(-.46,.66)],a:{h:[.53,.02],n:0,e:KNIEHAND.e,L:{...KNIEHAND.L,f:[.1,.085,.46]},R:{...KNIEHAND.R,f:[.1,.45,-.37],kn:[0,-1,-.1],am:1,fp:45}}},
taube:{offen:1,cam:[42,14],ger:[matte(-.95,.70)],a:{h:[.17,0],n:26,k:-14,g:[.22,.05,.42],hf:[.1,0,1],e:[1,.2,-.4],L:{f:[-.14,.115,.30],kn:[1,0,.75],am:1,fp:30},R:{f:[.09,.06,-.82],kn:[0,-1,0],fp:166}}},
frosch:{offen:1,cam:[32,24],ger:[matte(-.60,.90)],a:{h:[.32,0],n:87,k:-12,f:[.47,.07,-.37],kn:[1,-.75,.8],aus:-12,fp:166,oa:[.02,-1,.06],ua:[-.12,0,1]}},
pancake:{offen:1,cam:[24,26],ger:[],a:{h:[.13,0],n:58,r:14,k:-18,f:[.60,.09,.56],kn:[0,1,0],am:1,aus:0,g:[.20,.062,.78],hf:[0,0,1],e:[1,.3,-.4]}},
spagat:{offen:1,cam:[66,10],ger:[matte(-1.05,1.0)],a:{h:[.16,0],n:6,k:-4,g:[.29,.05,.10],hf:[.5,0,1],e:[.4,.2,-1],L:{f:[.07,.09,.82],kn:[0,1,0],am:1},R:{f:[.07,.06,-.82],kn:[0,-1,0],fp:166}}},
vorbeuge:{offen:1,cam:[82,8],a:{h:[.88,-.10],n:124,r:32,k:6,f:[.11,.075,0],g:[.15,.128,.20],hf:[0,-.5,1],e:[.6,0,-1]}},
jeff:{ger:[T=>lang(T,T.mitte,.16),kiste(.03,.16,.20,.26)],cam:[64,8],a:{h:[1.05,0],n:0,f:[.11,.235,0],kn:[.1,0,1],g:[.25,.91,.10],e:[1,0,-1]},b:{h:[1.04,-.10],n:120,r:36,k:6,f:[.11,.235,0],kn:[.1,0,1],g:[.25,.24,.13],e:[1,0,-1]}},
brustd:{offen:1,cam:[62,8],ger:[T=>{T.beide(v=>T.quader([.50*v,1.05,-.17],[.05,1.05,.03],T.HELL));T.quader([0,2.12,-.17],[.55,.05,.03],T.HELL)}],...(()=>{const st=(h,hx,n,w,oa,l,r)=>({h,hx,n,w,k:-n,L:{f:[.16,.075,l],oa,ua:[0,1,0],hq:[1,0,0]},R:{f:[.04,.075,r],...HAENGT}});return{a:st([.90,-.243],.058,0,0,[1,.02,-.02],-.24,-.24),c:st([.86,-.164],.081,3,0,[1,.02,-.45],.12,-.44),b:st([.86,-.173],.125,3,-22,[1,.02,-.75],.12,-.44)}})()}, // The forearm stays behind the frame, the body moves past it
bruecke:{offen:1,cam:[66,8],a:{h:[.70,0],n:-80,r:-52,k:-26,f:[.15,.075,.42],kn:[.1,1,.3],g:[.20,.062,-.70],hf:[.05,0,1],e:[.4,1,-.2]}},
waded:{offen:1,cam:[82,6],ger:[wand(.70,.95,.5)],a:{h:[.81,0],n:16,k:-10,g:[.18,1.30,.64],hf:[0,1,.0],e:[.7,-1,0],L:{f:[.1,.075,.28]},R:{f:[.1,.075,-.38]}}},
/* Endurance */
lauf:{offen:1,cam:[62,4],hand:'ne',a:{h:[.90,0],n:10,k:-6,L:{f:[.06,.40,.12],kn:[0,.4,1],am:1,oa:[.18,-.75,-.70],ua:[-.05,-.35,1]},R:{f:[.05,.21,-.36],fp:52,zh:48,oa:[.10,-1,.42],ua:[-.30,.75,.85]}}},
gehen:{offen:1,cam:[58,6],hand:'ne',a:{h:[.875,0],n:2,L:{f:[.08,.09,.30],fp:-14,oa:[.16,-1,-.32],ua:[.10,-1,.05]},R:{f:[.08,.19,-.33],fp:48,zh:44,oa:[.14,-1,.22],ua:[.02,-1,.55]}}},
rad:{cam:[60,8],aus:4,ger:[T=>{const w=[0,.38,.24];T.quader([0,.90,-.03],[.075,.03,.13],T.POLSTER,0,.028);T.stab([0,.88,-.04],[0,.34,.10],.026);T.stab([0,.34,.10],[0,.34,.66],.03);T.stab([0,.34,.66],[0,1.06,.52],.026);T.profil([-.02,.34,.70],[1,0,0],[[0,0],[0,.24],[.04,.24],[.04,0]],T.GUMMI,56);T.stab([0,.34,.12],[0,.04,-.10],.024);T.stab([0,.34,.66],[0,.04,.86],.024);T.quader([0,.02,-.10],[.24,.02,.03]);T.quader([0,.02,.86],[.24,.02,.03]);T.stab([-.25,1.06,.56],[.25,1.06,.56],.016,T.STAHL);T.stab([-.08,...w.slice(1)],[.08,...w.slice(1)],.02,T.STAHL);T.beide(s=>{const y=s>0?.21:.55;T.stab([.08*s,.38,.24],[.08*s,y,.24],.014,T.STAHL);T.quader([.13*s,y-.012,.24],[.05,.012,.05],T.GUMMI)})}],a:{h:[1.02,-.04],n:36,k:-22,g:[.18,1.06,.56],e:[.6,-1,-.2],L:{f:[.12,.30,.17]},R:{f:[.12,.64,.17],kn:[.1,.3,1]}}},
ruderg:{cam:[62,10],ger:[T=>{T.quader([0,.26,.10],[.035,.025,.80],T.STAHL);T.quader([0,.13,-.66],[.03,.13,.03]);T.quader([0,.02,-.66],[.2,.02,.03]);T.quader([0,.31,T.A.h[1]],[.13,.025,.12],T.POLSTER,0,.02);T.profil([-.05,.42,1.02],[1,0,0],[[0,0],[0,.26],[.10,.26],[.10,0]],T.GUMMI,56);T.quader([0,.10,1.02],[.03,.10,.03]);T.quader([0,.02,1.02],[.24,.02,.03]);T.beide(s=>T.quader([.12*s,.25,.52],[.055,.16,.012],T.STAHL,-42));const m=T.mitte;T.stab([-.24,m[1],m[2]],[.24,m[1],m[2]],.015,T.STAHL);T.seil(m,[0,.56,.92])}],a:{h:[.42,-.10],n:26,k:-12,f:[.12,.30,.40],kn:[.1,1,0],fp:-40,g:[.17,.70,.66],e:[1,-.4,0]},b:{h:[.42,-.40],n:-18,k:6,f:[.12,.30,.40],kn:[.1,1,0],fp:-40,g:[.17,.74,-.24],e:[.6,-.5,-1]}},
cross:{cam:[56,8],hand:'st',ger:[T=>{T.profil([-.06,.42,.78],[1,0,0],[[0,0],[0,.30],[.12,.30],[.12,0]],T.GUMMI,56);T.quader([0,.03,.15],[.05,.03,.80]);T.beide(s=>T.quader([0,.03,.15+.78*s],[.28,.03,.035]));T.stab([0,.06,.62],[0,1.45,.52],.03);T.quader([0,1.45,.50],[.13,.09,.015],T.GUMMI,-25);T.hz.forEach((h,i)=>{const s=i?-1:1,o='LR'[i],f=T.q['fuss'+o],z=.56;T.stab(T.add(h.p,[0,.10,0]),T.add(h.p,[0,-.12,0]),.019,T.GUMMI);T.stab(T.add(h.p,[0,-.12,0]),[.25*s,.80,z],.019);T.stab([.25*s,.80,z],[.20*s,.34,z+.10],.019);T.stab([.20*s,.34,z+.10],[f[0],f[1]-.10,f[2]-.12],.022);T.quader([f[0],f[1]-.09,f[2]+.05],[.07,.015,.17],T.GUMMI);T.stab([-.25,.80,z],[.25,.80,z],.02)})}],a:{h:[1.12,0],n:6,k:-4,L:{f:[.12,.40,.30],g:[.25,1.24,.26],e:[.5,-1,-.4]},R:{f:[.12,.36,-.24],fp:14,g:[.25,1.28,.50],e:[.5,-1,0]}}},
schwimm:{offen:1,frei:1,cam:[58,16],a:{h:[.5,0],n:88,k:-6,am:1,fp:68,L:{f:[.08,.62,-.80],kn:[0,-1,0],oa:[.05,.08,1],ua:[-.03,.04,1]},R:{f:[.08,.42,-.80],kn:[0,-1,0],oa:[.45,-.75,.45],ua:[-.15,-1,-.45]}}},
/* Muscle map */
karte:{offen:1,frei:1,hand:'ne',cam:[0,0],aus:12,a:{h:[.905,0],n:0,f:[.13,.075,0],kn:[.12,0,1],oa:[.34,-1,-.02],ua:[.30,-1,.10]}}
};
/* Preacher curl: upper arms rest on the slanted pad */
const POLSTERARM={h:[.56,-.05],n:14,k:-6,f:[.17,.075,.36],kn:[.12,.4,1],oa:[0,-.66,.75]},pult=T=>{const e=T.lerp(T.q.uaL,T.q.uaR,.5),d=T.nrm([0,-.66,.75]),v=[0,.75,.66],c=T.add(T.add(e,d,-.05),v,-.085);T.quader(c,[.27,.17,.03],T.POLSTER,-48.6,.025);T.stab(T.add(c,v,-.03),[0,.05,c[2]+.02],.026);T.quader([0,.025,.18],[.03,.025,.36])};
for(const i of['scott','scottsz']){const P=window.POSEN[i];P.ger.push(pult);P.a={...POLSTERARM,ua:[0,-.45,.9]};P.b={...POLSTERARM,ua:[0,1,.42]}}
/* Adductor and abductor machine: pad inside (−1) or outside (1) of the knee */
/* Exercises added with the import from Strong */
Object.assign(window.POSEN,{
schraegm:{ger:[sitz([.54,0],-32),hebel(1.62,-.52)],cam:[52,8],a:{...SITZ,h:[.54,0],n:-32,k:12,g:[.36,1.04,.02],e:[1,-.5,-.6]},b:{...SITZ,h:[.54,0],n:-32,k:12,g:[.26,1.24,.25],e:[1,-.4,-.2]}},
brustiso:{ger:[sitz([.56,0],-6),hebel(1.5,-.32)],cam:[40,10],a:{...SITZ,g:[.36,.93,.20],e:[1,-.25,-.8]},b:{...SITZ,L:{g:[.27,.95,.53],e:[1,-.1,-.3]},R:{g:[.36,.93,.20],e:[1,-.25,-.8]}}},
schraegfly:{ger:[kh,sitz([.54,0],-60,.86)],hand:'ne',cam:[30,14],aus:12,a:{...SCHRAEG,g:[.11,1.39,-.35],e:[1,-.4,0]},b:{...SCHRAEG,oa:[1,-.18,.05],ua:[.85,.50,.12]}},
dipm:{hand:'ne',ger:[sitz([.56,0],-4),hebel(.98,-.40,.42)],cam:[56,8],a:{...SITZ,n:-4,g:[.31,.86,.08],e:[.4,.2,-1]},b:{...SITZ,n:2,g:[.31,.58,.10],e:[.4,0,-1]}},
klimmband:{ger:[stange(),T=>T.beide(s=>{const h=T.hz[0].p,f=T.q[s>0?'fussL':'fussR'],v=T.add(T.q.becken,[.045*s,.12,.24]);band(T,[.045*s,h[1],h[2]+.02],v);band(T,v,T.add(f,[0,-.07,.05]))})],frei:1,cam:[128,2],a:{...HANG,frel:[.06,-.79,-.20]},b:{...OBEN,frel:[.06,-.76,-.24]}},
latm:{cam:[34,8],ger:[sitz([.52,0],0,0),hebel(1.92,.72,.50),T=>{T.stab([-.24,.68,.26],[.24,.68,.26],.055,T.POLSTER);T.stab([0,.68,.26],[0,.68,.66],.02)}],a:{h:[.52,0],n:-2,f:[.17,.075,.36],kn:[.12,.4,1],g:[.38,1.56,.10],e:[1,-.6,.1]},b:{h:[.52,0],n:-8,f:[.17,.075,.36],kn:[.12,.4,1],g:[.38,1.08,.12],e:[.7,-1,-.25]}},
latein:{hand:'ne',cam:[40,8],ger:[sitz([.52,0],0,0),latturm,T=>{const h=T.hz[0];T.stab(T.add(h.p,h.q,-.06),T.add(h.p,h.q,.06),.016,T.STAHL);T.seil(h.p,[0,2.05,.12])}],a:{h:[.52,0],n:-4,f:[.17,.075,.36],kn:[.12,.4,1],L:{g:[.20,1.60,.09],e:[1,-.4,.2]},R:{g:[.15,.66,.22],e:[1,0,-.6]}},b:{h:[.52,0],n:-10,f:[.17,.075,.36],kn:[.12,.4,1],L:{g:[.26,1.06,.10],e:[.5,-1,-.4]},R:{g:[.15,.66,.22],e:[1,0,-.6]}}},
ruderm:{hand:'st',cam:[82,10],ger:[sitz([.56,0],0,0),hebel(1.45,.78,.36),T=>{T.quader([0,.98,.22],[.13,.16,.035],T.POLSTER,0,.03);T.stab([0,.98,.24],[0,.98,.72],.022)}],a:{h:[.56,0],n:4,f:[.22,.075,.36],kn:[.3,.4,1],g:[.22,1.0,.56],e:[.7,-.6,0]},b:{h:[.56,0],n:0,f:[.22,.075,.36],kn:[.3,.4,1],g:[.27,.96,.12],e:[.5,-.3,-1]}},
cossack:{offen:1,cam:[14,8],aus:22,a:{...FEST,h:[.80,0],f:[.46,.075,0],kn:[.3,0,1],g:[.05,1.10,.28],e:[1,-.6,0]},b:{hx:.30,h:[.40,-.16],n:24,k:-14,L:{f:[.46,.075,0],kn:[.6,.1,1],g:[.38,.78,.32],e:[1,-.6,0]},R:{f:[.46,.075,0],kn:[.1,.6,1],fp:-35,g:[-.28,.78,.32],e:[1,-.6,0]}}},
knieheb:{offen:1,hand:'ne',cam:[52,6],a:{...FEST,...HAENGT},b:{...FEST,...HAENGT,L:{f:[.12,.62,.36],kn:[.1,.5,1],fp:10}}},
rotband:{hand:'un',cam:[34,16],aus:8,ger:[T=>band(T,T.hz[0].p,T.hz[1].p)],a:{...FEST,oa:[.10,-1,.02],ua:[-.12,0,1]},b:{...FEST,oa:[.10,-1,.02],ua:[.90,0,.50]}},
ytw:{offen:1,cam:[168,44],ger:[matte(-1.02,.92)],a:{h:[.135,-.05],n:84,k:-8,f:[.09,.075,-.90],kn:[0,-1,0],fp:166,rel:1,oa:[.62,1,-.10],ua:[.55,1,-.06]},b:{h:[.135,-.05],n:84,k:-8,f:[.09,.075,-.90],kn:[0,-1,0],fp:166,rel:1,oa:[1,.05,-.14],ua:[1,.05,-.10]},c:{h:[.135,-.05],n:84,k:-8,f:[.09,.075,-.90],kn:[0,-1,0],fp:166,rel:1,oa:[1,-.45,-.24],ua:[.30,1,-.10]}},
pressm:{ger:[sitz([.56,0],-6),hebel(1.30,-.44)],cam:[46,8],a:{...SITZ,g:[.36,1.16,.06],e:[1,-1,.1]},b:{...SITZ,g:[.27,1.62,.02],e:[1,-.2,.1]}},
halo:{cam:[56,12],aus:14,hand:'st',ger:[hoerner(1)],a:{...FEST,g:[.055,1.18,.26],e:[.7,-1,-.1]},b:{...FEST,k:6,g:[.055,1.58,-.20],e:[1,.45,.3]},...(()=>{const nah={g:[.25,1.61,-.05],e:[1,.1,-.6]},fern={g:[-.25,1.61,.06],e:[.2,-.2,1]};return{c:{...FEST,L:nah,R:fern},d:{...FEST,L:fern,R:nah}}})()}, // Weight up all the way round
hammerk:{hand:'ne',cam:[48,8],aus:8,ger:[kabel(.85,.14,0,'griffe')],a:{...FEST,oa:[.08,-1,.02],ua:[-.12,-1,.42]},b:{...FEST,oa:[.08,-1,.12],ua:[-.12,1,.75]}},
trizk:{hand:'st',cam:[82,8],ger:[kabel(-1.0,1.98,0,'griffe')],a:{...FEST,h:[.88,0],n:14,k:-6,L:{f:[.1,.075,.24]},R:{f:[.1,.075,-.26]},oa:[.18,.85,.60],ua:[-.30,.25,-1]},b:{...FEST,h:[.88,0],n:14,k:-6,L:{f:[.1,.075,.24]},R:{f:[.1,.075,-.26]},oa:[.18,.85,.60],ua:[-.12,.75,1]}},
crossc:{offen:1,cam:[58,16],ger:[matte(-1.0,.65)],a:{h:[.15,0],n:-90,k:6,f:[.13,.08,.42],kn:[.1,1,0],rel:1,oa:[1,.42,.12],ua:[-.92,.50,.02]},b:{h:[.15,0],n:-98,r:37,ro:-30,k:14,f:[.13,.08,.42],kn:[.1,1,0],R:{f:[.10,.42,.40],kn:[0,1,-.1],am:1},rel:1,oa:[1,.42,.12],ua:[-.92,.50,.02]}},
negcrunch:{offen:1,cam:[62,10],ger:[schraegab],a:{h:[.60,0],n:-112,k:6,f:[.12,.40,.42],kn:[.1,1,.2],am:1,rel:1,oa:[1,.42,.12],ua:[-.92,.50,.02]},b:{h:[.60,0],n:-122,r:44,k:16,f:[.12,.40,.42],kn:[.1,1,.2],am:1,rel:1,oa:[1,.42,.12],ua:[-.92,.50,.02]}},
situp:{offen:1,cam:[62,10],ger:[schraegab],a:{h:[.60,0],n:-112,k:6,f:[.12,.40,.42],kn:[.1,1,.2],am:1,...GEKREUZT},b:{h:[.60,0],n:-24,k:0,f:[.12,.40,.42],kn:[.1,1,.2],am:1,...GEKREUZT}},
crunchm:{hand:'ne',cam:[62,8],ger:[sitz([.56,0],-6),T=>{griffe(T);T.hz.forEach((h,i)=>{const s=i?-1:1,o=[.34*s,h.p[1],h.p[2]],u=[.34*s,.74,-.02];T.stab(h.p,o,.016,T.STAHL);T.stab(o,u,.022);T.quader([.34*s,.37,-.02],[.025,.37,.025]);T.quader([.34*s,.025,-.02],[.025,.025,.22])})}],a:{...SITZ,n:-6,rel:1,oa:[.35,.35,1],ua:[-.10,1,-.35]},b:{...SITZ,n:4,r:44,k:10,rel:1,oa:[.35,.35,1],ua:[-.10,1,-.35]}}});
/* ---------- Variants as exercises of their own ---------- */
/* wie: postures and equipment of another exercise, values for o (exercise), a and b replace single values */
const Q=window.POSEN,wie=(id,o={},a={},b={})=>({...Q[id],...o,a:{...Q[id].a,...a},b:{...Q[id].b,...b}});
/* kipp: push-up tilted around the ankles (degrees) and shifted, for raised hands or feet */
const kipp=(p,w,dy=0)=>{const[fx,fy,fz]=p.f,c=Math.cos(w*Math.PI/180),s=Math.sin(w*Math.PI/180),d=([y,z])=>[fy+dy+(y-fy)*c+(z-fz)*s,fz+(z-fz)*c-(y-fy)*s];return{...p,n:p.n-w,f:[fx,fy+dy,fz],h:d(p.h),g:[p.g[0],...d(p.g.slice(1))]}};
const eine=(ger,s='L')=>T=>{const i=s=='L'?0:1,h=T.hz[i];ger({...T,mitte:h.p,hz:[h,h]})},ein1=(i=0)=>T=>hantel(T,T.hz[i].p,T.hz[i].q);
const ringe=(oben=1.9)=>T=>T.hz.forEach(({p,q})=>{const c=T.add(p,[0,.115,0]),u=T.nrm([q[0],0,q[2]]),k=i=>T.add(T.add(c,u,.115*Math.sin(i*Math.PI/8)),[0,-.115*Math.cos(i*Math.PI/8),0]);for(let i=0;i<16;i++)T.stab(k(i),k(i+1),.014,KISTE);T.stab(k(8),[c[0],oben,c[2]],.007,T.GUMMI)});
const bankquer=(z,y=.44,b=.5)=>T=>{T.quader([0,y-.04,z],[b,.04,.15],T.POLSTER,0,.03);T.beide(s=>{T.quader([(b-.1)*s,(y-.08)/2,z],[.03,(y-.08)/2,.03]);T.quader([(b-.1)*s,.025,z],[.03,.025,.16])})};
const zweiTuerme=(z,y,kreuz)=>T=>{T.beide(s=>{turm(z,y,1.12*s)(T);T.seil(T.hz[(s>0)!=!!kreuz?0:1].p,rolleAn(z,y,1.12*s))});griffe(T)};
const fusskabel=(z,y,x=0)=>T=>{turm(z,y,x)(T);const f=T.add(T.q.fussL,[0,.03,0]);T.stab(T.add(f,[0,-.025,0]),T.add(f,[0,.025,0]),.055,T.GUMMI);T.seil(f,rolleAn(z,y,x))};
const SEITLAGE={h:[.17,0],n:85,ro:-90,L:{f:[0,.09,-.80],kn:[-1,0,0],fk:1,oa:[0,.02,1],ua:[-.1,.02,1]},R:{f:[0,.21,-.80],kn:[1,0,0],fk:1,g:[.40,.072,.26],hf:[.15,0,1],e:[.5,.8,-.8]}},LAGEN=(R,L={})=>({...SEITLAGE,L:{...SEITLAGE.L,...L},R:{...SEITLAGE.R,...R}});
const LIEGT={h:[.15,0],n:-90,k:4,g:[.30,.073,.0],hf:[.1,0,1],e:[1,0,-.2]},NEG={h:[.60,0],n:-112,k:8,f:[.12,.40,.42],kn:[.1,1,.2],am:1},BRUSTLAGE={h:[.66,-.20],n:52,k:-14,f:[.17,.165,-.72],kn:[.1,-.5,1],fp:75,zh:75},bpolster=Q.brustrud.ger[1];
const LIEGEB={L:{f:[.1,.075,.24]},R:{f:[.1,.075,-.26]}},KABELFL={...FEST,h:[.88,0],n:12,k:-8,...LIEGEB};
Object.assign(Q,{
negbank:{ger:[lh,schraegab],cam:[36,18],a:{...NEG,g:[.42,1.0,-.45],e:[1,-.5,.6]},b:{...NEG,g:[.42,.665,-.40],e:[1,-.8,.6]}},
flachfly:{ger:[kh,BANK],hand:'ne',cam:[28,24],aus:12,a:{...RUECKEN,g:[.10,1.17,-.47],e:[1,-.4,0]},b:{...RUECKEN,oa:[1,-.12,.05],ua:[.85,.55,.05]}},
kabelflyu:{cam:[16,8],hand:'st',ger:[zweiTuerme(-.25,.14)],a:{...KABELFL,oa:[.60,-1,-.05],ua:[.60,-.9,.35]},b:{...KABELFL,oa:[.22,-.05,1],ua:[-.42,.45,1]}},
kabelflyo:{cam:[16,8],hand:'st',ger:[zweiTuerme(-.25,1.98)],a:{...KABELFL,oa:[1,.30,.12],ua:[.85,.55,.45]},b:{...KABELFL,oa:[.16,-1,.60],ua:[-.30,-.85,.75]}},
liegehoch:{offen:1,cam:[62,10],ger:[kiste(.50,.42,.22,.4)],a:kipp(Q.liege.a,19.7),b:kipp(Q.liege.b,19.7)},
liegefuss:{offen:1,cam:[62,10],ger:[kiste(-.92,.40,.24,.3)],a:kipp(Q.liege.a,-19.4,.40),b:kipp(Q.liege.b,-19.4,.40)},
liegeeng:wie('liege',{cam:[50,14]},{g:[.09,.060,.42],hf:[-.25,0,1],e:[.3,.2,-1]},{g:[.09,.060,.42],hf:[-.25,0,1],e:[.3,.3,-1]}),
liegering:wie('liegegr',{ger:[ringe(1.3)]},{},{h:[.29,.02],n:81,g:[.29,.14,.40],e:[.6,.25,-1]}),
dipring:wie('dip',{ger:[ringe(2.0)]}),
dipbank:{offen:1,cam:[62,8],ger:[bankquer(-.32)],a:{h:[.56,.02],n:0,f:[.1,.075,.66],kn:[0,1,.2],fp:-18,g:[.24,.485,-.21],hf:[0,-.25,1],e:[.1,.1,-1]},b:{h:[.41,.045],n:4,f:[.1,.075,.66],kn:[0,1,.2],fp:-18,g:[.24,.485,-.21],hf:[0,-.25,1],e:[.1,.3,-1]}},
rudunter:wie('rudern',{hand:'un'},{g:[.24,.50,.20]},{g:[.24,.76,.02],e:[.2,1,-.8]}),
pendlay:{ger:[lh],cam:[46,14],aus:8,a:{...VORGEBEUGT,h:[.80,-.28],n:84,k:-22,g:[.34,.24,.16],e:[.35,.3,-1]},b:{...VORGEBEUGT,h:[.80,-.28],n:82,k:-22,g:[.34,.67,.10],e:[.7,1,-.4]}},
klimmneu:{hand:'ne',ger:[stange(),T=>griffe(T,.12)],frei:1,cam:[140,2],a:{...HANG,g:[.24,2.2,0]},b:{...OBEN,g:[.24,2.2,0],e:[.4,-1,.4]}},
aktivhang:{ger:[stange()],frei:1,cam:[158,2],a:{...HANG,g:[.34,2.2,0],k:2,hub:.03,frel:[.08,-.83,-.02],h:[1.09,0]},b:{...HANG,g:[.34,2.2,0],k:-10,hub:-.05,n:-8,frel:[.08,-.83,-.02],h:[1.17,0]}},
latzugeng:{hand:'ne',cam:[40,8],ger:[sitz([.52,0],0,0),T=>{const m=T.add(T.mitte,[0,.12,.01]);griffe(T);T.hz.forEach(h=>T.stab(h.p,m,.01,T.STAHL));T.seil(m,[0,2.05,.12]);latturm(T)}],a:{...Q.latzug.a,g:[.07,1.60,.12],e:[.6,-1,.3]},b:{...Q.latzug.b,g:[.08,1.10,.17],e:[.5,-1,-.4]}},
ruderring:wie('invrow',{hand:'ne',ger:[ringe(1.9)]},{g:[.24,.90,-.30],e:[.5,-.8,.2]},{g:[.25,.80,-.15],e:[.45,-1,-.3]}),
kabelrudw:wie('kabelrud',{hand:'ob',cam:[82,14],ger:[Q.kabelrud.ger[0],kabel(1.12,.62,0,'stange',.45),Q.kabelrud.ger[2]]},{g:[.36,.76,.64],e:[1,-.2,0]},{g:[.38,.84,.20],e:[1,.05,-.7]}),
kabelrud1:wie('kabelrud',{hand:'ne',ger:[Q.kabelrud.ger[0],kabel(1.12,.62,0,'links'),Q.kabelrud.ger[2]]},{g:undefined,L:{g:[.10,.72,.70],e:[.5,-1,0]},R:{g:[.15,.60,.32],e:[1,0,-.5]}},{g:undefined,L:{g:[.13,.66,.18],e:[.3,-.5,-1]},R:{g:[.15,.60,.30],e:[1,0,-.5]}}),
tbarbrust:{hand:'ne',cam:[48,14],ger:[bpolster,T=>{griffe(T,.08);const m=T.add(T.mitte,[0,-.06,.10]),u=[0,.30,1.0],e=T.lerp(m,u,.45);T.hz.forEach(h=>T.stab(h.p,m,.016,T.STAHL));T.stab(m,u,.022,T.STAHL);T.quader([0,.15,1.0],[.04,.15,.04]);T.quader([0,.025,1.0],[.24,.025,.10]);T.beide(s=>{T.stab(e,T.add(e,[.22*s,0,0]),.016,T.STAHL);T.scheibe(T.add(e,[.16*s,0,0]),[1,0,0],.15)})}],a:Q.brustrud.a,b:Q.brustrud.b},
shrugkh:{ger:[kh],hand:'ne',cam:[30,6],a:{...FEST,...HAENGT},b:{...FEST,...HAENGT,hub:.062}},
goodm:{ger:[lh],cam:[68,10],aus:10,a:Q.knie.a,b:{h:[.86,-.24],n:72,k:-20,f:[.2,.075,0],kn:[.2,0,1],auf:[0,1.435,-.155],gx:.40,e:[.25,-1,-.35]}},
superman:{offen:1,cam:[62,12],ger:[matte(-1.02,.95)],a:{h:[.15,-.05],n:87,k:-2,f:[.09,.075,-.90],kn:[0,-1,0],fp:166,rel:1,oa:[.18,1,.02],ua:[.08,1,0]},b:{h:[.14,-.05],n:85,r:-9,k:-4,f:[.09,.22,-.89],kn:[0,-1,0],am:1,fp:60,rel:1,oa:[.18,1,-.05],ua:[.08,1,0]}},
yheb:{hand:'ne',cam:[48,14],ger:[kh,bpolster],a:{...BRUSTLAGE,oa:[.08,-1,.05],ua:[.04,-1,.10]},b:{...BRUSTLAGE,oa:[.60,.62,.80],ua:[.50,.66,.85]}},
presssitz:{ger:[lh,sitz([.56,0],-6)],cam:[30,6],a:{...SITZ,g:[.32,1.08,.16],e:[.45,-1,.35]},b:{...SITZ,g:[.32,1.64,-.02],e:[1,-.2,.3]}},
khpressst:{ger:[kh],cam:[30,6],aus:8,a:{...FEST,g:[.38,1.50,.03],e:[1,-1,.1]},b:{...FEST,g:[.22,1.99,-.02],e:[1,-.2,.1]}},
arnold:{...wie('khpress',{},{g:[.165,1.12,.24],e:[.3,-1,.4],hand:'un'},{hand:'ob'}),m:{...Q.khpress.a,g:[.33,1.32,.12],e:[1,-1,.25],hand:'ne'}}, // Middle: forearm half rotated, palms facing each other
fronthebk:{cam:[56,6],aus:8,ger:[kabel(-1.0,.14,0,'stange',.2)],a:{...FEST,f:[.19,.075,0],g:[.13,.78,.17],e:[1,0,-1]},b:{...FEST,f:[.19,.075,0],n:-2,g:[.13,1.38,.62],e:[1,-.4,0]}},
revbutter:{cam:[146,10],hand:'st',ger:[sitz([.56,0],0,0),T=>{griffe(T,.09);T.hz.forEach((h,i)=>{const s=i?-1:1,u=[h.p[0],1.72,h.p[2]];T.stab(h.p,u,.018,T.STAHL);T.stab(u,[.12*s,1.72,.62],.022)});T.quader([0,.87,.66],[.04,.87,.04]);T.quader([0,1.72,.64],[.17,.035,.05]);T.quader([0,.98,.22],[.13,.16,.035],T.POLSTER,0,.03);T.stab([0,.98,.24],[0,.98,.64],.022)}],a:{h:[.56,0],n:4,f:[.24,.075,.30],kn:[.5,.4,1],oa:[.35,-.02,1],ua:[.05,.02,1]},b:{h:[.56,0],n:4,f:[.24,.075,.30],kn:[.5,.4,1],oa:[1,-.02,-.05],ua:[1,.04,.30]}},
revkabel:{cam:[24,10],hand:'st',ger:[zweiTuerme(.50,1.50,1)],a:{...FEST,oa:[.10,0,1],ua:[-.30,.02,1]},b:{...FEST,n:-2,oa:[1,0,.08],ua:[1,.04,.28]}},
aussenl:{cam:[-58,14],hand:'ne',ger:[matte(-1.0,.85),ein1(1)],a:LAGEN({g:undefined,hf:undefined,oa:[.10,.02,-1],ua:[1,-.45,0]}),b:LAGEN({g:undefined,hf:undefined,oa:[.10,.02,-1],ua:[.65,1,0]})},
innenrot:{hand:'st',cam:[28,10],aus:8,ger:[kabel(.22,1.08,1.0,'links')],a:Q.aussen.b,b:Q.aussen.a},
aufrudk:wie('aufrud',{ger:[kabel(.60,.14,0,'stange',.42)],cam:[42,6]}),
pikehoch:{offen:1,cam:[72,8],ger:[kiste(-.62,.40,.24,.3)],a:{...STUETZE,h:[1.06,.18],n:162,k:-6,f:[.09,.565,-.50],g:[.24,.060,.42],hf:[.05,0,1],e:[1,.3,-.4]},b:{...STUETZE,h:[.88,.22],n:158,k:-12,f:[.09,.565,-.50],g:[.24,.060,.42],hf:[.05,0,1],e:[1,.5,-.5]}},
hspu:{offen:1,cam:[128,6],ger:[wand(.27,1.05)],a:{h:[1.13,.02],n:178,k:-14,f:[.09,1.94,.17],kn:[0,0,-1],am:1,fp:35,g:[.25,.060,-.06],hf:[.1,0,1],e:[1,.2,-.5]},b:{h:[.89,.02],n:172,k:-14,f:[.09,1.70,.17],kn:[0,0,-1],am:1,fp:35,g:[.25,.060,-.06],hf:[.1,0,1],e:[.8,.4,-1]}},
scappush:wie('liege',{},{h:[.405,0],n:73},{h:[.445,-.01],n:70,r:12}),
punch:{ger:[kh,BANK],hand:'ne',cam:[52,16],aus:12,a:{...RUECKEN,oa:[.06,1,0],ua:[0,1,0]},b:{...RUECKEN,r:12,k:0,oa:[.06,1,0],ua:[0,1,0]}},
wallslide:{offen:1,cam:[122,8],ger:[wand(.40,1.1)],a:{...FEST,n:3,oa:[.20,-.30,1],ua:[.05,1,.12]},b:{...FEST,h:[.89,.03],n:8,k:-6,oa:[.35,.80,.62],ua:[.14,1,.16]}},
schraegcurl:{ger:[kh,sitz([.54,0],-38,.86)],hand:'un',cam:[52,10],aus:8,a:{...SCHRAEG,n:-38,k:10,oa:[.18,-1,-.02],ua:[.20,-1,.10]},b:{...SCHRAEG,n:-38,k:10,oa:[.18,-1,.02],ua:[.10,1,.75]}},
szcurl:wie('lhcurl',{sz:1,ger:[sz]},{oa:[.04,-1,0],ua:[-.12,-1,.22]},{oa:[.04,-1,.14],ua:[-.12,1,.62]}),
konz:{ger:[ein1(),sitz([.55,-.05],0,0)],hand:'un',cam:[26,12],a:{h:[.55,-.05],n:44,k:-8,f:[.34,.075,.34],kn:[.8,.3,1],L:{oa:[.05,-1,.02],ua:[-.12,-1,.12]},R:{g:[.30,.60,.24],e:[1,.4,-.5]}},b:{h:[.55,-.05],n:44,k:-8,f:[.34,.075,.34],kn:[.8,.3,1],L:{oa:[.05,-1,.02],ua:[-.45,.85,.40]},R:{g:[.30,.60,.24],e:[1,.4,-.5]}}},
spider:{hand:'un',cam:[62,12],ger:[kh,bpolster],a:{...BRUSTLAGE,oa:[.05,-1,.06],ua:[.04,-1,.16]},b:{...BRUSTLAGE,oa:[.05,-1,.10],ua:[.02,.70,.85]}},
hammerx:{ger:[kh],hand:'ne',cam:[24,6],aus:8,a:{...FEST,...HAENGT},b:{...FEST,L:{oa:[.10,-1,.16],ua:[-.75,.85,.62]},R:HAENGT}},
bayes:{cam:[56,8],hand:'un',ger:[kabel(-1.0,.30,0,'links')],a:{...FEST,h:[.88,0],n:4,L:{f:[.1,.075,-.24],oa:[.12,-1,-.62],ua:[.06,-1,-.45]},R:{f:[.1,.075,.26],...HAENGT}},b:{...FEST,h:[.88,0],n:4,L:{f:[.1,.075,-.24],oa:[.12,-1,-.50],ua:[.02,.75,.85]},R:{f:[.1,.075,.26],...HAENGT}}},
obcurl:wie('lhcurl',{hand:'ob'}),
zottman:{...wie('curl'),c:{...Q.curl.b,hand:'ob'},d:{...Q.curl.a,ua:[.24,-.15,1],hand:'ob'}},
unterob:wie('unterarm',{hand:'ob'}),
unterhr:{ger:[lh],cam:[124,6],aus:8,a:{...FEST,oa:[.12,-1,-.24],ua:[.04,-1,-.10],hf:[0,-1,.10]},b:{...FEST,oa:[.12,-1,-.24],ua:[.04,-1,-.10],hf:[0,-.65,-1]}},
skullkh:wie('skull',{ger:[kh,BANK],hand:'ne'}),
trizseil:wie('triz',{hand:'ne',ger:[kabel(.80,1.98,0,'griffe')]},{ua:[-.14,.30,1]},{ua:[.20,-1,.22]}),
triz1:{cam:[82,8],ger:[kabel(.80,1.98,0,'links')],a:{...FEST,n:8,L:{oa:[.10,-1,.06],ua:[-.12,.30,1]},R:HAENGT},b:{...FEST,n:8,L:{oa:[.10,-1,.06],ua:[-.02,-1,.26]},R:HAENGT}},
kickback:wie('khr',{},{L:{...Q.khr.a.L,oa:[.08,.22,-1],ua:[.02,-1,.16]}},{L:{...Q.khr.b.L,oa:[.08,.22,-1],ua:[.04,.14,-1]}}),
rdlkh:wie('rdl',{ger:[kh],cam:[82,10]},{g:[.19,.77,.15]},{g:[.19,.43,.07]}),
rdl1:{ger:[kh],hand:'ne',cam:[82,8],a:{...FEST,...HAENGT,L:{f:[.08,.075,0]},R:{f:[.1,.16,-.14],fp:30,zh:20}},b:{h:[.89,-.04],n:80,k:-16,oa:[.05,-1,.02],ua:[.02,-1,.02],L:{f:[.06,.075,0]},R:{f:[.08,.86,-.86],kn:[0,-1,0],am:1,fp:10}}},
presse1:wie('presse',{ger:[Q.presse.ger[0],T=>{const f=T.q.fussL;Q.presse.ger[1]({...T,q:{...T.q,fussR:[-f[0],f[1],f[2]]}})}]},{R:{f:[.20,.075,.48],kn:[.3,1,.4],fp:0}},{R:{f:[.20,.075,.48],kn:[.3,1,.4],fp:0}}),
sissy:{hand:'st',cam:[62,8],ger:[T=>{T.stab([.42,0,.30],[.42,1.45,.30],.022);T.quader([.42,.02,.30],[.16,.02,.16])}],a:{...FEST,L:{g:[.42,1.05,.30],e:[1,-1,-.3]},R:HAENGT},b:{h:[.66,.06],n:-38,k:20,f:[.12,.15,0],fp:45,zh:45,kn:[.1,0,1],L:{g:[.42,1.05,.30],e:[1,-1,-.3]},R:{oa:[.24,-1,-.02],ua:[.22,-1,.16]}}},
ausfallr:{ger:[kh],hand:'ne',cam:[58,8],a:{...FEST,...HAENGT},m:{h:[.71,-.20],n:4,kn:[.1,0,1],...HAENGT,L:{f:[.1,.075,0]},R:{f:[.1,.15,-.45],fp:55,zh:55}},b:{h:[.52,-.40],n:6,kn:[.1,0,1],...HAENGT,L:{f:[.1,.075,0]},R:{f:[.1,.165,-.90],fp:75,zh:75,kn:[0,-1,.5]}}},
ausfallg:{ger:[kh],hand:'ne',cam:[58,8],a:Q.ausfall.b,b:{...Q.ausfall.b,L:Q.ausfall.b.R,R:Q.ausfall.b.L},c:{...FEST,...HAENGT,L:{f:[.1,.075,0]},R:{f:[.1,.38,-.08],kn:[0,.3,1],am:1}}},
ausfalls:{ger:[kh],hand:'ne',cam:[14,8],aus:12,a:{...FEST,hx:-.34,L:{f:[-.22,.075,0],g:[-.08,.80,.10],e:[1,0,-1]},R:{f:[.46,.075,0],g:[.60,.80,.10],e:[1,0,-1]}},b:{hx:.24,h:[.52,-.18],n:36,k:-18,L:{f:[.44,.075,0],kn:[.5,.1,1],g:[.62,.36,.10],e:[1,0,-1]},R:{f:[.46,.075,0],kn:[.1,.6,1],g:[-.14,.36,.18],e:[1,0,-1]}}},
beugerst:{hand:'st',cam:[82,6],ger:[T=>{const a=T.q.fussL,k=T.q.usL,d=T.nrm(T.sub(a,k)),v=T.nrm(T.cross([1,0,0],d)),p=T.add(T.add(a,d,-.05),v,.09);const p2=T.sub(p,[0,0,0]);T.stab(T.add(p2,[-.09,0,0]),T.add(p2,[.09,0,0]),.045,T.POLSTER);T.stab(T.add(p2,[.09,0,0]),[.28,k[1],k[2]],.018);T.stab([.28,k[1],k[2]],[.28,k[1],.36],.02);T.quader([0,.62,.17],[.20,.09,.035],T.POLSTER,0,.03);T.stab([0,.62,.19],[0,.62,.36],.022);T.beide(s=>{T.quader([.26*s,.56,.38],[.025,.56,.03]);T.stab([.26*s,1.08,.38],[T.hz[s>0?0:1].p[0],1.08,T.hz[0].p[2]],.016,T.STAHL)});T.quader([0,.025,.12],[.30,.025,.30]);griffe(T)}],a:{...FEST,n:6,h:[.95,0],f:[.1,.125,0],g:[.19,1.08,.34],e:[.6,-1,-.3]},b:{...FEST,n:8,h:[.95,0],g:[.19,1.08,.34],e:[.6,-1,-.3],L:{f:[.1,.62,-.34],am:1},R:{f:[.1,.125,0]}}},
thrust1:{offen:1,cam:[68,4],ger:[platte([0,.20,-.62],[.42,.20,.17])],a:{h:[.29,.02],n:-62,k:20,f:[.12,.075,.42],kn:[.2,1,.2],oa:[1,.02,-.25],ua:[1,-.05,.05],R:{f:[.1,.45,.80],am:1,kn:[0,1,0],fp:15}},b:{h:[.50,.02],n:-90,k:34,f:[.12,.075,.42],kn:[.2,1,.2],oa:[1,-.05,-.2],ua:[1,-.08,.05],R:{f:[.1,.62,.80],am:1,kn:[0,1,0],fp:15}}},
bridge1:wie('bridge',{},{R:{f:[.1,.42,.76],kn:[0,1,0],am:1,fp:15}},{R:{f:[.1,.74,.68],kn:[0,1,0],am:1,fp:15}}),
seitbein:{offen:1,cam:[-58,14],ger:[matte(-1.0,.85)],a:LAGEN({}),b:LAGEN({f:[0,.74,-.66],kn:[1,0,0]})},
clam:{offen:1,cam:[-52,20],ger:[matte(-.75,.85)],a:LAGEN({f:[-.04,.20,-.48],kn:[1,0,-.4],fk:0,am:1},{f:[.04,.08,-.48],kn:[-1,0,-.4],fk:0,am:1}),b:LAGEN({f:[-.04,.20,-.48],kn:[.45,1,-.3],fk:0,am:1},{f:[.04,.08,-.48],kn:[-1,0,-.4],fk:0,am:1})},
bandgang:{offen:1,cam:[18,8],hand:'st',aus:4,ger:[T=>{const l=T.add(T.q.fussL,[.045,.07,0]),r=T.add(T.q.fussR,[-.045,.07,0]);for(const z of[-.05,.05])for(const y of[-.012,.012])band(T,T.add(l,[0,y,z]),T.add(r,[0,y,z]));for(const p of[l,r])band(T,T.add(p,[0,0,-.05]),T.add(p,[0,0,.05]))}],a:{h:[.77,-.12],n:22,k:-14,f:[.16,.075,0],kn:[.2,0,1],g:[.05,1.08,.34],e:[1,-1,-.2]},b:{h:[.77,-.12],hx:.13,n:22,k:-14,kn:[.2,0,1],L:{f:[.44,.075,0],g:[.18,1.08,.34],e:[1,-1,-.2]},R:{f:[.16,.075,0],g:[-.08,1.08,.34],e:[1,-1,-.2]}}},
abduktk:{offen:1,cam:[16,6],hand:'ne',ger:[fusskabel(.16,.14,-1.0)],a:{...FEST,...HAENGT,L:{f:[.05,.10,.14]},R:{f:[.1,.075,-.04]}},b:{...FEST,...HAENGT,hx:-.04,L:{f:[.50,.24,.08],am:1},R:{f:[.1,.075,-.04]}}},
adduktk:{offen:1,cam:[16,6],hand:'ne',ger:[fusskabel(.16,.14,1.0)],a:{...FEST,...HAENGT,hx:-.04,L:{f:[.44,.20,.08],am:1},R:{f:[.1,.075,-.04]}},b:{...FEST,...HAENGT,L:{f:[-.20,.13,.20],am:1},R:{f:[.1,.075,-.04]}}},
kniehebk:{offen:1,cam:[62,6],hand:'ne',ger:[fusskabel(-1.0,.14)],a:{...FEST,...HAENGT,L:{f:[.12,.132,-.18],fp:20},R:{f:[.1,.075,0]}},b:{...FEST,...HAENGT,L:{f:[.12,.60,.30],kn:[.1,.5,1],fp:-5},R:{f:[.1,.075,0]}}},
kneiau:{offen:1,cam:[20,6],hand:'ne',a:{...FEST,...HAENGT},b:{...FEST,...HAENGT,L:{f:[.26,.56,.20],kn:[1,.45,.55],am:1,fp:10}}},
slraussen:{offen:1,cam:[50,14],ger:[matte(-.95,.95)],a:{...LIEGT,L:{f:[.12,.09,.82],kn:[.8,1,0],am:1,fp:8},R:{f:[.13,.08,.42],kn:[.1,1,0]}},b:{...LIEGT,L:{f:[.16,.50,.74],kn:[.8,1,0],am:1,fp:8},R:{f:[.13,.08,.42],kn:[.1,1,0]}}},
fersezug:{offen:1,cam:[40,26],ger:[matte(-.95,.95)],a:{...LIEGT,L:{f:[.05,.12,.78],kn:[1,.5,0],am:1,fp:8},R:{f:[.1,.08,.83],kn:[0,1,0],am:1,fp:20}},b:{...LIEGT,L:{f:[-.04,.22,.42],kn:[1,.30,0],am:1,fp:8},R:{f:[.1,.08,.83],kn:[0,1,0],am:1,fp:20}}},
wadeein:wie('wadest',{},{f:undefined,fp:undefined,zh:undefined,L:{f:[.07,.125,0],fp:-16,zh:-16},R:{f:[.09,.36,-.30],kn:[0,-.2,1],am:1,fp:20}},{f:undefined,fp:undefined,zh:undefined,L:{f:[.07,.235,0],fp:36,zh:36},R:{f:[.09,.45,-.30],kn:[0,-.2,1],am:1,fp:20}}),
wadem:{cam:[82,8],hand:'ne',ger:[kiste(.10,.09,.12),T=>{const y=T.q.oaL[1]+.10;T.beide(s=>{T.quader([.15*s,y,.01],[.05,.035,.11],T.POLSTER,0,.03);T.stab([.15*s,y+.03,-.05],[.15*s,y+.05,.50],.022);T.stab(T.hz[s>0?0:1].p,[.15*s,y+.04,.20],.014,T.STAHL)});T.stab([-.15,y+.05,.50],[.15,y+.05,.50],.022);T.quader([0,.88,.54],[.05,.88,.04]);T.quader([0,.55,.60],[.13,.40,.05],T.GUMMI);T.quader([0,.025,.30],[.26,.025,.36]);griffe(T)}],a:{...FEST,h:[.965,0],f:[.12,.125,0],fp:-16,zh:-16,g:[.22,1.40,.24],e:[.7,-1,0]},b:{...FEST,h:[1.055,0],f:[.12,.235,0],fp:36,zh:36,g:[.22,1.49,.24],e:[.7,-1,0]}},
wadepr:wie('presse',{ger:[Q.presse.ger[0],T=>{const w=T.A.fp>-125?.055:-.01,v=f=>[f[0],f[1]+.64*w,f[2]+.77*w];Q.presse.ger[1]({...T,q:{...T.q,fussL:v(T.q.fussL),fussR:v(T.q.fussR)}})}]},{f:[.13,.94,.61],fp:-142,kn:[.15,1,-.6]},{f:[.13,.94,.61],fp:-104,kn:[.15,1,-.6]}),
wadekn:wie('wadest',{cam:[82,8]},{h:[.86,-.12],n:14,k:-8,f:[.12,.125,0],kn:[.12,0,1]},{h:[.95,-.10],n:14,k:-8,kn:[.12,0,1]}),
wandwad:{...Q.wandsitz,b:{...Q.wandsitz.a,h:[.535,0],f:[.13,.17,.43],fp:36,zh:36}},
tibwand:{offen:1,cam:[56,6],ger:[wand(-.16,1.0)],a:{...FEST,h:[.865,0],f:[.12,.075,.28],...HAENGT},b:{...FEST,h:[.865,0],f:[.12,.075,.28],fp:-34,...HAENGT}},
tibsitz:{offen:1,cam:[56,8],ger:[sitz([.52,0],0,0)],a:{h:[.52,0],n:0,f:[.13,.075,.44],kn:[.1,.4,1],g:[.15,.63,.22],hf:[0,-.12,1],e:[1,0,-1]},b:{h:[.52,0],n:0,f:[.13,.075,.44],fp:-34,kn:[.1,.4,1],g:[.15,.63,.22],hf:[0,-.12,1],e:[1,0,-1]}},
fersengang:{offen:1,cam:[58,6],hand:'ne',a:{h:[.875,0],n:2,L:{f:[.08,.085,.26],fp:-32,oa:[.16,-1,-.28],ua:[.10,-1,.05]},R:{f:[.08,.085,-.22],fp:-26,oa:[.14,-1,.22],ua:[.02,-1,.55]}}},
kniehang:wie('beinheb',{},{},{r:36,frel:[.08,-.08,.40],kn:[0,1,.6]}),
toesbar:wie('beinheb',{m:{...HANG,h:[1.16,-.10],n:-8,r:12,k:4,frel:[.08,.06,.82],kn:[0,1,0]}},{},{h:[1.34,-.25],n:-16,r:12,k:8,frel:[.09,.72,.33],kn:[0,0,-1],fp:25}),
crunchball:{offen:1,cam:[62,8],ger:[T=>T.kugel([0,.28,-.10],.28)],a:{h:[.60,.16],n:-104,k:4,f:[.17,.075,.54],kn:[.2,1,.6],rel:1,oa:[1,.42,.12],ua:[-.92,.50,.02]},b:{h:[.60,.16],n:-98,r:32,k:14,f:[.17,.075,.54],kn:[.2,1,.6],rel:1,oa:[1,.42,.12],ua:[-.92,.50,.02]}},
bicycle:{offen:1,cam:[58,16],ger:[matte(-1.0,.95)],a:{h:[.15,0],n:-98,r:37,ro:-28,k:14,kn:[0,1,-.1],am:1,fp:15,rel:1,oa:[1,.42,.12],ua:[-.92,.50,.02],R:{f:[.10,.42,.38]},L:{f:[.10,.28,.80]}},b:{h:[.15,0],n:-98,r:37,ro:28,k:14,kn:[0,1,-.1],am:1,fp:15,rel:1,oa:[1,.42,.12],ua:[-.92,.50,.02],L:{f:[.10,.42,.38]},R:{f:[.10,.28,.80]}}},
revcrunch:{offen:1,cam:[62,10],ger:[matte(-1.0,.65)],a:{...LIEGT,f:[.09,.52,.40],kn:[0,1,-.1],am:1,fp:20},b:{...LIEGT,h:[.27,-.06],n:-103,r:10,f:[.09,.66,.06],kn:[0,.5,-1],am:1,fp:20}},
copen:{offen:1,cam:[-68,10],hand:'st',ger:[matte(-.60,.75),bankquer(-.84,.42,.35)],a:{h:[.49,0],n:87,ro:-90,k:0,L:{f:[0,.26,-.76],kn:[-1,0,0],fk:1,oa:[0,-1,.02],ua:[-1,0,.12],hq:[0,-1,0]},R:{f:[0,.50,-.80],kn:[1,0,0],fk:1,rel:1,oa:[.22,-1,-.05],ua:[-.12,-1,.10]}}},
hollowrock:wie('hollow',{},{h:[.17,-.02],n:-100,f:[.06,.52,.74]},{...Q.hollow.a,h:[.15,.02],n:-76,f:[.06,.20,.84]}),
russian:{offen:1,cam:[30,12],hand:'ne',ger:[matte(-.6,.75),T=>T.kugel(T.mitte,.10)],a:{h:[.14,0],n:-34,r:16,ro:-34,k:4,f:[.10,.30,.56],kn:[0,1,0],am:1,L:{g:[-.20,.42,.18],e:[.5,-1,0]},R:{g:[.40,.42,.12],e:[1,-1,-.5]}},b:{h:[.14,0],n:-34,r:16,ro:34,k:4,f:[.10,.30,.56],kn:[0,1,0],am:1,R:{g:[-.20,.42,.18],e:[.5,-1,0]},L:{g:[.40,.42,.12],e:[1,-1,-.5]}}},
holzh:{cam:[16,8],hand:'st',aus:10,ger:[T=>{turm(.15,1.95,-1.0)(T);const[l,r]=T.hz.map(h=>h.p),d=T.nrm(T.sub(r,l)),x=T.add(r,d,.06);T.stab(T.add(l,d,-.06),x,.016,T.STAHL);T.seil(x,rolleAn(.15,1.95,-1.0))}],a:{...FEST,f:[.24,.075,0],h:[.87,0],ro:-28,L:{hq:[.86,-.28,.43],g:[-.30,1.62,.34],e:[.5,-1,0]},R:{hq:[.86,.28,-.43],g:[.42,1.66,.28],e:[1,-1,0]}},b:{h:[.80,-.10],n:20,k:-10,ro:32,f:[.24,.075,0],kn:[.3,0,1],R:{hq:[.80,.27,.53],g:[-.28,.76,.40],e:[.5,-.5,0]},L:{hq:[.80,-.27,-.53],g:[.40,.72,.32],e:[1,-.5,-.5]}}},
koffer:{...Q.farmer,ger:[ein1()],cam:[30,6]},
vorbsitz:{offen:1,cam:[62,14],ger:[matte(-.6,1.0)],a:{h:[.13,0],n:60,r:20,k:-6,f:[.09,.09,.82],kn:[0,1,0],am:1,aus:0,g:[.13,.18,.74],hf:[0,-.1,1],e:[1,.2,-.4]}},
taubrueck:{offen:1,cam:[14,24],ger:[matte(-1.0,.65)],a:{h:[.15,0],n:-90,k:12,L:{f:[-.06,.56,.22],kn:[1,.15,.05],am:1,fp:25,g:[.02,.40,.24],hf:[-1,.1,.1],e:[1,.2,-.6]},R:{f:[.09,.50,.46],kn:[0,1,-.25],am:1,fp:10,g:[.20,.40,.24],hf:[-1,.1,.1],e:[1,.2,-.6]}}},
wadedso:{offen:1,cam:[82,6],ger:[wand(.62,.95,.5)],a:{h:[.74,-.02],n:12,k:-8,g:[.18,1.22,.56],hf:[0,1,0],e:[.7,-1,0],L:{f:[.1,.075,.30]},R:{f:[.1,.075,-.24]}}},
slams:{...Q.slam,b:{h:[.60,-.26],n:54,k:-12,ro:30,f:[.20,.075,0],kn:[.35,0,1],L:{g:[.54,.26,.08],hf:[-.2,-1,.2],e:[1,.2,-.5]},R:{g:[-.30,.26,.12],hf:[.2,-1,.2],e:[1,.2,-.5]}}},
rotwurf:{offen:1,cam:[14,8],aus:8,ger:[T=>T.kugel(T.mitte,.125),T=>T.quader([1.15,.85,.12],[.02,.85,.45],T.HELL)],a:{h:[.78,-.10],n:18,k:-6,ro:-40,f:[.26,.075,0],kn:[.35,0,1],L:{g:[-.18,.92,.24],hf:[-.4,-.2,1],e:[.6,-.6,-.4]},R:{g:[.44,.92,.12],hf:[.2,-.2,1],e:[1,-.2,-1]}},b:{h:[.85,0],hx:.05,n:6,ro:40,f:[.26,.075,0],kn:[.3,0,1],L:{g:[.60,1.20,.12],hf:[1,.1,.2],e:[.5,-1,-.4]},R:{g:[-.52,1.20,.36],hf:[-1,.1,.0],e:[.5,-1,.5]}}},
wickler:{cam:[48,8],aus:8,a:{...FEST,oa:[.05,-.05,1],ua:[-.14,.06,1],ger:[T=>wick(T,.42)]},b:{...FEST,oa:[.05,-.05,1],ua:[-.14,.06,1],ger:[T=>wick(T,1.08)]}},
scottm:{ger:[sitz([.54,-.05],0,0,.16),pult,T=>{griffe(T,.05);const e=T.lerp(T.q.uaL,T.q.uaR,.5);T.hz.forEach((h,i)=>{const s=i?-1:1,o=[.36*s,h.p[1],h.p[2]],d=[.36*s,e[1],e[2]];T.stab(h.p,o,.016,T.STAHL);T.stab(o,d,.02);T.stab(d,[.36*s,.05,e[2]+.06],.024)});T.stab([-.36,.05,e[2]+.06],[.36,.05,e[2]+.06],.024)}],hand:'un',cam:[52,10],a:{...POLSTERARM,ua:[0,-.45,.9]},b:{...POLSTERARM,ua:[0,1,.42]}}});
function wick(T,y){const m=T.mitte;T.stab(T.add(m,[-.20,0,0]),T.add(m,[.20,0,0]),.02,T.STAHL);T.seil(m,[m[0],y,m[2]]);T.scheibe([m[0],y-.03,m[2]],[0,1,0],.10)}
function maschineKnie(T,seite){T.beide(s=>{const k=T.q[s>0?'usL':'usR'],o=T.q[s>0?'osL':'osR'],d=T.nrm(T.sub(k,o)),n=T.nrm(T.cross([0,1,0],d)),v=T.mul(n,(n[0]*s>0?1:-1)*seite),p=T.add(T.add(k,d,-.05),v,.095);T.stab(T.add(p,d,-.10),T.add(p,d,.08),.045,T.POLSTER);const u=[p[0],.30,p[2]];T.stab(p,u,.02);T.stab(u,[.10*s,.30,.0],.022)})}
/* ---------- Sequence: which postures the app shows in which order ----------
   a, b and c, d are above or here, m is the middle. A posture may occur several times, such as the start again at the end.
   Without an entry: start and end, with only one posture one image without a caption */
const P=window.POSEN,zeig=(ids,namen,folge)=>ids.split(' ').forEach(id=>{P[id].zeig=namen.split('|').map((n,i)=>[folge[i],n])});
P.clean.c={h:[.80,-.20],n:42,k:-20,f:[.13,.075,0],kn:[.2,0,1],g:[.27,.52,.04],e:[1,0,-1]};
P.clean.d={h:[.97,.02],n:-4,f:[.13,.13,-.02],fp:28,zh:28,g:[.25,1.08,.15],e:[1,.55,-.1],hub:.04};
P.pushp.c={...P.pushp.a,h:[.885,0],n:0,kn:[.2,0,1]};
P.swing.m={h:[.85,-.10],n:24,k:-12,f:[.22,.075,0],kn:[.35,0,1],g:[.045,.72,.34],e:[1,-.2,-.2]};
P.slam.m={h:[.76,-.14],n:26,k:-8,f:[.19,.075,0],kn:[.35,0,1],oa:[.08,.12,1],ua:[-.12,.05,1],hq:[0,-.3,1]};
P.box.c={h:[1.18,.20],n:26,k:-10,f:[.13,.60,.28],kn:[.2,.2,1],fp:22,oa:[.12,.45,1],ua:[-.04,.55,1]};
P.box.d={h:[1.38,.80],n:0,f:[.14,.575,.80],kn:[.2,0,1],oa:[.12,-1,.05],ua:[.06,-1,.15]};
P.weit.c={h:[.56,1.02],n:40,k:-20,f:[.14,.075,1.22],kn:[.25,0,1],oa:[.12,-.30,1],ua:[-.05,-.10,1]};
P.vert.c={h:[.68,-.18],n:34,k:-16,f:[.14,.075,-.02],kn:[.25,0,1],oa:[.14,-.45,1],ua:[-.05,-.10,1]};
P.cleanh={...P.clean,a:{h:[.82,-.18],n:40,k:-20,f:[.13,.075,0],kn:[.2,0,1],g:[.27,.56,.06],e:[1,0,-1]}};delete P.cleanh.c;
P.jerk={...P.pushp,b:{h:[.76,-.07],n:4,f:[.18,.075,0],kn:[.35,0,1],g:[.32,1.86,-.02],e:[1,-.2,.3]},d:P.pushp.b};
const einarm=x=>{const{g,e,...r}=x;return{...r,L:{g:[.0,g[1],g[2]],e},R:{oa:[.50,-1,-.25],ua:[.30,-1,.10]}}};
P.swing1={...P.swing,ger:[eine(kettle())],a:einarm(P.swing.a),m:einarm(P.swing.m),b:einarm(P.swing.b)};
P.swingus={...P.swing,c:P.swing.b,b:{...FEST,f:[.22,.075,0],n:-3,g:[.045,1.98,.04],e:[1,-.2,.3]}};
P.box1={...P.box,a:{...P.box.a,h:[.68,-.18],L:{f:[.06,.075,-.02]},R:{f:[.1,.34,-.38],kn:[0,-.3,1],am:1,fp:15}}};
P.boxsitz={...P.box,ger:[kiste(.80,.50),bankquer(-.34,.42,.3)],a:{h:[.52,-.32],n:26,k:-14,f:[.14,.075,.04],kn:[.2,0,1],oa:[.20,-.6,-.7],ua:[.12,-.8,-.3]}};
zeig('bank schraeg khbank khschraeg engbank liege liegegr pike dip knie front goblet hack presse ausfall bss pistol cossack rdl','Start|Ablassen|Unten|Wieder hoch','amba');
zeig('jeff','Start|Abrollen|Unten|Aufrollen','amba');zeig('nordic','Start|Ablassen|Unten|Zurück','amba');zeig('abwheel','Start|Ausrollen|Weit vorn|Zurückrollen','amba');
zeig('klimm chin klimmband invrow','Hängen|Hochziehen|Oben|Ablassen','amba');
zeig('kreuz sumo trapbar','Start|Anheben|Stehen|Absetzen','amba');zeig('thrust bridge beinheb','Start|Anheben|Oben|Ablassen','amba');
zeig('press khpress','Start|Drücken|Oben|Ablassen','amba');zeig('situp','Start|Aufrichten|Oben|Ablassen','amba');zeig('stepup','Aufsetzen|Hochdrücken|Oben|Absteigen','amba');
zeig('ruderg','Vorn|Beine drücken|Hinten|Vorrollen','amba');
zeig('clean','Start|Ziehen|Strecken|Auffangen','acdb');zeig('pushp','Start|Einknicken|Hochdrücken|Ablassen','cabc');zeig('swing','Hinten|Hüfte strecken|Oben|Zurück','amba');
zeig('slam','Über Kopf|Schleudern|Boden','amb');zeig('box','Absprung|Flug|Landen|Aufrichten','acbd');zeig('weit vert','Absprung|Flug|Landen','abc');zeig('ytw','Y|T|W','abc');
zeig('negbank liegehoch liegefuss liegeeng liegering dipring dipbank pikehoch hspu goodm rdlkh rdl1 presse1 sissy ausfallr ausfalls','Start|Ablassen|Unten|Wieder hoch','amba');
zeig('klimmneu ruderring','Hängen|Hochziehen|Oben|Ablassen','amba');zeig('thrust1 bridge1 kniehang toesbar','Start|Anheben|Oben|Ablassen','amba');zeig('presssitz khpressst','Start|Drücken|Oben|Ablassen','amba');zeig('arnold','Start|Drehen|Oben|Zurückdrehen','amba');
zeig('halo','Vorn|Links|Hinten|Rechts','acbd');zeig('brustd','Unterarm anlegen|Schritt nach vorn|Wegdrehen','acb');zeig('ausfallg','Links|Durchziehen|Rechts','acb');zeig('zottman','Start|Oben|Drehen|Ablassen','abcd');zeig('bicycle russian','Rechts|Links','ab');zeig('hollowrock','Hinten|Vorn','ab');
zeig('cleanh','Start|Strecken|Auffangen','adb');zeig('jerk','Start|Einknicken|Auffangen|Stehen','cabd');zeig('swing1','Hinten|Hüfte strecken|Oben|Zurück','amba');zeig('swingus','Hinten|Hüfte strecken|Schulterhöhe|Über Kopf','amcb');
zeig('boxsitz','Sitzen|Flug|Landen|Aufrichten','acbd');zeig('box1','Absprung|Flug|Landen|Aufrichten','acbd');zeig('slams','Über Kopf|Boden','ab');zeig('rotwurf','Ausholen|Werfen','ab');
/* ---------- Steps of a progression ---------- exercise_step: one image (a) for the progression under "How to", same exercise with load, help or a different lever */
{const UMARMT={...GEKREUZT,oa:[-.22,-1,.60],ua:[-1,.62,.12],R:{...GEKREUZT.R,oa:[-.22,-1,.76],ua:[-1,.62,.22]}},an=(T,teil,v)=>T.add(T.q[teil],T.app(T.R[teil],v)),aufBrust=(v,r)=>T=>T.scheibe(an(T,'brust',v),T.app(T.R.brust,[0,0,1]),r),
  gurt=(ab,vor)=>T=>{const c=T.add(T.q.becken,[0,-ab,vor]);T.beide(s=>T.seil(an(T,'becken',[.13*s,.06,.06]),T.add(c,[0,.12,0])));T.scheibe(c,[0,0,1],.13)},
  pfosten=(x,z,h=1.6)=>T=>{T.stab([x,0,z],[x,h,z],.025);T.quader([x,.02,z],[.18,.02,.18])},st=(id,o,a)=>({...P[id],zeig:null,b:undefined,m:undefined,c:undefined,d:undefined,...o,a});
 const kette=(id,ph,mehr,o={},a={})=>st(id,{...o,ger:[...(o.ger||P[id].ger||[]),...mehr]},{...P[id][ph],...a});
 P.cossack_fest=st('cossack',{offen:0,hand:'st',cam:[30,8],ger:[pfosten(.32,.50)]},{...P.cossack.b,L:{...P.cossack.b.L,g:[.32,1.02,.50],e:[1,-1,0]},R:{...P.cossack.b.R,g:[-.32,.92,.50],e:[1,-1,0]}});
 P.cossack_last=st('cossack',{offen:0,hand:'st',ger:[hoerner()]},{...P.cossack.b,L:{...P.cossack.b.L,g:[.375,.76,.24],e:[.3,-1,-.1]},R:{...P.cossack.b.R,g:[-.265,.76,.24],e:[.3,-1,-.1]}});
 P.liege_last=kette('liege','a',[T=>T.scheibe(an(T,'brust',[0,.15,-.085]),T.app(T.R.brust,[0,.12,1]),.14)]);
 P.dip_last=kette('dip','a',[gurt(.50,.12)],{cam:[20,8]});
 P.klimm_last=kette('klimm','a',[gurt(.50,.14)],{cam:[78,4]});
 P.hang_last=kette('hang','a',[gurt(.50,.14)],{cam:[78,4]});
 P.invrow_knie=st('invrow',{},{h:[.33,.02],n:-80,k:6,f:[.12,.075,.50],kn:[.1,1,0],g:[.36,.98,-.36],e:[1,-.4,.2]});
 P.invrow_hoch=st('invrow',{ger:[P.invrow.ger[0],kiste(.86,.42)]},{h:[.52,.05],n:-88,k:6,f:[.09,.51,.86],kn:[0,1,0],fp:-20,g:[.36,1.08,-.42],e:[1,-.4,.2]});
 P.pistol_box=st('pistol',{ger:[kiste(-.44,.40,.2)]},{...P.pistol.b,h:[.50,-.36],n:30,L:{f:[.07,.075,0],kn:[.2,0,1]},R:{f:[.08,.24,.42],kn:[0,1,.2],am:1}});
 P.pistol_last=st('pistol',{offen:0,hand:'st',ger:[hoerner()]},{...P.pistol.b,oa:undefined,ua:undefined,g:[.055,.67,.35],e:[.4,-1,-.1]});
 P.nordic_band=kette('nordic','b',[pfosten(0,-1.05,1.75),T=>T.beide(s=>{const v=an(T,'brust',[.15*s,.12,.10]),h=an(T,'brust',[.15*s,.12,-.12]);band(T,v,h);band(T,h,[0,1.65,-1.05]);if(s>0)band(T,v,an(T,'brust',[-.15,.12,.10]))})]);
 P.hyper_last=kette('hyper','b',[aufBrust([0,.05,.165],.15)],{cam:[70,8]},UMARMT);
 P.sissy_last=st('sissy',{cam:[12,8],ger:[...P.sissy.ger,aufBrust([-.03,.06,.172],.14)]},{...P.sissy.b,R:{rel:1,oa:[.05,-1,.60],ua:[-1,.32,.38],hf:[-1,.25,-.15],hq:[-.2,-1,0]}});
 P.tibsitz_last=st('tibsitz',{ger:[sitz([.78,0],0,0),T=>{const f=T.lerp(T.q.fussL,T.q.zehenL,.75),c=T.add(f,[0,-.17,.01]);T.kugel(c,.085);T.beide(s=>{T.stab(T.add(c,[.035*s,.05,0]),T.add(f,[.062*s,.0,0]),.013,T.GUMMI);T.stab(T.add(f,[.062*s,0,0]),T.add(f,[.045*s,.05,0]),.013,T.GUMMI)});T.stab(T.add(f,[-.05,.05,0]),T.add(f,[.05,.05,0]),.013,T.GUMMI)}]},{...P.tibsitz.a,h:[.78,0],f:[.13,.37,.40],fp:-14,g:[.15,.89,.22]});
 P.slraussen_last=kette('slraussen','b',[T=>{const d=T.nrm(T.sub(T.q.usL,T.q.fussL));T.stab(T.add(T.q.fussL,d,.035),T.add(T.q.fussL,d,.115),.056,T.GUMMI)}]);
 P.scappush_hoch=st('scappush',{ger:[kiste(-.92,.40,.24,.3)]},kipp(P.scappush.b,-19.4,.40));
 P.seitst_knie=st('seitst',{},{...P.seitst.a,h:[.27,0],n:62,L:{...P.seitst.a.L,f:[.34,.105,-.54],kn:[-1,-.6,-1]},R:{...P.seitst.a.R,f:[-.34,.16,-.54],kn:[1,-.4,-1]}});
 P.seitst_bein=st('seitst',{},{...P.seitst.a,R:{...P.seitst.a.R,f:[0,.70,-.76],kn:[1,0,0],fk:0,am:1}});
 P.crunchball_last=kette('crunchball','b',[aufBrust([0,.05,.165],.15)],{},UMARMT);
 P.copen_knie=st('copen',{ger:[matte(-.60,.75),bankquer(-.44,.40,.35)]},{...P.copen.a,R:{...P.copen.a.R,f:[-.34,.50,-.56],kn:[1,0,-1]}});
 P.lsit_knie=st('lsit',{},{...P.lsit.a,f:[.06,.30,.34],kn:[0,1,.6],fp:35});}
for(const p of Object.values(P))p.zeig??=p.b?[['a','Start'],['b','Ende']]:[['a','']];
/* Thumbnail: the image that shows the exercise best, not the start. Usually the end position b, these are the exceptions */
const MINI={a:'bank schraeg khbank khschraeg engbank negbank kabelfly kabelflyo butterfly kreuz sumo trapbar hyper stepup addukt ueberkopf trizk slam slams arnold ytw ausfallg box1',c:'box boxsitz halo',d:'clean cleanh zottman'};
for(const[k,ids]of Object.entries(MINI))for(const i of ids.split(' '))P[i].mini=k;
for(const p of Object.values(P))p.mini??=p.zeig.some(z=>z[0]=='b')?'b':p.zeig[0][0];
})();
