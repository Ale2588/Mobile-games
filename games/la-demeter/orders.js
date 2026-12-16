let S,chosen,group=false,mode=1,busy=false,auto=false,log=[],timer,focus,day=Number(new Date().toLocaleDateString('sv-SE').replaceAll('-',''))
const modal=$('#modal'),btn=(t,f,cl='')=>'<button class="'+cl+'" onclick="'+f+'">'+t+'</button>'
function portrait(i){return '<svg viewBox="0 0 42 42" aria-hidden="true"><circle cx="21" cy="21" r="20" fill="#081727"/><path d="M4 40Q5 27 21 27T38 40" fill="'+colors[i]+'"/><path d="M13 28L21 37 29 28" fill="#e1cfb1"/><ellipse cx="21" cy="20" rx="10" ry="12" fill="#dd9c69"/><path d="M11 18Q21 12 31 18V11H11" fill="#38272a"/><path d="M11 21Q19 '+[33,29,25,30,27][i]+' 31 21Q29 36 21 33Q12 32 11 21" fill="'+['#bcb7aa','#6e3925','#dd9c69','#382326','#543729'][i]+'"/><path d="M9 13Q21 -1 33 13L31 16H11Z" fill="'+(i===0?'#dca456':i===1||i===3?colors[i]:'#c7dcd9')+'"/><path d="M10 15H33" stroke="#1b2533" stroke-width="3"/><circle cx="17" cy="20" r="1.3"/><circle cx="25" cy="20" r="1.3"/></svg>'}
function active(c){return !c.trap&&!c.dead}
function order(c){return c.dead?'Disperso':c.trap?'SOS '+c.trap:c.path.length?'→ '+rooms[c.path.at(-1)]:c.oil!==null?c.oil?'Accende':'Spegne':rooms[c.p]}
function goal(){
 if(S.crew.some(c=>c.trap))return S.bell?'Raggiungi il compagno in rosso o suona la campana.':'Corri nella stanza del compagno in rosso per salvarlo.'
 if(S.trouble===4)return 'Manda un uomo a prua per liberare le vele.'
 if(S.trouble===10)return 'Manda un uomo ai barili per sbloccare la pompa.'
 if(!party(S,0).length)return 'Manca il timoniere. Tocca Timone in alto a sinistra.'
 if(!S.turn)return 'Petrof è selezionato. Tocca Vele. Poi scegli Dimitri e tocca Pompa.'

 if(S.turn>=17)return 'All’alba servono 14 miglia, due uomini liberi e il timone presidiato.'
 return 'Tocca una stanza per dare un ordine. Gli uomini restano al loro posto.'
}
function hint(t){$('#hint').textContent=t}
function update(message){
 chosen=chosen.filter(active)
 if(!chosen.length)chosen=S.crew.filter(active).slice(0,1)
 $('#time').textContent=clock(S.turn)+' · alba 05:00'
 $('#stats').innerHTML=[['Rotta',S.sailed+'/14',!party(S,0).length],['Danni',S.damage+'/6',S.damage>=3],['Acqua',S.water+'/9',S.water>=6],['Olio',S.oil,S.oil<=12]].map(([k,v,b])=>'<span>'+k+' <b class="'+(b?'bad':'')+'">'+v+'</b></span>').join('')
 $('#team').innerHTML=S.crew.map(c=>'<button '+(busy||!active(c)?'disabled':'')+' class="'+(chosen.includes(c)?'on ':'')+(c.trap?'bad':'')+'" onclick="selectCrew('+c.id+')">'+portrait(c.id)+short[c.id]+'<em>'+order(c)+'</em></button>').join('')
 $('#group').className=group?'on':'';$('#group').textContent=group?'✓ Gruppo':'+ Gruppo'
 $('#shipinfo').textContent=chosen.length===1?titles[chosen[0].id]+' · '+order(chosen[0]):chosen.length+' selezionati'
 $('#mode').innerHTML=['Furtivo','Passo','Corsa','Lampada'].map((m,i)=>btn(m,'pace('+i+')',mode===i?'on':'')).join('')
 $('#bell').textContent=S.bell?'Campana ×1':'Campana ×0'
 $('#advance').textContent=S.turn===19?'Alba · 05:00':'Avanza 15 min'
 $('#skip').textContent=auto?'Ferma':'Fino all’evento'
 document.querySelectorAll('main button').forEach(b=>{if(!b.closest('#team'))b.disabled=busy&&!(auto&&b.id==='skip')})
 $('#bell').disabled=busy||!S.bell
 let news=S.events.slice().reverse()
 news.sort((x,y)=>rank(y)-rank(x))
 $('#news').innerHTML='<span>'+(news[0]||'Solo il rumore delle onde contro lo scafo.')+'</span><i>'+(news.length>1?'+'+(news.length-1):'☰')+'</i>'
 hint(message|| (auto?'Il tempo avanza. Tocca Ferma per interrompere.':mode===3?'Tocca una stanza. L’uomo raggiunge la lampada e ne cambia lo stato.':goal()))
}
function rank(t){return /Aiuto|ancora un turno|scomparso/.test(t)?5:/barili|prua!|pompa!|ferma/.test(t)?4:/Dracula|spegne|Burrasca/.test(t)?3:/arriva/.test(t)?1:2}
function selectCrew(i){
 if(busy)return
 let c=S.crew[i]
 if(!group)chosen=[c]
 else if(!chosen.includes(c))chosen.push(c)
 else if(chosen.length>1)chosen=chosen.filter(b=>b!==c)
 mode=1;update(group?'Aggiungi altri uomini o tocca una meta per tutto il gruppo.':skills[i]+' Tocca la meta.')
}
function pace(i){mode=i;update(['Un passo. Non attiri Dracula al buio. Scegli la meta.','Due passi per turno. Scegli la meta.','Quattro passi. Il rumore attira Dracula. Scegli la meta.','Scegli una lampada. Chi è più vicino andrà ad accenderla o spegnerla.'][i])}
function roomAt(e){
 let b=cv.getBoundingClientRect(),x=Math.floor(((e.clientX-b.left)*500/b.width-25)/90),y=Math.floor(((e.clientY-b.top)*H/b.height-Y)/rh)
 return x>=0&&x<5&&y>=0&&y<3?y*5+x:null
}
cv.onpointerdown=e=>{
 if(busy||!chosen.length||drag)return
 const p=roomAt(e);if(p===null)return
 cv.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,start:p,path:[],last:p}
}
cv.onpointermove=e=>{
 if(!drag||e.pointerId!==drag.id)return
 let p=roomAt(e);if(p===null||p===drag.last)return
 if(p===drag.path.at(-2)||drag.path.length===1&&p===drag.start)drag.path.pop()
 else drag.path.push(...routes[drag.last][p].slice(1))
 drag.last=p
}
cv.onpointercancel=()=>drag=null
cv.onpointerup=e=>{
 if(!drag||drag.id!==e.pointerId)return
 let dest=roomAt(e),d=drag;drag=null
 if(busy||dest===null)return
 let team=mode===3?[chosen.slice().sort((a,b)=>distance(a.p,dest)-distance(b.p,dest))[0]]:chosen
 if(mode===3&&!S.oil&&!S.lights[dest]){hint('Petrolio esaurito.');return}
 for(let c of team){
 let path=d.path.length&&d.last===dest?[...routes[c.p][d.start].slice(1),...d.path]:routes[c.p][dest].slice(1)
 send(c,path,mode===3?1:mode,mode===3?!S.lights[dest]:null,team.length>1)
 }
 let c=team[0],eta=Math.max(...team.map(m=>Math.ceil(m.path.length/speed(m))))
 let msg=(team.length>1?team.length+' uomini':titles[c.id])+' · '+(mode===3?c.oil?'Accendi · ':'Spegni · ':'')+area(dest)+(eta?' · '+eta+(eta===1?' turno':' turni'):'')
 if(mode===3)mode=1
 update(msg)
}
function pop(title,body,close=true){
 modal.innerHTML='<small>'+clock(S.turn)+' · Demeter</small><h2>'+title+'</h2>'+body+(close?btn('Torna a bordo','dismiss()','primary'):'')
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function dismiss(){modal.close()}
function orders(){
 pop('Ordini di bordo',S.crew.map(c=>'<p><b>'+titles[c.id]+'</b> · '+area(c.p)+'<br>'+skills[c.id]+'<br>'+(c.path.length?['Furtivo','Passo','Corsa'][c.pace]+' → '+area(c.path.at(-1)):order(c))+(c.oil!==null?' · '+(c.oil?'Accendi':'Spegni'):'')+'</p>').join('')+btn('Annulla ordini selezionati','clearOrders()'))
}
function clearOrders(){chosen.forEach(c=>send(c,[],1));dismiss();update('Gli uomini selezionati restano al loro posto.')}
function journal(){pop('Diario di bordo','<p>'+goal()+'</p>'+log.slice().reverse().map(l=>'<p>'+l+'</p>').join('')+btn('Ricomincia','restart()'))}
function restart(){if(confirm('Ricominciare da mezzanotte?'))begin(day)}
function help(){
 pop('Fino all’alba','<p>① <b>Arriva a 14 miglia entro le 05:00.</b> Servono almeno due uomini liberi e qualcuno al timone all’alba. Per ogni turno con timoniere e meno di 4 danni alle vele guadagni un miglio. Con 9 di acqua affondi.</p><p>② <b>Scegli un volto e tocca una stanza.</b> Puoi tracciare il percorso. Con + Gruppo selezioni altri marinai. In gruppo Mirko tiene il passo degli altri. Si lavora automaticamente a Timone, Vele e Pompa. I punti esclamativi indicano guasti da raggiungere. Ordini mostra le abilità.</p><p>③ <b>Il tempo avanza solo con i due pulsanti in basso.</b> Le lampade consumano una dose a turno. Scegli Lampada e tocca una stanza per inviare un uomo. La luce rivela Dracula e gli costa un turno per spegnerla.</p><p>In due si respinge Dracula. Ivan riesce anche da solo. Se qualcuno grida, raggiungilo entro due turni o usa l’unico rintocco per liberarlo e attirare Dracula a prua per tre turni.</p><a href="rotta.html">Gioca alla versione precedente</a>')
}
function advance(skip){
 if(busy){auto=false;return}
 drag=null;busy=true;auto=skip;run()
}
function run(){
 let paths=tick(S)
 anim={paths,t:performance.now()}
 let duration=Math.max(460,Math.max(...paths.map(p=>p.length-1))*135+100)
 if(S.events.length)log.push('<b>'+clock(S.turn)+'</b><br>'+S.events.join('<br>'))
 update()
 timer=setTimeout(()=>{
 anim=null
 if(!S.outcome&&auto&&!pauseNeeded(S)){run();return}
 busy=auto=false;update()
 if(S.outcome){
 let win=S.outcome==='win',alive=S.crew.filter(c=>active(c)),score=alive.length*100+S.sailed*10+S.oil
 pop(win?'Whitby, ore 05:00':'Il giornale si interrompe','<p>'+(win?'Dalla nebbia spunta il faro. A terra con te, '+alive.map(c=>titles[c.id]).join(', ')+'. Un cane nero salta sul molo.':S.outcome)+'</p><p>'+S.sailed+' miglia · '+alive.length+' liberi · '+score+' punti</p>'+btn('Riprova la notte','begin(day)','primary')+btn('Altra traversata','begin(++day)'),false)
 }
 },duration)
}
function begin(seed){
 clearTimeout(timer);dismiss();S=start(seed);chosen=[S.crew[1]];log=[];group=busy=auto=false;mode=1;drag=anim=null
 S.events=['A Whitby entro le 05:00. Servono 14 miglia e due uomini liberi.']
 update()
}
modal.oncancel=e=>{if(S.outcome)e.preventDefault()}
$('#group').onclick=()=>{group=!group;if(!group)chosen=chosen.slice(0,1);update(group?'Tocca i volti da aggiungere. Poi scegli una stanza.':'Selezione singola.')}
$('#news').onclick=$('#journal').onclick=journal
$('#help').onclick=help
$('#read').onclick=orders
$('#advance').onclick=()=>advance(false)
$('#skip').onclick=()=>advance(true)
$('#bell').onclick=()=>{ringBell(S);log.push('<b>'+clock(S.turn)+'</b> '+S.events[0]);update()}
begin(day);scale();new ResizeObserver(scale).observe(cv);requestAnimationFrame(draw)
