/* ---- Motor: una sola criatura que vive sobre las superficies reales de la interfaz ---- */
import{PX,CAST,MOODS,sprite,paint,portrait,bitImage}from'./characters.js';
import{PERSONALITIES}from'./personalities.js';

/* Dónde puede estar. Son selectores CSS dentro de root; cámbialos por los de tu interfaz. */
export const PLACES={
 header:'.header',                 // se para sobre su borde de abajo
 nav:'.nav',navActive:'.nav .active', // barra de abajo: su casa en todas las vistas menos home
 hill:'.ambient',hillShape:{wide:1.24,top:34,below:80}, // la colina: elipse dibujada por .ambient:before
 homeView:'today',                 // vista donde la casa es la colina
 sheet:'.sheet',plate:'.meal-bite', // hoja inferior y foto que se come al guardar
 day:'.day.active',card:'.tiles>.tile', // día elegido y tarjetas de comida (la primera es la activa)
 ledges:['.week-item','.results .meal-row','.pref'], // filas: se para en su línea de abajo
 boxes:['.empty'],                 // otras cajas: se para en su borde de arriba
 controls:'.primary,.search,.pick,.moods' // además de los textos, esto nunca lo tapa
};
const ACTIONS=['walk','hide','lean','move','talk','nap','special'];

