const rooms=['Timone','Ponte','Argano','Cuccette','Cambusa','Cabina','Sacchi','Casse','Botti']
const roles=['capitano','secondo','carpentiere','navigatore','cuoco','fratello di Ivan','fratello di Mirko','vedetta']
const names=['Orlov','Volkov','Petrof','Nikolaj','Boris','Mirko','Ivan','Lev']
const route=[2,1,4,3,4,5,4,1]
let s
function start(seed){
 s={seed,night:1,remaining:7,blood:5,fear:0,home:7,log:[],crew:names.map((name,i)=>({name,i,hp:3})),deaths:0}
 dusk()
}
const living=()=>s.crew.filter(c=>c.hp)
const here=r=>living().filter(c=>c.r===r)
const dist=(a,b)=>Math.abs(a%3-b%3)+Math.abs(Math.floor(a/3)-Math.floor(b/3))
const cost=r=>s.in?0:dist(s.pos,r)
const watch=()=>s.crew[7]
const patrol=()=>watch().hp&&!watch().still&&!watch().sleep
const next=()=>route[(s.step+1)%route.length]
const brother=c=>c.i===5||c.i===6?s.crew[11-c.i]:null
function dusk(){
 Object.assign(s,{in:true,pos:s.home,t:8,magic:false,events:[],step:(s.night-1)%8,marked:-1,noise:0,drank:0,seen:[],day:false})
 let a=[5,0,3,5,4,3,1,2],pool=[3,4,5,1,2]
 for(let c of living()){
 let j=c.i
 c.r=j===7?route[s.step]:j===1?0:j===0?5:pool[(j-2+s.seed+s.night-1)%5]
 if(s.night===1)c.r=a[j]
 c.sleep=[3,5].includes(c.r)&&j!==7
 c.still=false
 if(brother(c)&&!brother(c).hp){c.sleep=false;c.r=7}
 }
 if(s.fear>=2&&s.crew[1].hp){
 s.marked=s.home
 if(s.fear>=4){s.crew[1].r=3;s.crew[1].sleep=false}
 }
}
function tick(n){
 while(n-->0){
 s.t--
 if(patrol()&&s.t%2===0){s.step=(s.step+1)%8;watch().r=route[s.step]}
 }
}
function cast(c,r){
 s.magic=true;s.blood--
 if(r===-1){c.sleep=true;s.events.push(c.name+' è caduto in un sonno profondo.')}
 else{c.r=r;c.sleep=false;s.events.push(c.name+' ha seguito il rumore dei ratti in stiva.')}
 c.still=true;tick(1)
}
function move(r){
 let n=cost(r)
 s.pos=r;s.in=false;tick(n)
 if(!s.t)dawn()
}
function bite(c){
 let witnesses=here(c.r).filter(p=>!p.sleep&&p!==c)
 c.hp--;s.drank++;s.blood=Math.min(8,s.blood+1)
 if(!c.sleep&&c.hp)witnesses.push(c)
 for(let p of witnesses)if(!s.seen.includes(p.i)){s.noise++;s.seen.push(p.i);s.events.push(p===c?p.name+' ricorda un volto bianco e un freddo terribile.':p.name+' ha visto un uomo chino su '+c.name+'.')}
 if(!c.hp){
 s.deaths++;s.noise+=2;s.events.push(c.name+' manca all’appello.')
 let b=brother(c)
 if(b?.hp)s.events.push(b.name+' ha giurato che stanotte scenderà fra le casse.')
 }else if(c.hp===1){c.sleep=false;s.noise++;s.events.push(c.name+' si è svegliato tremando. Non riesce a reggersi in piedi.')}
 else s.events.push(c.name+' è pallido. Sul collo, due punti scuri.')
 tick(1)
 if(!s.t)dawn()
}
function dawn(){
 s.day=true
 let fail=''
 if(!s.in)fail='Il sole ti sorprende fuori dalla cassa.'
 else if(s.marked===s.home&&s.crew[1].hp)fail='Volkov solleva il coperchio. È mezzogiorno.'
 else if(living().length<2)fail='Non restano abbastanza uomini per governare la nave.'
 else if(s.blood<2)fail='La fame ti costringe a uscire in pieno giorno.'
 s.blood=Math.max(0,s.blood-2)
 s.fear=Math.max(0,s.fear+(s.noise||-1))
 if(!s.drank)s.events.push('Per una notte non è accaduto nulla. Ho dormito vestito.')
 if(!fail){
 let delay=(s.night===4&&s.crew[2].hp<2)||(!s.crew[3].hp&&s.night%3===0)
 if(delay)s.events.push(s.night===4?'Senza il carpentiere in forze, la tempesta ci è costata un giorno.':'Abbiamo perso la rotta senza Nikolaj. Un giorno perduto.')
 else s.remaining--
 if(s.remaining&&s.fear>=2&&s.crew[1].hp)s.events.push('Domani Volkov farà aprire la cassa in zona «'+rooms[s.home]+'».')
 }
 s.log.push({n:s.night,lines:[...s.events]})
 if(fail||!s.remaining){
 s.end=fail||(s.deaths===0&&!s.seenEver&&!s.seen.length?'Il clandestino':s.deaths>=5?'La nave dei dannati':'L’ombra di Whitby')
 s.won=!fail
 s.score=Math.max(0,(s.won?500:0)+(7-s.remaining)*100+s.blood*10-s.fear*10-s.deaths*20)
 }
 s.seenEver=s.seenEver||s.seen.length>0
}
function retreat(){
 s.in=true;s.home=s.pos;dawn()
}
