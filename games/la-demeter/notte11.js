function sailor(c){
 const v=!c,coat=v?'#180f1b':['#19324a','#403333','#814438','#314e60','#ad8a67','#334555','#3c5a51','#834331','#bec0ac','#4c463b'][c.i]
 return '<div class="man" data-actor="'+(v?'conte':c.i)+'" '+(v?'':'onclick="event.stopPropagation();select('+c.r+','+c.i+')"')+'><em>'+(v?'◆':c.trance?"✦":c.sleep?'zᶻ':c.i===7?'◈':'')+'</em><svg viewBox="0 0 34 65" stroke="#fdd69b" stroke-width=".8"><path fill="#101620" d="M10 35h15l-1 24 6 3H19l-2-20-3 20H4l6-4Z"/><path fill="'+coat+'" d="M12 15L5 19 1 40l5 1 4-15-2 14h18l-2-14 4 15 4-2-3-19-8-5Z"/><path fill="'+(v?'#e1d3bb':'#d99d70')+'" d="M11 6h12l-1 9-5 4-6-5Z"/>'+(v?'<path fill="#510f20" stroke="#ff705f" d="M3 11l14 11 14-11-6 15 8 34H1l8-34Z"/><path fill="#120f19" d="M9 10Q8-4 24 4l1 7-5-5-4 4-4-4Z"/>':'<path fill="#0c1a26" d="M6 8Q5 0 17 2q12 0 10 6l-9 2Z"/><path fill="#eee2be" d="M10 16l7 10 6-10-6 5Z"/>')+'</svg></div>'
}
const $=id=>document.getElementById(id),modal=$('page'),ship=$('ship')
let r=22,who,tab=0,held,down
const special={0:['Libera la scialuppa','Riduci i sospetti sulle sparizioni'],7:['Suona la campana','Richiama tre marinai'],8:['Cala l’ancora','Tutti gli svegli accorrono. Cresce il panico'],9:['Correggi rotta','Evita un ritardo stanotte'],10:['Falsifica ordini','Sposta le ispezioni su un altro rifugio'],11:['Brucia gli ordini','Annulla le ispezioni e distruggi la prima deposizione'],13:['Spezia il vino','Addormenta i presenti'],14:['Prendi la chiave','La cabina diventa un rifugio permanente'],15:['Cura','Restituisci una forza al marinaio selezionato'],16:['Rinforza scafo','Evita il ritardo durante la tempesta'],19:['Spezia il vino','Addormenta i presenti'],24:['Prendi una cima','Blocca a distanza un passaggio']}
const btn=(a,f,style='',off=false)=>'<button class="'+style+'" onclick="'+f+'" '+(off?'disabled':'')+'>'+a+'</button>'
const call=(fn,...args)=>fn+'('+args.map(a=>typeof a==='string'?"'"+a+"'":a).join(',')+')'
const textCost=(n,b)=>'<small>'+n+(n===1?' mossa':' mosse')+(b?' · −'+b+' ♦':'')+'</small>'
const witnesses=()=>s.accusers.filter(i=>s.crew[i].hp)
const status=c=>asleep(c)?'dorme · '+c.sleep:c.wait?'fermo · '+c.wait:'→ '+rooms[destination(c)]
const label=i=>(checks().includes(i)?'⚠ ':i===s.home?'◆ ':refuges().includes(i)?'◇ ':'')+(s.locked.includes(i)?'× ':'')+rooms[i]+(s.trace.includes(i)?' •':'')
function select(i,id){forecast=0;orderId=-1;r=i;who=id??here(i)[0]?.i;tab=0;draw()}

function section(j){tab=j;draw()}

