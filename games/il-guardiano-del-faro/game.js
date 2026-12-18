'use strict';
const W=420,H=650,TAU=Math.PI*2,L={x:45,y:488},HALF=.29;let DURATION=120;
const canvas=document.getElementById('canvas'),ctx=canvas.getContext('2d'),el=id=>document.getElementById(id);
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),norm=a=>Math.atan2(Math.sin(a),Math.cos(a)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
let state='menu',time=0,last=0,beam=-.65,target=beam,ships=[],monsters=[],particles=[],next=0,saved=0,lost=0,events=0,message='',messageT=0,weather='brezza',high=0,held=false,stats={reef:0,debris:0,monster:0,rescues:0,discoveries:0};
let seed=1905; function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
const rocks=[{x:171,y:142,r:19},{x:280,y:236,r:23},{x:111,y:326,r:19},{x:322,y:407,r:21},{x:202,y:512,r:27},{x:355,y:80,r:13},{x:265,y:590,r:14},{x:240,y:350,r:15,sub:true},{x:128,y:565,r:12,sub:true},{x:330,y:155,r:12,sub:true},{x:382,y:490,r:13,drift:true,start:36,end:73},{x:393,y:486,r:14,drift:true,start:76,end:120}].map((r,i)=>({...r,id:i,ox:r.x,oy:r.y,polys:[],seen:0,memory:0,exposure:0,active:!r.drift,dx:0,dy:0}));
const basePlan=[
 [0,177,-35,165,686,'vapore'],
 [4,450,135,-30,333,'vela'],
 [10,450,526,100,-36,'vapore'],
 [17,251,-31,363,685,'vela'],
 [23,115,685,337,-30,'vapore'],
 [30,448,234,-25,92,'vapore'],
 [37,450,604,125,-29,'vela'],
 [43,333,-35,190,685,'vapore'],
 [49,448,125,70,688,'vela'],
 [55,101,-30,450,600,'vapore'],
 [61,450,382,95,-30,'vela'],
 [67,330,685,145,-30,'vapore'],
 [73,450,80,92,685,'vela'],
 [78,130,685,450,145,'vapore'],
 [83,450,555,105,-30,'vela'],
 [87,450,240,75,-30,'vapore'],
 [88,230,-32,335,685,'vapore'],
 [90,450,670,85,80,'vela'],
 [95,90,-32,450,245,'vapore'],
 [103,450,365,75,-30,'vapore']
];
const baseSpawns=[{t:14,x:395,y:300},{t:33,x:220,y:16},{t:51,x:388,y:555},{t:67,x:75,y:230},{t:81,x:410,y:220},{t:95,x:352,y:630}];
const baseGusts=[{t:22,d:8,x:-6,y:3},{t:39,d:9,x:6,y:2},{t:57,d:10,x:-8,y:-3},{t:73,d:9,x:7,y:-4},{t:87,d:10,x:-9,y:4},{t:99,d:18,x:8,y:5}];
// Ten curated watches. The first five preserve existing scores and rules.
const watches=[
 {name:'La prima guardia',subtitle:'Mare calmo · scogli emersi',brief:'Otto navi. Avvistale in anticipo e illumina gli scogli sulla loro rotta.',duration:76,goal:6,ids:[0,1,3,4,5,7,9,10],gap:7,reefs:[0,1,2,3,4,5],wind:[],creatures:[],dark:0,help:'Tocca o trascina: tieni il fascio sugli scogli fino al cerchio dorato.'},
 {name:'Vento di levante',subtitle:'Raffiche · velieri alla deriva',brief:'Il vento cambia direzione. Anticipa le deviazioni soprattutto dei velieri.',duration:87,goal:8,ids:[1,3,0,6,8,2,10,12,14,17],gap:6.5,reefs:[0,1,2,3,4,5,6],wind:[{t:14,d:12,x:-10,y:4},{t:33,d:13,x:10,y:-5},{t:53,d:12,x:-12,y:4}],creatures:[],dark:.055,help:'La freccia sotto la bussola mostra la direzione del vento.'},
 {name:'Le secche',subtitle:'Scogli sommersi · notte più scura',brief:'La schiuma rivela scogli appena sotto la superficie. Tienili nella luce un istante in più.',duration:96,goal:10,ids:[0,2,3,4,6,7,8,10,11,12,13,16],gap:6,reefs:[0,1,2,3,4,5,6,7,8,9],wind:[{t:43,d:10,x:6,y:3}],creatures:[],dark:.16,help:'La schiuma indica le secche: illuminale finché compare il cerchio dorato.'},
 {name:'Abissi',subtitle:'Creature · segnali di soccorso',brief:'Qualcosa segue le navi. Interrompi gli attacchi, soprattutto quando vedi un SOS.',duration:106,goal:11,ids:[0,1,2,3,4,5,6,7,8,9,10,11,13,14],gap:6,reefs:[0,1,2,3,4,5,6],wind:[{t:37,d:8,x:-6,y:3},{t:67,d:9,x:6,y:-3}],creatures:[{t:13,x:395,y:300},{t:31,x:220,y:16},{t:48,x:388,y:555},{t:66,x:75,y:230},{t:83,x:410,y:220}],dark:.21,help:'Tieni le creature dentro il fascio. Se una nave lampeggia SOS, intervieni.'},
 {name:'La mareggiata',subtitle:'Bufera · detriti · traffico intenso',brief:'Venti imbarcazioni, correnti, scogli e creature. Scegli rapidamente chi proteggere.',duration:120,goal:16,ids:null,reefs:[0,1,2,3,4,5,6,7,8,9,10,11],wind:baseGusts,creatures:baseSpawns,dark:.19,storm:true,help:'Illumina gli ostacoli in anticipo. Salva gli equipaggi prima della bufera.'},
 {name:'Incroci nella notte',subtitle:'Rotte incrociate · traffico in ondate',brief:'Le navi arrivano da direzioni opposte, a coppie ravvicinate. Cerca i pericoli che minacciano più equipaggi insieme.',duration:112,goal:15,ids:[0,7,1,6,2,12,4,8,3,11,5,14,9,16,10,17,13,19],arrivals:[0,2,9,11,20,22,32,34,44,46,56,58,68,70,80,82,91,93],reefs:[0,1,2,3,4,5,6,7,9],wind:[{t:24,d:9,x:8,y:-3},{t:62,d:12,x:-8,y:4}],creatures:[],dark:.10,help:'Una sola illuminazione può avvisare più equipaggi vicini.'},
 {name:'La nebbia del mattino',subtitle:'Banchi di nebbia · secche',brief:'La foschia passa sulla superficie senza nascondere completamente i pericoli. Segui la schiuma e le rotte prima che le navi raggiungano le secche.',duration:115,goal:14,ids:[0,3,1,7,2,4,6,8,11,9,12,5,10,14,16,17,19],gap:5.7,reefs:[0,1,2,3,4,6,7,8,9],wind:[{t:18,d:12,x:-7,y:-4},{t:56,d:15,x:8,y:4}],creatures:[],dark:.17,fog:true,help:'Nella foschia le schiume restano visibili. Anticipa le rotte.'},
 {name:'Il convoglio',subtitle:'Velieri · vento teso · relitti',brief:'Un convoglio di velieri attraversa un tratto disseminato di relitti. Le raffiche spostano interi gruppi di imbarcazioni: proteggi la rotta, non la singola nave.',duration:123,goal:16,ids:[1,6,8,3,12,14,17,0,2,7,10,6,8,14,4,13,12,16,17,19],arrivals:[0,3,6,16,19,22,32,36,39,49,52,55,66,69,72,82,85,88,97,100],reefs:[0,1,2,3,4,5,6,7,8,10,11],wind:[{t:9,d:16,x:-11,y:5},{t:32,d:18,x:11,y:-5},{t:61,d:17,x:-12,y:5},{t:88,d:17,x:10,y:-6}],creatures:[],dark:.13,help:'Segui la rotta effettiva dei velieri: il vento può farli deviare.'},
 {name:'La caccia degli abissi',subtitle:'Creature persistenti · notte profonda',brief:'Le creature tornano prima, inseguono le navi più a lungo e possono minacciare due equipaggi contemporaneamente. Intervieni prima che l’attacco inizi.',duration:124,goal:15,ids:[2,0,6,1,8,4,10,7,12,3,14,9,11,17,5,16,13,19],gap:5.6,reefs:[0,1,2,3,4,5,6,7,9],wind:[{t:35,d:10,x:7,y:-4},{t:75,d:12,x:-7,y:4}],creatures:[{t:11,x:395,y:300},{t:24,x:220,y:16},{t:38,x:388,y:555},{t:50,x:75,y:230},{t:64,x:410,y:220},{t:76,x:352,y:630},{t:91,x:405,y:430}],dark:.23,creatureSpeed:1.07,retreatFactor:.77,creatureLife:5,help:'Respingi le creature prima dell’SOS. Possono tornare più presto.'},
 {name:'L’ultima luce',subtitle:'Tempesta · vento · secche · creature',brief:'La grande tempesta oscura la costa. Navi da ogni direzione, relitti, correnti e presenze marine: ogni secondo di luce è una scelta.',duration:130,goal:17,ids:[0,1,2,7,6,3,4,8,5,12,10,9,14,11,16,13,17,15,18,19,6,12],arrivals:[0,3,9,15,19,24,30,34,40,44,49,54,59,64,69,74,79,84,89,94,99,104],reefs:[0,1,2,3,4,5,6,7,8,9,10,11],wind:[{t:17,d:12,x:-9,y:4},{t:34,d:12,x:10,y:-4},{t:53,d:13,x:-10,y:-3},{t:70,d:12,x:10,y:5},{t:88,d:12,x:-11,y:4},{t:106,d:18,x:9,y:-6}],creatures:[{t:18,x:395,y:300},{t:37,x:220,y:16},{t:55,x:388,y:555},{t:72,x:75,y:230},{t:89,x:410,y:220},{t:105,x:352,y:630}],dark:.20,storm:true,stormStart:52,stormEnd:133,help:'Proteggi i passaggi in anticipo. Dai la precedenza ai pericoli imminenti.'}

];
let watchIndex=0,watch=watches[0],plan=basePlan,spawns=baseSpawns,gusts=baseGusts;
// Release saves are independent from the unlocked playtest campaign.
const PROGRESS_KEY='small-hours:guardiano-del-faro:campaign-v1';
function normaliseProgress(raw){
 const best={};
 for(let i=0;i<watches.length;i++){
  const n=raw?.best?.[i],total=watches[i].ids?.length??basePlan.length;
  if(Number.isFinite(n))best[i]=clamp(Math.floor(n),0,total)
 }
 let completed=0;while(completed<watches.length&&(best[completed]??-1)>=watches[completed].goal)completed++;
 return {schema:1,unlocked:Math.min(completed,watches.length-1),highestUnlockedLevel:Math.min(completed+1,watches.length),highestCompletedLevel:completed,campaignComplete:completed===watches.length,best}
}
function readProgress(){try{return normaliseProgress(JSON.parse(localStorage.getItem(PROGRESS_KEY)||'null'))}catch{return normaliseProgress(null)}}
let progress=readProgress();
function persist(){
 const stored=readProgress(),best={...stored.best};
 for(const [i,n] of Object.entries(progress.best))best[i]=Math.max(best[i]??0,n);
 progress=normaliseProgress({best});
 try{localStorage.setItem(PROGRESS_KEY,JSON.stringify(progress))}catch{}
}
function accessibleWatch(index){return Number.isInteger(index)&&index>=0&&index<watches.length&&index<=progress.unlocked}
function selectWatch(index){
 watchIndex=clamp(index,0,watches.length-1);watch=watches[watchIndex];DURATION=watch.duration;
 plan=watch.ids?watch.ids.map((id,i)=>[watch.arrivals?.[i]??i*watch.gap,...basePlan[id].slice(1)]):basePlan.map(a=>[...a]);
 gusts=watch.wind;spawns=watch.creatures;
 for(const r of rocks){r.enabled=watch.reefs.includes(r.id);r.active=r.enabled&&!r.drift;r.x=r.ox;r.y=r.oy;r.memory=r.exposure=r.seen=0;}
 el('total').textContent='/ '+plan.length;el('watchname').textContent='SMALL HOURS · GUARDIA '+(watchIndex+1);
}
function menu(){
 persist();
 state='menu';time=0;last=0;ships=[];monsters=[];particles=[];next=saved=lost=0;beam=target=-.65;
 selectWatch(progress.unlocked);sync();
 el('overlay').classList.remove('hidden');
 el('panel').innerHTML='<div class="eyebrow">COSTA LIGURE · 1905</div><h1>Il guardiano del faro</h1><p class="campaignintro">Dieci turni di guardia. Salva le navi per sbloccare la notte successiva.</p><div class="watchlist">'+watches.map((w,i)=>{
 const locked=!accessibleWatch(i),best=progress.best[i];return '<button class="watch '+(locked?'locked':'')+'" id="watch'+i+'" '+(locked?'disabled':'')+'><span class="watchnum">'+String(i+1).padStart(2,'0')+'</span><span class="watchinfo"><b>'+w.name+'</b><small>'+w.subtitle+'</small></span><span class="watchstatus">'+(locked?'🔒':best>=w.goal?'✓ '+best+'/'+(w.ids?w.ids.length:20):'Gioca')+'</span></button>'
 }).join('')+'</div><div class="subtle campaignfooter">Campagna · v1.0</div>';
 watches.forEach((w,i)=>{if(accessibleWatch(i))el('watch'+i).onclick=()=>briefing(i)})
}
function briefing(index){
 if(!accessibleWatch(index))return;
 selectWatch(index);state='menu';time=0;last=0;ships=[];monsters=[];particles=[];saved=lost=0;sync();
 el('panel').innerHTML='<div class="eyebrow">GUARDIA '+(index+1)+' · COSTA LIGURE</div><h1>'+watch.name+'</h1><p>'+watch.brief+'</p><div class="briefmeta"><span>'+Math.floor(DURATION/60)+':'+String(DURATION%60).padStart(2,'0')+'</span><span>Salva almeno '+watch.goal+' / '+plan.length+'</span></div><p class="briefhint">'+watch.help+'</p><button class="primary" id="startwatch">Inizia la guardia</button><button class="secondary" id="backmenu">Tutte le guardie</button>';
 el('startwatch').onclick=()=>reset(index);el('backmenu').onclick=menu
}
function windAt(t){let x=-1.3,y=.8,warning=null,active=null;for(const g of gusts){if(t>=g.t-3&&t<g.t)warning=g;if(t>=g.t&&t<g.t+g.d){active=g;let f=Math.min(1,(t-g.t)/1.8,(g.t+g.d-t)/1.8);x+=g.x*f;y+=g.y*f}}return{x,y,warning,active}}
function stormAt(t){return watch.storm?clamp((t-(watch.stormStart??83))/12,0,1)*clamp(((watch.stormEnd??121)-t)/3,0,1):0}
function fogAt(t){return watch.fog? .35+.65*Math.sin(t*.035+.6)**2:0}
function dir(w){return (w.y<0?'S':'N')+(w.x<0?'E':'O')}
const coast=[[0,0],[34,0],[45,17],[24,45],[36,74],[18,96],[27,123],[9,154],[0,166],[0,402],[23,421],[39,430],[56,449],[72,466],[62,490],[73,510],[48,542],[34,567],[24,607],[39,650],[0,650]];
function inside(p){return Math.abs(norm(angle(L,p)-beam))<HALF && dist(L,p)<800}
function notify(text,secs=4){message=text;messageT=secs;el('hint').textContent=text;el('hint').style.opacity=1}
const staticCanvas=document.createElement('canvas');staticCanvas.width=W*2;staticCanvas.height=H*2;const bg=staticCanvas.getContext('2d');bg.scale(2,2);
function polygon(g,pts){g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);g.closePath()}
let seaArt=null,landArt=null,gradeCache=null,moodCache=null;
const art={};
function loadArt(key,src){
 if(typeof Image==='undefined')return;
 const img=new Image();img.onload=()=>{
  const warm=document.createElement('canvas');warm.width=img.naturalWidth;warm.height=img.naturalHeight;
  const g=warm.getContext('2d');g.filter='brightness(1.35) sepia(.34) saturate(1.08)';g.drawImage(img,0,0);
  art[key]={base:img,lit:warm};
 };img.src=src;
}
function paintSprite(key,w,h,lit,opacity=1,rotation=0,ox=0,oy=0){
 const item=art[key];if(!item)return false;const img=lit?item.lit:item.base;
 ctx.save();ctx.translate(ox,oy);ctx.rotate(rotation);ctx.globalAlpha*=opacity;
 ctx.shadowColor='#061321b0';ctx.shadowBlur=2.3;ctx.shadowOffsetY=1.5;
 ctx.drawImage(img,-w/2,-h/2,w,h);ctx.restore();return true
}
function shorePath(){
 const out=[];for(let i=0;i<coast.length;i++){const a=coast[i],b=coast[(i+1)%coast.length];out.push(a);if(i===0||i===coast.length-2||i===coast.length-1||(a[0]===0&&b[0]===0))continue;
 const len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(2,Math.floor(len/4));for(let j=1;j<n;j++){const f=j/n,noise=Math.sin(i*17+j*4.2)*2.8+Math.cos(i*11+j*2.7)*1.7;out.push([a[0]+(b[0]-a[0])*f+noise,a[1]+(b[1]-a[1])*f])}}
 return out
}
const painterlyCoast=shorePath();
// The filled land polygon closes along the edge of the map, but the surf
// must never stroke those artificial closure segments.
function visibleShore(g){
 g.beginPath();let drawing=false;
 for(let i=0;i<painterlyCoast.length-1;i++){
  const a=painterlyCoast[i],b=painterlyCoast[i+1];
  if((a[0]<=0&&b[0]<=0)||(a[1]<=0&&b[1]<=0)||(a[1]>=H&&b[1]>=H)){drawing=false;continue}
  if(!drawing)g.moveTo(a[0],a[1]);
  g.lineTo(b[0],b[1]);drawing=true;
 }
}


