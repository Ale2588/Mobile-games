const $=id=>document.getElementById(id),modal=$('page'),ship=$('ship')
let r=22,who,tab=0,held,down
const special={0:['Libera la scialuppa','Riduci i sospetti sulle sparizioni'],7:['Suona la campana','Attira le guardie verso la campana'],8:['Cala l’ancora','Tutti gli svegli accorrono. Cresce il panico'],9:['Correggi rotta','Evita un ritardo stanotte'],10:['Falsifica ordini','Sposta le ispezioni su un altro rifugio'],11:['Brucia gli ordini','Annulla le ispezioni e distruggi la prima deposizione'],13:['Spezia il vino','Addormenta i presenti'],14:['Prendi la chiave','La cabina diventa un rifugio permanente'],15:['Cura','Restituisci una forza al marinaio selezionato'],16:['Rinforza scafo','Evita il ritardo durante la tempesta'],19:['Spezia il vino','Addormenta i presenti'],24:['Prendi una cima','Blocca a distanza un passaggio']}
const btn=(a,f,style='',off=false)=>'<button class="'+style+'" onclick="'+f+'" '+(off?'disabled':'')+'>'+a+'</button>'
const call=(fn,...args)=>fn+'('+args.map(a=>typeof a==='string'?"'"+a+"'":a).join(',')+')'
const textCost=(n,b)=>'<small>'+time(n)+(b?' · ✧':'')+'</small>'
const witnesses=()=>s.accusers.filter(i=>s.crew[i].hp)
const status=c=>asleep(c)?'dorme':c.target!==null?c.reason+' → '+rooms[c.target]:c.reason
const label=i=>(checks().includes(i)?'⚠ ':i===s.home?'◆ ':refuges().includes(i)?'◇ ':'')+(s.locked.includes(i)?'× ':'')+rooms[i]+(s.trace.includes(i)?' •':'')
function select(i,id){forecast=0;orderId=-1;r=i;who=id??here(i)[0]?.i;if(tab!==1)tab=0;draw()}

function section(j){tab=j;draw()}

