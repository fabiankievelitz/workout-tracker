// Opens every menu and dialog in many situations, presses every button there and checks the app after every tap.
// Usage: node scripts/menu-test.mjs [situation, default all]. LIMIT = seconds per situation, ROUNDS = random walks, SLOW = 4: four times slower, like GitHub, ALL=1 = every button instead of three of a kind. Exits with code 1 if something is wrong.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { startEdge, wait } from './edge.mjs';
import { releaseFile } from './version.mjs';
import { FREEZE, WALK } from './walk.mjs';

const root = join(import.meta.dirname, '..', '..', 'prototype'), limit = +process.env.LIMIT || 45;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.txt': 'text/plain; charset=utf-8' };
// All German texts that have a translation
const GERMAN = [...readFileSync(join(root, 'js/data/english.js'), 'utf8').matchAll(/^(?:  const TXT = `)?([^{}|]+?) = [^{}]+$/gm)].map(m => m[1]).filter(x => !x.startsWith(' '));
const sample = readFileSync(join(import.meta.dirname, 'sample-data.js'), 'utf8');

// tap = what is pressed before the crawl starts, data = changes to the stored data. large = Android's font size 150 %.
// Both together on the smallest phone: single values reach over the edge of their button, still readable, not checked there
const LONG = 'Extraordinarily long name of an own exercise with many words up to the limit 80';
const WORKOUT = ['start', 'tog:bank', 'tog:klimm', 'tog:hang', 'tog:hueft', 'tog:lauf', 'tog:box', 'tog:curl', 'addpick', 'chk:0:0'];
const FULL = `s.own=[{id:'o1',n:'${LONG}',g:'Brust',k:'ma',t:'wr',uni:0,z:[8,12],st:2.5,tips:[],v:[],P:['bm'],Q:['ts']}];
 s.hist.push({id:'wo1',d:s.hist.at(-1).d,dur:61,note:'A note\\nwith two lines',items:[{e:'o1',sets:[{k:'w',kg:20,r:10},{k:'a',kg:1234.5,r:12},{k:'d',kg:40,r:8}]},{e:'lauf',sets:[{k:'a',min:30,km:5,hm:120}]},{e:'hueft',sets:[{k:'a',kg:0,s:45,kgR:0,sR:40}]},{e:'bank~h',sets:[{k:'a',kg:60,r:5,h:3}]}]});
 s.pl=[{id:'p1',n:'${LONG}',w:3,t:[{id:'t1',n:'Day one',items:[{e:'bank',n:3},{e:'o1',n:4}]},{id:'t2',n:'Day two',items:[{e:'knie',n:3}]}]},{id:'p2',n:'Empty',w:1,t:[{id:'t3',n:'Nothing',items:[]},{id:'t4',n:'Nothing 2',items:[]}]}];s.akt='p1';
 s.vl=[{id:'v1',n:'${LONG}',items:[{e:'klimm',n:3}]}];s.gr=[{d:s.bw[0].d,cm:180}];`;
// The own exercise with and without a hold, its page has a switch between both
const CIRCLE = `s.hist.at(-1).items.push({e:'o1~h',sets:[{k:'a',kg:30,r:8,h:3}]});`;
const SITUATIONS = {
  'first start': { lang: 'de', empty: true, setup: true },
  'no data': { lang: 'de', empty: true },
  'no data, English, large type, small phone': { lang: 'en', empty: true, large: true, width: 320 },
  'normal use': { lang: 'de' },
  'normal use, English, small phone': { lang: 'en', width: 320 },
  'everything filled in': { lang: 'de', data: FULL },
  'everything filled in, English, large type': { lang: 'en', data: FULL, large: true },
  'German app, English names, pounds': { lang: 'de', data: FULL, set: { langUe: 'en', langMu: 'en', einheit: 'lb', split: 'ppl', ziel: 'kraft', fokus: ['brust', 'po'] } },
  'English app, German names': { lang: 'en', data: FULL, set: { langUe: 'de', langMu: 'de', split: 'ou', fokus: ['arme'] } },
  'workout with rest running': { lang: 'de', tap: WORKOUT },
  'workout, English, large type, small phone': { lang: 'en', tap: WORKOUT, large: true, width: 320 },
  'workout from a plan': { lang: 'en', data: FULL, tap: ['pstart:p1:t1'] },
  'editing an old workout': { lang: 'de', data: FULL, tap: ['tab:hist', 'wo:wo1', 'edit:wo1'] },
  'long chains of links': { lang: 'de', data: FULL + CIRCLE, chains: true },
  'long chains of links, English, small phone': { lang: 'en', data: FULL + CIRCLE, chains: true, width: 320 },
  'damaged data': { lang: 'de', damaged: true },
};

// Runs in the page. Long chains of linked exercises while the data below changes: what is expected at every step back
const CHAINS = `async t=>{const {press,text,stack,settle,check,report,reset,view,store,dlg,errors,found}=t;let taps=0,chains=0;
 const go=async(a,P)=>{P.push(a);taps++;if(!await press(a)){report('chain broken, button missing: '+a+' in '+(stack()||view.tab),P);return false}check(P);return true};
 const links=()=>[...dlg.querySelectorAll('.db [data-a^="info:"],.db [data-a^="stufe:"]')].map(e=>e.dataset.a),title=()=>dlg.querySelector('#dt')?.textContent;
 const expect=(what,got,want,P)=>{if(JSON.stringify(got)!=JSON.stringify(want))report(what+': expected '+JSON.stringify(want)+', got '+JSON.stringify(got),P)};
 // Back to the start: every level has to look as it did (levels = texts), or only has to work if they are not given
 const unwind=async(levels,P)=>{let n=view.stack.length;while(view.stack.length&&n>=0){if(levels)expect('level '+n+' after back',text(),levels[n-1],P);const len=view.stack.length;if(!await go('back',P))return;if(view.stack.length!=len-1){report('one back closed '+(len-view.stack.length)+' levels',P);return}n--}expect('dialog open at the end',dlg.open,false,P)};
 // The same exercise many times on top of each other. No page links an own exercise to itself, so the button is put there. On every level the switch for holds goes there and back without a new level
 const circle=async(ids,rounds,P)=>{for(let i=0;i<rounds;i++)for(const id of ids){dlg.querySelector('.db').insertAdjacentHTML('beforeend','<button data-a="info:'+id+'">x</button>');if(!await go('info:'+id,P))return false;
  const n=view.stack.length,was=text(),other=id.endsWith('~h')?id.slice(0,-2):id+'~h';if(!await go('hinfo:'+other,P))return false;expect('exercise after the switch',view.stack.at(-1).id,other,P);if(!await go('hinfo:'+id,P))return false;expect('levels after the switch',view.stack.length,n,P);expect('page after switching there and back',text(),was,P)}return true};
 // 1. Forty links deep, always another one, tabs changed on the way
 for(const id of ['liegestuetz','bank','klimm','knie','plank'].filter(id=>store.state.hist.some(h=>h.items.some(i=>i.e==id))||document)){
  await reset();chains++;const P=[],levels=[];const open=await go('tab:lib',P)&&await (async()=>{const q=document.querySelector('#main [data-a="info:'+id+'"]');return q?go('info:'+id,P):true})();if(!open||!view.stack.length)continue;
  for(let i=0;i<40;i++){if(i%3==2)await go('dtab:'+['log','sum'][i%2],P);if(i%3!=2||!links().length)await go('dtab:how',P);const L=links();if(!L.length){levels[view.stack.length-1]=text();break}const a=L[(i*7)%L.length];if(a.startsWith('stufe')){const was=text(),l=view.stack.length;await go(a,P);await go('back',P);expect('back from a step',text(),was,P);expect('levels',view.stack.length,l,P);continue}levels[view.stack.length-1]=text();await go(a,P);levels[view.stack.length-1]=text()}
  await unwind(levels,P)}
 // 2. A circle, then change a set in the middle: every level shows the new value and back still works
 const start=async P=>{await reset();chains++;return await go('tab:lib',P)&&await go('info:o1',P)&&await circle(['o1~h','o1'],4,P)};
 {const P=[];if(await start(P)){const depth=view.stack.length;await go('dtab:log',P);const e=dlg.querySelector('.ses[data-a^="edit:"]')?.dataset.a;if(e){await go(e,P);const w=store.state.w;w.items[w.act].sets.at(-1).kg=77.5;t.page.render();await go('edits',P);expect('same depth after editing a workout',view.stack.length,depth,P);if(!text().includes(t.settings.einheit=='lb'?'17':'77'))report('changed set is not shown after saving',P);await unwind(null,P)}}}
 // 3. Rename it in the middle: all levels have the new name
 {const P=[];if(await start(P)){await go('new:o1',P);const f=dlg.querySelector('#nn');f.value='Renamed';f.dispatchEvent(new Event('input',{bubbles:true}));await go('create',P);while(view.stack.length){if(!title().startsWith('Renamed'))report('old name on a level below: '+title(),P);if(!await go('back',P))break}}}
 // 4. Delete it while it is used: hidden, all levels keep working, undo brings it back
 {const P=[];if(await start(P)){const n=view.stack.length;await go('new:o1',P);await go('odel:o1',P);expect('levels after hiding',view.stack.length,n-1,P);expect('hidden',store.state.own[0]?.weg,1,P);await go('undo',P);expect('shown again after undo',store.state.own[0]?.weg,undefined,P);await unwind(null,P)}}
 // 5. Take it out of all workouts, then really delete it: no level of it is left, the ones between stay
 for(const undo of [false,true]){const P=['remove o1 everywhere'];if(await start(P)){const s=store.state;s.hist.forEach(h=>h.items=h.items.filter(i=>!i.e.startsWith('o1')));s.pl.forEach(p=>p.t.forEach(x=>x.items=x.items.filter(i=>!i.e.startsWith('o1'))));t.page.redraw();await settle();await go('new:o1',P);await go('odel:o1',P);
   expect('deleted',s.own.length,0,P);expect('levels of the deleted exercise',view.stack.filter(x=>/^o1/.test(x.id||'')).length,0,P);if(undo){await go('undo',P);expect('back after undo',s.own.length,1,P)}await unwind(null,P)}}
 // 6. Delete the workout opened from the middle of the circle: back to the exercise
 {const P=[];if(await start(P)){const n=view.stack.length;await go('dtab:log',P);const e=dlg.querySelector('.ses[data-a^="edit:"]')?.dataset.a;if(e){await go(e,P);if(await go('wdel',P)){expect('same depth after deleting a workout',view.stack.length,n,P);await go('undo',P);await unwind(null,P)}}}}
 // 7. A message with undo is still there while the thing it brought is open
 {const P=[];await reset();chains++;await go('tab:hist',P);const h=store.state.hist.at(-1);await go('wo:'+h.id,P);await go('vsave:'+h.id,P);const f=dlg.querySelector('input');if(f)f.value='From workout';const b=[...dlg.querySelectorAll('.df [data-a]')][0];if(b)await go(b.dataset.a,P);if(!document.querySelector('#toast').hidden&&document.querySelector('#toast [data-a=undo]'))await go('undo',P);await unwind(null,P)}
 // 8. The page is redrawn while a finger holds an exercise or swipes a set: nothing happens, nothing is deleted
 {const P=[];await reset();chains++;for(const a of ['tab:train','start','tog:bank','tog:klimm','addpick'])await go(a,P);
  const p=(e,t,x,y)=>e.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:1,isPrimary:true,button:0,clientX:x,clientY:y})),order=()=>store.state.w.items.map(i=>i.e+i.sets.length).join(),was=order();
  const h=document.querySelector('.blk .hd').getBoundingClientRect();p(document.querySelector('.blk .hd'),'pointerdown',120,h.top+9);await settle(100);t.page.render();await settle(400);p(document,'pointerup',120,h.top+300);await settle();check([...P,'hold an exercise, redraw']);expect('exercises after a redraw while holding',order(),was,P);
  const r=document.querySelector('.sr'),b=r.getBoundingClientRect(),y=b.top+b.height/2;p(r,'pointerdown',300,y);p(document,'pointermove',280,y);p(document,'pointermove',60,y);t.page.render();p(document,'pointerup',60,y);await settle(400);check([...P,'swipe a set, redraw']);expect('sets after a redraw while swiping',order(),was,P)}
 while(errors.length)report('error: '+errors.shift(),['chains']);
 return{screens:chains,taps,random:0,used:[],dialogs:[],found:[...found.values()]}}`;

// Runs in the page. Finds screens breadth first: every new combination of page, dialogs and buttons is entered and every button in it pressed
const CRAWL = `window.__crawl=async(seconds,random,opt)=>{
 const load=f=>import(new URL('js/'+f+'.js',location.href)),[store,{view},{settings},{EXERCISES},M,page,{EN}]=await Promise.all(['core/store','ui/view','core/settings','data/exercises','data/muscles','ui/page','core/language'].map(load));
 const app=document.querySelector('#app'),dlg=document.querySelector('#dlg'),toast=document.querySelector('#toast'),copy=x=>JSON.parse(JSON.stringify(x??null)),real=performance.now.bind(performance),until=real()+seconds*1000;
 const found=new Map(),errors=[];window.addEventListener('error',e=>errors.push(e.error?.stack||e.message));window.addEventListener('unhandledrejection',e=>errors.push(String(e.reason?.stack||e.reason)));
 const settle=async(ms=60)=>{await null;try{__tick(ms)}catch(e){errors.push(e.stack)}await null;await null};
 // The clock never goes back, so a running workout and rest move along with it
 const later=(x,d)=>typeof x=='number'?(x>1e12?x+d:x):Array.isArray(x)?x.map(y=>later(y,d)):x&&typeof x=='object'?Object.fromEntries(Object.entries(x).map(([k,y])=>[k,later(y,d)])):x;
 const snap=()=>{const w=store.state.w,p=view.pad,i=p?w.items.indexOf(p.it):-1;return{now:Date.now(),state:copy(store.state),set:copy(settings),rest:copy(store.rest),damaged:store.damaged,pad:p&&{...p,it:i,s:w.items[i].sets.indexOf(p.s)},view:{...view,stack:copy(view.stack),filters:copy(view.filters),picked:[...view.picked],month:+view.month,pad:null,undo:null,stopwatch:null}}};
 const reset=async(start=first)=>{view.stack=[];if(dlg.open)dlg.close();await new Promise(r=>{const c=new MessageChannel;c.port1.onmessage=r;c.port2.postMessage(0)});
  const d=Date.now()-start.now;store.setState({...copy(start.state),w:later(start.state.w,d)});for(const k in settings)delete settings[k];Object.assign(settings,copy(start.set));store.setRest(later(start.rest,d));store.setDamaged(start.damaged);
  Object.assign(view,{...start.view,stack:copy(start.view.stack),filters:copy(start.view.filters),picked:new Set(start.view.picked),month:new Date(start.view.month),metric:{},showAllMeasures:{}});if(start.pad){const it=store.state.w.items[start.pad.it];view.pad={...start.pad,it,s:it.sets[start.pad.s]}}toast.hidden=true;toast.innerHTML='';
  document.querySelector('#main').dataset.k='';page.render();if(view.stack.length)page.redraw();await settle()};
 const first=snap();
 const shown=e=>{const b=e.getBoundingClientRect();return b.width>0&&b.height>0},box=()=>dlg.open?dlg:app;
 // Skipped: system dialogs for files, and what reloads the page (checked separately below)
 const SKIP=a=>/^(export|defex|impf|update|notif)$/.test(a.split(':')[0])||/^ein:(lang|langUe|langMu|einheit):/.test(a);
 const buttons=()=>[...box().querySelectorAll('[data-a]'),...(dlg.open?[]:toast.querySelectorAll('[data-a]'))].filter(e=>!e.disabled&&shown(e)&&!SKIP(e.dataset.a));
 const stack=()=>view.stack.map(s=>s.t+(s.n??'')).join('>'),text=()=>[...box().querySelectorAll(dlg.open?'*':'#main *')].flatMap(e=>e.closest('#clock,#swt,#toast,svg')?[]:[...e.childNodes].filter(n=>n.nodeType==3&&n.nodeValue.trim()).map(n=>n.nodeValue.trim())).join('|');
 // Links go on forever, so only the two upper dialogs count (long chains have a test of their own)
 const key=()=>[view.tab,view.stack.slice(-2).map(s=>s.t+(s.n??'')).join('>'),view.stack.length>2,!!store.state.w?.edit,!!store.state.w,!!view.pad,[...new Set(buttons().map(e=>e.dataset.a.split(':')[0]))].sort().join()].join(' / ');
 const report=(what,path)=>{if(!found.has(what)||found.get(what).path.length>path.length)found.set(what,{what,path:[...path],times:(found.get(what)?.times||0)+1});else found.get(what).times++};
 const own=new Set(),names=new Set();[...store.state.own,...store.state.pl,...store.state.pl.flatMap(p=>p.t),...store.state.vl].forEach(x=>own.add(x.n));
 const german=new Set();if(EN){for(const w of opt.german)if(EN.t(w)!=w&&!own.has(w))german.add(w)}
 if(EN&&settings.langUe=='de')EXERCISES.forEach(e=>names.add(e.n));if(EN&&settings.langMu=='de')[...M.GROUPS,...Object.values(M.MUSCLE_NAMES),...Object.values(M.MUSCLE_TREE).flat().flatMap(x=>[x[1],...(x[2]||[]).map(y=>y[1])])].forEach(n=>names.add(n));
 const where=e=>{const d=e.closest('[data-a]')?.dataset.a?.split(':')[0]||e.id||e.className||e.tagName;return(stack().split('>').at(-1)||view.tab)+', '+d};
 const check=path=>{
  while(errors.length)report('error: '+errors.shift().split('\\n').slice(0,2).join(' '),path);
  if(dlg.open!=!!view.stack.length)report('dialog open does not match the stack',path);
  const b=box(),W=innerWidth,H=innerHeight;
  for(const e of [document.documentElement,dlg.open?dlg.querySelector('.db'):document.querySelector('#main')])if(e&&e.scrollWidth>e.clientWidth+1)report('can be moved sideways: '+(stack()||view.tab),path);
  for(const e of b.querySelectorAll('svg text')){const r=e.getBoundingClientRect(),z=e.ownerSVGElement.getBoundingClientRect();if(r.width&&(r.left<Math.min(z.left,0)-1||r.left<z.left-3&&getComputedStyle(e.ownerSVGElement).overflow!='visible'))report('axis label cut off: '+(stack()||view.tab),path)}
  if(dlg.open){const c=dlg.querySelector('[data-a=back],[data-a=shut]')?.getBoundingClientRect();if(!c)report('dialog without a way back: '+stack(),path);else if(c.top<0||c.bottom>H+1||c.right>W+1||c.left<0)report('way back is off the screen: '+stack(),path);
   const f=dlg.querySelector('.df .pri')?.getBoundingClientRect();if(f&&(f.bottom>H+1||f.top<0))report('main button is off the screen: '+stack(),path)}
  const ids=new Set;for(const e of document.querySelectorAll('[id]')){if(!dlg.open&&dlg.contains(e))continue;if(ids.has(e.id)&&!e.closest('svg'))report('id twice: '+e.id,path);ids.add(e.id)}
  for(const e of b.querySelectorAll('*')){
   if(e.closest('svg')&&e.tagName!='svg')continue;const r=e.getBoundingClientRect();if(!r.width||!r.height)continue;
   if(e.closest('.below'))continue;
   if(r.right>W+1||r.left<-1){let p=e.parentElement,ok=0;for(;p&&p!=document.body;p=p.parentElement)if(getComputedStyle(p).overflowX!='visible'){ok=1;break}if(!ok)report('sticks out of the screen: '+where(e),path)}
   if(e.matches('button,input:not([type=hidden]),select,textarea,a')){
    const n=(e.getAttribute('aria-label')||e.textContent||(e.labels&&[...e.labels].map(l=>l.textContent).join(''))||e.placeholder||'').trim()||(e.getAttribute('aria-labelledby')&&'x')||e.querySelector('svg[aria-label]')?.getAttribute('aria-label')||e.querySelector('img[alt]:not([alt=""])')?.alt;
    if(!n)report('no name for screen readers: '+where(e),path);
    if(e.matches('button')&&(r.width<24||r.height<24)&&r.width*r.height<24*48)report('too small to tap ('+Math.round(r.width)+' x '+Math.round(r.height)+'): '+where(e),path)}
   for(const t of e.childNodes)if(t.nodeType==3&&t.nodeValue.trim()){const v=t.nodeValue.trim();
    if(e.tagName!='TEXTAREA'&&!/liz$/.test(stack())&&/undefined|NaN|\\[object|(^|\\s)null(\\s|$)|Infinity/.test(v))report('broken text "'+v.slice(0,60)+'": '+where(e),path);
    if(EN&&!e.closest('[translate=no]')&&!names.has(v)&&!own.has(v)&&(german.has(v)||v.split(/[,·:(]\\s*|\\d+\\s*/).some(w=>w.trim().length>3&&german.has(w.trim())&&!names.has(w.trim()))||(/[äöüß]/i.test(v)&&![...names].some(n=>v.includes(n)))))report('German in the English app "'+v.slice(0,60)+'": '+where(e),path);
    if(e.tagName!='OPTION'&&e.tagName!='TEXTAREA'){const c=getComputedStyle(e),g=document.createRange();g.selectNodeContents(t);const q=g.getBoundingClientRect(),k=e.closest('button');
     if(e.scrollWidth>e.clientWidth+1&&e.clientWidth&&/hidden|clip/.test(c.overflowX)&&c.textOverflow!='ellipsis'&&c.webkitLineClamp=='none')report('text cut off "'+v.slice(0,40)+'": '+where(e),path);
     if(k&&q.width&&!opt.cramped){const z=k.getBoundingClientRect();const more=k.matches('.f,.no')?14:2;if(q.right>z.right+more||q.left<z.left-more)report('text sticks out of its button "'+v.slice(0,40).replace(/\\d/g,"0")+'": '+where(e),path)}}}
  }};
 const press=async a=>{const e=buttons().find(x=>x.dataset.a==a);if(!e)return false;e.click();await settle();if(/^(liz|vdo|more)/.test(a))for(let i=0;i<9;i++)await new Promise(r=>__frame(r)),await settle(1);return true};
 // Quick: at most three buttons of the same kind per screen, the first, one in the middle and the last. Thorough: also every single one that was not pressed yet in this dialog or page
 const done=new Set,choose=()=>{const g={};buttons().forEach(e=>(g[e.dataset.a.split(':')[0]]??=new Set).add(e.dataset.a));return Object.entries(g).flatMap(([k,S])=>{const L=[...S];if(L.length<4||/^(ein|tab|fokus|sort|art|hs|per|dtab|woche)$/.test(k))return L;const few=[L[0],L[L.length>>1],L.at(-1)],at=(view.stack.at(-1)?.t||view.tab)+!!store.state.w+' ';return opt.all?L.filter(a=>few.includes(a)||!done.has(at+a)&&done.add(at+a)):few})};
 if(opt.chains)return await (${CHAINS})({press,text,stack,settle,check,report,reset,view,store,settings,dlg,shown,errors,found,page});
 // Pull the open dialog down with a finger, starting at its title
 const pull=async(d,moves=4)=>{const e=dlg.querySelector('#dt'),b=e.getBoundingClientRect(),x=b.left+20,y=b.top+10,fire=(t,Y)=>{const o=new Touch({identifier:1,target:e,clientX:x,clientY:Y});e.dispatchEvent(new TouchEvent(t,{bubbles:true,cancelable:true,touches:t=='touchend'?[]:[o],targetTouches:t=='touchend'?[]:[o],changedTouches:[o]}))};
  fire('touchstart',y);for(let i=1;i<=moves;i++){__tick(60);fire('touchmove',y+(moves<4?20:d*i/4));await new Promise(r=>__frame(r))}__tick(200);fire('touchend',y+d);await settle(500);await settle(500)};
 const seen=new Set,known=new Set,queue=[{path:[],at:first}],used=new Set,dialogs=new Set;let taps=0,lost=0,left=0;await reset();check([]);
 while(queue.length&&real()<until){const {path,at}=queue.shift();await reset(at);const k=key();if(seen.has(k))continue;seen.add(k);
  if(view.stack.length){dialogs.add(view.stack.at(-1).t);
   if(!view.setup&&dlg.querySelector('#dt')){const n=view.stack.length,was=text();await pull(40);if(view.stack.length!=n||text().replace(/\\d/g,'')!=was.replace(/\\d/g,''))report('a small pull changes '+stack(),path);await reset(at);await pull(innerHeight*.8);if(view.stack.length!=n-1)report('pulled '+stack()+' down: '+n+' levels before, '+view.stack.length+' after',path);
    // On a slow phone the last movements are missing, only the place where the finger lifts is right
    await reset(at);await pull(innerHeight*.8,1);if(view.stack.length!=n-1)report('pulled down with missing movements, did not close: '+stack(),path);check([...path,'pulled down']);await reset(at)}}

  for(const a of choose()){if(real()>until){left++;break}
   await reset(at);const before=text(),was=stack(),data=JSON.stringify(store.state);if(!await press(a)){lost++;continue}taps++;used.add(a.split(':')[0]);const P=[...path,a];check(P);const then=snap();
   const k2=key();if(!known.has(k2)){known.add(k2);queue.push({path:P,at:then})}
   const now=stack();if(now!=was&&now.startsWith(was)&&view.stack.length==was.split('>').filter(Boolean).length+1&&JSON.stringify(store.state)==data){
    if(await press('back')){if(stack()!=was)report('back leads to "'+stack()+'" instead of "'+was+'"',P);else if(text()!=before)report('back changes the page below: '+(was||view.tab)+' after '+a.split(':')[0],P);check([...P,'back'])}await reset(then)}
   // The back button of the phone has to get out of everything
   let i=0;while(i<12&&opt.back())i++,await settle();if(!store.state.w?.edit&&(i==12||dlg.open||view.pad))report('back button of the phone does not get out: '+now,P);check([...P,'phone back'])
  }}
 left+=queue.length;
 // Random taps, typing nonsense, swiping and dragging, starting from the same situation
 const walk=[],w={};let n=0;for(let round=1;round<=random.rounds;round++){await reset();let x=round*7919;const r=()=>(x=x*48271%2147483647)/2147483647;walk.length=0;
  for(let i=0;i<random.steps;i++){let s='?';try{s=__walk(r,w,true)}catch(e){errors.push(e.stack)}walk.push(s);await settle();n++;check(walk.slice(-6))}}
 return{screens:seen.size,taps,lost,left,random:n,used:[...used],dialogs:[...dialogs],found:[...found.values()]}}`;

const server = createServer(async (q, a) => {
  const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  try {
    const file = p == '/js/data/release.js' ? releaseFile() : p == '/hanken.woff2' ? await readFile(join(root, '..', 'app/node_modules/@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2')) : await readFile(join(root, p == '/' ? 'index.html' : p));
    a.writeHead(200, { 'Content-Type': TYPES[extname(p) || '.html'] || 'application/octet-stream' }).end(p == '/' ? String(file).replace(/<link rel="stylesheet" href="https:[^>]*>/, '<style>@font-face{font-family:"Hanken Grotesk";src:url(hanken.woff2) format("woff2");font-weight:100 900}</style>') : file);
  } catch { a.writeHead(404).end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));

async function run(name, s) {
  const { cdp, js, until, errors, close } = await startEdge();
  /* The page is there. On GitHub loading got stuck now and then: say what was missing and load once more. An app that does not start fails both times */
  const loaded = async ms => {
    const there = `!window.__old&&document.readyState=='complete'&&document.querySelector('#main')?.children.length>0`;
    if (await until(there, ms)) return true;
    const open = await Promise.race([js(`document.readyState+', old page: '+!!window.__old+', loaded: '+performance.getEntriesByType('resource').length+', last: '+performance.getEntriesByType('resource').slice(-3).map(x=>x.name.split('/').pop()).join(' ')`).catch(e => e.message), wait(3000).then(() => 'the page does not answer')]);
    console.log(`note    ${name}: page stuck, loading once more (${open})`);
    await cdp('Page.reload');
    return until(there, ms);
  };
  try {
    await cdp('Emulation.setDeviceMetricsOverride', { width: s.width || 390, height: s.width ? 568 : 844, deviceScaleFactor: 1, mobile: true });
    const set = JSON.stringify({ mass: 's', lang: s.lang, einheit: 'kg', theme: 'light', pause: 180, wach: true, glocke: true, impuls: true, erinnern: true, ...(!s.setup && { fertig: true }), ...s.set });
    const data = s.damaged ? `localStorage['wt-proto-1']='{"hist": broken'` : s.setup ? '' : `${s.empty ? `localStorage['wt-proto-1']='{"hist":[],"own":[],"bw":[],"gr":[],"pl":[],"vl":[],"rest":{},"w":null}'` : sample};{const s=JSON.parse(localStorage['wt-proto-1']);s.pl??=[];s.vl??=[];s.own??=[];${s.data || ''}s.set=${set};localStorage['wt-proto-1']=JSON.stringify(s)}`;
    const large = s.large ? `addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent=':root{--f1:19.5px!important;--f2:21px!important;--f3:24px!important;--f4:27px!important;--f5:33px!important;--f6:42px!important}';document.head.append(s)});` : '';
    if (process.env.SLOW) await cdp('Emulation.setCPUThrottlingRate', { rate: +process.env.SLOW });
    await cdp('Page.addScriptToEvaluateOnNewDocument', { source: FREEZE + WALK + ';' + CRAWL + ';' + large + `if(!sessionStorage.ready){sessionStorage.ready=1;${data}}` });
    await cdp('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/` });
    if (!await loaded(20000)) return { found: [{ what: 'the app does not start', path: [], times: 1 }] };
    await js(`document.fonts.load('16px "Hanken Grotesk"').then(()=>1)`);
    for (const a of s.tap || []) if (!await js(`(()=>{const D=document.querySelector('#dlg'),e=(D.open?D:document).querySelector('[data-a="${a}"]');e?.click();__tick(400);return !!e})()`)) return { found: [{ what: 'cannot be set up, missing: ' + a, path: [], times: 1 }] };
    const r = await js(`__crawl(${limit},{rounds:${process.env.ROUNDS || 4},steps:40},{back:()=>appBack(),german:${JSON.stringify(GERMAN)},chains:${!!s.chains},all:${!!process.env.ALL},cramped:${!!(s.large && s.width)}})`);
    // Language and unit reload the page. Afterwards the same menus are open, nothing is lost, and everything is in the other language
    if (!s.chains) for (const a of ['ein:lang:' + (s.lang == 'de' ? 'en' : 'de'), 'ein:langUe:de', 'ein:langMu:en', 'ein:einheit:' + (s.set?.einheit ? 'kg' : 'lb')]) {
      const menu = a.includes('einheit') ? 'anzeige' : 'sprache', state = `(()=>{const s=JSON.parse(localStorage['wt-proto-1']);return JSON.stringify([s.hist.length,s.own,s.pl,s.vl,s.w?.items.length,s.w?.edit])})()`;
      const tap = a => js(`import(new URL('js/ui/registry.js',location.href)).then(({ACTIONS})=>{const[k,...r]=${JSON.stringify(a)}.split(':');ACTIONS[k](...r);__tick(60);return 1})`).catch(() => 0);
      await js(`import(new URL('js/ui/dialog.js',location.href)).then(d=>{d.closeDialogs();return 1})`);
      await tap('opt'); await tap(menu); const before = await js(state); if (await js(`document.querySelector('#dlg [data-a="${a}"]')?.getAttribute('aria-pressed')=='true'`)) continue; // already chosen
      await js('window.__old=1'); await tap(a);
      if (!await loaded(30000)) { r.found.push({ what: 'the page does not reload after ' + a, path: ['opt', menu, a], times: 1 }); break; }
      const now = await js(`import(new URL('js/ui/view.js',location.href)).then(m=>m.view.stack.map(s=>s.t).join())`);
      if (now != 'opt,' + menu) r.found.push({ what: `after ${a.split(':')[1]} the menus "${now}" are open instead of "opt,${menu}"`, path: ['opt', menu, a], times: 1 });
      if (await js(state) != before) r.found.push({ what: 'data changed by ' + a, path: ['opt', menu, a], times: 1 });
    }
    errors.forEach(e => r.found.push({ what: 'error: ' + e.split('\n')[0], path: [], times: 1 }));
    return r;
  } finally { await close(); }
}

