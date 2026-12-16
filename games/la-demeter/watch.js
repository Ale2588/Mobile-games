const rooms=['Timone','Scala','Vele','Scala','Prua','Cabina','Scala','Cambusa','Scala','Brande','Barili','Scala','Casse','Scala','Pompa']
const titles=['Capitano','Petrof','Mirko','Dimitri','Ivan'],short=['Cap.','Petrof','Mirko','Dimitri','Ivan']
const skills=['Tiene il timone anche nella burrasca.','Ripara le vele più in fretta.','Fa un passo in più a ogni turno.','Svuota la sentina più in fretta.','Fa da guardia anche da solo al buio.']
const names=['Coperta','Alloggi','Stiva'],area=i=>names[Math.floor(i/5)]+' · '+rooms[i]
const adj=rooms.map((_,i)=>[i-1,i+1,i-5,i+5].filter(n=>n>=0&&n<15&&(Math.abs(n-i)===1?Math.floor(n/5)===Math.floor(i/5):rooms[i]==='Scala')))
const routes=adj.map((_,i)=>{let way=[],q=[i];way[i]=[i];for(let p of q)for(let n of adj[p])if(!way[n]){way[n]=way[p].concat(n);q.push(n)}return way})
const distance=(i,j)=>routes[i][j].length-1
const clock=t=>String(t>>2).padStart(2,'0')+':'+['00','15','30','45'][t%4]
function start(seed){
 const crew=[0,1,7,8,5].map((p,id)=>({p,id,path:[],pace:1,oil:null,trap:0,dead:false}))
 return {seed,crew,trouble:null,turn:0,sailed:0,water:3,damage:2,oil:64,lights:rooms.map((_,i)=>[0,2,7,14].includes(i)),foe:seed%2?10:12,aim:12,wake:3,echo:0,bell:1,events:[],outcome:'',seen:false,last:null}
}
function party(a,p){return a.crew.filter(c=>!c.dead&&!c.trap&&c.p===p)}
function survivors(a){return a.crew.filter(c=>!c.dead).length}
function seen(a){return !a.wake&&(a.lights[a.foe]||a.crew.some(c=>!c.dead&&(c.p===a.foe||(!c.trap&&distance(c.p,a.foe)===1&&a.lights[c.p]))))}
function send(c,path,pace,oil=null,group=false){c.group=group;c.path=path.slice();c.pace=pace;c.oil=oil}
function speed(c){return [1,2,4][c.pace]+(c.id===2&&!c.group?1:0)}
function ringBell(a){
 if(!a.bell||a.outcome)return
 a.bell--;a.echo=3;a.wake=0
 for(let c of a.crew)if(c.trap)c.trap=0
 a.events=['Il rintocco libera chi è in pericolo. Dracula punta a prua per tre turni.']
}
function tick(a){
 if(a.outcome)return []
 const events=a.events=[],say=x=>events.push(x),noises=[],travel=[]
 a.turn++
 const priorOil=a.oil,priorWet=a.water,priorDamage=a.damage
 for(let c of a.crew){
 let steps=[c.p];travel.push(steps)
 if(c.dead||c.trap)continue
 let moving=c.path.length>0
 for(let i=0;i<speed(c)&&c.path.length;i++){
 c.p=c.path.shift();steps.push(c.p)
 }
 if(moving&&c.pace===2)noises.push(c.p)
 if(moving&&!c.path.length)say(titles[c.id]+' arriva · '+area(c.p))
 if(!c.path.length&&c.oil!==null){
 if(c.oil&&!a.oil)say('La riserva di petrolio è vuota.')
 else{a.lights[c.p]=c.oil;say(rooms[c.p]+(c.oil?' si illumina.':' torna al buio.'))}
 c.oil=null
 }
 }
 for(let c of a.crew)if(c.trap){
 if(party(a,c.p).length||a.lights[c.p]){c.trap=0;a.wake=2;a.foe=12;say(titles[c.id]+' è salvo.')}
 else if(!--c.trap){c.dead=true;a.wake=1;say(titles[c.id]+' è scomparso.')}
 else say(titles[c.id]+' ha ancora un turno. '+area(c.p))
 }
 if(a.trouble!==null&&party(a,a.trouble).length){
 say(a.trouble===4?'Cima liberata a prua.':'La presa della pompa è libera.')
 a.trouble=null
 }
 if(a.trouble===null&&[6+a.seed%3,13+Math.floor(a.seed/3)%3].includes(a.turn)){
 let place=(a.turn<10)===(a.seed%2===0)?4:10
 if(!party(a,place).length){a.trouble=place;say(place===4?'Una cima blocca le vele. Manda un uomo a prua!':'Barili caduti! Manda un uomo ai barili per liberare la pompa.')}
 }
 const helm=party(a,0),sails=party(a,2),pump=party(a,14)
 const gust=[5,10+Math.floor(a.seed/5)%2,16+Math.floor(a.seed/9)%2].includes(a.turn)
 if(gust){a.damage+=3;a.water+=2;say('Burrasca! Vele strappate e acqua in stiva.')}
 if(a.turn%2===0)a.water++
 if(a.turn%4===0)a.damage++
 if(a.trouble!==4&&sails.length&&a.damage){a.damage=Math.max(0,a.damage-(sails.some(c=>c.id===1)?2:1));noises.push(2);if(!a.damage)say('Vele in ordine. Puoi spostare il marinaio.')}
 if(a.trouble!==10&&pump.length&&a.water){a.water=Math.max(0,a.water-(pump.some(c=>c.id===3)?3:2));noises.push(14);if(!a.water&&priorWet>0)say('Sentina asciutta.')}
 a.damage=Math.min(6,a.damage)
 if(!helm.length)say('Timone incustodito. La nave non avanza.')
 else if(a.trouble===4)say('La nave è ferma. Libera la cima a prua.')
 else if(a.damage>=4)say('Vele a brandelli. Manda qualcuno alle vele.')
 else if(gust&&!helm.some(c=>c.id===0))say('Serve il capitano per tenere la rotta nella burrasca.')
 else a.sailed=Math.min(14,a.sailed+1)
 if(a.water>=6)say('Acqua a '+a.water+'/9. Servono uomini alla pompa!')
 if(a.damage===3&&priorDamage<3)say('Le vele stanno cedendo.')
 if(a.wake){if(!--a.wake)say('Una cassa si apre in stiva.')}
 else if(!a.crew.some(c=>c.trap)){
 const old=a.foe,near=party(a,old).filter(c=>c.pace!==0||a.lights[old])
 if(a.echo)a.aim=4
 else if(near.length)a.aim=old
 else if(noises.length)a.aim=noises.sort((x,y)=>distance(old,x)-distance(old,y))[0]
 else{
 const sensed=a.crew.filter(c=>!c.dead&&distance(old,c.p)<=2&&(c.pace!==0||a.lights[c.p]))
 if(sensed.length)a.aim=sensed.sort((c,b)=>party(a,c.p).length-party(a,b.p).length||distance(old,c.p)-distance(old,b.p))[0].p
 else if(a.aim===old||a.turn%4===0)a.aim=[0,14,7,2,9,10][(a.seed+a.turn)%6]
 }
 a.foe=routes[old][a.aim][1]??old
 let p=a.foe,group=party(a,p)
 if(a.echo){if(!--a.echo)say('Il richiamo della campana svanisce.')}
 else if(a.lights[p]){
 a.lights[p]=false;say('Una fiamma si spegne · '+area(p))
 }else if(group.length>=2||group.some(c=>c.id===4)){
 a.wake=1;a.foe=12;say('Dracula è stato respinto · '+area(p))
 }else if(group.length){
 let c=group[0];c.trap=2;send(c,[],1);say('«Aiuto!» '+titles[c.id]+' · '+area(p)+' · 2 turni')
 }else if(a.turn%3===0&&!seen(a))say(['Assi che scricchiolano','Passi nel buio','Una porta sbatte'][(a.seed+a.turn/3)%3]+' · '+names[Math.floor(p/5)])
 }
 a.oil=Math.max(0,a.oil-a.lights.filter(Boolean).length)
 if(!a.oil&&priorOil){a.lights.fill(false);say('Petrolio esaurito. Le lampade si spengono.')}
 else if(priorOil>12&&a.oil<=12)say('Restano solo '+a.oil+' dosi di petrolio.')
 if(seen(a)){if(!a.seen||a.last!==a.foe)say('Dracula! '+area(a.foe));a.last=a.foe}
 a.seen=seen(a)
 if(a.water>=9)a.outcome='La stiva si è allagata. La pompa è rimasta incustodita troppo a lungo.'
 else if(survivors(a)<2)a.outcome='Resta un solo uomo a bordo.'
 else if(a.turn===20){
 if(a.sailed<14)a.outcome='Hai percorso '+a.sailed+' miglia su 14. Tieni il timone presidiato e i danni alle vele sotto 4.'
 else if(!party(a,0).length)a.outcome='Whitby è in vista, ma nessuno è al timone.'
 else if(a.crew.filter(c=>!c.dead&&!c.trap).length<2)a.outcome='Servono due uomini liberi per attraccare.'
 else a.outcome='win'
 }
 return travel
}

function pauseNeeded(a){
 const danger=party(a,a.foe)
 return a.outcome||a.turn===19||a.crew.some(c=>c.trap)||
 a.events.some(e=>/arriva|scomparso|spegne|barili|cima|Timone incustodito|brandelli|Acqua a|cedendo|Petrolio|dosi|si illumina|torna al buio|è salvo|nave è ferma/.test(e))||
 a.turn===3||(a.seen&&!a.echo&&danger.length===1&&danger[0].id!==4)
}