function makeBg(){
 gradeCache=null;moodCache=null;
 const prevSeed=seed;seed=771;const g=bg,sea=g.createLinearGradient(0,0,W,H);sea.addColorStop(0,'#2d4d5c');sea.addColorStop(.42,'#263f4c');sea.addColorStop(1,'#132b38');g.fillStyle=sea;g.fillRect(0,0,W,H);if(seaArt){g.globalAlpha=.77;g.drawImage(seaArt,0,0,W,H);g.globalAlpha=1}
 const moon=g.createRadialGradient(330,30,10,310,150,300);moon.addColorStop(0,'#9bafaa44');moon.addColorStop(1,'#708e8a00');g.fillStyle=moon;g.fillRect(0,0,W,H);
 for(let i=0;i<3800;i++){let x=rnd()*W,y=rnd()*H;g.strokeStyle=rnd()>.5?'rgba(152,188,183,.07)':'rgba(2,18,31,.10)';g.lineWidth=.4+rnd();g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+3,y-1,x+4+rnd()*14,y);g.stroke()}
 // The shore: layered slate cliffs, scrub, silver surf and a keeper's path.
 g.save();
 visibleShore(g);g.lineJoin='round';g.lineCap='round';g.lineWidth=25;g.strokeStyle='#7fa99b13';g.stroke();g.lineWidth=16;g.strokeStyle='#86bac82a';g.stroke();g.lineWidth=9;g.strokeStyle='#b9d1c48f';g.stroke();g.lineWidth=5;g.strokeStyle='#182a2e';g.stroke();
 const land=g.createLinearGradient(0,0,90,20);land.addColorStop(0,'#1d292f');land.addColorStop(.52,'#465149');land.addColorStop(1,'#716c56');g.fillStyle=land;polygon(g,painterlyCoast);g.fill();
 polygon(g,painterlyCoast);g.clip();
 if(landArt){g.save();for(let i=0;i<6;i++){g.save();g.translate(0,i*117);if(i%2){g.translate(125,0);g.scale(-1,1)}g.drawImage(landArt,0,0,125,120);g.restore()}g.restore();g.fillStyle='#12253133';g.fillRect(0,0,100,H)}else{
 for(let i=0;i<2300;i++){let x=rnd()*100,y=rnd()*H,sz=1+rnd()*5;g.fillStyle=['#202e30','#34433a','#424d3b','#746e57','#59645a','#81907a'][i%6];g.globalAlpha=.22+rnd()*.42;g.beginPath();g.ellipse(x,y,sz,sz*.48,rnd()*TAU,0,TAU);g.fill()}
 g.globalAlpha=1;
 for(let i=0;i<120;i++){let x=rnd()*67,y=rnd()*H,h=2+rnd()*7;g.fillStyle='#13242b';g.beginPath();g.ellipse(x+2,y+3,h*.95,h*.8,.5,0,TAU);g.fill();g.fillStyle=['#2e443c','#425547','#52634e'][i%3];g.beginPath();g.ellipse(x,y,h*.82,h*.65,-.4,0,TAU);g.fill();g.fillStyle='#7b8062';g.globalAlpha=.4;g.beginPath();g.ellipse(x-1,y-1,h*.4,h*.3,0,0,TAU);g.fill();g.globalAlpha=1}
 // Cliff facets along the water
 for(let i=0;i<coast.length-2;i++){let p=coast[i],q=coast[i+1];for(let j=0;j<5;j++){let f=j/5,x=p[0]+(q[0]-p[0])*f,y=p[1]+(q[1]-p[1])*f;g.fillStyle=['#9d9680','#3d4846','#686b5c'][j%3];polygon(g,[[x,y],[x-3-rnd()*8,y+7],[x-9-rnd()*7,y-3]]);g.fill()}}
 }
 g.strokeStyle='#b8a47a40';g.lineWidth=2;g.beginPath();g.moveTo(6,560);g.bezierCurveTo(22,545,9,518,23,506);g.lineTo(45,488);g.stroke();
 g.restore();
 g.save();g.lineWidth=1.5;g.strokeStyle='#d2e3d2a0';for(let i=1;i<painterlyCoast.length-2;i+=3){let p=painterlyCoast[i],q=painterlyCoast[i+1];if(p[0]<4||q[0]<4)continue;g.beginPath();g.moveTo(p[0]+3,p[1]);g.quadraticCurveTo((p[0]+q[0])/2+5,(p[1]+q[1])/2,q[0]+3,q[1]);g.stroke()}g.restore();
 for(const r of rocks){r.polys=[];for(let j=0;j<4;j++){let a=j*2.2,rr=r.r*(j===0?.73:.45),cx=r.x+(j===0?0:Math.cos(a)*r.r*.55),cy=r.y+(j===0?0:Math.sin(a)*r.r*.55);let pts=[];for(let k=0;k<8;k++){let th=k*TAU/8,rad=rr*(.75+rnd()*.3);pts.push([cx+Math.cos(th)*rad,cy+Math.sin(th)*rad*.77])}r.polys.push(pts)}}
 seed=prevSeed;
}
makeBg();
if(typeof Image!=='undefined'){const img=new Image();img.onload=()=>{seaArt=img;makeBg()};img.src='nocturne.jpg';const land=new Image();land.onload=()=>{landArt=land;makeBg()};land.src='coast.jpg';for(const key of ['sail','steam','reef','monster','debris','lighthouse'])loadArt(key,'art/'+key+'.webp')}
function reset(index=watchIndex){
 if(!accessibleWatch(index))return;
 selectWatch(index);
 state='running';time=0;last=0;beam=target=-.65;ships=[];monsters=[];particles=[];next=saved=lost=events=0;seed=1905;weather='brezza';rocks.forEach(r=>{r.seen=0;r.memory=0;r.exposure=0;r.active=r.enabled&&!r.drift;r.x=r.ox;r.y=r.oy;r.dx=r.dy=0});stats={reef:0,debris:0,monster:0,rescues:0,discoveries:0};held=false;
 el('overlay').classList.add('hidden');el('pause').textContent='Ⅱ';notify(watch.help,6);sync()
}
menu();
function pause(){
 if(state==='running'){state='paused';el('overlay').classList.remove('hidden');el('panel').innerHTML='<div class="eyebrow">TURNO DI GUARDIA</div><h1>La notte attende</h1><button class="primary" id="resume">Riprendi</button><button class="secondary" id="restart">Ricomincia</button><button class="secondary" id="backcampaign">Tutte le guardie</button>';el('resume').onclick=()=>{state='running';last=0;el('overlay').classList.add('hidden')};el('restart').onclick=()=>reset();el('backcampaign').onclick=menu}
}
el('pause').onclick=pause;document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
function point(e){let b=canvas.getBoundingClientRect(),s=Math.min(b.width/W,b.height/H);let x=(e.clientX-b.left-(b.width-W*s)/2)/s,y=(e.clientY-b.top-(b.height-H*s)/2)/s;return{x,y}}
function aim(e){const p=point(e);target=angle(L,p)}
canvas.addEventListener('pointerdown',e=>{if(state!=='running')return;held=true;canvas.setPointerCapture(e.pointerId);aim(e)});
canvas.addEventListener('pointermove',e=>{if(held&&state==='running')aim(e)});
canvas.addEventListener('pointerup',()=>held=false);canvas.addEventListener('pointercancel',()=>held=false);
window.addEventListener('keydown',e=>{if(state==='running'&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();target+=e.key==='ArrowLeft'?-.20:.20}if(e.key==='Escape')pause()});
function spawn(a,i){
 const [t,x,y,gx,gy,type]=a;let s={id:i,x,y,goal:{x:gx,y:gy},type,heading:Math.atan2(gy-y,gx-x),speed:type==='vela'?35:40.5,known:new Set,avoid:null,alert:0,trail:[],damage:0,distress:0,slow:0};ships.push(s);
 if(i===0)notify(watch.help,5)
}
function collisionLine(p,theta,r){const dx=r.x-p.x,dy=r.y-p.y;return{along:dx*Math.cos(theta)+dy*Math.sin(theta),side:dx*(-Math.sin(theta))+dy*Math.cos(theta)}}
function steer(s,dt){
 const goal=angle(s,s.goal);let desired=goal;let threat=null,along=9999;
 for(const r of rocks){if(r.active&&r.memory>0&&dist(s,r)<185&&!s.known.has(r.id)){s.known.add(r.id);s.alert=2;particles.push({x:r.x,y:r.y,t:1,kind:'ring'})}}
 // A known hazard remains known to this crew; detours start well before the reef.
 if(s.avoid){
 const r=rocks[s.avoid.id],q=collisionLine(s,goal,r);if(r.drift){s.avoid.x+=r.dx;s.avoid.y+=r.dy}
 if(!r.active||(dist(s,r)>r.r+35 && (q.along<0||Math.abs(q.side)>r.r+25)))s.avoid=null;
 }
 if(!s.avoid){
 for(const r of rocks){if(!r.active||!s.known.has(r.id))continue;let q=collisionLine(s,goal,r);if(q.along>0&&q.along<(r.sub||r.drift?190:155)&&Math.abs(q.side)<r.r+(r.sub||r.drift?38:29)&&q.along<along){threat=r;along=q.along}}
 if(threat){
 const dx=-Math.sin(goal),dy=Math.cos(goal),side=collisionLine(s,goal,threat).side>0?-1:1;
 let candidates=[side,-side].map(sign=>({x:threat.x+dx*sign*(threat.r+39),y:threat.y+dy*sign*(threat.r+39)}));
 function cost(p){let c=dist(s,p)+dist(p,s.goal);if(p.x<76||p.x>W-7||p.y<7||p.y>H-7)c+=300;for(const r of rocks){if(!r.active||r===threat||!s.known.has(r.id))continue;let q=collisionLine(s,angle(s,p),r);if(q.along>0&&q.along<dist(s,p)&&Math.abs(q.side)<r.r+17)c+=100}return c}
 candidates.sort((a,b)=>cost(a)-cost(b));s.avoid={id:threat.id,...candidates[0],passed:false};
 }}
 if(s.avoid){const r=rocks[s.avoid.id];if(dist(s,s.avoid)<15)s.avoid.passed=true;
 if(!s.avoid.passed)desired=angle(s,s.avoid);else{let q=collisionLine(s,goal,r);if(q.along>0&&Math.abs(q.side)<r.r+24){let away=angle(r,s);desired=away+norm(goal-away)*.48}else{s.avoid=null;desired=goal}}}
 const w=windAt(time),factor=s.type==='vela'?1+stormAt(time)*.25:.16;
 // Ships give way autonomously, with more time to react if they can see one another in the light.
 let yieldFactor=1;
 if(!s.avoid&&s.distress<=0){for(const other of ships){if(other===s||other.done||s.id<other.id)continue;const d=dist(s,other);if(d>(inside(s)||inside(other)?90:55))continue;
 const rx=other.x-s.x,ry=other.y-s.y,vx=(other.vx??Math.cos(other.heading)*other.speed)-(s.vx??Math.cos(s.heading)*s.speed),vy=(other.vy??Math.sin(other.heading)*other.speed)-(s.vy??Math.sin(s.heading)*s.speed);
 const t=-(rx*vx+ry*vy)/(vx*vx+vy*vy+0.001);if(t>0&&t<1.6&&Math.hypot(rx+vx*t,ry+vy*t)<17)yieldFactor=.65}}
 s.slow=Math.max(0,s.slow-dt);const speed=s.speed*Math.min(yieldFactor,s.slow>0?.62:1);

 // Some self-correction, but a gust can still push a sailing vessel off course.
 const cross=(-Math.sin(desired)*w.x+Math.cos(desired)*w.y)*factor;
 desired-=Math.asin(clamp(cross/s.speed,-.8,.8))*.48;
 const turn=s.type==='vela'?1.25:1.75;s.heading+=clamp(norm(desired-s.heading),-turn*dt,turn*dt);
 s.vx=Math.cos(s.heading)*speed+w.x*factor;s.vy=Math.sin(s.heading)*speed+w.y*factor;s.distress=Math.max(0,s.distress-dt);
 s.x+=s.vx*dt;s.y+=s.vy*dt;s.alert=Math.max(0,s.alert-dt);
 if(s.trail.length===0||dist(s,s.trail[s.trail.length-1])>5){s.trail.push({x:s.x,y:s.y});if(s.trail.length>15)s.trail.shift()}
}
function finishShip(s,success,reason){if(s.done)return;s.done=true;if(success){saved++;particles.push({x:clamp(s.x,12,W-12),y:clamp(s.y,12,H-12),t:1.4,kind:'safe'});if(messageT<=0)notify('Una nave ha attraversato le acque in sicurezza.',1.4)}else{lost++;if(reason.includes('creatura'))stats.monster++;else if(reason.includes('detriti'))stats.debris++;else stats.reef++;particles.push({x:s.x,y:s.y,t:2.2,kind:'wreck'});notify(reason,3)}}
function sync(){let v=Math.max(0,Math.ceil(DURATION-time));el('clock').textContent=String(Math.floor(v/60)).padStart(2,'0')+':'+String(v%60).padStart(2,'0');el('saved').textContent=saved;el('lost').textContent=lost;let w=windAt(time);el('weather').textContent=watch.storm&&time>=(watch.stormStart??83)+12?'Bufera · vento da '+dir(w.active||w):watch.storm&&time>=(watch.stormStart??83)?'Mare in burrasca':w.warning?'Raffica da '+dir(w.warning)+' in arrivo':w.active?'Raffica da '+dir(w.active):watch.fog?'Foschia sul mare':'Brezza da NE';el('weather').style.color=w.warning?'#f2d89b':'#b6c8c0'}
function update(dt){
 time+=dt;beam+=clamp(norm(target-beam),-7*dt,7*dt);beam=norm(beam);
 if(messageT>0){messageT-=dt;if(messageT<=0){el('hint').textContent='Trascina sul mare per orientare il fascio.';el('hint').style.opacity=.65}}
 while(next<plan.length&&time>=plan[next][0]){spawn(plan[next],next);next++}
 while(events<spawns.length&&time>=spawns[events].t){let e=spawns[events++];monsters.push({x:e.x,y:e.y,exposure:0,phase:rnd()*TAU,life:0,repel:0,heading:0,retreat:0,attack:0});if(events===1)notify('Una presenza nel mare. Tienila nella luce fino a completare il cerchio.',5)}
 for(const r of rocks){
 if(!r.enabled)continue;
 if(r.drift){
  const was=r.active;r.active=time>=r.start&&time<r.end;
  if(r.active&&!was){r.x=r.ox;r.y=r.oy;notify('Detriti alla deriva. Illuminali come uno scoglio.',3.5)}
  if(!r.active){r.dx=r.dy=0;continue}const w=windAt(time);
  let nx=clamp(r.x+(w.x*.48+Math.sin(time*.4+r.id)*.9)*dt,90,W-20),ny=clamp(r.y+(w.y*.48+1.4)*dt,18,H-18);
  r.dx=nx-r.x;r.dy=ny-r.y;r.x=nx;r.y=ny;
 }
 if(!r.active)continue;const lit=inside(r);r.seen=lit?1:Math.max(0,r.seen-dt*.3);r.memory=Math.max(0,r.memory-dt);
 const required=requiredLight(r);
 r.exposure=lit?Math.min(required,r.exposure+dt):Math.max(0,r.exposure-dt*.8);
 if(lit&&r.exposure>=required){if(r.memory<=0)stats.discoveries++;r.memory=r.drift?1.8:2.4}
}
 for(const s of ships){if(s.done)continue;steer(s,dt);for(const r of rocks){if(r.active&&dist(s,r)<r.r+4){finishShip(s,false,r.drift?'Una nave ha urtato i detriti.':'Una nave si è infranta sugli scogli.');break}}if(s.done)continue;if(dist(s,s.goal)<28||(s.x>W+40&&s.goal.x>W)||(s.x<-40&&s.goal.x<0)||(s.y>H+40&&s.goal.y>H)||(s.y<-40&&s.goal.y<0)){finishShip(s,true)}}
 for(const m of monsters){
 if(m.done)continue;m.life+=dt;const lit=inside(m);
 const candidates=ships.filter(s=>!s.done&&s.x>12&&s.x<W-12&&s.y>12&&s.y<H-12);const nearest=(m.attack>.5?candidates.find(s=>s.id===m.victim):null)||candidates.sort((a,b)=>dist(a,m)-dist(b,m))[0];
 if(lit){m.exposure+=dt;if(nearest&&m.victim===nearest.id&&m.attack>.45)m.rescuePending=true;m.attack=Math.max(0,m.attack-dt*3);
 if(m.exposure>=.95&&m.retreat<=0){const rescued=m.rescuePending;m.retreat=(time<60?7:5.5)*(watch.retreatFactor??1);m.exposure=0;if(m.rescuePending){stats.rescues++;m.rescuePending=false;if(nearest){nearest.slow=0;nearest.distress=0;particles.push({x:nearest.x,y:nearest.y,t:1.2,kind:'safe'})}}m.attack=0;particles.push({x:m.x,y:m.y,t:1.3,kind:'ring'});notify(rescued?'SOS risolto! La nave riprende la rotta.':'La creatura fugge. Potrebbe tornare.',1.8)}
 }else m.exposure=Math.max(0,m.exposure-dt*.4);
 if(m.retreat>0){m.warned=false;m.retreat=Math.max(0,m.retreat-dt);m.heading=nearest?angle(nearest,m):angle(L,m);m.attack=0}
 else if(lit){m.heading=nearest?angle(nearest,m):angle(L,m)}
 else if(nearest){const d=dist(m,nearest);const lead=Math.min(1.7,d/80);m.heading=angle(m,{x:nearest.x+(nearest.vx||0)*lead,y:nearest.y+(nearest.vy||0)*lead})}
 else{m.heading+=dt*.15}
 const sp=m.retreat>0?33:lit?13:(time<60?33:39)*(watch.creatureSpeed??1);
 m.x=clamp(m.x+Math.cos(m.heading)*sp*dt,8,W-8);m.y=clamp(m.y+Math.sin(m.heading)*sp*dt,8,H-8);
 if(nearest&&!lit&&m.retreat<=0&&dist(m,nearest)<29){if(m.victim!==nearest.id){m.attack=0;m.victim=nearest.id}m.attack+=dt;if(m.attack>.42){nearest.distress=.35;nearest.slow=.40;if(!m.warned){notify('SOS! Illumina la creatura per liberare la nave.',2.3);m.warned=true}}if(m.attack>2.25){finishShip(nearest,false,'Una creatura ha trascinato a fondo una nave.');m.retreat=5;m.attack=0;m.warned=false}}
 else {m.attack=Math.max(0,m.attack-dt*.9);if(m.attack===0&&!lit){m.warned=false;m.rescuePending=false}}
 if(m.life>28+(time>65?8:0)+(watch.creatureLife??0))m.done=true;
 }
 for(const p of particles)p.t-=dt;particles=particles.filter(p=>p.t>0);
 ships=ships.filter(s=>!s.done);monsters=monsters.filter(m=>!m.done);sync();
 if(time>=DURATION||saved+lost>=plan.length){time=Math.min(time,DURATION);sync();end()}
}
function end(){
 state='ended';el('overlay').classList.remove('hidden');const win=saved>=watch.goal;
 progress.best[watchIndex]=Math.max(progress.best[watchIndex]||0,saved);
 persist();
 const advance=win&&watchIndex<watches.length-1,final=win&&watchIndex===watches.length-1;
 el('panel').innerHTML='<div class="eyebrow">ALBA · '+watch.name.toUpperCase()+'</div><h1>'+(final?'La costa è salva':win?'Guardia completata':'Una notte difficile')+'</h1><div class="scoreline">'+saved+' / '+plan.length+'</div><div class="subtle">'+lost+' perse · '+(plan.length-saved-lost)+' ancora in mare</div><div class="report"><span>Scogli <b>'+stats.reef+'</b></span><span>Detriti <b>'+stats.debris+'</b></span><span>Creature <b>'+stats.monster+'</b></span></div>'+(watch.creatures.length?'<div class="rescues">SOS risolti: '+stats.rescues+'</div>':'')+'<p>'+(advance?'Prossima guardia: '+watches[watchIndex+1].name+'.':final?'Hai completato tutte e dieci le guardie.':('Per superare la guardia devi salvare almeno '+watch.goal+' navi.'))+'</p>'+(advance?'<button class="primary" id="advance">Prossima guardia</button>':'')+'<button class="'+(advance?'secondary':'primary')+'" id="again">Riprova</button><button class="secondary" id="watchmenu">Tutte le guardie</button><div class="subtle" style="margin-top:10px">Record: '+progress.best[watchIndex]+'/'+plan.length+'</div>';
 if(advance)el('advance').onclick=()=>briefing(watchIndex+1);el('again').onclick=()=>reset();el('watchmenu').onclick=menu;
}
function requiredLight(r){return r.sub?1.15:r.drift?.95:.85}
function drawDiscovery(r,lit){
 if(r.memory>0||ships.some(s=>!s.done&&s.known.has(r.id))){ctx.strokeStyle=r.memory>0?'#f3cd81':'#b8b2a46a';ctx.lineWidth=1.1;ctx.setLineDash([2,4]);ctx.beginPath();ctx.arc(r.x,r.y,r.r+8,0,TAU);ctx.stroke();ctx.setLineDash([])}
 if(lit&&r.memory<=0&&r.exposure>0){ctx.strokeStyle='#ffe5a7';ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(r.x,r.y,r.r+8,-Math.PI/2,-Math.PI/2+TAU*clamp(r.exposure/requiredLight(r),0,1));ctx.stroke()}
}
function drawDebris(r,lit){
 ctx.save();ctx.translate(r.x,r.y);const a=Math.sin(time*.47+r.id)*.4+.6;ctx.rotate(a);
 ctx.strokeStyle='#bdd7d3a0';ctx.lineWidth=1.3;ctx.beginPath();ctx.ellipse(0,0,r.r+6,r.r*.7+5,0,.4,2.7);ctx.stroke();ctx.beginPath();ctx.ellipse(0,0,r.r+5,r.r*.7+4,0,3.8,5.9);ctx.stroke();
 if(!paintSprite('debris',r.r*2.13,r.r*1.9,lit)){ctx.fillStyle='#061522a0';ctx.beginPath();ctx.ellipse(1,3,14,9,0,0,TAU);ctx.fill();
 for(let j=0;j<4;j++){ctx.save();ctx.translate(-9+j*5,-3+j%2*4);ctx.rotate(j%2?.28:-.3);const wood=ctx.createLinearGradient(-7,-3,7,3);wood.addColorStop(0,lit?'#e1ba7d':'#9e937a');wood.addColorStop(1,'#564231');ctx.fillStyle=wood;ctx.fillRect(-6,-2,13,4);ctx.strokeStyle='#d2b88a85';ctx.lineWidth=.6;ctx.strokeRect(-6,-2,13,4);ctx.restore()}
 ctx.fillStyle='#a59b79';ctx.fillRect(-3,-8,8,7);ctx.strokeStyle='#544d3a';ctx.strokeRect(-3,-8,8,7);ctx.beginPath();ctx.moveTo(-2,-7);ctx.lineTo(4,-2);ctx.stroke();}
 ctx.restore();drawDiscovery(r,lit)
}
function drawRock(r,lit){
 if(!r.enabled)return;if(!r.active){if(r.drift&&time>=r.start-3&&time<r.start){ctx.save();ctx.globalAlpha=.35+.55*clamp((time-r.start+3)/3,0,1);drawDebris({...r,x:r.ox+(r.start-time)*6,y:r.oy-(r.start-time)*3},false);ctx.restore()}return}if(r.drift){drawDebris(r,lit);return}
 const f=Math.sin(time*2.2+r.id),sub=r.sub&&!lit;
 ctx.save();ctx.translate(r.x,r.y);
 const halo=ctx.createRadialGradient(0,0,r.r*.3,0,0,r.r*1.65);const grade=seaGrades[watchIndex];halo.addColorStop(0,grade?rgba(grade[0].join(','),.58):'#081b2290');halo.addColorStop(.6,grade?rgba(grade[1].join(','),.32):'#163c4870');halo.addColorStop(1,'#6ca8ad00');ctx.fillStyle=halo;ctx.fillRect(-r.r*1.7,-r.r*1.7,r.r*3.4,r.r*3.4);
 for(let j=0;j<5;j++){let a=j*1.17+r.id*.73+f*.08;ctx.strokeStyle=lit?'#fff3d4b0':'#b8e3e1a0';ctx.lineWidth=j%2?1.1:2;ctx.beginPath();ctx.ellipse(0,0,r.r+3+j*.9+f,r.r*.72+3+j*.7,0,a,a+.76);ctx.stroke()}
 const painted=paintSprite('reef',r.r*2.05,r.r*1.65,lit,sub?.39:1,r.id*1.43);ctx.restore();
 if(!painted){if(sub){ctx.save();ctx.globalAlpha=.31}
 for(let i=0;i<r.polys.length;i++){
 const ps=r.polys[i],cx=ps.reduce((a,p)=>a+p[0],0)/ps.length,cy=ps.reduce((a,p)=>a+p[1],0)/ps.length;
 ctx.save();ctx.translate(2,3);polygon(ctx,ps);ctx.fillStyle='#04121dbe';ctx.fill();ctx.restore();
 const ridge=[cx-2,cy-5];for(let j=0;j<ps.length;j++){let k=(j+1)%ps.length;polygon(ctx,[ps[j],ps[k],ridge]);ctx.fillStyle=(lit?['#ded0a7','#a3997c','#655f54','#827e6f','#545653','#8a8b80','#aeb29c','#c9c4a4']:['#7c999a','#526b75','#36444b','#46565e','#293a46','#50646a','#65777a','#84969a'])[j];ctx.fill();ctx.strokeStyle=lit?'#c4b99855':'#a6bcbe32';ctx.lineWidth=.55;ctx.stroke()}
 ctx.strokeStyle=lit?'#f4e3b1a0':'#c6d6d479';ctx.lineWidth=.9;ctx.beginPath();ctx.moveTo(...ps[5]);ctx.lineTo(...ridge);ctx.lineTo(...ps[7]);ctx.stroke();
 }
 if(sub)ctx.restore();}drawDiscovery(r,lit)
}
function drawShip(s){
 if(s.x<-24||s.x>W+24||s.y<-24||s.y>H+24)return;let lit=inside(s);
 if(s.trail.length>2){ctx.strokeStyle=lit?'#d4dfcb80':'#adc7c17a';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(s.trail[0].x,s.trail[0].y);for(let p of s.trail)ctx.lineTo(p.x,p.y);ctx.stroke()}
 ctx.save();ctx.translate(s.x,s.y);ctx.rotate(Math.atan2(s.vy??Math.sin(s.heading),s.vx??Math.cos(s.heading)));
 // Course indicator, legible even outside the light
 ctx.strokeStyle=s.alert>0?'#ead58cbb':'#b1ceca80';ctx.lineWidth=1;ctx.setLineDash([4,5]);ctx.beginPath();ctx.moveTo(16,0);ctx.lineTo(lit?86:56,0);ctx.stroke();ctx.setLineDash([]);ctx.beginPath();ctx.moveTo(lit?86:56,0);ctx.lineTo(lit?80:50,-3);ctx.moveTo(lit?86:56,0);ctx.lineTo(lit?80:50,3);ctx.stroke();
 ctx.rotate(norm(s.heading-Math.atan2(s.vy??Math.sin(s.heading),s.vx??Math.cos(s.heading))));
 // Fluid, branching wake behind the bow.
 for(let j=0;j<4;j++){let q=j*5;ctx.strokeStyle='rgba(155,215,215,'+(.34-j*.07)+')';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-8-q,-5-q*.24);ctx.quadraticCurveTo(-17-q,-8-q*.4,-27-q,-12-q*.56);ctx.moveTo(-8-q,5+q*.24);ctx.quadraticCurveTo(-17-q,8+q*.4,-27-q,12+q*.56);ctx.stroke()}
 const painted=paintSprite(s.type==='vela'?'sail':'steam',37,s.type==='vela'?24:13,lit);if(!painted){ctx.shadowColor='#030c18';ctx.shadowBlur=5;ctx.shadowOffsetY=3;
 ctx.beginPath();ctx.moveTo(17,0);ctx.quadraticCurveTo(9,-8,-10,-6.8);ctx.quadraticCurveTo(-17,-5,-17,0);ctx.quadraticCurveTo(-17,5,-10,6.8);ctx.quadraticCurveTo(9,8,17,0);
 const hull=ctx.createLinearGradient(0,-8,0,8);hull.addColorStop(0,lit?'#e7d2a3':'#c0c6b1');hull.addColorStop(.45,'#786249');hull.addColorStop(1,'#4e3028');ctx.fillStyle=hull;ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.strokeStyle='#b7ad88';ctx.lineWidth=.7;ctx.stroke();
 ctx.beginPath();ctx.moveTo(13,0);ctx.quadraticCurveTo(4,-5,-10,-4.8);ctx.lineTo(-14,0);ctx.lineTo(-10,4.8);ctx.quadraticCurveTo(4,5,13,0);ctx.fillStyle='#755f45';ctx.fill();
 ctx.strokeStyle='#c19c654f';ctx.lineWidth=.5;for(let i=-11;i<10;i+=3){ctx.beginPath();ctx.moveTo(i,-4);ctx.lineTo(i,4);ctx.stroke()}
 if(s.type==='vela'){
 ctx.strokeStyle='#e7d7a2';ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(15,0);ctx.lineTo(-14,0);ctx.moveTo(6,-8);ctx.lineTo(6,8);ctx.moveTo(-7,-8);ctx.lineTo(-7,8);ctx.stroke();
 for(let j=0;j<2;j++){let x=j===0?5:-5;let sail=ctx.createLinearGradient(x,-9,x,8);sail.addColorStop(0,lit?'#fff5d5':'#e7e5ca');sail.addColorStop(.55,'#c7c9b3');sail.addColorStop(1,'#82968f');ctx.fillStyle=sail;ctx.beginPath();ctx.moveTo(x+4,-8);ctx.quadraticCurveTo(x-9,-3,x-5,8);ctx.lineTo(x+4,4);ctx.quadraticCurveTo(x+1,-2,x+4,-8);ctx.fill();ctx.strokeStyle='#7e806d';ctx.lineWidth=.55;ctx.stroke()}
 ctx.fillStyle='#e6d3ac';ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(4,-4);ctx.lineTo(7,2);ctx.fill();
 }else{
 ctx.fillStyle='#e3d6b1';ctx.fillRect(-8,-4.2,15,8.4);ctx.fillStyle='#8c9f96';ctx.fillRect(1,-5,6,10);ctx.fillStyle='#23343a';ctx.fillRect(3,-3.6,2,7.2);
 ctx.fillStyle='#4b2d26';ctx.fillRect(-5,-3,5,6);ctx.fillStyle='#bd8767';ctx.fillRect(-5,-3,5,1.3);ctx.fillStyle='#1b2428';ctx.fillRect(-4,-2,3,4);
 for(let j=3;j>=0;j--){ctx.fillStyle='rgba(186,197,196,'+(.22-j*.045)+')';ctx.beginPath();ctx.ellipse(-7-j*5,Math.sin(time*1.6+j)*2,2.4+j,1.8+j*.8,0,0,TAU);ctx.fill()}
 }
 }if(painted&&s.type==='vapore'){for(let j=3;j>=0;j--){ctx.fillStyle='rgba(180,198,200,'+(.18-j*.032)+')';ctx.beginPath();ctx.ellipse(-10-j*5,Math.sin(time*1.6+j)*2,2.4+j,1.8+j*.8,0,0,TAU);ctx.fill()}}
 ctx.fillStyle='#f4dd8a';ctx.shadowColor='#ffe6a3';ctx.shadowBlur=6;ctx.beginPath();ctx.arc(4,0,1.8,0,TAU);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#eb8e71';ctx.fillRect(5,-5,2,2);ctx.fillStyle='#99d7aa';ctx.fillRect(5,3,2,2);ctx.restore();
 if(s.distress>0){ctx.save();ctx.strokeStyle='#e99a76';ctx.lineWidth=2;ctx.globalAlpha=.55+.45*Math.sin(time*10)**2;ctx.beginPath();ctx.arc(s.x,s.y,20+Math.sin(time*7)*2,0,TAU);ctx.stroke();ctx.fillStyle='#f6cb9f';ctx.font='bold 10px system-ui';ctx.textAlign='center';ctx.fillText('SOS',s.x,s.y-24);ctx.restore()}
 if(s.alert>0){ctx.strokeStyle='#f3df9e';ctx.lineWidth=1;ctx.beginPath();ctx.arc(s.x,s.y,17+Math.sin(time*6),0,TAU);ctx.stroke()}
}
function drawMonster(m){let lit=inside(m);ctx.save();if(m.retreat>0)ctx.globalAlpha=.58;ctx.translate(m.x,m.y);ctx.rotate(m.heading);
 let wave=Math.sin(time*3+m.phase);ctx.strokeStyle=lit?'#e4dcc0a0':'#b8c9c18c';ctx.lineWidth=1.2;for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(0,0,20+i*4+wave,9+i*3,0,.1,TAU-.1);ctx.stroke()}
 const painted=paintSprite('monster',47,37,lit,.94,Math.sin(time*3+m.phase)*.055);if(!painted){ctx.fillStyle=lit?'#455b54':'#233c44';ctx.beginPath();ctx.moveTo(13,0);ctx.bezierCurveTo(5,-9,-5,-10,-16,-4);ctx.quadraticCurveTo(-11,0,-18,6);ctx.bezierCurveTo(-3,10,8,7,13,0);ctx.fill();ctx.strokeStyle=lit?'#c5c6a5a0':'#9bb2aa70';ctx.stroke();
 for(let i=0;i<5;i++){ctx.strokeStyle=lit?'#697968':'#36565b';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-1-i*3,i%2?5:-5);ctx.quadraticCurveTo(-7-i*3,((i%2)?1:-1)*(12+wave*3),-13-i*3,((i%2)?1:-1)*(11-wave*2));ctx.stroke()}
 ctx.fillStyle='#dca499';ctx.shadowColor='#ef8b79';ctx.shadowBlur=4;ctx.fillRect(6,-3,2.5,2);ctx.fillRect(6,1,2.5,2);ctx.shadowBlur=0;}ctx.restore();if(lit){ctx.strokeStyle='#f3dda2';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(m.x,m.y,23,-Math.PI/2,-Math.PI/2+TAU*clamp(m.exposure/.95,0,1));ctx.stroke()}if(m.attack>0){ctx.strokeStyle='#ed9b83';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(m.x,m.y,26,-Math.PI/2,-Math.PI/2+TAU*clamp(m.attack/2.25,0,1));ctx.stroke()}
}
// Lighting direction for each watch. The beam angle and all detection rules remain identical.
const moods=[
 {shade:'14,37,56',shadeA:.05,moon:'210,230,222',moonA:.07,moonX:330,moonY:30,beam:'255,230,167',glow:1,foam:'191,216,206'}, // clear silver
 {shade:'12,49,60',shadeA:.18,moon:'124,213,218',moonA:.22,moonX:400,moonY:130,beam:'255,228,175',glow:1,foam:'161,223,223'}, // east wind, cyan
 {shade:'12,21,66',shadeA:.22,moon:'156,182,242',moonA:.12,moonX:290,moonY:400,beam:'255,235,192',glow:1.04,foam:'174,199,237'}, // cold blue shoals
 {shade:'8,38,33',shadeA:.28,moon:'111,169,149',moonA:.15,moonX:370,moonY:535,beam:'255,218,148',glow:1,foam:'146,195,184'}, // deep green
 {shade:'34,41,59',shadeA:.13,moon:'169,190,199',moonA:.18,moonX:275,moonY:0,beam:'255,236,198',glow:1.03,foam:'194,214,220',cloud:.22},
 {shade:'42,30,61',shadeA:.13,moon:'231,177,128',moonA:.25,moonX:400,moonY:80,beam:'255,224,153',glow:.96,foam:'212,196,184'}, // amber moonrise
 {shade:'65,84,86',shadeA:.11,moon:'210,230,215',moonA:.31,moonX:220,moonY:0,beam:'255,240,207',glow:1.12,foam:'217,234,225'}, // pearly fog
 {shade:'24,55,53',shadeA:.19,moon:'199,194,140',moonA:.21,moonX:410,moonY:480,beam:'255,220,157',glow:1,foam:'201,220,195'}, // muted gold and green
 {shade:'22,14,55',shadeA:.34,moon:'145,154,214',moonA:.12,moonX:325,moonY:180,beam:'255,225,172',glow:1.06,foam:'172,179,217'}, // violet and ink
 {shade:'15,25,48',shadeA:.32,moon:'150,177,216',moonA:.13,moonX:410,moonY:40,beam:'255,231,173',glow:1.11,foam:'181,208,229',cloud:.28}
];
// Full tonal grading (not a translucent tint): preserve individual wave crests
// and shadows while changing their hue and contrast. Cached once per watch.
const seaGrades=[
 null, // the original moonlit sea
 [[5,23,30],[22,76,80],[85,157,150],[209,234,217]], // turquoise wind
 [[5,11,35],[27,46,99],[81,116,184],[205,221,255]], // cobalt shoals
 [[4,22,18],[25,65,48],[76,128,95],[194,216,163]], // green abyss
 [[10,18,24],[50,62,70],[126,143,148],[235,241,239]], // slate storm
 [[23,13,16],[91,54,34],[180,121,68],[251,220,165]], // amber moon
 [[25,40,44],[83,104,108],[163,181,179],[245,245,232]], // pearl fog
 [[15,21,15],[67,74,40],[142,153,95],[244,222,155]], // olive/gold convoy
 [[15,9,30],[52,37,85],[117,89,158],[224,204,245]], // violet night
 [[5,11,24],[25,39,65],[83,111,148],[225,237,251]] // steel thunder
];
function gradedSea(){
 const stops=seaGrades[watchIndex];if(!stops)return staticCanvas;
 if(gradeCache?.index===watchIndex)return gradeCache.canvas;
 const c=document.createElement('canvas');c.width=staticCanvas.width;c.height=staticCanvas.height;
 const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(staticCanvas,0,0);
 try{
  const im=g.getImageData(0,0,c.width,c.height),d=im.data,lut=[],knots=[0,68,145,255];
  for(let lum=0;lum<256;lum++){
   const k=lum<68?0:lum<145?1:2,f=(lum-knots[k])/(knots[k+1]-knots[k]);
   lut.push(stops[k].map((v,i)=>Math.round(v+(stops[k+1][i]-v)*f)));
  }
  for(let i=0;i<d.length;i+=4){
   const lum=Math.round(d[i]*.2126+d[i+1]*.7152+d[i+2]*.0722),rgb=lut[lum];
   // Keep the original blue in deep water. Colour is strongest on moonlit crests,
   // as reflected light would be, rather than a blanket recolouring.
   let mix=.23+.23*Math.min(lum/150,1);
   if(watchIndex===5)mix*=.56+.64*((i/4)%c.width)/c.width;
   if(watchIndex===6)mix+=.09;
   if(watchIndex===8)mix*=.86;
   d[i]=rgb[0]*mix+d[i]*(1-mix);d[i+1]=rgb[1]*mix+d[i+1]*(1-mix);d[i+2]=rgb[2]*mix+d[i+2]*(1-mix)
  }
  g.putImageData(im,0,0);
 }catch(e){return staticCanvas}
 gradeCache={index:watchIndex,canvas:c};return c
}
function rgba(rgb,a){return 'rgba('+rgb+','+a+')'}
// Sea, night shade, coloured shadows and moon halo never change during a watch:
// they are painted once per watch here instead of at every frame (same image, far less work on phones).

