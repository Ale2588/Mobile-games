const chapters=[null,
 ['La partenza','Sette uomini dormono. Sava scende a controllare le casse. Un sussurro può tenerlo lontano.'],
 ['Il Mar Nero','Ogni superstite morso ieri aggiunge 4 alla superstizione. Chi ha subito il morso può passare la notte sveglio.'],
 ['La bonaccia','Il mare è immobile. Ogni rumore raggiunge una stanza in più. Anche un passo sulle assi può svegliare i vicini.'],
 ['La nebbia','Le lanterne del ponte si spengono. Passa al buio, ma attento alle ronde che possono riaccenderle nel panico.'],
 ['La visita','Se Milan è in forze, cura il ferito più debole e lo sorveglia.'],
 ['La tempesta','I tuoni coprono le assi scricchiolanti. Petrof e Nikolaj salgono sul ponte se reggono il turno. Le grida si sentono ancora.'],
 ['Le confessioni','Il capitano raccoglie le deposizioni. Ogni testimone rimasto a bordo aggiunge 10 alla superstizione al tramonto.'],
 ['La luna piena','Tutto il ponte è illuminato. Prima di attraversarlo controlla chi è di guardia.'],
 ['L’ammutinamento','Fino a due uomini lasciano le brande e cercano il capitano. I primi ad alzarsi sono quelli già morsi.'],
 ['Le luci di Londra','L’ultimo controllo include il rifugio da cui parti. Cambia cassa, altera gli ordini o tieni gli uomini lontani dalla stiva.']]
