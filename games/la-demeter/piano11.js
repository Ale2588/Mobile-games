const short='Barca Poppa Sartie Timone Ponte Argano Albero Camp. Ancora Carte Cap. Studio Letti Cucina Cabina Medico Offic. Amache Bauli Vino Terra Sacchi Casse Botti Cime Stoffe Catene'.split(' ')
let orderId=-1,forecast=0
function preview(to){
 const original=s,route=path(s.r,to),eyes=[],back=refuges().filter(i=>!checks().includes(i)).map(i=>({i,p:path(to,i)})).filter(x=>x.p).sort((a,b)=>a.p.length-b.p.length)[0]
 try{
 s=structuredClone(original)
 s.in=false;s.hidden=false
 if(route)for(let i of route){
 if(s.left<=0)break
 const count=s.found.length
 s.r=i;observe();tick()
 for(let id of s.found.slice(count))eyes.push({i,id})
 }
 return {route,eyes,back,arrive:here(to).map(c=>c.name)}
 }finally{s=original}
}
function predict(n){
 let real=s
 try{s=structuredClone(real);s.in=true;tick(n);return s.crew}
 finally{s=real}
}
function locationTap(i,id){
 if(orderId>=0){
 let k=orderId
 if(i===s.crew[k].r||!path(s.crew[k].r,i))return
 orderId=-1;pick(k,i);return
 }
 select(i,id)
}
function aim(id){orderId=id;forecast=0;draw()}
function look(n){forecast=n;draw()}
function mapView(plan){
 const peopleNow=forecast?predict(forecast):s.crew
 const showPath=orderId<0&&!forecast&&r!==s.r&&plan.route&&tab===0
 const pos=i=>[50+100*(i%9),[306,537,757][Math.floor(i/9)]]
 let line='',html=''
 if(showPath){
 let pts=[s.r,...plan.route].map(i=>pos(i).join(',')).join(' ')
 line='<svg viewBox="0 0 900 1000" preserveAspectRatio="none" class="track"><polyline points="'+pts+'" fill="none" stroke="#041320" stroke-width="6"/><polyline points="'+pts+'" fill="none" stroke="#fff1bc" stroke-dasharray="5 5" stroke-width="2.5"/>'+plan.route.map(i=>'<circle cx="'+pos(i)[0]+'" cy="'+pos(i)[1]+'" r="4" fill="#ffe2a1"/>').join('')+'</svg>'
 }
 for(let i=0;i<27;i++){
 let row=Math.floor(i/9),all=peopleNow.filter(p=>p.hp&&p.r===i),danger=showPath&&plan.eyes.some(t=>t.i===i),guard=all.find(p=>[1,7,9].includes(p.i)&&active(p)),safe=refuges().includes(i),bad=checks().includes(i),hereMe=i===s.r
 let flag=bad?'⚠':safe?'◇':s.locked.includes(i)?'×':s.trace.includes(i)?'•':''
 let selected=orderId<0&&i===r
 let dx=guard&&destination(guard)-i
 let tip=guard&&!guard.wait?({'1':'→','-1':'←','9':'↓','-9':'↑'}[dx]||''):''
 let marker=all.length>2?'<strong>'+all.length+'</strong>':all.map(c=>sailor(c)).join('')
 let unreadable=orderId>=0&&(i===s.crew[orderId].r||!path(s.crew[orderId].r,i))
 html+='<button aria-label="'+rooms[i]+' '+all.map(p=>p.name).join(' ')+'" style="left:'+(i%9*100/9)+'%;top:'+([18,42,66][row])+'%;height:'+([24,24,21][row])+'%" class="room '+(selected?'active ':'')+(lit(i)?'':'dim ')+(danger?'risk ':'')+(hereMe?'me ':'')+(bad?'bad':safe?'safe':'')+'" onclick="locationTap('+i+')" '+(unreadable?'disabled':'')+'><span class="actors">'+marker+'</span><i>'+(hereMe?'◆':flag)+'</i><b>'+(danger?'!':tip)+'</b><label>'+short[i]+'</label></button>'
 }
 ship.innerHTML=html+line+'<div id="moon">'+s.legs+' tappe · '+witnesses().length+'/3 testimoni</div><div class="legend"><span>◆ Tu</span><span>◇ Rifugio</span><span>⚠ Ispezione</span><span>→ Ronda</span></div>'
 $('tabs').innerHTML=orderId>=0?'<span>Invia '+s.crew[orderId].name+' · tocca la meta</span>'+btn('Annulla','aim(-1)'):('<span>'+(forecast?'Previsione':'Ronde')+'</span>'+[0,2,4,6].map(n=>btn(n?'+'+n:'Ora',call('look',n),forecast===n?'on':'',n&&n>=s.left)).join(''))
 $('logline').textContent=orderId>=0?'La suggestione costerà 2 sangue e una mossa.':forecast?'Fra '+forecast+' mosse se aspetti. Tocca Ora per tornare.':s.report||('Ispezioni · '+(checks().map(nameOf).join(', ')||'nessuna')+'  ❖  Tracce · '+s.trace.length)
}
