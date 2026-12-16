const pos=[[180,53],...[0,1,2,3,4,5].flatMap((j)=>[-1,0,1].map(k=>[180+k*[68,86,91,91,86,71][j],118+j*67])),[180,520]]
const decks=['Coperta','Alloggi','Stiva'],floor=p=>Math.floor(p/20),site=p=>p%20,desc=p=>decks[floor(p)]+' · '+(site(p)<7?'prua':site(p)<13?'centro':'poppa')
const edges=Array.from({length:60},()=>[])
function link(a,b){edges[a].push(b);edges[b].push(a)}
for(let off of [0,20,40]){
 for(let i=1;i<=18;i++){
 if(i%3)link(off+i,off+i+1)
 if(i<=15&&![5,11].includes(i))link(off+i,off+i+3)
 if(i<=3)link(off,off+i)
 if(i>=16)link(off+19,off+i)
 }}
for(let i of [5,17])link(i,i+20)
for(let i of [8,14])link(i+20,i+40)
const paths=edges.map((_,start)=>{
 let r=[],q=[start];r[start]=[start]
 for(let i of q)for(let j of edges[i])if(!r[j]){r[j]=[...r[i],j];q.push(j)}
 return r
})
const dist=(a,b)=>paths[a][b].length-1
function initial(seed){
 return {cap:19,foe:seed%2?40:43,seed,limit:44,choice:null,extra:false,turn:0,bell:2,lure:0,cross:1,sleep:8,hold:null,life:0,log:'',done:'',line:[],crew:[16,seed%3===0?9:12,24,seed%4===0?33:35,47].map((p,id)=>({p,id,name:['Petrof','Mirko','Dimitri','Ivan','Lev'][id],state:'alone'})),jobs:[10,26,52].map((p,i)=>({p,name:['Vele','Falla','Pompa'][i],left:5})),target:16}
}
function worker(a,j){return a.crew.find(c=>c.p===j.p&&c.state==='work')}
function jobAt(a,p){return a.jobs.find(j=>j.p===p)}
function ready(a){return a.jobs.every(j=>!j.left)}
function aboard(a){return a.crew.filter(c=>c.state==='safe').length}
function nearest(a,group,from=a.cap){return group.slice().sort((x,y)=>dist(from,x.p)-dist(from,y.p))[0]}
function route(a){
 if(a.extra){
 if(a.line.length||!['alone','held'].includes(a.crew[a.rescue].state))return 19
 return a.crew[a.rescue].p
 }
 if(ready(a)&&aboard(a)+a.line.length>=2)return 19
 if(a.hold!==null)return a.crew[a.hold].p
 if(a.target!=null&&a.cap!==a.target)return a.target
 let job=a.jobs.find(j=>j.left&&!worker(a,j))
 if(job)return job.p
 if(a.line.length+aboard(a)>=2)return 19
 return nearest(a,a.crew.filter(c=>c.state==='alone'))?.p??19
}
function join(a,c){
 c.state='line';c.p=a.line.at(-1)?.p??a.cap;a.line.push(c)
}
function release(a){if(a.hold!=null){a.crew[a.hold].state='alone';a.hold=null;a.life=0}}
function hunt(a){
 if(a.sleep){a.sleep--;return}
 if(a.hold!==null){
 if(--a.life===0){let c=a.crew[a.hold];c.state='dead';a.hold=null;a.log=c.name+' è sparito. Sul ponte resta il suo berretto.';a.sleep=2}
 return
 }
 let quarry=nearest(a,a.crew.filter(c=>c.state==='work'),a.foe)||a.line.at(-1)||nearest(a,a.crew.filter(c=>c.state==='alone'),a.foe)
 let goal=a.lure?0:quarry?.p??a.cap
 if(a.lure||a.turn%3!==0||ready(a))a.foe=paths[a.foe][goal][1]??a.foe
 if(a.lure){a.lure--;return}
 if(a.foe===a.cap&&a.cap!==19){
 if(!a.cross){a.done='La lanterna si è spenta.';return}
 a.cross=0;a.foe=40;a.sleep=3;a.log='La croce si spezza. Dracula si ritira in stiva.';return
 }
 let c=a.crew.find(c=>c.p===a.foe&&!['dead','safe'].includes(c.state))
 if(c){
 let i=a.line.indexOf(c)
 if(i>=0)a.line.splice(i).slice(1).forEach(m=>m.state='alone')
 c.state='held';a.hold=c.id;a.life=5
 }
}
function lastCall(a){
 let c=nearest(a,a.crew.filter(c=>['held','alone'].includes(c.state)&&2*dist(19,c.p)<=8&&(c.state!=='held'||a.life>=dist(19,c.p)||a.bell)))
 if(a.extra||!c){a.done='win';return}
 a.choice=c.id
}
function decide(a,go){
 if(a.choice===null)return
 a.rescue=a.choice;a.choice=null
 if(!go){a.done='win';return}
 a.extra=true;a.limit=a.turn+8;a.target=null
 a.log='I tuoi uomini tengono la rotta. Hai otto mosse.'
}
function failure(a){
 if(a.extra)return 'Gli uomini hanno tenuto la rotta per otto mosse. Non sei tornato al timone in tempo.'
 const missing=a.jobs.filter(j=>j.left).map(j=>j.name.toLowerCase())
 let needs=[]
 if(missing.length)needs.push('Lavori incompleti: '+missing.join(', ')+'.')
 if(aboard(a)<2)needs.push('Al timone ci sono '+aboard(a)+' marinai su 2.')
 if(a.cap!==19)needs.push('Il capitano non è al timone.')
 return needs.join(' ')
}
function advance(a,n){
 if(a.done||a.choice!==null)return
 a.log=''
 if(n==='bell'){
 if(!a.bell||a.lure)return
 release(a);a.bell--;a.sleep=0;a.lure=5;a.log='La campana lo chiama a prua. Corri.';return
 }
 let here=jobAt(a,a.cap)
 if(n==='act'){
 if(here?.left&&!worker(a,here)&&a.line.length){
 let c=a.line.pop();c.state='work';c.p=a.cap;a.log=c.name+' resta qui. Puoi proseguire.'
 }else if(here?.left&&!worker(a,here))here.left--
 }else if(edges[a.cap].includes(n)){
 let old=a.cap,trail=a.line.map(c=>c.p),ix=trail.indexOf(n)
 a.line.forEach((c,i)=>{if(ix<0||i<=ix)c.p=i?trail[i-1]:old})
 a.cap=n
 if(a.target===n||a.target===16&&old===19)a.target=null
 let found=a.crew.find(c=>c.p===n&&['held','alone'].includes(c.state))
 if(found){
 if(found.state==='held'){release(a);a.foe=40;a.sleep=3}
 found.state='line';found.p=trail.at(-1)??old;a.line.push(found);a.log=found.name+' ti segue.'
 }
 }else return
 a.turn++
 for(let j of a.jobs){
 let c=worker(a,j)
 if(c&&j.left&&!--j.left){
 c.state='alone';a.log=c.name+' ha finito. Ti aspetta sul posto.'
 if(c.p===a.cap){join(a,c);a.log=c.name+' ha finito e ti segue.'}
 }}
 if(a.cap===19){
 if(a.line.length)a.log='Al timone sono al sicuro.'
 a.line.forEach(c=>{c.state='safe';c.p=19});a.line=[]
 if(ready(a)&&aboard(a)>=2){lastCall(a);return}
 }
 hunt(a)
 if(a.crew.filter(c=>c.state!=='dead').length<2)a.done='Non restano abbastanza uomini.'
 if(!a.done&&a.turn>=a.limit)a.done=failure(a)
}
