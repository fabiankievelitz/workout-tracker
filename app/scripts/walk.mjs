// Runs in the page: a clock the test controls and a random walk through the app. Used by compare.mjs and menu-test.mjs.
// Clock, timers and random numbers only move when the test says so. The clock survives a reload.
// Photos of exercises are invisible in the pictures: scaling them gives slightly different pixels every time. Which photo it is, the page comparison sees
export const FREEZE = `(()=>{const RD=Date,key='__now';let now=+(sessionStorage.getItem(key)||new RD(2026,5,17,10,0,0).getTime()),nr=0,rnd=7;const T=new Map;
class FD extends RD{constructor(...a){a.length?super(...a):super(now)}static now(){return now}}window.Date=FD;
Math.random=()=>{rnd=(rnd*16807)%2147483647;return rnd/2147483647};
window.setTimeout=(f,ms=0,...a)=>{T.set(++nr,{f,a,at:now+Math.max(0,+ms||0)});return nr};
window.setInterval=(f,ms=0,...a)=>{T.set(++nr,{f,a,at:now+ +ms,every:Math.max(50,+ms)});return nr};
window.__frame=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>setTimeout(()=>f(now),16);window.cancelAnimationFrame=i=>clearTimeout(i);
window.clearTimeout=window.clearInterval=i=>{T.delete(i)};
window.__tick=ms=>{const end=now+ms;for(;;){let k,t;for(const[i,x]of T)if(x.at<=end&&(!t||x.at<t.at)){k=i;t=x}if(!t)break;now=Math.max(now,t.at);if(t.every)t.at+=t.every;else T.delete(k);t.f(...t.a)}now=end;sessionStorage.setItem(key,now)};
const an=Element.prototype.animate;Element.prototype.animate=function(k,o){return an.call(this,k,{...(typeof o=='object'?o:{}),duration:0,delay:0})};
addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}img[src^="images/"]{opacity:0!important}';document.head.append(s)})})();`;

// Chooses the next step from what is on the page: actions used least so far first, so that the walk gets around
export const WALK = `window.__walk=(r,used,stay)=>{const q=n=>Math.floor(r()*n),box=document.querySelector('#dlg').open?document.querySelector('#dlg'):document.querySelector('#app'),
 seen=e=>{const b=e.getBoundingClientRect();return b.width>0&&b.height>0},NOT=['export','defex','impf','notif','empty','leeren'];
 const btn=[...box.querySelectorAll('[data-a]'),...document.querySelectorAll('#toast [data-a]')].filter(e=>!e.disabled&&seen(e)&&!NOT.includes(e.dataset.a.split(':')[0])&&!(stay&&/^ein:(lang|langUe|langMu|einheit):/.test(e.dataset.a))),
  field=[...box.querySelectorAll('input:not([type=file]),select,textarea')].filter(e=>!e.disabled&&seen(e)),rows=box.id=='app'?[...box.querySelectorAll('.sr')].filter(seen):[],heads=box.id=='app'?[...box.querySelectorAll('.blk .hd')].filter(seen):[];
 const p=(e,t,x,y)=>e.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:1,isPrimary:true,button:0,clientX:x,clientY:y})),k=r();
 if(box.id=='dlg'){used._in=(used._in||0)+1;if(used._in>5&&r()<.25){for(let i=0;i<9&&box.open;i++)box.querySelector('[data-a=back],[data-a=shut]')?.click();used._in=0;return'close dialogs'}}else used._in=0;
 if(field.length&&k<.18){const e=field[q(field.length)];
  if(e.type=='checkbox'){e.click();return'check '+(e.id||e.dataset.ein)}
  if(e.tagName=='SELECT')e.selectedIndex=q(e.options.length);else e.value=e.type=='date'?'2026-06-1'+q(8):[String(q(120)),'82,5','Test <b>&','press',''][q(5)];
  e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));return'field '+(e.id||Object.keys(e.dataset))+' = '+e.value}
 if(rows.length&&k>.96){const e=rows[q(rows.length)],b=e.getBoundingClientRect(),y=b.top+b.height/2;p(e,'pointerdown',300,y);p(document,'pointermove',280,y);p(document,'pointermove',q(2)?60:250,y);p(document,'pointerup',60,y);return'swipe a set'}
 if(heads.length>1&&k>.93){const e=heads[q(heads.length)],b=e.getBoundingClientRect(),y=b.top+9;p(e,'pointerdown',120,y);__tick(400);const to=q(700);p(document,'pointermove',120,to);__tick(50);p(document,'pointerup',120,to);return'drag an exercise'}
 if(!btn.length)return'nothing to tap';
 const n=e=>{const[a,b]=e.dataset.a.split(':');return(used[a]||0)+(['back','shut'].includes(a)?3:0)+(['discard','wdel','edits','editx','save','saveall'].includes(a)?4:0)},same={};btn.forEach(e=>{const a=e.dataset.a.split(':')[0];same[a]=(same[a]||0)+1});const w=btn.map(e=>1/(1+n(e))**4/same[e.dataset.a.split(':')[0]]);let x=r()*w.reduce((a,b)=>a+b);
 const e=btn[w.findIndex(v=>(x-=v)<=0)]||btn[0],a=e.dataset.a;used[a.split(':')[0]]=(used[a.split(':')[0]]||0)+1;e.click();return'tap '+a};
window.__state=()=>{const v=[...document.querySelectorAll('input:not([type=file]),select,textarea')].map(e=>e.type=='checkbox'?e.checked:e.value);
 return{page:document.querySelector('#app').outerHTML+'\\n'+document.querySelector('#dlg').outerHTML+'\\n'+document.querySelector('#toast').outerHTML+'\\n'+document.documentElement.outerHTML.match(/<html[^>]*>/)[0],fields:JSON.stringify([v,document.activeElement?.dataset?.a||document.activeElement?.id]),saved:JSON.stringify({...localStorage})}}`;