function moodSea(m){
 const sea=gradedSea();
 if(moodCache?.sea===sea&&moodCache.index===watchIndex)return moodCache.canvas;
 const c=document.createElement('canvas');c.width=sea.width;c.height=sea.height;
 const g=c.getContext('2d');g.scale(c.width/W,c.height/H);g.drawImage(sea,0,0,W,H);
 if(watch.dark>0){const shade=g.createLinearGradient(0,0,W,H);shade.addColorStop(0,'rgba(3,5,8,'+(watch.dark*.61)+')');shade.addColorStop(1,'rgba(3,5,8,'+(watch.dark*.75)+')');g.fillStyle=shade;g.fillRect(0,0,W,H)}
 // Wide coloured shadows and reflected moonlight over the existing painted water.
 g.globalCompositeOperation='multiply';g.fillStyle=rgba(m.shade,m.shadeA*.4);g.fillRect(0,0,W,H);
 g.globalCompositeOperation='screen';
 const halo=g.createRadialGradient(m.moonX,m.moonY,5,m.moonX,m.moonY,480);
 halo.addColorStop(0,rgba(m.moon,m.moonA*.7));halo.addColorStop(.4,rgba(m.moon,m.moonA*.38));halo.addColorStop(1,rgba(m.moon,0));
 g.fillStyle=halo;g.fillRect(0,0,W,H);
 moodCache={sea,index:watchIndex,canvas:c};return c
}
function drawMood(m,storm){
 ctx.save();
 if(m.cloud&&storm>0){
  ctx.globalCompositeOperation='source-over';const x=(W+400)*(.5+.5*Math.sin(time*.026))-200;
  const cloud=ctx.createLinearGradient(x-200,0,x+200,H*.8);
  cloud.addColorStop(0,rgba('4,13,28',0));cloud.addColorStop(.48,rgba('4,13,28',storm*m.cloud));cloud.addColorStop(1,rgba('4,13,28',0));
  ctx.fillStyle=cloud;ctx.fillRect(0,0,W,H);
  // Distant lightning inside the clouds, a soft localized reflection, never a full screen flash.
  const phase=time%19.5,flash=Math.max(0,1-Math.abs(phase-16.2)/1.1)**2*storm;
  if(flash>0){ctx.globalCompositeOperation='screen';const g=ctx.createRadialGradient(W-15,0,1,W-15,0,320);g.addColorStop(0,rgba('176,201,240',flash*.22));g.addColorStop(1,rgba('176,201,240',0));ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
 }
 ctx.restore()
}
// The beam is nine soft cones blended with 'screen'. Screen blending is associative, so the cones are
// painted once per watch onto a black sprite and the sprite is screened onto the sea at the beam's angle:
// same light, one pass per frame instead of nine large ones.
let beamCache=null;
function beamSprite(mood,scale){
 if(beamCache&&beamCache.index===watchIndex&&beamCache.scale===scale)return beamCache;
 const h=Math.ceil(800*Math.sin(HALF))+2,c=document.createElement('canvas');c.width=Math.ceil(800*scale);c.height=Math.ceil(h*2*scale);
 const g=c.getContext('2d');g.scale(c.width/800,c.height/(h*2));g.fillStyle='#000';g.fillRect(0,0,800,h*2);g.translate(0,h);g.globalCompositeOperation='screen';
 const beamGrad=g.createRadialGradient(0,0,1,0,0,720);beamGrad.addColorStop(0,rgba(mood.beam,.13*mood.glow));beamGrad.addColorStop(.24,rgba(mood.beam,.072*mood.glow));beamGrad.addColorStop(.65,rgba(mood.beam,.035*mood.glow));beamGrad.addColorStop(1,rgba(mood.beam,.007));g.fillStyle=beamGrad;
 for(let j=0;j<9;j++){let spread=HALF*(1-j*.047);g.beginPath();g.moveTo(0,0);g.arc(0,0,800,-spread,spread);g.closePath();g.fill()}
 beamCache={index:watchIndex,scale,canvas:c,h};return beamCache
}
function draw(){
 const mood=moods[watchIndex],storm=stormAt(time);const cw=canvas.width,ch=canvas.height;ctx.setTransform(cw/W,0,0,ch/H,0,0);ctx.drawImage(moodSea(mood),0,0,W,H);
 drawMood(mood,storm);
 if(watch.fog){const f=fogAt(time);ctx.save();for(let i=0;i<4;i++){const y=(i*195+time*3.1)% (H+180)-90;const mist=ctx.createLinearGradient(0,y-70,0,y+70);mist.addColorStop(0,'rgba(165,190,192,0)');mist.addColorStop(.5,'rgba(165,190,192,'+(.19*f)+')');mist.addColorStop(1,'rgba(165,190,192,0)');ctx.fillStyle=mist;ctx.fillRect(0,y-70,W,140)}ctx.restore()}
 // shafts of reflected moonlight and animated wave crests
 for(let i=0;i<63;i++){let x=(i*67.39+Math.sin(time*.28+i)*9)%W,y=(i*47.83+time*(time>85?3:1.2))%H;ctx.strokeStyle=rgba(mood.foam,0.055+0.07*(1+Math.sin(i+time*.6))/2);ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+6,y-2,x+13+(i%6),y);ctx.stroke()}
 const wind=windAt(time);if(wind.warning||wind.active){const g=wind.warning||wind.active;const a=Math.atan2(g.y,g.x);ctx.strokeStyle=wind.warning?'#e4d7a665':'#c2ddd285';ctx.lineWidth=1.2;for(let i=0;i<18;i++){let x=(i*89.7+time*g.x*1.5+W*100)%W,y=(i*61.3+time*g.y*1.5+H*100)%H;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a)*22,y+Math.sin(a)*22);ctx.stroke()}}
 ctx.save();ctx.globalCompositeOperation='screen';ctx.translate(L.x,L.y);ctx.rotate(beam);const bs=beamSprite(mood,cw/W);ctx.drawImage(bs.canvas,0,-bs.h,800,bs.h*2);
 ctx.restore();
 if(storm>0){ctx.fillStyle='rgba(9,25,43,'+(storm*.13)+')';ctx.fillRect(0,0,W,H);ctx.lineWidth=.8;
 for(let i=0;i<115;i++){let x=(i*89.73+time*154)%W,y=(i*57.37+time*278)%H;ctx.strokeStyle='rgba(180,211,217,'+(storm*(.11+i%4*.015))+')';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+8,y+16);ctx.stroke()}
 for(let i=0;i<19;i++){let x=(i*73.6+time*18)%W,y=(i*41.7+time*12)%H;ctx.strokeStyle='rgba(214,227,219,'+(storm*.24)+')';ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+8,y-4,x+23,y+2);ctx.stroke()}}
 for(const r of rocks)drawRock(r,inside(r));
 for(const m of monsters)drawMonster(m);
 for(const s of ships)drawShip(s);
 for(const p of particles){ctx.save();ctx.globalAlpha=Math.min(1,p.t);ctx.lineWidth=2;ctx.strokeStyle=p.kind==='wreck'?'#d18b7f':p.kind==='safe'?'#b5deaa':'#f1dea6';ctx.beginPath();ctx.arc(p.x,p.y,8+(2.2-p.t)*12,0,TAU);ctx.stroke();if(p.kind==='wreck'){ctx.beginPath();ctx.moveTo(p.x-7,p.y-7);ctx.lineTo(p.x+7,p.y+7);ctx.moveTo(p.x+7,p.y-7);ctx.lineTo(p.x-7,p.y+7);ctx.stroke()}ctx.restore()}
 // lighthouse, seen from above: octagonal gallery, roof and brilliant lantern
 ctx.save();ctx.translate(L.x,L.y);
 const light=ctx.createRadialGradient(0,0,1,0,0,38);light.addColorStop(0,'#ffe7a66b');light.addColorStop(1,'#ffb95a00');ctx.fillStyle=light;ctx.fillRect(-38,-38,76,76);
 ctx.fillStyle='#07191fa0';ctx.beginPath();ctx.ellipse(-5,7,23,18,0,0,TAU);ctx.fill();
 const paintedLighthouse=paintSprite('lighthouse',56,48,true,1,0,-12,7);if(!paintedLighthouse){
 // Stone apron and keeper's tiled roof, viewed directly overhead.
 ctx.fillStyle='#a29374';ctx.strokeStyle='#625d4f';ctx.lineWidth=1;ctx.fillRect(-23,10,26,17);ctx.strokeRect(-23,10,26,17);ctx.fillStyle='#7c4437';polygon(ctx,[[-25,12],[-10,7],[6,13],[6,25],[-10,30],[-25,25]]);ctx.fill();ctx.strokeStyle='#bd8062';ctx.beginPath();ctx.moveTo(-10,7);ctx.lineTo(-10,30);ctx.stroke();
 for(let i=0;i<5;i++){ctx.strokeStyle='#4b302f66';ctx.beginPath();ctx.moveTo(-24,14+i*2.7);ctx.lineTo(4,15+i*2.7);ctx.stroke()}
 const tower=ctx.createLinearGradient(-18,-16,15,15);tower.addColorStop(0,'#f5e1b5');tower.addColorStop(.55,'#b3a68a');tower.addColorStop(1,'#655f56');ctx.fillStyle=tower;ctx.strokeStyle='#433e3c';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,16,0,TAU);ctx.fill();ctx.stroke();
 ctx.strokeStyle='#c4b18a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,13,0,TAU);ctx.stroke();
 for(let i=0;i<12;i++){let a=i*TAU/12;ctx.strokeStyle='#564e43';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(12*Math.cos(a),12*Math.sin(a));ctx.lineTo(16*Math.cos(a),16*Math.sin(a));ctx.stroke()}
 const copper=ctx.createRadialGradient(-4,-4,0,0,0,11);copper.addColorStop(0,'#d7a174');copper.addColorStop(.5,'#985841');copper.addColorStop(1,'#432f2d');ctx.fillStyle=copper;ctx.beginPath();ctx.arc(0,0,10.5,0,TAU);ctx.fill();ctx.strokeStyle='#e0b889';ctx.lineWidth=1;ctx.stroke();
 }
 ctx.strokeStyle='#fff0bb';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,10,beam-HALF,beam+HALF);ctx.stroke();
 ctx.shadowColor='#fff0ad';ctx.shadowBlur=17;ctx.fillStyle='#fff1bc';ctx.beginPath();ctx.arc(0,0,4.5,0,TAU);ctx.fill();ctx.restore();
 ctx.fillStyle='#cfdbd0aa';ctx.font='italic 11px Georgia';ctx.fillText('Punta delle Ombre',9,552);
 // compass and wind: map-style, not a control
 ctx.save();ctx.translate(380,30);ctx.strokeStyle='#c3d1c6a0';ctx.fillStyle='#dce2cb';ctx.font='11px Georgia';ctx.textAlign='center';ctx.fillText('N',0,-11);ctx.beginPath();ctx.moveTo(0,-6);ctx.lineTo(0,12);ctx.moveTo(-8,3);ctx.lineTo(8,3);ctx.stroke();ctx.fillStyle='#e2d4a3';ctx.beginPath();ctx.moveTo(0,-6);ctx.lineTo(-3,1);ctx.lineTo(3,1);ctx.fill();ctx.restore();
 const vane=wind.warning||wind.active||wind;ctx.save();ctx.translate(380,62);ctx.rotate(Math.atan2(vane.y,vane.x));ctx.strokeStyle=wind.warning?'#e7c77f':'#a2c6c6';ctx.fillStyle=ctx.strokeStyle;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-12,0);ctx.lineTo(11,0);ctx.stroke();ctx.beginPath();ctx.moveTo(12,0);ctx.lineTo(5,-4);ctx.lineTo(5,4);ctx.closePath();ctx.fill();ctx.restore();
 if(state==='menu'){drawShip({x:190,y:95,heading:1.46,trail:[],type:'vapore',alert:0});drawShip({x:323,y:345,heading:2.7,trail:[],type:'vela',alert:0});if(watch.creatures.length)drawMonster({x:280,y:427,heading:2.2,phase:0,exposure:0})}
}
function frame(t){if(!last)last=t;let dt=Math.min(.25,(t-last)/1000);last=t;if(state==='running'){while(dt>0&&state==='running'){let step=Math.min(.025,dt);update(step);dt-=step}}draw();requestAnimationFrame(frame)}
function resize(){const d=Math.min(2,devicePixelRatio||1);canvas.width=W*d;canvas.height=H*d}resize();window.addEventListener('resize',resize);requestAnimationFrame(frame);