let checkpoints=[],unlocked=false,storageOK=true
const saveKey='demeter-voyage-18'
function saveVoyage(){
 if(s.won&&!s.iron)unlocked=true
 try{localStorage.setItem(saveKey,JSON.stringify({current:s,checkpoints,unlocked}));storageOK=true}
 catch{storageOK=false}
 if(!storageOK)$('stats').title='Salvataggio locale non disponibile'
}
function routeBar(){
 return '<div class="route">'+s.route.map((n,i)=>'<span class="'+(i+1===s.night?'now':i<s.night?'past':'')+'">'+(i+1)+'</span>').join('')+'</div>'
}
function heading(){
 return '<div class="voyage"><small>'+(s.iron?'Traversata maledetta':'Campagna')+' · 1897</small><h2>Varna <i>⟶</i> Londra</h2>'+routeBar()+'</div>'
}
function warning(){return storageOK?'':'<p class="alert">Il browser non consente il salvataggio. Se chiudi la pagina perderai i progressi.</p>'}
function dispatchCard(){
 return s.dispatch?'<aside class="dispatch"><small>'+(s.day?'Ordine per domani':'Ordine di guardia')+'</small><p>'+s.dispatch+'</p></aside>':''
}
function ledger(){
 const weak=live().filter(c=>c.hp<2).map(c=>c.name),seen=witnesses().map(name=>s.crew[name].name)
 return '<div class="ledger"><b>'+live().length+' vivi</b> · '+satiety()+' · '+s.left+' turni rimasti<br>Deboli o allo stremo · '+(weak.join(', ')||'nessuno')+'<br>Ti riconoscono · '+(seen.join(', ')||'nessuno')+'</div>'
}
function voyage(body){
 modal.innerHTML=heading()+'<section class="story">'+warning()+body+'</section>'
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function briefing(resuming=false){
 const [title,desc]=chapters[s.chapter]
 voyage('<small>Notte '+s.night+' di 10</small><h2>'+title+'</h2><p>'+desc+'</p>'+(s.effect?'<p class="mint">'+s.effect+'</p>':'')+dispatchCard()+ledger()+btn(resuming?'Riprendi la notte':'Entra nella notte','modal.close()','gold')+(s.night===1?'<p>Arriva a Londra con almeno due marinai vivi. Nutriti senza farti riconoscere e scegli <b>Riposa qui</b> in un rifugio senza ispezioni prima di ogni alba.</p>':'')+btn('Le dieci notti e i salvataggi','logbook()'))
}
function logbook(){
 const rows=s.route.map((n,i)=>{
 let retry=!s.iron&&checkpoints[i]
 return '<div class="chapter '+(s.night===i+1?'today':'')+'"><details><summary>'+(i+1)+' · '+chapters[n][0]+'</summary><p>'+chapters[n][1]+'</p></details>'+(retry?btn('Ripeti',call('confirmRewind',i)):'')+'</div>'
 }).join('')
 voyage(btn(s.day?'Torna all’alba':'Torna alla nave',s.day?'report()':'modal.close()','gold')+dispatchCard()+'<p>'+(s.iron?'Una sola vita. Se perdi, riparti da Varna.':'Salvataggio automatico in questo browser. Ripeti una notte dal tramonto con le conseguenze delle notti precedenti.')+'</p>'+rows+(unlocked&&!s.iron?btn('Traversata maledetta','askIron()'):'')+btn('Nuova campagna','restartAsk()')+'<p><a href="classica.html">Versione 17 · Partita separata</a></p>')
}
function confirmRewind(i){
 if(s.iron||!checkpoints[i])return
 show('Ripetere la notte '+(i+1)+'?','<p>Ripartirai dal tramonto di «'+chapters[s.route[i]][0]+'». Perderai le mosse di questa notte e delle successive. Le notti precedenti rimarranno intatte.</p>'+btn('Ripeti dal tramonto',call('rewind',i),'gold')+btn('Annulla','logbook()'))
}
function openNight(){
 result=null;previous=null;tab=0;select(s.r);briefing()
}
function rewind(i){
 if(s.iron||!checkpoints[i])return
 s=structuredClone(checkpoints[i]);checkpoints.length=i+1;openNight()
}
function remember(){
 if(!s.iron)checkpoints[s.night-1]=structuredClone(s)
 openNight()
}
function resume(){
 if(!s.day||s.end)return
 s.night++;sunset();remember()
}
function fresh(iron=false){
 if(iron&&!unlocked)return
 checkpoints=[];newGame(iron?Math.floor(Math.random()*2147483647):1897,iron);remember()
}
function restartAsk(){
 show('Ripartire da Varna?','<p>La nuova campagna sostituirà la traversata attuale e i suoi salvataggi.</p>'+btn('Nuova campagna','fresh()','red')+btn('Annulla','logbook()'))
}
function askIron(){
 show('Traversata maledetta','<p>Dieci notti. Gli eventi intermedi cambiano ordine. Se perdi riparti da Varna. Questa sfida sostituirà la partita attuale. Lo sblocco resterà tuo.</p>'+btn('Salpa da Varna','fresh(true)','gold')+btn('Annulla','logbook()'))
}
function report(){
 const lost=s.end&&!s.won,next=chapters[s.route[s.night]]
 let title=s.won?'Londra, finalmente':lost?'Il viaggio si interrompe':'Superata la notte '+s.night
 const story=s.won?s.end+' · '+live().length+' superstiti. '+(s.iron?'Hai vinto la Traversata maledetta.':'Hai sbloccato la Traversata maledetta.'):lost?s.end:'Domani · '+next[0]+'. '+next[1]
 const action=s.won?btn('Traversata maledetta','askIron()','gold'):lost?s.iron?btn('Riparti da Varna','fresh(true)','gold'):btn('Riprova la notte '+s.night,call('rewind',s.night-1),'gold'):btn('Al tramonto · Notte '+(s.night+1),'resume()','gold')
 voyage('<small>Alba · '+s.night+' / 10</small><h2>'+title+'</h2><p class="'+(lost?'alert':'mint')+'">'+story+'</p>'+dispatchCard()+action+btn('Le dieci notti e i salvataggi','logbook()')+'<details><summary>Dal giornale di bordo</summary>'+journal(s.log.slice(-1))+'</details>')
}
function loadVoyage(){
 let data
 try{data=JSON.parse(localStorage.getItem(saveKey))}catch{}
 if(!data?.current?.route||!Array.isArray(data.checkpoints)){fresh();return}
 s=data.current;checkpoints=data.checkpoints;unlocked=!!data.unlocked
 select(s.r);if(s.day)report();else briefing(true)
}
modal.oncancel=e=>{if(s.day){e.preventDefault();report()}}
loadVoyage()
