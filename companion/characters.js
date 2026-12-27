/* ---- Personajes en pixel art. 1 píxel de dibujo = 2 px de pantalla, como la carita original.
   Origen = centro de los pies; y negativa hacia arriba. Cada fila es la mitad del ancho. ---- */
const PX=2,TONES={
 gris:{i:'#1d1f1e',k:'#3d403e',d:'#626664',h:'#8f9391',H:'#a6aaa8',m:'#a6aaa8',c:'#c2c6c4',l:'#dcdfdd',w:'#fbfcfb',E:'#1d1f1e',e:'#fbfcfb'},
 negro:{i:'#1d1f1e',k:'#1d1f1e',d:'#1d1f1e',h:'#1d1f1e',H:'#fbfcfb',m:'#1d1f1e',c:'#fbfcfb',l:'#fbfcfb',w:'#fbfcfb',E:'#1d1f1e',e:'#fbfcfb'}
};
const CAST={
 mogu:{name:'Classic',glide:true,peek:32,
  h:62,speed:36,hip:4,arm:[8,-9],eye:-11,squash:[2,25],ink:'E',
  body:{top:-15,rows:[7,7,7,7,8,8,8,8,8,8,8,6],fill:'w',right:'l'},
  hat:{top:-31,rows:[5,8,10,12,13,14,14,15,15,15,15,15,14,12],fill:'d'},
  dots:[['w',-10,-27,'.###./#####/#####/.###.'],['w',1,-30,'.####/#####/.###.'],['w',8,-25,'.###/####/####/.##.'],['w',-2,-23,'.##./####/.##.'],['w',-14,-22,'#./##/##/#.'],['h',-5,-30,'###'],['h',-9,-29,'##'],['h',-12,-27,'#/#'],['i',-13,-20,'#.#.#.#.#.#.#.#.#.#.#.#.#.'],['m',-10,-17,'####################'],['i',-11,-17,'#....................#'],['i',-10,-16,'###.#.#.#..#.#.#.###'],['l',-7,-16,'#.#.#.##.#.#.#']]},
 shii:{name:'Shiitake',waddle:true,heavy:true,peek:18,
  h:44,speed:24,hip:5,arm:[11,-7],eye:-10,squash:[2,16],ink:'E',
  body:{top:-13,rows:[9,10,10,11,11,11,11,11,10,8],fill:'w',right:'l'},
  hat:{top:-22,rows:[6,10,12,14,15,15,15,14],fill:'k'},
  dots:[['w',-7,-21,'...##....##.../.....#..#...../.############./.....#..#...../...##....##...'],['h',-12,-19,'#/#'],['m',-14,-16,'.#.##.#.##.#..#.##.#.##.#.'],['i',-12,-14,'########################'],['l',-10,-14,'.#.#.#.#.##.#.#.#.#.']]},
 har:{name:'Har',waddle:true,steam:true,peek:20,
  h:50,speed:30,hip:4,arm:[11,-7],eye:-9,squash:[2,14],ink:'E',
  body:{top:-17,rows:[3,6,8,9,10,11,11,12,12,12,12,12,11,10,8],fill:'w',right:'l'},
  folds:[['m',-3,-16,'..#/.#./.#./#..'],['m',1,-16,'#../.#./.#./..#'],['m',-7,-15,'..#/.#./#..'],['m',5,-15,'#../.#./..#'],['l',-7,-4,'##############']],
  hat:{x:-4,top:-20,art:['.ii..ii.','iwwiiwwi','.iwwwwi.']},
  dots:[['d',2,-24,'...##/.####/.###.'],['h',3,-23,'..#/.#.'],['i',1,-25,'....###/..##..#/.#....#/.#...#./.####../#......']]},
 cafe:{name:'Americano',jitter:true,splash:true,peek:22,
  h:62,speed:72,hip:4,arm:[8,-9],eye:-11,squash:[2,17],ink:'e',cheek:'d',fill:'k',
  body:{top:-22,rows:[10,10,10,10,10,10,9,9,9,9,9,9,8,8,8,8,8,7,7],fill:'k'},
  folds:[['m',-9,-20,'#####........#####/#####........#####/#####........#####/#####........#####'],['m',-3,-19,'######/######/######/######'],
   ['l',-9,-20,'####.........####./####.........####./####.........####.'],['l',-3,-19,'#####/#####/#####'],
   ['w',-9,-20,'####.........####./##...........##../#............#...'],['w',-3,-19,'#####/##.../#....']],
  hat:{top:-25,rows:[9,11,11],fill:'w'},
  dots:[['i',2,-31,'..#####/.#....#/#..###./#.#..../#.#..../#.#..../#.#....'],['w',2,-31,'......./..####./.##..../.#...../.#...../.#...../.#.....']]}
};
const EYE={dot:'##/##',big:'##/##/##',half:'###/.##',halfR:'###/##.',blink:'.../###',up:'.#./#.#',down:'#.#/.#.',heart:'.#.#./#####/.###./..#..',gt:'#../.#./#..',lt:'..#/.#./..#',spin:'#.#/.#./#.#'};
const MOUTH={smile:'#..#/.##.',smirk:'...#/###.',flat:'..../####',o:'.##./.##.',grin:'####/.##.',chew:'..../.##.',frown:'.##./#..#'};
const MOODS={idle:['dot','dot','smile'],happy:['up','up','smile'],like:['up','up','grin'],love:['heart','heart','grin'],okay:['dot','dot','flat'],no:['gt','lt','frown'],wow:['big','big','o'],think:['dot','dot','flat'],wink:['dot','up','smile'],sleep:['down','down','flat'],munch:['up','up','chew'],serene:['half','halfR','smile'],stern:['half','halfR','flat'],wired:['big','big','smirk'],sly:['half','big','smirk'],dizzy:['spin','spin','chew']};
/* Efectos: corazón y z son los de los dibujos originales */
const BITS={heart:'.##.##../#..#..#./#.....#./.#...#../..#.#.../...#....',z:'####/..#./.#../####',steam:'.###./#ooo#/#ooo#/.###.',crumb:'#',spore:'##/##',note:'..##/..#./..#./###./##..'};
const N=72,OX=36,OY=52;
/* Arma el personaje en una cuadrícula y devuelve filas ya acomodadas, sin girar ni suavizar píxeles */
function sprite(k,o={}){
 const c=CAST[k],B=new Array(N*N),turn=o.turn||0,drop=o.drop||0;
 const put=(b,x,y,v)=>{b[(y+OY)*N+x+OX]=v},get=(b,x,y)=>b[(y+OY)*N+x+OX];
 const grid=(b,g,x,y,v,on)=>g.split('/').forEach((r,j)=>[...r].forEach((q,i)=>{if(q==='#'&&(!on||on(get(b,x+i,y+j))))put(b,x+i,y+j,v)}));
 const shape=(b,s,dy=0,dx=0)=>s.art?s.art.forEach((r,j)=>[...r].forEach((v,i)=>{if(v!=='.')put(b,s.x+i+dx,s.top+j+dy,v)})):s.rows.forEach((w,j)=>{const up=s.rows[j-1]||0,dn=s.rows[j+1]||0;for(let x=-w;x<w;x++){const q=x<0?-x:x+1;put(b,x+dx,s.top+j+dy,q===w||q>up||q>dn?'i':s.right&&x>w-4?s.right:s.fill)}});
 /* piernas y brazos */
 {const L=o.legs||[[0,0],[0,0]];L.forEach(([dx,up],i)=>{const h=i?c.hip-1:-c.hip,x=h+dx,y=-1-up+(o.dangle||0);for(let q=y-1;q>=-5+drop-(o.dangle?3:0)&&q>y-5;q--)put(B,h+Math.round(dx*(q<y-1?.4:1)),q,'i');grid(B,'###',x-1+Math.sign(turn)*(o.legs?1:0),y,'i')});
  (o.arms||[0,0]).forEach((p,i)=>{const s=i?1:-1,X=i?c.arm[0]:-c.arm[0]-1,Y=c.arm[1]+drop;[[[0,0],[1,1],[1,2],[2,3]],[[0,0],[1,-1],[2,-2],[2,-3],[3,-4]],[[0,0],[1,0],[2,-1],[3,-2],[4,-2]],[[0,0],[1,0],[2,1],[3,1]]][p].forEach(([x,y])=>put(B,X+s*x,Y+y,'i'))})}
 shape(B,c.body,drop);(c.folds||[]).forEach(([v,x,y,g])=>grid(B,g,x,y+drop,v,q=>q&&q!=='i'));
 /* sombrero primero; la cara va al final, sobre lo que quedó libre */
 const hx=o.hat||0;if(c.hat){shape(B,c.hat,drop,hx);c.dots.forEach(([v,x,y,g])=>grid(B,g,x+hx,y+drop,v))}if(k==='har')grid(B,'####',-2,-17+drop,'w');
 let[a,b,m]=MOODS[o.mood]||MOODS.idle;const lids=['dot','big','half','halfR'];if(o.blink){if(lids.includes(a))a='blink';if(lids.includes(b))b='blink'}if(o.mood==='munch'&&o.tick)m='o';
 const free=(x,y)=>{const v=get(B,x,y);return c.fill?v===c.fill:v==='w'||v==='l'},tall=e=>e==='heart'||e==='big'?1:0;
 const place=(t,ly)=>{const fy=c.eye+drop+ly,P=[],add=(g,x,y)=>g.split('/').forEach((q,j)=>[...q].forEach((v,i)=>{if(v==='#')P.push([x+i+t,y+j])}));
  add(EYE[a],a==='heart'||EYE[a].indexOf('/')===3?-6:-5,fy-tall(a));add(EYE[b],b==='heart'?1:3,fy-tall(b));add(MOUTH[m],-2,fy+3);return P};
 /* gira y mira hasta donde la cara cabe entera, con un píxel de aire alrededor */
 const fits=P=>P.every(([x,y])=>free(x,y)&&free(x-1,y)&&free(x+1,y)&&free(x,y-1)&&free(x,y+1));
 const sg=Math.sign(turn),tries=[];for(let t=Math.abs(turn);t>=0;t--)for(const l of o.ly?[o.ly,0]:[0])tries.push([t*sg,l]);
 let pick=tries.find(([t,l])=>fits(place(t,l)));if(!pick){pick=[0,0];sprite.misfit=[k,o]}
 const F=place(...pick);if(!['no','think','okay','stern','sly'].includes(o.mood))for(const x of[-7,5]){const X=x+pick[0],Y=c.eye+drop+pick[1]+3;if(free(X,Y)&&free(X+1,Y))grid(B,'##',X,Y,c.cheek||'c')}
 F.forEach(([x,y])=>put(B,x,y,c.ink));
 /* filas: aplastar quita filas, estirar las repite, inclinar las corre de lado */
 const rows=[],sq=o.sq||0,cut=drop>0?[c.squash[1]-drop]:[c.squash[0],c.squash[1]-drop],top=Math.min(...F.map(p=>p[1]))-1,low=Math.max(...F.map(p=>p[1]))+1;for(let y=OY-1+N-OY-OY;y>=-OY;y--){const r=-y,i=cut.indexOf(r);if(i>=0&&i<-sq)continue;const row=B.slice((y+OY)*N,(y+OY+1)*N);if(y===top)rows.top=rows.length;if(y===low)rows.low=rows.length;rows.push(row);if(i>=0&&i<sq)rows.push(row)}
 return rows; // de abajo hacia arriba
}
/* Al inclinarse, las filas de la cara se corren todas juntas para que no se deforme */
function shift(rows,j,lean,hang){const q=j>=rows.low&&j<=rows.top?(rows.low+rows.top)/2:j;return Math.round((q-19-hang)*lean)}
function paint(cv,rows,{lean=0,hang=0,ox=OX,skip=0,tone='gris'}={}){const g=cv.getContext('2d'),T=TONES[tone];g.clearRect(0,0,cv.width,cv.height);
 for(let j=skip;j<rows.length;j++){const y=cv.height-1-j+skip,dx=lean?shift(rows,j,lean,hang):0;rows[j].forEach((v,x)=>{if(v){g.fillStyle=T[v];g.fillRect(x-OX+ox+dx,y,1,1)}})}}
/* Imágenes fijas (PNG en data URL) para el selector, las opciones de calificar y los efectos */
const cache={};
function portrait(k,mood='idle',tone='gris'){const id=k+mood+tone;if(!cache[id]){const cv=document.createElement('canvas');cv.width=36;cv.height=32;paint(cv,sprite(k,{mood}),{ox:18,skip:19,tone});cache[id]=cv.toDataURL()}return cache[id]}
function bitImage(n,tone='gris'){const id='b'+n+tone;if(!cache[id]){const g=BITS[n].split('/'),T=TONES[tone],cv=document.createElement('canvas');cv.width=g[0].length;cv.height=g.length;const q=cv.getContext('2d');g.forEach((r,y)=>[...r].forEach((v,x)=>{if(v!=='.'){q.fillStyle=v==='o'?T.w:n==='steam'?T.m:n==='spore'?T.H:T.i;q.fillRect(x,y,1,1)}}));cache[id]=cv.toDataURL()}return cache[id]}
export{PX,TONES,CAST,MOODS,sprite,shift,paint,portrait,bitImage};
