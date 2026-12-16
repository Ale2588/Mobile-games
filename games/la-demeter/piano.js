const short='Barca Poppa Sartie Timone Ponte Argano Albero Camp. Ancora Carte Cap. Studio Letti Cucina Cabina Medico Offic. Amache Bauli Vino Terra Sacchi Casse Botti Cime Stoffe Catene'.split(' ')
let orderId=-1,forecast=0
function preview(to){
 const original=s,route=path(s.r,to),eyes=[]
 try{
 s=structuredClone(original)
 s.in=false;s.hidden=false
 if(route)for(let i of route){
 if(s.left<=0)break
 const count=s.found.length
 footstep(i)
 for(let id of s.found.slice(count))eyes.push({i,id})
 }
 const back=refuges().filter(i=>!checks().includes(i)).map(i=>({i,p:path(to,i)})).filter(x=>x.p).sort((a,b)=>a.p.length-b.p.length)[0]
 return {route,eyes,back,returnCost:back?walkCost(back.p.length):null,arrive:here(to).map(c=>c.name)}
 }finally{s=original}
}
function predictedNight(n){
 let real=s
 try{s=structuredClone(real);s.in=true;tick(n);return s}
 finally{s=real}
}
function predict(n){return predictedNight(n).crew}
function locationTap(i,id){
 if(orderId>=0){
 let k=orderId
 if(i===s.crew[k].r||!path(s.crew[k].r,i))return
 orderId=-1;draw();guide("command",k,i);return
 }
 select(i,id)
}
function aim(id){orderId=id;forecast=0;draw()}
function look(n){forecast=n;draw()}
function mapView(plan){
 ship.dataset.chapter=s.chapter
 ship.dataset.mood=exhaustive()||panic()?'panic':shaken()?'fear':'calm'
 const scene=forecast?predictedNight(forecast):s,peopleNow=scene.crew
 const showPath=orderId<0&&!forecast&&r!==s.r&&plan.route&&tab===0
 const pos=i=>[50+100*(i%9),[213,486,760][Math.floor(i/9)]]
 let line='',html=''
 if(showPath){
 let pts=[s.r,...plan.route].map(i=>pos(i).join(',')).join(' ')
 line='<svg viewBox="0 0 900 1000" preserveAspectRatio="none" class="track"><polyline points="'+pts+'" fill="none" stroke="#041320" stroke-width="6"/><polyline points="'+pts+'" fill="none" stroke="#fff1bc" stroke-dasharray="5 5" stroke-width="2.5"/>'+plan.route.map(i=>'<circle cx="'+pos(i)[0]+'" cy="'+pos(i)[1]+'" r="4" fill="#ffe2a1"/>').join('')+'</svg>'
 }
 for(let i=0;i<27;i++){
 const bright=scene.lamps.includes(i)
 let row=Math.floor(i/9),all=peopleNow.filter(p=>p.hp&&p.r===i),danger=showPath&&plan.eyes.some(t=>t.i===i),guard=all.find(p=>stepFor(p)!==0),safe=refuges().includes(i),bad=checks().includes(i),hereMe=i===s.r
 let flag=bad?'⚠':safe?'◇':s.locked.includes(i)?'×':s.trace.includes(i)?'•':''
 let selected=orderId<0&&i===r
 let dx=guard&&destination(guard)-i
 let tip=guard&&!guard.wait?({'1':'→','-1':'←','9':'↓','-9':'↑'}[dx]||''):''
 let body=peopleNow.find(p=>p.unfound&&p.r===i)
 let marker=(body?'<span class="remains" title="Corpo di '+body.name+'">†</span>':'')+(hereMe&&!s.in?sailor(null):'')+(all.length>(hereMe&&!s.in?1:2)?'<strong>'+all.length+'</strong>':all.map(c=>sailor(c)).join(''))
 let unreadable=orderId>=0&&(i===s.crew[orderId].r||!path(s.crew[orderId].r,i))
 html+='<button aria-label="'+rooms[i]+(body?' corpo di '+body.name:'')+(bright?' luce':' buio')+(safe?bad?' rifugio ispezionato':' rifugio':'')+(hereMe?' tu':'')+' '+all.map(p=>p.name).join(' ')+'" style="left:'+(i%9*100/9)+'%;top:'+([10,36,63][row])+'%;height:'+([26,27,27][row])+'%" class="room deck'+row+' '+(s.chapter!==6&&[2,5,11,16,21,24].includes(i)?"noisy ":"")+(selected?'active ':'')+(bright?'bright ':'dim ')+(danger?'risk ':'')+(hereMe?'me ':'')+(bad?'bad':safe?'safe':'')+'" onclick="locationTap('+i+')" '+(unreadable?'disabled':'')+'>'+(bright?lampSign:'')+(safe&&i>=18?chest():'')+'<span class="actors">'+marker+'</span><i>'+ (hereMe?'◆':safe&&!bad?coffin():flag)+'</i><b>'+(danger?'!':tip)+'</b><label>'+short[i]+'</label></button>'
 }
 ship.innerHTML='<div class="set"></div>'+html+line+'<div id="pulse"></div><button id="moon" onclick="logbook()">'+chapters[s.chapter][0]+' · '+witnesses().length+(witnesses().length===1?' testimone':' testimoni')+'  ›</button><div class="legend"><span>◆ Tu</span><span>'+coffin()+' Rifugio</span><span>⚠ Ispezione</span><span>'+lampSign+' Luce</span><span>zᶻ Dorme</span><span class="floor">··· Rumore</span></div>'
 $('tabs').innerHTML=orderId>=0?'<span>Invia '+s.crew[orderId].name+' · tocca la meta</span>'+btn('Annulla','aim(-1)'):(btn(coffin()+'Rifugi','dens()','denbtn')+[0,2,4,6].map(n=>btn(n?'+'+time(n):'Ora',call('look',n),forecast===n?'on':'',n&&n>=s.left)).join(''))
 $('logline').textContent=orderId>=0?'Scegli dove mandarlo. Potrai verificare l’effetto prima di confermare.':forecast?'Fra '+time(forecast)+' se aspetti. Tocca Ora per tornare.':s.report||('Ispezioni · '+(checks().map(nameOf).join(', ')||'nessuna')+'  ❖  Tracce · '+s.trace.length)
}
