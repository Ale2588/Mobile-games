const rooms='Scialuppa|Poppa|Sartie|Timone|Ponte|Argano|Albero|Campana|Ancora|Carte|Capitano|Studio|Cuccette|Cambusa|Cabina|Infermeria|Officina|Amache|Bauli|Cantina|Terra|Sacchi|Casse|Botti|Cime|Stoffe|Catene'.split('|')
const beds=[18,20,22,25],stairs=[1,4,7],zone=i=>Math.floor(i%9/3)
const people=[
 ['Orlov','capitano',[10,9,3,4,3,9,10],'Firma le ispezioni se manca il secondo.'],
 ['Volkov','secondo',[11,12,13,22,13,4,3,2,11],'Segue le tracce. Alla sua morte subentra Orlov.'],
 ['Petrof','carpentiere',[16,7,6,5,16,17],'Ripara lo scafo alla quarta notte. Deve essere almeno pallido.'],
 ['Nikolaj','navigatore',[9,10,1,2,3,9],'Senza di lui la rotta si allunga.'],
 ['Boris','cuoco',[13,22,21,20,19,13],'Se è in forze, sfama il più debole ogni due giorni.'],
 ['Mirko','fratello di Ivan',[12,13,14,15,17,12],'Se perde Ivan, scende a cercarti.'],
 ['Ivan','fratello di Mirko',[17,16,7,8,7,16,17],'Se perde Mirko, scende a cercarti.'],
 ['Lev','vedetta',[4,5,6,7,16,15,14,13,4],'Sorveglia il ponte e porta la luce.'],
 ['Milan','medico',[15,14,13,12,15],'Cura un ferito ogni mattina.'],
 ['Sava','nostromo',[19,20,21,22,23,24,25,16,19],'Rovista nei tre settori della stiva.']
]
let s
const live=()=>s.crew.filter(c=>c.hp>0)
const here=i=>live().filter(c=>c.r===i)
const asleep=c=>c.sleep>0
const active=c=>!asleep(c)&&!c.trance
const lit=i=>s.lamps.includes(i)
const nameOf=i=>rooms[i]
function newGame(seed){
 s={seed,night:1,legs:7,home:22,blood:3.6,belief:0,fear:0,log:[],marks:[],seen:0,dead:0,tools:[],accusers:[],crew:people.map(([name,job],i)=>({name,job,i,hp:3}))}
 sunset()
}
const hunger=2.35
const clamp=x=>Math.max(0,Math.min(100,x))
const shaken=()=>s.fear>=30&&s.fear<70&&s.belief<60
const panic=()=>s.fear>=70||s.belief>=60
const heat=(fear,belief)=>{s.fear=clamp(s.fear+fear);s.belief=clamp(s.belief+belief)}
const exhaustive=()=>s.belief>=90||s.fear>=95||s.accusers.filter(i=>s.crew[i].hp).length>=3
const condition=c=>c.hp<.7?'allo stremo':c.hp<1.6?'debole':c.hp<2.6?'pallido':'in forze'
function sunset(){
 Object.assign(s,{in:true,origin:s.home,r:s.home,left:22,steps:0,lamps:[1,3,7,9,11,13,15,16,19,22],locked:[],events:[],trace:[],found:[],visited:[],used:[],day:false,report:'',order:null,smoke:0,hidden:false,wind:false,patch:false,sips:0,alarm:0,feed:{},sounds:[],whispers:[],quiet:0})
 for(let c of live()){
 let k=(s.seed+s.night+c.i)%3
 let start=[10,11,16,9,13,12,17,4,15,19][c.i]
 let rest=![1,7,9].includes(c.i)
 if(s.night>1&&[2,4,5,6].includes(c.i))start=[12,17,14,16,13][(c.i+s.seed+s.night)%5]
 if(s.night>1&&c.i===7)start=[3,4,5][k]
 if(c.last===s.night-1&&rest){start=12;rest=false}
 if(c.hp<1.1){start=15;rest=true}
 Object.assign(c,{k,r:start,sleep:rest?40:0,wait:0,target:null,trance:false,reason:rest?'dorme':c.last===s.night-1?'insonne dopo il morso':c.i===7?'di vedetta':'di guardia',dir:k===1?-1:1,deep:false,stress:0})
 if([5,6].includes(c.i)&&!s.crew[11-c.i].hp){c.sleep=0;c.target=s.home;c.reason='cerca il fratello'}
 if(c.i===9&&!rest){c.target=shaken()?10:22;c.reason=shaken()?'evita la stiva':'controlla le casse'}
 }
 s.report=s.night===1?'Sette uomini dormono. Sava controlla le casse. Un sussurro può farlo fuggire.':checks().length?'All’alba apriranno '+checks().map(nameOf).join(' e ')+'.':shaken()?'La stiva è deserta. Nessuno osa scendere.':'Il ponte è tranquillo. Lev è di vedetta.'
}
function path(a,b,skip=false){
 const queue=[[a]],seen=[a]
 for(let p of queue){
 let v=p.at(-1)
 if(v===b)return p.slice(1)
 for(let w of [v-1,v+1,v-9,v+9]){
 if(w<0||w>26||seen.includes(w)||(!skip&&s.locked.includes(w)))continue
 if(Math.abs(v-w)===1?Math.floor(v/9)!==Math.floor(w/9):!stairs.includes(v%9))continue
 seen.push(w);queue.push([...p,w])
 }
 }
 return null
}
const distance=(a,b)=>path(a,b,true).length
const inspector=()=>[1,0,9,7].map(i=>s.crew[i]).find(c=>c.hp)
function goal(c){
 if(c.target!==null)return c.target
 if(c.i!==7||c.r>=9)return c.r
 return c.r+(c.r>=7?-1:c.r<=1?1:c.dir)
}
function destination(c){
 let n=path(c.r,goal(c))?.[0]??c.r
 return n>=18&&shaken()&&!c.trance&&c.r<18?c.r:n
}
function note(t){s.events.push(t);s.report=t}
function clue(r,n=1){for(let i=0;i<n;i++)s.trace.push(r)}
function fright(r){
 if(!shaken())return
 for(let c of live())if(active(c)&&(c.r>=18||c.target>=18)){
  c.target=c.r<18?null:([10,13,16].sort((a,b)=>distance(c.r,a)-distance(c.r,b))[0]);c.reason='fugge dalla stiva';c.wait=0
 }
}
function noise(r,radius,cause,exclude=-1){
 s.sounds.push(r)
 let heard=live().filter(c=>c.i!==exclude&&!c.trance&&c.r!==undefined&&(path(c.r,r)?.length??99)<=radius)
 let woke=[]
 for(let c of heard)if(asleep(c)&&!c.deep&&(radius>1||c.r===r||c.frail)){
 c.sleep=0;c.reason='sveglio per il rumore';woke.push(c.name)
 }
 let guard=heard.filter(c=>active(c)&&c.r!==r&&(!shaken()||r<18)).sort((a,b)=>distance(a.r,r)-distance(b.r,r))
 let coming=guard.slice(0,panic()?2:1)
 for(let c of coming){c.target=r;c.wait=0;c.reason='indaga · '+cause}
 note(cause+'. '+(woke.length?'Si sveglia '+woke.join(', ')+'. ':'')+(coming.length?coming.map(c=>c.name).join(' e ')+' → '+rooms[r]+'.':shaken()&&r>=18?'Nessuno osa scendere.':'Nessuno si avvicina.'))
}
function observe(forced=false,ignore=-1){
 if(s.in||(!forced&&(s.hidden||s.smoke||!lit(s.r))))return
 for(let c of here(s.r))if(active(c)&&c.i!==ignore&&!s.found.includes(c.i)){
 s.found.push(c.i);if(!s.accusers.includes(c.i))s.accusers.push(c.i);s.seen++;clue(s.r,2)
 heat(18,14);note(c.name+' ti ha visto a '+rooms[s.r]+(forced?' durante il morso.':' alla luce della lanterna.'));fright(s.r)
 }
}
function tick(n=1){
 while(n-->0&&!s.day){
 s.left--
 for(let c of live()){
 if(c.sleep){c.sleep--;if(!c.sleep){c.reason='si è ridestato';c.deep=false}continue}
 if(c.wait){c.wait--;if(!c.wait)c.trance=false;continue}
 if(c.target===null){
 if(c.i!==7||(22-s.left)%5!==0)continue
 if(c.r>=9)c.target=4
 else if(c.r>=7||c.r<=1)c.dir=c.r>=7?-1:1
 }else if(!c.trance&&s.left%2!==0)continue
 let dest=goal(c),before=c.r
 c.r=destination(c)
 if(c.r===dest&&c.target!==null){
 c.target=null;c.wait=4;c.reason=c.trance?'in trance':'in ascolto'
 if(!c.trance&&!s.report)note(c.name+' si ferma a '+rooms[c.r]+' · '+(c.r===22?'ispeziona la stiva':'resta in ascolto')+'.')
 }
 if(c.r!==before&&active(c)&&panic()&&!lit(c.r)&&[1,7,9].includes(c.i))s.lamps.push(c.r)
 }
 observe()
 if(s.smoke)s.smoke--
 if(s.left<=0)morning()
 }
}
const stride=3
function walkCost(length,steps=s.steps||0){
 return Math.max(0,Math.ceil((length-steps)/stride))
}
function price(mode,r){
 if(mode==='fog')return [2,8]
 if(mode==='fly')return [1,6]
 const route=path(s.r,r)
 return [route?walkCost(route.length):99,0]
}
function footstep(j){
 s.r=j;s.visited.push(j)
 if([2,5,11,16,21,24].includes(j))noise(j,1,'Assi scricchiolanti a '+rooms[j])
 observe()
 if(s.steps>0)s.steps--
 else{s.steps=stride-1;tick()}
}
function travel(r,mode){
 let [n,b]=price(mode,r)
 if(n>s.left||s.in||r===s.r||mode==='fly'&&(s.r>=9||r>=9))return
 s.hidden=false
 if(mode==='walk'){
 for(let j of path(s.r,r)){footstep(j);if(s.day)break}
 }else{
 heat(0,b);s.smoke=n+1;s.r=r;s.visited.push(r);tick(n)
 if(!s.day)note(mode==='fog'?'La nebbia sotto le porte alimenta le dicerie.':'Un battito d’ali sopra il ponte. Cresce la superstizione.')
 }
}
function summon(i,count=1){
 return live().filter(c=>active(c)&&c.r!==i&&path(c.r,i)&&(!shaken()||i<18)).sort((a,b)=>distance(a.r,i)-distance(b.r,i)).slice(0,count)
}
function lure(r,count=1){
 let list=summon(r,count)
 for(let c of list){c.target=r;c.wait=0;c.reason='segue i ratti'}
 note('Ratti a '+rooms[r]+'. '+(list.length?list.map(c=>c.name).join(' e ')+' in arrivo.':'Nessuno si muove.'))
}
function tolerance(c){
 let a=(Math.sin(s.seed*23+s.night*57+c.i*133+1)*12345)%1
 return Math.min(c.hp*.97+c.stress, (1.02+Math.abs(a)*.95)*(c.deep||c.trance?1.38:1)*(c.frail?.82:1))
}
function beginBite(c){
 let limit=tolerance(c)
 return {id:c.i,taken:0,limit,awake:active(c),cried:false,initial:c.hp,prior:c.stress}
}
function swallow(b,dt){
 let c=s.crew[b.id]
 let amt=Math.min(c.hp,10-s.blood,dt*(.51+.075*Math.sin(5*b.taken+b.id)))
 if(amt<=0)return
 if(b.taken===0){s.hidden=false;s.sips++;observe(true)}
 b.taken+=amt;s.blood=Math.min(10,s.blood+amt);c.hp=Math.max(0,c.hp-amt);c.stress+=amt
 if(!b.cried&&(c.stress>=b.limit||b.awake&&b.taken>.32)){
 b.cried=true;c.sleep=0;c.trance=false;c.deep=false;c.reason='terrorizzato';c.target=null
 heat(16,7);clue(s.r);observe(true);fright(s.r);noise(s.r,2,c.name+' grida',c.i)
 }
 if(c.hp<.001){c.hp=0;s.dead++;clue(c.r,3);heat(22,16);note(c.name+' non respira più.');fright(s.r)}
}
function endBite(b){
 let c=s.crew[b.id]
 if(!b.taken)return
 c.frail=true;c.last=s.night
 if(c.hp&& !b.cried){
 if(c.stress>b.limit*.70){clue(s.r);heat(6,4);note(c.name+' si agita. Il morso ha lasciato un segno.')}
 else note(c.name+(b.awake?' ti ha visto.':' continua a dormire. Nessun grido.'))
 }
 tick(b.taken<.85?1:b.taken<1.8?2:3)
}
function act(key,r,i){
 if(s.day)return
 let c=s.crew[i]
 s.report=''
 if(key==='out'){s.in=false;s.hidden=true;s.report='Sei nascosto. Muoviti o agisci qui.';return}
 if(key==='wait'){tick();return}
 if(key==='sleep'){s.home=r;s.in=true;morning();return}
 if(key==='whisper'){
 s.whispers.push(r);heat(34,9);fright(r)
 if(shaken())note('Una voce a '+rooms[r]+'. I marinai evitano la stiva.')
 else noise(r,4,'Voci nel buio')
 }
 if(key==='calm'){s.quiet++;heat(-20,-8);note('Silenzio. Gli uomini tornano a respirare.') }

 if(key==='rats'){heat(5,0);lure(r)}
 if(key==='sleepy'){heat(0,8);c.deep=true;c.sleep=8;c.target=null;note(c.name+' dorme per altri 7 turni.')}
 if(key==='command'){heat(4,11);c.reason='segue il richiamo';c.trance=true;c.sleep=0;c.target=r;c.wait=0;note(c.name+' obbedisce. Destinazione · '+rooms[r]+'.')}
 if(key==='dark'){s.lamps=s.lamps.filter(v=>v!==r);s.hidden=true;s.report='La lanterna si è spenta.'}
 if(key==='hide'){s.hidden=true;s.report='Sei invisibile finché resti fermo.'}
 if(key==='lock'){
 s.locked=s.locked.includes(r)?s.locked.filter(a=>a!==r):[...s.locked,r]
 s.report=s.locked.includes(r)?'Accesso bloccato. Puoi uscire normalmente.':'Passaggio aperto.'
 }
 if(key==='clean'){s.trace=s.trace.filter(v=>v!==r);s.report='Hai cancellato le tracce locali.'}
 if(key==='erase'){s.hidden=true;s.accusers=s.accusers.filter(v=>v!==i);s.found=s.found.filter(v=>v!==i);heat(-6,7);note(c.name+' non ricorda più il tuo volto.')}
 if(key==='special'){
 s.hidden=false;observe()
 s.used.push(r)
 if(r===7){heat(19,0);noise(7,5,'La campana suona')}
 if(r===11){heat(-5,-19);s.order=[];s.accusers=s.accusers.filter(i=>s.crew[i].hp);if(s.accusers.shift()!==undefined)note('Una deposizione è sparita dallo studio.');note('L’ordine di ispezione è finito nel fuoco.')}
 if(r===9){s.wind=true;note('Hai corretto la rotta sulle carte.')}
 if(r===16){s.patch=true;note('Lo scafo è pronto per il mare grosso.')}
 if(r===13||r===19){for(let p of here(r))p.sleep=9;note('Il vino speziato ha fatto effetto.')}
 if(r===15){c.hp=Math.min(3,c.hp+.9);note(c.name+' ha ripreso colore.')}
 if(r===0){heat(-15,-12);note('La scialuppa alla deriva spiega le sparizioni.')}
 if(r===10){s.order=[beds.find(b=>b!==s.home&&!s.marks.includes(b))??18];note('Ispezione deviata a '+rooms[s.order[0]]+'.')}
 if(r===8){heat(32,4);for(let p of live())if(active(p)){p.target=8;p.wait=0}note('Il fragore della catena richiama tutti a prua.')}
 if(r===24){s.tools.push('corda');note('Hai preso una cima per sbarrare una porta a distanza.')}
 if(r===14){s.tools.push('chiave');note('La chiave apre un rifugio supplementare in cabina.')}
 }
 if(key==='rope'){s.tools=s.tools.filter(x=>x!=='corda');s.locked.push(r);s.report='Passaggio sbarrato.'}
 fright(r)
 tick(key==='calm'?4:['clean','special','erase','command','whisper'].includes(key)?2:1)
}
function refuges(){return s.tools.includes('chiave')?[...beds,14]:[...beds]}
function checks(){
 if(exhaustive())return refuges()
 if(shaken())return []
 if(s.order&&!panic())return s.order
 let ranked=refuges().sort((a,b)=>s.trace.reduce((v,t)=>v+distance(t,a)-distance(t,b),0))
 if(panic())return [...new Set([s.origin,...ranked])].slice(0,2)
 if(s.trace.length>=2||s.accusers.some(i=>s.crew[i].hp))return ranked.slice(0,1)
 return s.marks
}
function morning(){
 s.day=true
 s.accusers=s.accusers.filter(i=>s.crew[i].hp)
 if(s.accusers.length)note('Dicono di aver visto il clandestino · '+s.accusers.map(i=>s.crew[i].name).join(', ')+'.')
 let fail=!s.in?'La luce ti sorprende fuori dal rifugio.':s.blood<hunger?'La fame ti trascina fuori alla luce del sole.':live().length<2?'La nave va alla deriva.':s.accusers.length>=3?'Tre uomini ti hanno riconosciuto. Il capitano ordina di aprire ogni cassa.':exhaustive()?'Il terrore ha preso il sopravvento. All’alba aprono tutte le casse.':checks().includes(s.home)?(inspector()?.name||'Un marinaio')+' apre il tuo rifugio a mezzogiorno.':''
 s.blood=Math.max(0,s.blood-hunger)
 if(!fail&&shaken())note('All’alba nessuno ha voluto mettere piede nella stiva.')
 if(!fail&&panic())note('Hanno aperto due casse. Erano vuote.')
 if(!s.sips)note('Nessun nuovo malato alla visita del mattino.')
 if(!fail){
 let delay=(s.night===4&&!s.patch&&s.crew[2].hp<2)||(!s.crew[3].hp&&s.night%3===0)
 if(delay&&!s.wind)note('Abbiamo perduto un giorno '+(s.night===4?'nella tempesta.':'cercando la rotta.'))
 else s.legs--
 if(s.legs){
 for(let j of [8,4]){
 let p=live().filter(c=>c.hp<2.8&&c.i!==j).sort((a,b)=>a.hp-b.hp)[0]
 if(p&&s.crew[j].hp>=2&&(j===8||s.night%2===0)){p.hp=Math.min(3,p.hp+(j===8?.7:.45));note(s.crew[j].name+' ha rimesso in piedi '+p.name+'.')}
 }
 s.marks=s.trace.length>=3&&!shaken()?[refuges().sort((a,b)=>distance(a,s.trace[0])-distance(b,s.trace[0]))[0]]:[]
 heat(-17,-13)
 if(s.marks.length)note('Tracce vicino a '+rooms[s.marks[0]]+'. Domani controlleranno lì.')

 }
 }
 s.log.push({n:s.night,lines:s.events.slice()})
 if(fail||!s.legs){
 s.won=!fail;s.end=fail||(s.seen===0&&!s.dead?'Il clandestino':s.dead>=6?'La nave dei dannati':'Il cane nero di Whitby')
 s.score=Math.max(0,(7-s.legs)*100+(s.won?500:0)+Math.round(10*s.blood)-15*s.seen-20*s.dead)
 }
}