export function createCompanion({root:app,host=app,context,places={},who='mogu',mode='Playful',tone='gris',storageKey='mogu-companion',onChange=()=>{}}){
 const L={...PLACES,...places},calm=matchMedia('(prefers-reduced-motion: reduce)'),HW=27,CANCEL={},off=new AbortController(),on={signal:off.signal};
 const saved=(()=>{try{return JSON.parse(localStorage.getItem(storageKey))||{}}catch{return{}}})();
 if(Object.hasOwn(CAST,saved.who))who=saved.who;if(['Playful','Quiet','Off'].includes(saved.mode))mode=saved.mode;
 const keep=()=>{try{localStorage.setItem(storageKey,JSON.stringify({who,mode}))}catch{}onChange({who,mode,tone})};
 const layer=document.createElement('div');layer.className='pet-layer';
 layer.innerHTML='<div class="pet-clip"><div class="pet"><div class="pet-shadow"></div><canvas width="72" height="72" aria-hidden="true"></canvas><button type="button" class="hit"></button></div></div><div class="bubble" aria-hidden="true"></div>';
 const clip=layer.firstChild,node=clip.firstChild,shadow=node.children[0],cv=node.children[1],hit=node.children[2],bubble=layer.lastChild;
 const status=document.createElement('div');status.className='pet-status';status.setAttribute('role','status');host===app?app.after(status):host.append(status);
 let c,p$,tok=0,jobs=[],raf=0,sheetWas=null,last=0,clock=0,sayTill=0,lastTalk=0,nextTalk=1.5,spoken='',tempMood=null,moodTill=0,poseKey='',pointer=null,pointerAt=-9,drag=null,vx=0,px=null,hatA=0,hatV=0,pokes=0,pokeAt=-9,adoredAt=-9,boredAt=0;
 const S={surf:null,x:120,h:0,sink:0,rot:0,sq:0,free:null,turn:0,ly:0,up:0,face:0,ph:0,walk:0,rush:1,arms:0,mood:'idle',sit:0,waveOn:0};
 const R=(a,b)=>a+Math.random()*(b-a),any=a=>a[Math.floor(Math.random()*a.length)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const io=t=>t<.5?2*t*t:1-(2-2*t)**2/2,out=t=>1-(1-t)**3;
 const cx=()=>({view:L.homeView,sheet:null,dish:'',city:'',...context()});

 function dress(){c=CAST[who];p$=PERSONALITIES[who];poseKey='';S.mood=p$.rest;hit.setAttribute('aria-label','Say hi to '+c.name)}

 /* Superficies: bordes de tarjetas, líneas y la colina, medidos en vivo */
 const box=e=>{const a=app.getBoundingClientRect(),r=e.getBoundingClientRect();return{l:r.left-a.left,r:r.right-a.left,t:r.top-a.top,b:r.bottom-a.top}};
 const el=s=>app.querySelectorAll(s.sel)[s.i||0],find=q=>q?app.querySelector(q):null;
 const roof=()=>{const e=find(L.header);return e?box(e).b:0},floor=()=>{const e=find(L.nav);return e?box(e).t:app.clientHeight};
 function ground(s,x){const e=el(s);if(!e)return null;const b=box(e);
  if(s.key==='hill'){const q=L.hillShape,rx=(b.r-b.l)*q.wide/2,ry=(b.b-b.t-q.top+q.below)/2,mid=(b.l+b.r)/2;return Math.min(floor()+1,b.t+q.top+ry-ry*Math.sqrt(Math.max(0,1-((x-mid)/rx)**2)))}
  return s.edge==='bottom'?b.b:b.t+(s.dy||0)}
 const HILL={key:'hill',sel:L.hill,pad:26},NAV={key:'nav',sel:L.nav,pad:26},SHEET={key:'sheet',sel:L.sheet,pad:44},PLATE={key:'plate',sel:L.plate,edge:'bottom',pad:0};
 const home=()=>cx().view===L.homeView&&find(L.hill)?HILL:NAV;
 function surfaces(){if(cx().sheet)return[SHEET];
  const a=[home()];if(L.header)a.push({key:'header',sel:L.header,edge:'bottom',pad:20});if(L.day)a.push({key:'day',sel:L.day,pad:21.5,dy:1});
  const each=(sel,o)=>app.querySelectorAll(sel).forEach((_,i)=>a.push({key:sel+i,sel,i,...o}));
  if(L.card)each(L.card,{pad:32,food:true});L.ledges.forEach(q=>each(q,{edge:'bottom',pad:22}));L.boxes.forEach(q=>each(q,{pad:32}));
  return a}
 function obstacles(){const w=document.createTreeWalker(app,NodeFilter.SHOW_TEXT),o=[],r=document.createRange(),a=app.getBoundingClientRect();let n;
  while(n=w.nextNode()){if(!n.data.trim()||layer.contains(n))continue;r.selectNodeContents(n);for(const q of r.getClientRects())o.push({l:q.left-a.left,r:q.right-a.left,t:q.top-a.top,b:q.bottom-a.top})}
  if(L.controls)app.querySelectorAll(L.controls).forEach(e=>o.push(box(e)));return o}
 /* Tramos donde cabe sin tapar textos ni controles */
 function gaps(s,obs){const e=el(s);if(!e)return[];const b=box(e),y=ground(s,app.clientWidth/2);
  if(!['header','nav','hill','sheet'].includes(s.key)&&(y-c.h<roof()-4||y>floor()-4))return[];
  let g=[[Math.max(b.l,0)+s.pad,Math.min(b.r,app.clientWidth)-s.pad+.1]];
  if(s.key!=='sheet'&&s.key!=='nav')for(const o of obs)if(o.b>y-c.h+3&&o.t<y-4)g=g.flatMap(([l,r])=>[[l,Math.min(r,o.l-HW)],[Math.max(l,o.r+HW),r]].filter(q=>q[1]>=q[0]));
  return g.filter(q=>q[1]>=q[0])}
 const taste=(s,x)=>{const low=s.key==='hill'||s.key==='nav';return(low?2:1.4)*(p$.likes==='low'&&low||p$.likes==='food'&&s.food||p$.likes==='high'&&ground(s,x)<app.clientHeight*.45?3.5:1)};
 function spot(not){const obs=obstacles(),a=[];for(const s of surfaces()){if(s.key===not)continue;for(const g of gaps(s,obs)){const x=R(g[0],g[1]);a.push({s,x,w:taste(s,x)})}}
  let t=R(0,a.reduce((n,q)=>n+q.w,0));return a.find(q=>(t-=q.w)<0)||{s:cx().sheet?SHEET:home(),x:R(60,app.clientWidth-60)}}
 function stretch(){const g=gaps(S.surf,obstacles());return g.find(q=>S.x>=q[0]-6&&S.x<=q[1]+6)||[S.x,S.x]}
 function landing(x,y){const obs=obstacles(),a=[];for(const s of surfaces())for(const g of gaps(s,obs)){const X=clamp(x,g[0],g[1]),Y=ground(s,X);if(Y>=y-8)a.push({s,x:X,d:Y-y+Math.abs(X-x)*3})}
  return a.sort((p,q)=>p.d-q.d)[0]||{s:cx().sheet?SHEET:home(),x:clamp(x,50,app.clientWidth-50)}}
 const at=()=>S.free||{x:S.x,y:(S.surf&&ground(S.surf,S.x))??app.clientHeight-100};

 /* Tiempo: cada acción es una cadena de tweens que se cancela sola al empezar otra */
 const tween=(ms,fn=()=>{},ease=t=>t)=>new Promise((res,rej)=>jobs.push({k:tok,t:0,ms,fn,ease,res,rej}));
 const wait=s=>tween(s*1000);
 const to=(o,ms,ease=io)=>{const a={};for(const k in o)a[k]=S[k];return tween(ms,t=>{for(const k in o)S[k]=a[k]+(o[k]-a[k])*t},ease)};
 function run(fn,after=life){tok++;const k=tok;Object.assign(S,{walk:0,sit:0,rush:1,waveOn:0,up:0,mood:p$.rest});
  (async()=>{try{await fn();if(k===tok&&after)after()}catch(e){if(e!==CANCEL)throw e}})()}
 async function settle(){S.arms=0;if(S.free&&!drag){const q=landing(S.free.x,S.free.y);S.rot=0;await fall(q.s,q.x)}
  if(S.h||S.sink||S.rot||S.sq)await to({h:0,sink:0,rot:0,sq:0},170)}
 async function land(){await to({sq:-.24},70);await to({sq:.09},110);await to({sq:0},110)}

 /* Movimientos comunes */
 async function walk(x,rush=1){const d=Math.sign(x-S.x);if(!d)return;const from=S.x;S.face=d;await wait(.14/rush);S.walk=1;S.rush=rush;
  await tween(Math.abs(x-from)/(c.speed*rush)*1000,t=>{S.x=from+(x-from)*t});S.walk=0;S.rush=1;S.face=0}
 async function stroll(){const g=stretch(),room=g[1]-g[0];if(room<30)return who==='shii'?sit():move();
  if(p$.pointer==='follow'&&pointer&&clock-pointerAt<4){const x=clamp(pointer.x,g[0],g[1]);if(Math.abs(x-S.x)>40){await walk(x);S.up=-1;await wait(1);S.up=0;return}}
  let x=R(g[0],g[1]);if(Math.abs(x-S.x)<40)x=S.x-g[0]>g[1]-S.x?R(g[0],S.x-30):R(S.x+30,g[1]);await walk(clamp(x,g[0],g[1]))}
 async function jump(s,x){const a=at(),b={x,y:ground(s,x)},k=who==='cafe'?.75:1;S.face=Math.sign(b.x-a.x);await to({sq:-.22},130*k);S.sq=.1;S.arms=1;
  const arc=26+Math.max(0,b.y-a.y)*.1+Math.abs(b.x-a.x)*.08;S.free={...a};
  await tween((340+Math.hypot(b.x-a.x,b.y-a.y)*1.3)*k,t=>{const y=ground(s,x)??b.y;S.free={x:a.x+(b.x-a.x)*t,y:a.y+(y-a.y)*t-arc*4*t*(1-t)}});
  arrive(s,x);await land()}
 function arrive(s,x){S.surf=s;S.x=x;S.free=null;S.arms=0;S.face=0}
 async function fall(s,x){const a=at(),y=()=>ground(s,x)??a.y;S.free={...a};S.surf=s;S.arms=1;
  if(c.glide&&y()-a.y>50){await tween((y()-a.y)*5+300,t=>{const w=Math.sin(t*Math.PI*3)*(1-t*t);S.free={x:a.x+(x-a.x)*t+w*16,y:a.y+(y()-a.y)*t};S.rot=w*-13});S.rot=0}
  else await tween(150+Math.sqrt(Math.max(0,y()-a.y))*22,t=>{S.free={x:a.x+(x-a.x)*t,y:a.y+(y()-a.y)*t*t}});
  arrive(s,x);if(c.heavy)dust();if(c.splash)splash();await land()}
 async function duck(ms=260){S.arms=0;await to({sq:-.16},ms/2);await to({sink:c.h+6,sq:0},ms)}
 async function rise(ms=260){await to({sink:0,sq:.1},ms,out);await to({sq:0},120)}
 async function reach(s,x,view){const p=at(),y=ground(s,x);if(y==null)return;const t=p$.travel;
  if(t==='sink'){await duck(420);await wait(.5);arrive(s,x);await rise(620)}
  else if(t==='steam'&&(view||Math.abs(y-p.y)>70)){puff();S.sink=99;await wait(.35);arrive(s,x);puff();await wait(.12);await rise()}
  else if(t==='dash'&&S.surf&&S.surf.key===s.key){S.arms=0;await walk(x,3.2);dust(1);await to({sq:-.2},60);await to({sq:0},120)}
  else if(y-p.y>90){const b=clamp(p.x,x-70,x+70);S.face=Math.sign(x-b);await to({sq:-.22},130);S.sq=0;await fall(s,x)}
  else if(p.y-y>150){await duck();await wait(.3);arrive(s,x);await rise()}
  else await jump(s,x)}
 async function move(){const q=spot(S.surf&&S.surf.key);await reach(q.s,q.x)}
 const eyesOut=()=>PX*(-c.eye-2); // hundido hasta justo debajo de los ojos
 async function hide(){const quick=who==='cafe'?.45:1;if(S.surf&&S.surf.key==='header')await move();if(R(0,1)<.7)talk('hide');await wait(.4);await duck();await wait(.7*quick);
  const q=spot('header');arrive(q.s,q.x);
  for(let i=0;i<2;i++){await to({sink:i?eyesOut():c.h-c.peek},300,out);S.face=-1;await wait(.6*quick);S.face=1;await wait(.6*quick);S.face=0;await wait(.3);if(!i){await to({sink:c.h+6},140);await wait(.5*quick);if(S.surf.key!=='day'){const g=stretch();S.x=clamp(S.x+R(-60,60),g[0],g[1])}}}
  mood(p$.found,900);await rise()}
 /* Se asoma por el borde de la pantalla */
 async function lean(){const W=app.clientWidth,obs=obstacles(),side=any([0,1]),free=[];
  for(const d of[side,1-side])for(let y=150;y<floor()-10;y+=14){const l=d?W-46:0,r=l+46;if(!obs.some(o=>o.l<r&&o.r>l&&o.t<y+4&&o.b>y-56))free.push([d,y])}
  if(!free.length||cx().sheet)return hide();const[d,y]=any(free),s=d?-1:1,far={x:d?W+44:-44,y},near={x:d?W-13:13,y},ms=who==='shii'?900:420;
  await duck();S.surf=home();S.sink=0;const go=(a,b,ms)=>tween(ms,t=>S.free={x:a.x+(b.x-a.x)*t,y},io);S.rot=s*16;S.free=far;await wait(.4);S.face=s*.6;await go(far,near,ms);await wait(.4);talk('peek');await wait(1.9);await go(near,far,260);await wait(.3);
  S.free=null;S.rot=0;S.face=0;S.sink=c.h+6;const q=spot();arrive(q.s,q.x);await rise()}
 async function sit(){S.sit=1;await wait(who==='shii'?R(5,8):R(2.5,4.5));S.sit=0}
 async function wave(){S.arms=.9;S.waveOn=1;await wait(1.3);S.waveOn=0;S.arms=0}
 async function hopUp(h=20,ms=300){await to({sq:-.2},80);S.sq=.06;S.arms=1;await tween(ms,t=>S.h=h*4*t*(1-t));S.h=0;S.arms=0;await land()}
 async function nod(n=2){for(let i=0;i<n;i++){await to({sq:-.2},220);await to({sq:0},260)}}
 async function no(ms=.13){for(const f of[-1,1,-1,1,0]){S.face=f;await wait(ms)}}
 async function nap(){S.sit=1;if(R(0,1)<.6)talk('nap');S.mood='sleep';await to({sq:-.07},500);
  if(who==='cafe'){await wait(1.1);S.mood=p$.rest;S.sit=0;mood('wow',700);await hopUp(14,200);return}
  for(let i=0;i<(who==='shii'?7:5);i++){bit('z',{x:10,y:-c.h+4,dx:16,dy:-30,t:2});await tween(1300,t=>S.sq=-.07+Math.sin(t*6.283)*.03)}S.mood=p$.rest;S.sit=0;mood(who==='shii'?'serene':'wow',500);await to({sq:0},150)}

 /* El gesto propio de cada uno */
 const SPECIAL={
  /* Mogu se eleva despacio y baja planeando */
  async float(){const room=at().y-c.h-roof()-30;S.up=-1;await wait(.8);if(room<24){await wait(1.6);S.up=0;return}
   const h=Math.min(96,room);if(R(0,1)<.6)talk('special');mood('happy',3200);await to({sq:-.22},260);S.sq=.06;S.arms=1;
   await tween(900,t=>{S.h=h*t},out);await tween(2100,t=>{S.h=h*(1-t);S.rot=Math.sin(t*Math.PI*4)*11*(1-t)},io);Object.assign(S,{h:0,rot:0,arms:0,up:0});await land()},
  /* Shiitake medita sentado y suelta esporas */
  async meditate(){S.sit=1;S.mood='sleep';await wait(.8);if(R(0,1)<.5)talk('special');for(let i=0;i<8;i++){bit('spore',{x:R(-26,26),y:-c.h+R(-2,8),dx:R(-8,8),dy:R(-46,-24),t:R(2,3)});await tween(620,t=>S.sq=Math.sin(t*3.14)*.05)}S.sq=0;S.mood=p$.rest;S.sit=0;await wait(.6)},
  /* Har se acalora, se infla y suelta vapor */
  async steam(){mood('wow',700);for(let i=0;i<6;i++)await to({sq:i%2?-.03:.08},90);if(R(0,1)<.7)talk('special');mood('like',2000);S.arms=1;for(let i=0;i<3;i++){puff();await to({sq:.1},110);await to({sq:-.1},130)}S.arms=0;await to({sq:0},140);await wait(.7)},
  /* Americano da vueltas a toda velocidad */
  async zoom(){const g=stretch();if(g[1]-g[0]<70){await hopUp(12,170);await hopUp(12,170);return}
   for(const x of[g[1],g[0],g[1],(g[0]+g[1])/2]){await walk(x,3.4);dust(1);await to({sq:-.2},50);S.sq=0}mood('wired',1500);talk('special');await wait(1)}
 };
 const special=()=>SPECIAL[p$.special]();
 /* Se mete bajo su sombrero sin irse de donde está */
 async function tuck(s=1.2){await to({sink:c.h-c.peek},200);await wait(s);await to({sink:eyesOut()},420);await wait(1);await rise(500)}
 async function faint(){mood('dizzy',2100);S.arms=1;await to({sq:-.3},380);S.arms=0;await wait(1.5);await to({sq:0},260);mood('okay',900)}

 /* Cómo reacciona cada uno al tocarlo y al calificar una comida */
 const POKE={mogu:n=>n>2?special():hopUp(18),shii:n=>n>1?tuck(n>2?2.6:1.2):nod(1),har:async n=>{puff();await hopUp(n>2?34:22);if(n>1)hearts();if(n>2)await special()},cafe:async n=>{await hopUp(12,170);if(n>1&&!cx().sheet)await move()}};
 const RATE={
  love:{mogu:async()=>{await special();hearts()},shii:async()=>{mood('wow',500);await wait(.5);mood('love',1600);hearts(1);await nod(3)},har:async()=>{puff();for(const h of[22,30,22])await hopUp(h,260);hearts()},cafe:async()=>{hearts(2);await special()}},
  like:{mogu:()=>hopUp(16),shii:()=>nod(1),har:async()=>{puff();await hopUp(22)},cafe:async()=>{await hopUp(12,160);await hopUp(12,160)}},
  okay:{mogu:async()=>{S.up=-1;await wait(1.2);S.up=0},shii:()=>nod(1),har:async()=>{mood('wow',600);await wait(.6);mood('okay',1500);await wait(1)},cafe:()=>wait(.8)},
  no:{mogu:()=>no(.2),shii:()=>tuck(.8),har:()=>faint(),cafe:()=>no(.07)}
 };

 const weigh=o=>{let t=R(0,Object.values(o).reduce((a,b)=>a+b,0));for(const k in o)if((t-=o[k])<0)return k;return Object.keys(o)[0]};
 const ACT={stroll,move,hide,lean,sit,nap,wave,special};
 const due=()=>clock-lastTalk>nextTalk;
 function life(){if(calm.matches||mode==='Off')return;
  run(async()=>{await settle();for(;;){await wait(R(...p$.pause));
   if(mode==='Quiet'){await wait(R(5,9));await(who==='cafe'?stroll:any([stroll,sit]))();continue}
   if(cx().sheet){await ACT[weigh({stroll:2,sit:p$.acts.sit,wave:p$.acts.wave,special:p$.acts.special/3})]();continue}
   if(p$.bored&&clock-pointerAt>p$.bored&&clock-boredAt>30&&S.sink===0){boredAt=clock;talk('bored');await wave();await hopUp(14);await wave();continue}
   if(due()&&S.sink===0){talk();nextTalk=R(...p$.gap);await(R(0,1)<.15+p$.acts.wave/6?wave():wait(1.8));continue}
   await ACT[weigh(p$.acts)]()}},null)}

 /* Voz */
 const hour=()=>{const h=new Date().getHours();return h<5?'night':h<11?'morning':h<16?'midday':h<21?'evening':'night'};
 function line(k){const q=cx(),pool=(k?p$.lines[k]:[...(p$.lines[q.view]||[]),...(R(0,1)<.35?p$.lines[hour()]:[])]).filter(x=>(q.dish||!x.includes('{dish}'))&&(q.city||!x.includes('{city}')));
  const fresh=pool.filter(x=>x!==spoken);spoken=any(fresh.length?fresh:pool)||'';return spoken.replace('{dish}',q.dish).replace('{city}',q.city)}
 function say(t,m,ms=1700+t.length*45){if(mode==='Off'||!t)return false;bubble.textContent=t;bubble.style.width='';const q=document.createRange();q.selectNodeContents(bubble);bubble.style.width=2*Math.ceil(q.getBoundingClientRect().width/2)+22+'px';bubble.classList.add('on');sayTill=clock+ms/1000;lastTalk=clock;if(m)mood(m,ms);return true}
 const talk=(k,m)=>say(line(k),m);
 function mood(m,ms=1300){tempMood=m;moodTill=clock+ms/1000}

 /* Efectos de píxeles */
 function bit(cls,o){if(calm.matches)return;const p=at(),d=document.createElement('i'),im=new Image(),e=v=>PX*Math.round(v/PX);d.className='bit '+cls;im.src=bitImage(cls,tone);im.onload=()=>{im.style.width=im.naturalWidth*PX+'px'};d.append(im);d.style.cssText=`left:${e(p.x+o.x)}px;top:${e(p.y+o.y-S.h)}px;--dx:${e(o.dx)}px;--dy:${e(o.dy)}px;--t:${o.t||1}s`;layer.insertBefore(d,clip);d.onanimationend=()=>d.remove()}
 function splash(){for(let i=0;i<6;i++)bit('crumb',{x:R(-8,8),y:-c.h+10,dx:R(-26,26),dy:R(-20,14),t:R(.4,.7)})}
 function dust(n=3){for(const d of[-1,1])for(let i=0;i<n;i++)bit('steam',{x:d*(12+i*5),y:-4,dx:d*R(8,22),dy:R(-10,-2),t:R(.3,.5)})}
 function puff(){for(let i=0;i<9;i++)bit('steam',{x:R(-18,18),y:R(-40,-4),dx:R(-22,22),dy:R(-34,-6),t:R(.6,1.1)})}
 function hearts(n=4){for(let i=0;i<n;i++)bit('heart',{x:R(-22,14),y:-c.h+R(-4,12),dx:R(-14,14),dy:R(-40,-22),t:R(.9,1.4)})}

 /* Dedo y cursor */
 const loc=e=>{const a=app.getBoundingClientRect();return{x:e.clientX-a.left,y:e.clientY-a.top}};
 app.addEventListener('pointerdown',e=>{pointer=loc(e);pointerAt=clock},on);
 app.addEventListener('pointermove',e=>{pointer=loc(e);pointerAt=clock;
  if(drag&&e.pointerId===drag.id){if(!drag.on&&Math.hypot(pointer.x-drag.x,pointer.y-drag.y)>6){drag.on=true;tok++;jobs=jobs.filter(j=>(j.rej(CANCEL),0));Object.assign(S,{h:0,sink:0,sq:.06,walk:0,sit:0,waveOn:0,up:0,arms:who==='shii'?0:1,rot:0});mood(p$.drag,9e5);talk('drag')}
   if(drag.on){S.free={x:clamp(pointer.x,16,app.clientWidth-16),y:clamp(pointer.y+c.h*.55,62,app.clientHeight-10)};if(c.splash&&Math.abs(vx)>160&&R(0,1)<.2)bit('crumb',{x:R(-8,8),y:-c.h+8,dx:R(-20,20),dy:R(8,30),t:.5});if(c.steam&&R(0,1)<.06)bit('steam',{x:R(-14,14),y:-c.h+8,dx:R(-10,10),dy:-24,t:.7})}}
 },on);
 hit.addEventListener('pointerdown',e=>{const p=loc(e);drag={id:e.pointerId,...p,on:false};hit.setPointerCapture(e.pointerId)});
 const drop=e=>{if(!drag||e.pointerId!==drag.id)return;const was=drag.on;drag=null;if(!was)return;tempMood=null;const q=landing(S.free.x,S.free.y);
  run(async()=>{if(calm.matches){arrive(q.s,q.x);S.sq=S.rot=0;return}await fall(q.s,q.x);talk('drop');mood(p$.drop,1500);if(who==='har')puff();await wait(1.3)});hit.dataset.skip=1;setTimeout(()=>delete hit.dataset.skip,60)};
 hit.addEventListener('pointerup',drop);hit.addEventListener('pointercancel',drop);
 hit.addEventListener('click',e=>{e.stopPropagation();if(hit.dataset.skip)return;pokes=clock-pokeAt<5?pokes+1:1;pokeAt=clock;const n=pokes;
  say(p$.lines.poke[Math.min(n,p$.lines.poke.length)-1],{mogu:'happy',shii:n>1?'stern':'wink',har:n>1?'love':'like',cafe:n>1?'sly':'wow'}[who]);if(!calm.matches)run(async()=>{await settle();await POKE[who](n);await wait(.8)})});

 /* Dibujo */
 function frame(now){raf=requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000||0);last=now;clock+=dt;
  for(const j of jobs.slice()){if(j.k!==tok){jobs.splice(jobs.indexOf(j),1);j.rej(CANCEL);continue}j.t+=dt*1000;const t=Math.min(1,j.t/j.ms);j.fn(j.ease(t));if(t===1){jobs.splice(jobs.indexOf(j),1);j.res()}}
  if(!layer.isConnected||mode==='Off'||!app.clientWidth)return;
  if(!S.free&&(!S.surf||!el(S.surf)))arrive(cx().sheet?SHEET:home(),S.x);
  const p=at(),W=app.clientWidth;
  /* Si la tarjeta se va al hacer scroll, reaparece en la barra */
  if(!S.free&&!cx().sheet&&S.sink<9&&!['header','nav','hill','plate'].includes(S.surf.key)&&(p.y<roof()+27||p.y>floor()-2)){S.surf=NAV;S.x=clamp(S.x,40,W-40);run(async()=>{S.sink=c.h;await rise()})}
  const v=px===null?0:(p.x-px)/(dt||.016);px=p.x;vx+=(clamp(v,-400,400)-vx)*.25;
  if(drag?.on)S.rot+=(clamp(vx*.09,-32,32)-S.rot)*.2;
  hatV+=((-clamp(vx*.11,-11,11)-hatA)*150-hatV*10)*dt;hatA=clamp(hatA+hatV*dt,-16,16);
  /* Mirada */
  const near=pointer?Math.hypot(pointer.x-p.x,pointer.y-(p.y-25)):999;
  let look=S.face,ly=S.up;if(!S.face&&!S.up&&pointer&&clock-pointerAt<3.5&&!drag&&(p$.pointer!=='ignore'||near<70)){look=clamp((pointer.x-p.x)/70,-1,1)*.75;ly=clamp((pointer.y-(p.y-25))/90,-1,1)}
  else if(!S.face&&!drag)look=p$.jitter?(Math.sin(clock*2.3)>0?.5:-.5):Math.sin(clock*(who==='shii'?.25:.7))*.35;
  S.turn+=(look-S.turn)*Math.min(1,dt*11);S.ly+=(ly-S.ly)*Math.min(1,dt*9);
  const rest=!S.free&&S.sink===0&&!S.walk&&!S.h;
  if(p$.pointer==='adore'&&rest&&!tempMood&&near<75&&clock-pointerAt<.2&&clock-adoredAt>9){adoredAt=clock;mood('love',1500);hearts(2)}
  /* Lo descubren mientras espía */
  if(S.sink>12&&S.sink<c.h-8&&!S.free&&S.surf.key!=='sheet'&&pointer&&clock-pointerAt<.1&&near<44&&clock-(S.caught||-9)>3&&clock-pokeAt>6){S.caught=clock;run(async()=>{
   if(who==='shii'){talk('found','stern');await wait(1.4);await rise(600)}else{await to({sink:c.h+6},90);await wait(.9);const q=spot(S.surf.key);arrive(q.s,q.x);if(who==='har')puff();await rise();talk('found',p$.found);if(who==='har')hearts()}await wait(1.4)})}
  /* Pose en píxeles enteros */
  const air=S.free||S.h>2,o={turn:Math.round(S.turn*2),ly:Math.round(S.ly),hat:Math.round(clamp(hatA/7,-1,1)),drop:0};
  let lean=0,hang=0;
  if(air&&!(S.free&&S.rot&&!drag&&!S.arms))o.legs=who==='shii'&&drag?[[0,0],[0,0]]:[0,1].map(i=>[(i?1:-1)*(Math.sin(clock*13+i*2)>0?1:0),0]);
  else if(S.walk){S.ph+=dt*Math.min(c.speed*S.rush,95)*.27;const f=Math.floor(S.ph/(Math.PI/2))%4,st=[[[2,0],[-2,0]],[[0,0],[0,2]],[[-2,0],[2,0]],[[0,2],[0,0]]][f];o.legs=st.map(([x,u])=>[x*S.face,u]);o.drop=f%2?-1:0;o.arms=S.rush>2?[3,3]:f===0?[3,0]:f===2?[0,3]:[0,0];lean=S.rush>2?-S.face*.17:c.waddle?(f===1?1:f===3?-1:0)*.08:0}
  if(S.sit){o.drop=3;o.dangle=3;const f=who==='shii'?0:Math.floor(clock*2.2)%2;o.legs=[[f?-1:0,0],[f?0:1,0]]}
  if(S.waveOn)o.arms=[0,Math.floor(clock*7)%2?1:2];else if(S.arms>.5)o.arms=[Math.floor(clock*6)%2?1:2,Math.floor(clock*6)%2?1:2];
  if(S.rot){lean=clamp(Math.tan(clamp(S.rot,-35,35)/57.3),-.3,.3);if(drag)hang=c.h/PX}
  if(p$.jitter&&!calm.matches&&!air&&!S.walk&&S.mood!=='sleep'&&clock%2.6<.55)o.hat=Math.floor(clock*14)%2;
  const slow=who==='shii'?2.6:who==='cafe'?.8:1.7,breath=!calm.matches&&!air&&!S.walk&&clock%slow>slow*.62?-1:0;
  o.sq=S.sq<-.17?-2:S.sq<-.05?-1:S.sq>.04?1:breath;
  if(tempMood&&clock>moodTill)tempMood=null;
  o.mood=tempMood||S.mood;o.blink=!calm.matches&&clock%(who==='cafe'?6.1:3.7)<.15;o.tick=o.mood==='munch'?Math.floor(clock*(who==='shii'?3:7))%2:0;
  lean=Math.round(lean*24)/24;const key=who+tone+lean+hang+JSON.stringify(o);if(key!==poseKey){poseKey=key;paint(cv,sprite(who,o),{lean,hang,tone})}
  const snap=v=>Math.round(v/PX)*PX,foot=S.free?snap(p.y):Math.round(p.y);
  node.style.transform=`translate(${snap(p.x)}px,${foot+snap(S.sink-S.h)}px)`;
  shadow.style.opacity=S.free||S.sink>1?0:Math.max(.05,.2-S.h*.003);shadow.style.translate=`0 ${snap(S.h)}px`;
  clip.style.clipPath=S.sink>.5?`inset(0 0 ${Math.max(0,app.clientHeight-p.y).toFixed(1)}px 0)`:'none';
  /* Globo */
  if(clock>sayTill)bubble.classList.remove('on');
  const bw=bubble.offsetWidth,bh=bubble.offsetHeight,tip=clamp(p.x,14,W-14),bx=clamp(tip-bw/2,10,W-bw-10),headY=p.y-S.h-Math.max(6,c.h-S.sink)-12,under=headY-bh<6;
  bubble.classList.toggle('under',under);bubble.style.transform=`translate(${snap(bx)}px,${snap(under?p.y+12:headY-bh)}px)`;bubble.style.setProperty('--tail',snap(clamp(tip-bx,12,bw-12))+'px')}

 const emerge=(s,x,then)=>{if(calm.matches){arrive(s,x);S.sink=S.h=S.rot=0;then&&then();return}run(async()=>{S.sq=S.h=S.rot=0;arrive(s,x);S.sink=c.h+6;await wait(who==='cafe'?.1:who==='shii'?.6:.24);if(p$.travel==='steam')puff();await rise(who==='shii'?620:260);then&&then();await wait(1.4)})};
 /* Lo que la app avisa: qué frase dice y con qué cara */
 const NEWS={saved:'happy',swap:'happy',city:'happy',copied:'wink',empty:'think',missing:'think'};
 const api={
  /* Llamar después de cada cambio de pantalla, cuando el DOM ya cambió. reason: 'view' | 'day' | 'card' | undefined */
  refresh(reason){if(layer.parentNode!==host||(host===app&&layer.nextSibling))host.append(layer);const m=cx().sheet||null,was=sheetWas,W=app.clientWidth;sheetWas=m;if(mode==='Off')return;
   if(m==='saving'){if(was===m)return;const e=find(L.plate);if(!e)return;S.free=null;S.sink=S.h=S.rot=0;if(calm.matches)return arrive(PLATE,box(e).r);
    return run(async()=>{arrive(PLATE,box(find(L.plate)).r+34);tempMood=null;S.mood=p$.eat;S.face=-1;S.walk=1;const from=S.x;
     await tween(1850,t=>{S.x=from-t*105;if(R(0,1)<.16)bit('crumb',{x:-16,y:-20,dx:R(-20,14),dy:R(8,26),t:.5})})},null)}
   if(m&&m!==was)return emerge(SHEET,W-R(66,120),()=>talk(p$.lines[m]?m:'detail',m==='options'?'think':null));
   if(!m&&was)return emerge(home(),R(70,W-70));
   if(reason==='view'){const e=find(L.navActive),b=e?box(e):{l:W/2,r:W/2},x=clamp((b.l+b.r)/2,30,W-30),h=home();if(calm.matches)return arrive(h,x);
    return run(async()=>{const p=at();S.sink=S.h=S.rot=0;if(p$.travel==='dash'&&['nav','hill'].includes(S.surf?.key)){S.free=null;S.surf=h}else S.free={x:p.x,y:Math.min(p.y,floor()+8)};
     if(p$.travel==='jump'){mood('wow',500);S.surf=h;await jump(h,x)}else await reach(h,x,true);S.free=null;talk();nextTalk=R(...p$.gap);await wait(1.8)})}
   if((reason==='card'||reason==='day')&&!calm.matches&&who!=='shii'){const sel=reason==='card'?L.card:L.day,s=surfaces().find(q=>q.sel===sel),g=s&&gaps(s,obstacles());
    if(g&&g.length)return run(async()=>{const p=at();S.free={...p};S.sink=S.h=S.rot=0;await jump(s,clamp(p.x,g[0][0],g[0][1]));mood(reason==='card'&&who==='har'?'love':'happy',900);await wait(1)})}},
  /* Algo pasó en la app. Devuelve false si está apagado, para que la app muestre su propio aviso */
  event(name,{value='like',text=''}={}){status.textContent=text;
   if(name==='rate'){talk(value,value==='no'?'no':value);if(mode!=='Off'&&!calm.matches)run(async()=>{await settle();await RATE[value][who]();await wait(.8)});return mode!=='Off'}
   if(mode==='Off')return false;talk(name,name==='saved'?value:NEWS[name]);if(name==='saved'&&value==='love')hearts();return true},
  say(text,mood){status.textContent=text;return say(text,mood)},
  /* Pedirle una acción: walk, hide, lean, move, talk, nap, special */
  ask(a){if(!ACTIONS.includes(a)||mode==='Off')return;if(calm.matches){if(a==='talk')talk();return}lastTalk=clock;
   const f={walk:async()=>{await stroll();await stroll()},hide,lean,move,nap,special,talk:async()=>{talk();await(p$.acts.wave?wave():nod(1))}}[a];run(async()=>{await settle();await f()})},
  set(o){const was={who,mode};if(o.tone)tone=o.tone;if(o.mode)mode=o.mode;if(Object.hasOwn(CAST,o.who||'')){who=o.who;if(!o.mode&&mode==='Off')mode='Playful'}
   layer.style.display=mode==='Off'?'none':'';dress();keep();tok++;if(mode==='Off')return;if(was.mode==='Off'){Object.assign(S,{free:null,h:0,sink:0,rot:0,sq:0})}
   if(o.who){puff();talk('greet');if(!calm.matches)run(async()=>{await settle();S.sq=-.3;await land();if(who==='har')await wave();else if(who==='cafe')await hopUp(12,170);await wait(1.4)})}
   else{if(o.mode&&o.mode!==was.mode)talk(mode==='Quiet'?'quiet':'back','happy');life()}},
  get who(){return who},get mode(){return mode},get tone(){return tone},get reduced(){return calm.matches},
  portrait:(k=who,m=PERSONALITIES[k].rest)=>portrait(k,m,tone),
  destroy(){off.abort();cancelAnimationFrame(raf);tok++;jobs=[];layer.remove();status.remove()},
  state:S
 };
 dress();layer.style.display=mode==='Off'?'none':'';host.append(layer);S.surf=home();raf=requestAnimationFrame(t=>{last=t;frame(t)});
 calm.addEventListener('change',()=>{tok++;Object.assign(S,{free:null,h:0,sink:0,rot:0,sq:0,walk:0,sit:0});life()},on);setTimeout(()=>{if(!off.signal.aborted&&!tok)life()},300);
 return api;
}
export{CAST,MOODS,PERSONALITIES,sprite,portrait};