function draw(){
 $('panel').scrollTop=0
 let before=new Map([...ship.querySelectorAll('.man')].map(e=>[e.dataset.actor,e.getBoundingClientRect()]))
 try{localStorage.setItem('d12',JSON.stringify(s))}catch{}
 let crew=here(r),c=crew.find(p=>p.i===who)??crew[0],id=c?.i??-1,local=!s.in&&s.r===r
 indicators()
 let plan=preview(r)
 mapView(plan)
 paintReport()
 if(orderId>=0||forecast){
 $('panel').innerHTML=orderId>=0?'<p>La nave resta ferma mentre scegli. I passaggi bloccati sono esclusi.</p>':'<p>'+predict(forecast).filter(p=>p.hp&&[1,7,9].includes(p.i)).map(p=>p.name+' · '+rooms[p.r]).join(' &nbsp; / &nbsp; ')+'</p>'+btn('Torna al presente','look(0)','gold')
 return
 }
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 for(let e of ship.querySelectorAll('.man')){
 let old=before.get(e.dataset.actor),now=e.getBoundingClientRect(),rot=matchMedia('(orientation:portrait)').matches
 if(old&&Math.hypot(old.x-now.x,old.y-now.y)>12)e.animate([{translate:(rot?old.y-now.y:old.x-now.x)+'px '+(rot?now.x-old.x:old.y-now.y)+'px',opacity:.6},{translate:'0px 0px',opacity:1}],{duration:420,easing:'ease-out'})
 else if(!old&&before.size)e.animate([{opacity:0},{opacity:1}],350)
 }
 }

 let title='<div class="row">'+figure(c,true)+'<div class="place"><small>'+(['Ponte','Alloggi','Stiva'][Math.floor(r/9)])+' · '+(lit(r)?'Luce':'Buio')+'</small><h2>'+rooms[r]+'</h2></div>'+btn((s.in?'Nella cassa':s.hidden?'Nascosto':s.smoke?'Nebbia':'Sei a')+' · '+rooms[s.r],'select(s.r)','cap')+'</div>'
 title+='<div class="people">'+crew.map(p=>btn((witnesses().includes(p.i)?'! ':'')+p.name+' · '+condition(p)+'<span>'+status(p)+'</span>',call('select',r,p.i),p===c?'chosen':'')).join('')+'</div>'
 let actions='',desc=''
 function action(key,title,n=1,b=0,style='',off=false){
 let spell=gifts[key]
 actions+=btn((spell?spell[0]:title)+textCost(n,0)+(spell?'<small>'+giftLabel(key,c)+'</small>':'<small>'+(key==='special'?sp[1]:hints[key]||'')+'</small>'+(!off&&n<=s.left?outcome(key,id):'')),call(spell?'guide':'run',key,id),style,off||n>s.left||!!(spell&&available(key,c)))
 }
 function spells(){
 let target=summon(r)[0]
 action('rats',target?'Attira '+target.name:'Ratti',1,0,'',!target)
 if(c){
 action('sleepy','Sonno',1,1,'',asleep(c))
 action('command','Suggestione',2)
 }
 }
 let sp=special[r]
 if(tab===1){
 desc=advice()
 actions=menuPowers(c)
 }else if(tab===2){
 desc=(sp?sp[1]+'. ':'')+(local?'Una porta sbarrata impedisce di entrare.':'Raggiungi il locale per agire qui.')
 if(sp)action('special',sp[0],2,0,'gold',!local||s.used.includes(r)||r===15&&(!c||c.hp===3))
 action('dark','Spegni luce',1,0,'',!local||!lit(r))
 action('lock',s.locked.includes(r)?'Apri':'Sbarra',1,0,'',!local)
 action('clean','Cancella tracce',2,0,'',!local||!s.trace.includes(r))
 if(c&&s.accusers.includes(id))action('erase','Oblio',2,1,'',!local)
 if(local)action('hide','Nasconditi',1,0,'',s.hidden)
 }else if(s.in){
 desc=c?c.name+', '+c.job+'. '+people[id][3]:s.blood<hunger?'Prima dell’alba devi bere. Cerca chi dorme, contrassegnato da zᶻ.':advice()


 actions+=btn('Esci dalla cassa<small>3 passi per turno</small>','run(\'out\')','gold')
 if(c)spells();else action('whisper','Sussurro',2,1,'',s.whispers.includes(r))
 if(r===s.home)actions+=btn('Riposa qui','rest()',riskAtDawn(r)?'red':'denbtn')
 }else if(!local){
 let p=plan.route
 desc=p?(plan.eyes.length?'Ti vedrà '+[...new Set(plan.eyes.map(t=>s.crew[t.id].name))].join(', ')+'. ':'Nessun nuovo avvistamento. ')+(plan.arrive.length?'All’arrivo · '+plan.arrive.join(', ')+'. ':'')+(plan.back?'Rientro a '+rooms[plan.back.i]+' · '+(plan.back.p.length?time(plan.returnCost):'sei già lì')+'. '+(s.left<=walkCost(p.length)+plan.returnCost?'Troppo tardi a piedi!':''):'Nessun rifugio libero a piedi.'):'Passaggio chiuso. Puoi usare la nebbia.'
 for(let [m,a] of [['walk','Cammina'],['fog','Nebbia'],['fly','Pipistrello']]){
 if(m==='fly'&&(s.r>=9||r>=9))continue
 let [n,b]=price(m,r)
 actions+=btn(a+(m==='walk'&&p?' · '+p.length+(p.length===1?' passo':' passi'):'')+(n===99?' ×':n===0?'<small>Passi liberi</small>':textCost(n,0))+(m==='walk'?'':'<small>'+(m==='fog'?'Ignora porte e rumore':'Salta le ronde')+'</small>'),m==='walk'?call('go',m):call('guide',m,id),m==='walk'?'gold':'',n>=s.left)
 }
 }else{
 desc=c?c.name+', '+c.job+'. '+(c.hp<.7?'È allo stremo. ':active(c)?'È sveglio, ti vedrà. ':'Osserva il respiro. ')+(crew.some(p=>p!==c&&active(p))?'Qualcuno guarda.':'Staccati prima del grido.'):sp?sp[1]+'.':'Tocca un luogo per muoverti. Puoi aspettare qui o richiamare un uomo con i ratti.'
 if(c)actions+='<button class="red" id="drink" '+(s.blood>=10||s.left<=1?'disabled':'')+'>'+(s.blood>=10?'Sazio':'Tieni premuto per bere')+'<small>Lascia per staccarti</small></button>'
 if(refuges().includes(r))actions+=btn('Riposa qui','rest()',riskAtDawn(r)?'red':'denbtn')
 if(sp&&!s.used.includes(r))action('special',sp[0],2,0,'',r===15&&(!c||c.hp===3))
 if(lit(r))action('dark','Soffio')
 if(c&&s.accusers.includes(id))action('erase','Oblio',2,1)
 if(s.trace.includes(r))action('clean','Pulisci',2)
 if(!c&&!sp&&!refuges().includes(r))action('hide','Nasconditi')
 }
 if(s.in&&r!==s.r&&tab===0&&plan.route)desc+=' Dalla cassa · '+time(walkCost(plan.route.length))+' a piedi.'
 if(r!==s.r&&tab===0&&plan.route&&!justMoved){
 let sound=plan.route.filter(i=>[2,5,11,16,21,24].includes(i))
 $('logline').textContent=sound.length?'Assi rumorose · '+sound.map(nameOf).join(', ')+'. Potresti svegliare chi dorme.':'Passaggio silenzioso.'}
 if(tab===0&&refuges().includes(r)&&!exhaustive()){
 let bad=checks().includes(r)
 desc='<strong class="'+(bad?'alert':'mint')+'">'+(bad?'Ispezione all’alba. Evita questo rifugio.':local||s.in&&r===s.r?'Rifugio · Riposa qui prima dell’alba.':'Rifugio · Nessuna ispezione prevista.')+'</strong> '+desc
 }
 if(exhaustive())desc='All’alba apriranno tutte le casse. '+desc
 if(!s.in&&r!==s.r&&tab===0&&s.belief<60&&s.belief>=52)desc='La nebbia può scatenare una perquisizione. '+desc
 if(witnesses().length>=3)desc='Troppi testimoni! Usa Oblio o brucia le deposizioni nello studio. '+desc

 if(!s.in&&s.left<=4)desc='Alba vicina · '+(s.blood<hunger?'Devi ancora nutrirti.':refuges().includes(s.r)&&!checks().includes(s.r)?'Puoi riposare qui.':'Tocca Rifugi in basso.')+' '+desc
 $('panel').innerHTML=title+'<p>'+desc+'</p><footer class="'+(tab===1?'powerlist':'')+'">'+actions+'</footer><div id="shelf">'+['Caccia','Poteri','Ambiente'].map((a,i)=>btn(a,call('section',i),tab===i?'on':'')).join('')+btn('Attendi','run(\'wait\')')+'</div>'
 if(c)bindBite(c)
}
let justMoved=false
function finish(){afterMove();justMoved=true;draw();justMoved=false;if(s.day)report()}
function run(key,id){
 startMove(gifts[key]?.[0]||({out:'Risveglio',wait:'Attesa',clean:'Pulizia',lock:'Porta',hide:'Nascondiglio',special:special[r]?.[0]})[key]||'Rifugio')
 act(key,r,id)
 if(key==='out'){r=s.r;who=undefined}
 if(key!=='wait'&&key!=='lock')tab=0
 finish()
}
function go(mode){startMove(gifts[mode]?.[0]||'Cammino');s.report='';travel(r,mode);finish()}
function rest(){
 if(!refuges().includes(s.r))return dens()
 let danger=riskAtDawn(s.r)
 show('Attendere l’alba?', '<p>'+(danger?danger+' Se resti qui morirai.':'Hai abbastanza sangue per superare il giorno.')+'</p>'+btn('Riposa a '+rooms[s.r],'modal.close();sleepHere()',danger?'red':'gold')+back())
}
function sleepHere(){r=s.r;run('sleep')}
function show(t,b){modal.innerHTML='<small>La Demeter · 1897</small><h2>'+t+'</h2>'+b;if(!modal.open)modal.showModal();modal.scrollTop=0}
function back(){return btn('Torna alla nave','modal.close()')}
function pick(id,i){if(id<0)select(i);else{startMove('Suggestione');act('command',i,id);afterMove();tab=0;select(s.crew[id].r,id);if(s.day)report()}}
function journal(entries){return entries.map(e=>'<hr><small>Notte '+e.n+'</small><p>'+e.lines.join(' ')+'</p>').join('')}
function book(){show('Giornale di bordo','<p>Testimoni · '+(witnesses().map(i=>s.crew[i].name).join(', ')||'nessuno')+'<br>Ispezioni · '+(checks().map(nameOf).join(', ')||'nessuna')+'<br>Tracce · '+([...new Set(s.trace)].map(nameOf).join(', ')||'nessuna')+'</p>'+journal([{n:s.night,lines:s.events}])+live().map(c=>btn(c.name+' · '+c.job+' · '+rooms[c.r],'modal.close();select('+c.r+','+c.i+')')).join('')+journal(s.log)+back()+btn('Ricomincia','resetAsk()')+'<p><a href="v11.html">Versione precedente</a></p>')}
function resetAsk(){show('Abbandonare il viaggio?',btn('Nuova traversata','fresh()','red')+back())}
function help(){show('La notte a bordo','<p>Porta almeno due marinai a Whitby. Il tempo scorre solo quando agisci. Premi Rifugi in basso, raggiungi una cassa verde e scegli Riposa qui prima dell’alba. A piedi, un turno ti dà tre passi. Ogni stanza vale un passo. Conservi quelli avanzati anche se ti fermi per agire. Ogni passaggio può fare rumore o esporti alla luce.</p><p>Tieni premuto per bere. Più resti attaccato, più tempo passa. Il polso accelera e le dita si contraggono prima del grido. Anche dopo una pausa la vittima resta agitata. Se sei ancora affamato all’alba, perdi.</p><p>Lanterna dorata e luce calda indicano dove gli uomini svegli possono vederti. Le stanze blu sono al buio. Chi cammina si sporge nella direzione del passo. Le scritte sottolineate indicano assi rumorose. I dormienti vicini possono svegliarsi e chi sente viene a controllare. Al buio puoi passare inosservato, ma chi assiste al morso ti riconosce.</p><p>Tocca un potere per leggere l’effetto e confermare. I poteri non consumano sangue. Oblio cancella un ricordo, ma lascia inquietudine. Tre testimoni all’alba ti condannano.</p><p>Tocca le barre per leggere le conseguenze della paura. La previsione mostra cosa succede se aspetti.</p>'+back())}
function report(){show(s.end||'Alba sulla Demeter',(s.end?'<small>'+s.score+' punti · '+live().length+' superstiti</small>':'')+journal(s.end?s.log:s.log.slice(-1))+(s.night===3&&!s.end?'<p>La tempesta si avvicina. Servirà Petrof in forze o un intervento in officina.</p>':'')+btn(s.end?'Nuova traversata':'Cala la notte',s.end?'fresh()':'resume()','gold sticky'))}
function resume(){result=null;modal.close();tab=0;s.night++;sunset();select(s.home)}
function fresh(){result=null;modal.close();tab=0;orderId=-1;forecast=0;newGame(Math.floor(Date.now()/86400000));select(s.home)}
modal.oncancel=e=>{if(s.day)e.preventDefault()}
try{s=JSON.parse(localStorage.getItem('d12'))}catch{}
if(!s)fresh();else{select(s.r);if(s.day)report()}