const wanted = Object.entries(SITUATIONS).filter(([n]) => !process.argv[2] || n.includes(process.argv[2])), all = new Map(), used = new Set(), dialogs = new Set(), t0 = Date.now();
const queue = [...wanted];
await Promise.all(Array.from({ length: +process.env.JOBS || 5 }, async () => {
  for (let x; (x = queue.shift());) {
    const [name, s] = x, r = await run(name, s).catch(e => ({ found: [{ what: 'test stopped: ' + e.message.slice(0, 300), path: [], times: 1 }] }));
    r.used?.forEach(u => used.add(u)); r.dialogs?.forEach(d => dialogs.add(d));
    console.log(`${r.found.length ? 'FAILED ' : 'ok     '} ${name}: ${r.screens ?? 0} screens, ${r.taps ?? 0} taps, ${r.random ?? 0} random steps${r.left ? `, ${r.left} screens left for lack of time` : ''}${r.lost ? `, ${r.lost} not repeatable` : ''}`);
    for (const f of r.found) { const g = all.get(f.what); if (!g) all.set(f.what, { ...f, in: [name] }); else { g.in.push(name); g.times += f.times; if (f.path.length < g.path.length) g.path = f.path; } }
  }
}));
server.close();
for (const f of all.values()) console.log(`\n${f.what}\n   ${f.in.length > 3 ? f.in.length + ' situations, e.g. ' + f.in[0] : f.in.join(' | ')}, ${f.times} times\n   after: ${f.path.join(' > ') || 'the start'}`);
console.log(`\n${used.size} different actions, ${dialogs.size} different dialogs, ${Math.round((Date.now() - t0) / 1000)} s. ${all.size ? all.size + ' findings' : 'Nothing found'}`);
process.exit(all.size ? 1 : 0);
