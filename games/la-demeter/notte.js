const $=id=>document.getElementById(id),modal=$('page'),ship=$('ship')
let r=22,who,tab=0,held,down
const special={0:['Libera la scialuppa','Riduci i sospetti sulle sparizioni'],7:['Suona la campana','Attira le guardie verso la campana'],8:['Cala l’ancora','Tutti gli svegli accorrono. Cresce il panico'],10:['Falsifica ordini','Sposta le ispezioni su un altro rifugio'],11:['Brucia gli ordini','Annulla le ispezioni e distruggi la prima deposizione'],13:['Spezia il vino','Addormenta i presenti'],14:['Prendi la chiave','La cabina diventa un rifugio permanente'],15:['Cura','Restituisci una forza al marinaio selezionato'],19:['Spezia il vino','Addormenta i presenti'],24:['Prendi una cima','Blocca a distanza un passaggio']}
const btn=(a,f,style='',off=false)=>'<button class="'+style+'" onclick="'+f+'" '+(off?'disabled':'')+'>'+a+'</button>'
const call=(fn,...args)=>fn+'('+args.map(a=>typeof a==='string'?"'"+a+"'":a).join(',')+')'
const textCost=(n,b)=>'<small>'+time(n)+(b?' · ✧':'')+'</small>'
const witnesses=()=>s.accusers.filter(i=>s.crew[i].hp)
const status=c=>asleep(c)?'dorme':c.target!==null?c.reason+' → '+rooms[c.target]:c.reason
const label=i=>(checks().includes(i)?'⚠ ':i===s.home?'◆ ':refuges().includes(i)?'◇ ':'')+(s.locked.includes(i)?'× ':'')+rooms[i]+(s.trace.includes(i)?' •':'')
function select(i,id){forecast=0;orderId=-1;r=i;who=id??here(i)[0]?.i;if(tab!==1)tab=0;draw()}



function draw(){
 $('panel').scrollTop=0
 let before=new Map([...ship.querySelectorAll('.man')].map(e=>[e.dataset.actor,e.getBoundingClientRect()]))
 saveVoyage()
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

 controls(c,plan)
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
function book(){show('Giornale di bordo',btn('La traversata · '+s.night+'/10','logbook()','gold')+'<p>Testimoni · '+(witnesses().map(i=>s.crew[i].name).join(', ')||'nessuno')+'<br>Ispezioni · '+(checks().map(nameOf).join(', ')||'nessuna')+'<br>Tracce · '+([...new Set(s.trace)].map(nameOf).join(', ')||'nessuna')+'</p>'+journal([{n:s.night,lines:s.events}])+live().map(c=>btn(c.name+' · '+c.job+' · '+rooms[c.r],'modal.close();select('+c.r+','+c.i+')')).join('')+journal(s.log)+back()+btn('Ricomincia','restartAsk()')+'<p><a href="classica.html">Traversata classica · v17</a></p>')}
function help(){show('La notte a bordo','<p>Sopravvivi a dieci notti da Varna a Londra con almeno due marinai vivi. Tocca il titolo della notte per gli ordini e i salvataggi. Se ripeti una tattica nelle ultime tre notti, il capitano può dare un ordine speciale per la notte seguente. Leggilo all’alba. Il tempo scorre solo quando agisci. Premi Rifugi in basso, raggiungi una cassa verde e scegli Riposa qui prima dell’alba. A piedi, un turno ti dà tre passi. Ogni stanza vale un passo. Nebbia costa un turno più uno ogni due passi. Conservi quelli avanzati anche se ti fermi per agire. Ogni passaggio può fare rumore o esporti alla luce.</p><p>Tieni premuto per bere. Da solo al buio un dormiente può morire in silenzio. Più bevi, più rischi di svegliarlo. Sonno e Suggestione dimezzano il rischio. Se si agita, lascia subito. Riprendendo il morso il rischio resta. Sul ponte il corpo cade in mare, ma grida e testimoni contano ancora. Sottocoperta la scoperta del corpo entro l’alba aumenta paura e superstizione. Più resti attaccato, più tempo passa. Il polso accelera e le dita si contraggono prima del grido. Anche dopo una pausa la vittima resta agitata. Se sei ancora affamato all’alba, perdi.</p><p>Lanterna dorata e luce calda indicano dove gli uomini svegli possono vederti. Le stanze blu sono al buio. Chi cammina si sporge nella direzione del passo. Le scritte sottolineate indicano assi rumorose. I dormienti vicini possono svegliarsi e chi sente viene a controllare. Al buio puoi passare inosservato, ma chi assiste al morso ti riconosce.</p><p>Il numero sul simbolo indica i turni. Guida usa la suggestione per mandare un marinaio dove vuoi. Tocca il nome per cambiare marinaio. I simboli attenuati spiegano perché non puoi usarli. Tocca un potere per leggere l’effetto e confermare. I poteri non consumano sangue. Oblio cancella un ricordo, ma lascia inquietudine. Tre testimoni all’alba ti condannano.</p><p>Tocca le barre per leggere le conseguenze della paura. La previsione mostra cosa succede se aspetti.</p>'+back())}