function draw(){
 let before=new Map([...ship.querySelectorAll('.man')].map(e=>[e.dataset.actor,e.getBoundingClientRect()]))
 try{localStorage.setItem('d10',JSON.stringify(s))}catch{}
 let crew=here(r),c=crew.find(p=>p.i===who)??crew[0],id=c?.i??-1,local=!s.in&&s.r===r
 $('stats').innerHTML='<span>Notte '+s.night+'</span><b>♦ Sangue '+s.blood+'/10</b><span>Alba fra '+s.left+' mosse</span>'
 let plan=preview(r)
 mapView(plan)
 if(orderId>=0||forecast){
 $('panel').innerHTML=orderId>=0?'<p>La nave resta ferma mentre scegli. I passaggi bloccati sono esclusi.</p>':'<p>'+predict(forecast).filter(p=>p.hp&&[1,7,9].includes(p.i)).map(p=>p.name+' · '+rooms[p.r]).join(' &nbsp; / &nbsp; ')+'</p>'+btn('Torna al presente','look(0)','gold')
 return
 }
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 for(let e of ship.querySelectorAll('.man')){
 let old=before.get(e.dataset.actor),now=e.getBoundingClientRect()
 if(old&&Math.hypot(old.x-now.x,old.y-now.y)>12)e.animate([{translate:(old.x-now.x)+'px '+(old.y-now.y)+'px',opacity:.6},{translate:'0px 0px',opacity:1}],{duration:420,easing:'ease-out'})
 else if(!old)e.animate([{opacity:0},{opacity:1}],350)
 }
 }

 let art=zone(r)===1?'nave.png':'ali.png',col=r%9,part=col<3?col:col-3
 let title='<div class="row"><div class="view" style="background-image:url('+art+');background-size:'+(zone(r)===1?300:600)+'% 390%;background-position:'+(part*100/(zone(r)===1?2:5))+'% '+[19,52,84][Math.floor(r/9)]+'%"></div><h2>'+rooms[r]+' · '+(lit(r)?'☀':'☾')+'</h2>'+btn((s.in?'Nella cassa':s.hidden?'Nascosto':s.smoke?'Nebbia':'Sei a')+' · '+rooms[s.r],'select(s.r)','cap')+'</div>'
 title+='<div class="people">'+crew.map(p=>btn((witnesses().includes(p.i)?'! ':'')+p.name+' '+p.hp+'/3<span>'+status(p)+'</span>',call('select',r,p.i),p===c?'chosen':'')).join('')+'</div>'
 let actions='',desc=''
 function action(key,title,n=1,b=0,style='',off=false){
 actions+=btn(title+textCost(n,b),call('run',key,id),style,off||n>s.left||b>s.blood)
 }
 function spells(){
 let target=summon(r)[0]
 action('rats',target?'Attira '+target.name:'Ratti',1,1,'',!target)
 if(c){
 action('sleepy','Sonno',1,1,'',asleep(c))
 actions+=btn('Suggestione'+textCost(1,2),call('aim',id),'',s.blood<2)
 }
 }
 let sp=special[r]
 if(tab===1){
 desc='I ratti attirano il più vicino. Con Suggestione scegli tu dove mandare '+(c?c.name:'un uomo')+'.'
 spells()
 if(s.tools.includes('corda'))action('rope','Usa la cima',1,0,'',s.locked.includes(r))
 }else if(tab===2){
 desc=(sp?sp[1]+'. ':'')+(local?'Una porta sbarrata impedisce di entrare.':'Raggiungi il locale per agire qui.')
 if(sp)action('special',sp[0],2,0,'gold',!local||s.used.includes(r)||r===15&&(!c||c.hp===3))
 action('dark','Spegni luce',1,0,'',!local||!lit(r))
 action('lock',s.locked.includes(r)?'Apri':'Sbarra',1,0,'',!local)
 action('clean','Cancella tracce',2,0,'',!local||!s.trace.includes(r))
 if(c&&s.accusers.includes(id))action('erase','Oblio',1,1,'',!local)
 if(local)action('hide','Nasconditi',1,0,'',s.hidden)
 }else if(s.in){
 desc=c?c.name+', '+c.job+'. '+people[id][3]:'Sei Dracula. Tocca un marinaio per suggestionarlo o esci per andare a caccia. Ogni alba costa 2 sangue.'
 actions+=btn('Esci dalla cassa','run(\'out\')','gold')
 spells()
 if(!c&&r===s.home)actions+=btn('Riposa','rest()')
 }else if(!local){
 let p=plan.route
 desc=p?(plan.eyes.length?'Ti vedrà '+[...new Set(plan.eyes.map(t=>s.crew[t.id].name))].join(', ')+'. ':'Nessun nuovo avvistamento. ')+(plan.arrive.length?'All’arrivo · '+plan.arrive.join(', ')+'. ':'')+(plan.back?'Rientro a '+rooms[plan.back.i]+' in '+plan.back.p.length+' mosse. '+(s.left<=p.length+plan.back.p.length?'Troppo tardi a piedi!':''):'Nessun rifugio libero a piedi.'):'Passaggio chiuso. Puoi usare la nebbia.'
 for(let [m,a] of [['walk','Cammina'],['fog','Nebbia'],['fly','Pipistrello']]){
 if(m==='fly'&&(s.r>=9||r>=9))continue
 let [n,b]=price(m,r)
 actions+=btn(a+(n===99?' ×':textCost(n,b)),call('go',m),m==='walk'?'gold':'',n>s.left||b>s.blood)
 }
 }else{
 desc=c?c.name+', '+c.job+'. '+(c.hp===1?'Ancora un sorso e morirà. ':active(c)?'È sveglio. ':'Puoi bere. ')+(crew.some(p=>p!==c&&active(p))?'Ci sono testimoni.':'Tieni premuto per continuare.'):sp?sp[1]+'.':'Tocca un luogo per muoverti. Puoi aspettare qui o richiamare un uomo con i ratti.'
 if(c)actions+='<button class="red" id="drink" '+(s.blood===10?'disabled':'')+'>'+(s.blood===10?'Sazio':'Bevi da '+c.name)+textCost(1,0)+'</button>'
 if(refuges().includes(r))actions+=btn('Riposa qui','rest()','gold')
 if(sp&&!s.used.includes(r))action('special',sp[0],2,0,'',r===15&&(!c||c.hp===3))
 if(lit(r))action('dark','Soffio')
 if(c&&s.accusers.includes(id))action('erase','Oblio',1,1)
 if(s.trace.includes(r))action('clean','Pulisci',2)
 if(!c&&!sp&&!refuges().includes(r))action('hide','Nasconditi')
 }
 if(s.in&&r!==s.r&&tab===0&&plan.route)desc+=' Dalla cassa · '+plan.route.length+' mosse a piedi.'
 if(!s.in&&r!==s.r&&tab===0&&plan.route)$('logline').textContent='A piedi · '+plan.route.length+' mosse fino a '+rooms[r]+(plan.back?' · '+(s.left-plan.route.length-plan.back.p.length)+' dopo il rientro':'')
 if(witnesses().length>=3)desc='Tre testimoni! Usa Oblio o brucia le deposizioni nello studio. '+desc

 if(!s.in&&s.left<=6)desc='Alba vicina · '+(refuges().includes(s.r)&&!checks().includes(s.r)?'Puoi riposare qui.':'Cerca un rifugio ◇ o usa la nebbia.')+' '+desc
 $('panel').innerHTML=title+'<p>'+desc+'</p><footer>'+actions+'</footer><div id="shelf">'+['Caccia','Poteri','Ambiente'].map((a,i)=>btn(a,call('section',i),tab===i?'on':'')).join('')+btn('Attendi','run(\'wait\')')+'</div>'
 let b=$('drink')
 if(b){
 b.onpointerdown=e=>{if(e.button||b.disabled)return;e.preventDefault();stop();sip(c);if(!s.day&&c.hp&&s.blood<10)held=setInterval(()=>sip(c),950)}
 b.onclick=e=>{if(!e.detail)sip(c)}
 b.oncontextmenu=e=>e.preventDefault()
 }
}
function stop(){clearInterval(held)}
for(let e of ['pointerup','pointercancel','blur','visibilitychange'])window.addEventListener(e,stop,true)
function sip(c){if(s.day||!c.hp||s.blood>=10||c.r!==s.r)return stop();run('bite',c.i);if(s.day||!c.hp||s.blood>=10)stop()}
function finish(){draw();if(s.day)report()}
function run(key,id){
 act(key,r,id)
 if(key==='out'){r=s.r;who=undefined}
 if(key!=='wait'&&key!=='lock')tab=0
 finish()
}
function go(mode){s.report='';travel(r,mode);finish()}
function rest(){
 let danger=checks().includes(s.r)&&inspector()?'Apriranno questo rifugio.':witnesses().length>=3?'Tre testimoni ti denunceranno.':s.blood<2?'Non hai sangue sufficiente.':''
 show('Attendere l’alba?', '<p>'+(danger?danger+' Se resti qui morirai.':'Consumerai 2 sangue. Te ne resteranno '+(s.blood-2)+'.')+'</p>'+btn('Riposa a '+rooms[s.r],'modal.close();run(\'sleep\')',danger?'red':'gold')+back())
}
function show(t,b){modal.innerHTML='<small>La Demeter · 1897</small><h2>'+t+'</h2>'+b;if(!modal.open)modal.showModal();modal.scrollTop=0}
function back(){return btn('Torna alla nave','modal.close()')}
function pick(id,i){if(id<0)select(i);else{act('command',i,id);select(s.crew[id].r,id);if(s.day)report()}}
function journal(entries){return entries.map(e=>'<hr><small>Notte '+e.n+'</small><p>'+e.lines.join(' ')+'</p>').join('')}
function book(){show('Giornale di bordo','<p>Testimoni · '+(witnesses().map(i=>s.crew[i].name).join(', ')||'nessuno')+'<br>Ispezioni · '+(checks().map(nameOf).join(', ')||'nessuna')+'<br>Tracce · '+([...new Set(s.trace)].map(nameOf).join(', ')||'nessuna')+'</p>'+live().map(c=>btn(c.name+' · '+c.job+' · '+rooms[c.r],'modal.close();select('+c.r+','+c.i+')')).join('')+journal(s.log)+back()+btn('Ricomincia','resetAsk()')+'<p><a href="clandestino.html">Versione precedente</a></p>')}
function resetAsk(){show('Abbandonare il viaggio?',btn('Nuova traversata','fresh()','red')+back())}
function help(){show('Le regole della notte','<p>Raggiungi Whitby con almeno due uomini. Ogni alba costa 2 sangue. Un sorso ne restituisce 1. A zero forze un uomo muore.</p><p>Tocca un locale per vedere il percorso a piedi. In rosso trovi i punti in cui verrai riconosciuto. Con +2, +4 e +6 puoi prevedere le ronde senza spendere mosse. Tocca un uomo per conoscerne la prossima mossa. I marinai avanzano ogni due mosse.</p><p>Puoi usare i poteri anche dalla cassa. Esci per camminare, passare attraverso le porte con la nebbia o volare fra punti del ponte.</p><p>Alla luce ti riconoscono Volkov, Lev e Sava. Al buio puoi passare inosservato. Se bevi davanti a uomini svegli, ti vedranno. Con tre testimoni vivi all’alba perdi. Usa Oblio accanto a loro o brucia una deposizione nello studio. In Ambiente puoi chiudere accessi, cancellare tracce e alterare la memoria.</p><p>Le tracce • attirano le ispezioni. Torna a ◆ o ◇ con almeno una mossa. Evita ⚠. Puoi falsificare gli ordini negli alloggi del capitano.</p>'+back())}
function report(){show(s.end||'Alba sulla Demeter',(s.end?'<small>'+s.score+' punti · '+live().length+' superstiti</small>':'')+journal(s.end?s.log:s.log.slice(-1))+(s.night===3&&!s.end?'<p>La tempesta si avvicina. Servirà Petrof in forze o un intervento in officina.</p>':'')+btn(s.end?'Nuova traversata':'Cala la notte',s.end?'fresh()':'resume()','gold sticky'))}
function resume(){modal.close();s.night++;sunset();select(s.home)}
function fresh(){modal.close();orderId=-1;forecast=0;newGame(Math.floor(Date.now()/86400000));select(s.home)}
modal.oncancel=e=>{if(s.day)e.preventDefault()}
try{s=JSON.parse(localStorage.getItem('d10'))}catch{}
if(!s)fresh();else{select(s.r);if(s.day)report()}
