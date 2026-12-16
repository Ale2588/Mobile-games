const rooms='Scialuppa|Poppa|Sartie|Timone|Ponte|Argano|Albero|Campana|Ancora|Carte|Capitano|Studio|Cuccette|Cambusa|Cabina|Infermeria|Officina|Amache|Bauli|Cantina|Terra|Sacchi|Casse|Botti|Cime|Stoffe|Catene'.split('|')
const beds=[18,20,22,25],stairs=[1,4,7],zone=i=>Math.floor(i%9/3)
const people=[
 ['Orlov','capitano',[10,9,3,4,3,9,10],'Firma le ispezioni se manca il secondo.'],
 ['Volkov','secondo',[11,12,13,22,13,4,3,2,11],'Segue le tracce. Alla sua morte subentra Orlov.'],
 ['Petrof','carpentiere',[16,7,6,5,16,17],'Ripara lo scafo alla quarta notte. Gli servono due forze.'],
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
 s={seed,night:1,legs:7,home:22,blood:6,fear:0,log:[],marks:[],seen:0,dead:0,tools:[],accusers:[],crew:people.map(([name,job],i)=>({name,job,i,hp:3}))}
 sunset()
}
function sunset(){
 Object.assign(s,{in:true,r:s.home,left:22,lamps:[1,3,7,9,10,11,12,13,14,15,16,17,19,22,25],locked:[],events:[],trace:[],found:[],visited:[],used:[],day:false,report:'',order:null,smoke:0,hidden:false,wind:false,patch:false,sips:0,alarm:0})
 for(let c of live()){
 let a=people[c.i][2],k=s.night===1?0:(s.seed+c.i+s.night)%a.length
 Object.assign(c,{k,r:a[k],sleep:0,wait:0,target:null,trance:false})
 if([0,5,6].includes(c.i)){c.r=[10,0,0,0,0,12,17][c.i];c.sleep=12}
 if(c.hp===1){c.r=15;c.sleep=10}
 if([5,6].includes(c.i)&&!s.crew[11-c.i].hp){c.sleep=0;c.target=s.home}
 if(s.fear>=4&&c.i===7)c.target=s.home
 }
 if(s.night===1)s.report='Mirko dorme alle cuccette. Sava scende verso le casse. Puoi cambiare i loro piani.'
 else s.report=s.marks.length?'Ispezione prevista a '+s.marks.map(nameOf).join(' e ')+'.':'Le guardie hanno cambiato turno.'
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
 let a=people[c.i][2]
 return c.target??a[(c.k+1)%a.length]
}
function destination(c){return path(c.r,goal(c))?.[0]??c.r}
function note(t){s.events.push(t);s.report=t}
function clue(r,n=1){for(let i=0;i<n;i++)s.trace.push(r)}
function observe(forced=false,ignore=-1){
 if(s.in||(!forced&&(s.hidden||s.smoke||!lit(s.r))))return
 for(let c of here(s.r))if(active(c)&&(forced||[1,7,9].includes(c.i))&&c.i!==ignore&&!s.found.includes(c.i)){
 s.found.push(c.i);if(!s.accusers.includes(c.i))s.accusers.push(c.i);s.seen++;clue(s.r,2)
 note(c.name+' ti ha visto a '+rooms[s.r]+'.')
 }
}
function tick(n=1){
 while(n-->0&&!s.day){
 s.left--
 if(s.left%2===0){
 for(let c of live()){
 if(asleep(c)||c.wait>0)continue
 let dest=goal(c)
 c.r=destination(c)
 if(c.r===dest){
 if(c.target!==null){c.target=null;c.wait=5}
 else c.k=(c.k+1)%people[c.i][2].length
 }
 if(active(c)&&[1,7,9].includes(c.i)&&!lit(c.r)&&s.fear>=2)s.lamps.push(c.r)
 }
 }
 observe()
 for(let c of live()){if(c.wait)c.wait--;if(c.sleep)c.sleep--;if(!c.wait&&c.target===null)c.trance=false}
 if(s.smoke)s.smoke--
 if(s.left<=0)morning()
 }
}
function price(mode,r){
 if(mode==='fog')return [2,2]
 if(mode==='fly')return [1,1]
 return [path(s.r,r)?.length??99,0]
}
function travel(r,mode){
 let [n,b]=price(mode,r)
 if(n>s.left||b>s.blood||s.in||r===s.r||mode==='fly'&&(s.r>=9||r>=9))return
 s.blood-=b;s.hidden=false
 if(mode==='walk'){
 for(let j of path(s.r,r)){
 s.r=j;s.visited.push(j);observe();tick()
 if(s.day)break
 }
 }else{
 s.smoke=n+1;s.r=r;s.visited.push(r);tick(n)
 }
}
function summon(i,count=1){
 return live().filter(c=>active(c)&&c.r!==i&&path(c.r,i)).sort((a,b)=>distance(a.r,i)-distance(b.r,i)).slice(0,count)
}
function lure(r,count=1){
 let list=summon(r,count)
 for(let c of list){c.target=r;c.wait=0}
 note(list.map(c=>c.name).join(' e ')+' verso '+rooms[r]+'.')
}
function drain(c){
 if(s.in||s.r!==c.r||!c.hp||s.blood>=10)return
 s.hidden=false
 observe(true,c.i)
 if(active(c))observe(true)
 c.hp--;s.blood++;s.sips++;c.wait=3
 if(c.hp===0){
 s.dead++;clue(c.r,3);note(c.name+' manca all’appello.');s.alarm++
 }else if(c.hp===1){
 c.sleep=0;clue(c.r);note(c.name+' si sveglia in un bagno di sudore.')
 }else note('Due segni sul collo di '+c.name+'.')
 tick()
}
function act(key,r,i){
 if(s.day)return
 let c=s.crew[i]
 s.report=''
 if(key==='out'){s.in=false;s.hidden=true;s.report='Sei nascosto. Muoviti o agisci qui.';return}
 if(key==='wait'){tick();return}
 if(key==='sleep'){s.home=r;s.in=true;morning();return}
 if(key==='bite'){drain(c);return}
 if(key==='rats'){s.blood--;lure(r)}
 if(key==='sleepy'){s.blood--;c.sleep=8;c.target=null;note(c.name+' dorme per sette mosse.')}
 if(key==='command'){s.blood-=2;c.trance=true;c.sleep=0;c.target=r;c.wait=0;note(c.name+' obbedisce. Destinazione · '+rooms[r]+'.')}
 if(key==='dark'){s.lamps=s.lamps.filter(v=>v!==r);s.hidden=true;s.report='La lanterna si è spenta.'}
 if(key==='hide'){s.hidden=true;s.report='Sei invisibile finché resti fermo.'}
 if(key==='lock'){
 s.locked=s.locked.includes(r)?s.locked.filter(a=>a!==r):[...s.locked,r]
 s.report=s.locked.includes(r)?'Accesso bloccato. Puoi uscire normalmente.':'Passaggio aperto.'
 }
 if(key==='clean'){s.trace=s.trace.filter(v=>v!==r);s.report='Hai cancellato le tracce locali.'}
 if(key==='erase'){s.hidden=true;s.accusers=s.accusers.filter(v=>v!==i);s.found=s.found.filter(v=>v!==i);s.blood--;note(c.name+' non ricorda più il tuo volto.')}
 if(key==='special'){
 s.hidden=false;observe()
 s.used.push(r)
 if(r===7)lure(7,3)
 if(r===11){s.order=[];s.accusers=s.accusers.filter(i=>s.crew[i].hp);if(s.accusers.shift()!==undefined)note('Una deposizione è sparita dallo studio.');note('L’ordine di ispezione è finito nel fuoco.')}
 if(r===9){s.wind=true;note('Hai corretto la rotta sulle carte.')}
 if(r===16){s.patch=true;note('Lo scafo è pronto per il mare grosso.')}
 if(r===13||r===19){for(let p of here(r))p.sleep=9;note('Il vino speziato ha fatto effetto.')}
 if(r===15){c.hp++;note(c.name+' ha ripreso colore.')}
 if(r===0){s.alarm=Math.max(-2,s.alarm-2);note('La scialuppa alla deriva spiega le sparizioni.')}
 if(r===10){s.order=[beds.find(b=>b!==s.home&&!s.marks.includes(b))??18];note('Ispezione deviata a '+rooms[s.order[0]]+'.')}
 if(r===8){s.alarm+=2;for(let p of live())if(active(p)){p.target=8;p.wait=0}note('Il fragore della catena richiama tutti a prua.')}
 if(r===24){s.tools.push('corda');note('Hai preso una cima per sbarrare una porta a distanza.')}
 if(r===14){s.tools.push('chiave');note('La chiave apre un rifugio supplementare in cabina.')}
 }
 if(key==='rope'){s.tools=s.tools.filter(x=>x!=='corda');s.locked.push(r);s.report='Passaggio sbarrato.'}
 tick(['clean','special'].includes(key)?2:1)
}
function refuges(){return s.tools.includes('chiave')?[...beds,14]:beds}
function checks(){return s.order??s.marks}
function morning(){
 s.day=true
 s.accusers=s.accusers.filter(i=>s.crew[i].hp)
 if(s.accusers.length)note('Dicono di aver visto il clandestino · '+s.accusers.map(i=>s.crew[i].name).join(', ')+'.')
 let fail=!s.in?'La luce ti sorprende fuori dal rifugio.':s.blood<2?'La fame ti trascina fuori alla luce del sole.':live().length<2?'La nave va alla deriva.':s.accusers.length>=3?'Tre uomini ti hanno riconosciuto. Il capitano ordina di aprire ogni cassa.':checks().includes(s.home)&&inspector()?inspector().name+' apre il tuo rifugio a mezzogiorno.':''
 s.blood=Math.max(0,s.blood-2)
 let witnesses=s.found.filter(i=>s.crew[i].hp)
 s.fear=Math.max(0,Math.min(8,s.fear+s.alarm+witnesses.length+Math.ceil(s.trace.length/2)-1))
 if(!s.sips)note('Nessun nuovo malato alla visita del mattino.')
 if(!fail){
 let delay=(s.night===4&&!s.patch&&s.crew[2].hp<2)||(!s.crew[3].hp&&s.night%3===0)
 if(delay&&!s.wind)note('Abbiamo perduto un giorno '+(s.night===4?'nella tempesta.':'cercando la rotta.'))
 else s.legs--
 if(s.legs){
 for(let j of [8,4]){
 let p=live().filter(c=>c.hp<3&&c.i!==j).sort((a,b)=>a.hp-b.hp)[0]
 if(p&&s.crew[j].hp>=2&&(j===8||s.night%2===0)){p.hp++;note(s.crew[j].name+' ha rimesso in piedi '+p.name+'.')}
 }
 let list=refuges().sort((a,b)=>s.trace.reduce((v,t)=>v+distance(t,a)-distance(t,b),0))
 s.marks=inspector()&&s.fear>=2?(s.trace.length?list:[s.home,...list.filter(b=>b!==s.home)]).slice(0,s.fear>=5?2:1):[]
 if(s.marks.length)note(inspector().name+' ha segnato col gesso i vani da aprire domani · '+s.marks.map(nameOf).join(', ')+'.')
 }
 }
 s.log.push({n:s.night,lines:s.events.slice()})
 if(fail||!s.legs){
 s.won=!fail;s.end=fail||(s.seen===0&&!s.dead?'Il clandestino':s.dead>=6?'La nave dei dannati':'Il cane nero di Whitby')
 s.score=Math.max(0,(7-s.legs)*100+(s.won?500:0)+10*s.blood-15*s.seen-20*s.dead)
 }
}
