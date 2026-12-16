const pos=[[180,53],...[0,1,2,3,4,5].flatMap((j)=>[-1,0,1].map(k=>[180+k*[68,86,91,91,86,71][j],118+j*67])),[180,520]]
const names=['Petrof','Mirko','Dimitri','Vasile','Olgaren','Andrej','Ivan','Stefan','Anton','Yuri','Lev','Boris']
function game(level,seed){
 let z=(seed+level*119)|0,rand=n=>{z=Math.imul(z,1664525)+1013904223|0;return (z>>>0)%n}
 let edges=pos.map(()=>[]),link=(a,b)=>{edges[a].push(b);edges[b].push(a)}
 for(let j=0;j<3;j++){link(0,1+j);link(16+j,19)}
 let blocked=level===0?[]:level===1?[[7,9][rand(2)]]:rand(2)?[1,15]:[3,13]
 for(let i=1;i<=18;i++){
 if(i<=15&&!blocked.includes(i)&&!(i%3===2&&[5,11].includes(i)))link(i,i+3)
 if(i%3!==0)link(i,i+1)
 }
 // Keep both sides of each transverse passage reachable.
 for(let i=2;i<=17;i+=3)if(edges[i].length<2)link(i,i-1)
 const mirror=rand(99)%2,flip=i=>mirror&&i>0&&i<19?i+[-2,2,0][i%3]:i
 let seats=[[16,9,4,3],[13,12,1,5],[16,7,6,2]][level].map(flip)
 if(level)seats[0]=flip([13,16,14][rand(3)])
 let crew=seats.map((p,i)=>({p,name:names[level*4+i],status:'lost'}))
 let a={level,blocked,need:level?3:2,edges,crew,cap:19,foe:0,left:[26,25,24][level],cross:1,bell:1,sleep:[8,7,5][level],lure:0,line:[],safe:0,done:'',note:'',turn:0}
 return a
}
function path(a,from,to){
 let q=[[from]],seen=new Set([from])
 for(let p of q){let i=p[p.length-1];if(i===to)return p
 for(let n of a.edges[i])if(!seen.has(n)){q.push([...p,n]);seen.add(n)}}
}
function forecast(a){
 let lost=a.crew.filter(c=>c.status==='lost').sort((b,c)=>path(a,a.foe,b.p).length-path(a,a.foe,c.p).length)
 let prey=a.line.at(-1)||lost[0],goal=a.lure?0:prey?prey.p:a.cap
 return {prey,step:a.sleep?a.foe:path(a,a.foe,goal)[1]??a.foe}
}
function move(a,n){
 if(a.done)return
 if(n==='bell'){if(!a.bell||a.sleep)return;a.lure=4;a.bell--;a.note='La campana lo richiama a prua.';return}
 if(n!==a.cap&&!a.edges[a.cap].includes(n))return
 let old=a.cap,begin=a.foe,{step}=forecast(a),awake=!a.sleep
 a.note='';a.left--;a.turn++
 let before=a.line.map(c=>c.p)
 if(n!==old){
 let ix=before.indexOf(n)
 a.line.forEach((c,i)=>{if(ix===-1||i<=ix)c.p=i?before[i-1]:old})
 let found=a.crew.find(c=>c.status==='lost'&&c.p===n)
 if(found){found.status='following';found.p=before.at(-1)??old;a.line.push(found);a.note=found.name+' ti segue. '+(a.line.length>1?'La fila si allunga.':'Riportalo al timone.')}
 a.cap=n
 }
 if(a.sleep)a.sleep--;else if(a.lure)a.lure--
 a.foe=step
 if(n===19&&a.line.length){
 a.safe+=a.line.length;a.note=a.line.length===1?a.line[0].name+' è al sicuro.':'Hai salvato '+a.line.length+' uomini.'
 a.line.forEach(c=>c.status='safe');a.line=[]
 }
 let caught=awake&&n!==19&&(n===step||n===begin&&step===old)
 let hit=awake&&step!==19&&a.crew.find(c=>['lost','following'].includes(c.status)&&c.p===step)
 if(caught||(a.cross&&hit?.status==='following')){
 if(!a.cross){a.done='Il capitano è scomparso.';return}
 a.cross--;a.foe=0;a.sleep=2;a.lure=0;a.note=(caught?'La croce ti protegge.':'La croce salva '+hit.name+'.')+' Hai due passi di vantaggio.'
 }else if(hit){
 hit.status='dead';a.note=hit.name+' è sparito nel buio.'
 let j=a.line.indexOf(hit);if(j>=0){a.line.splice(j).slice(1).forEach(c=>c.status='lost')}
 }
 let rest=a.crew.filter(c=>c.status==='lost'||c.status==='following').length
 if(a.safe+rest<a.need)a.done='Troppo pochi per governare la nave.'
 else if(!a.left||!rest)a.done=a.safe>=a.need?'win':'L’alba vi ha sorpresi sul ponte.'
}
