async function wide(){
 try{
 if(document.fullscreenElement){await document.exitFullscreen();return}
 await document.documentElement.requestFullscreen({navigationUI:'hide'})
 try{await screen.orientation.lock('landscape')}catch{}
 }catch{show('Schermo intero','<p>La nave è già in orizzontale. In questa finestra il browser non consente di nascondere le sue barre.</p>'+back())}
}
const gifts={
 whisper:['Sussurro',2,'Spaventa chi sorveglia la stiva'],
 calm:['Silenzio',4,'Lascia che si calmino gli uomini'],
 rats:['Ratti',1,'Attira il più vicino'],
 sleepy:['Sonno',1,'Addormenta un marinaio sveglio'],
 command:['Guida',2,'Manda un marinaio dove vuoi'],
 erase:['Oblio',2,'Cancella un ricordo'],
 dark:['Soffio',1,'Spegni la lanterna'],
 fog:['Nebbia',null,'Attraversa porte e assi in silenzio'],
 fly:['Pipistrello',1,'Vola tra due punti del ponte'],
 rope:['Cima',1,'Blocca un ingresso a distanza']
}
function giftTurns(k,to=r){return k==='fog'?price(k,to)[0]:gifts[k][1]}
function available(k,c){
 let local=!s.in&&s.r===r
 if(giftTurns(k)>=s.left)return 'Troppo tardi per rientrare'
 switch(k){
 case 'whisper':return s.whispers.includes(r)?'Già usato qui stanotte':''
 case 'calm':return s.quiet>=2?'Già usato due volte':!(s.fear||s.belief)?'La nave è già calma':''
 case 'rats':return summon(r).length?'':shaken()&&r>=18?'Nessuno osa scendere':'Nessun uomo sveglio raggiungibile'
 case 'sleepy':return !c?'Tocca un marinaio':asleep(c)?c.name+' dorme già':''
 case 'command':return !c?'Tocca una stanza occupata':''
 case 'dark':return !local?'Raggiungi la lanterna':!lit(r)?'È già buio':''
 case 'erase':return !c||!witnesses().includes(c.i)?'Scegli un testimone indicato da !':!local?'Raggiungi '+c.name:''
 case 'fog':return s.in?'Esci dalla cassa':local?'Tocca la destinazione':''
 case 'fly':return s.in||s.r>=9?'Raggiungi il ponte':r>=9||local?'Scegli un altro punto sul ponte':''
 case 'rope':return s.locked.includes(r)?'Già chiuso':''
 }
}
function useGift(k,id,to){
 if(['fog','fly'].includes(k))travel(to,k)
 else act(k,to,id)
}
function guide(k,id,to=r){
 let crew=s.crew[id],person=crew?.name,hereName=rooms[to],target=summon(to)[0],orig=s
 const copy={
 whisper:'Una voce proviene da '+hereName+'. Se la paura entra nella fascia verde gli uomini abbandonano la stiva. Nel panico indagano in gruppo.',
 calm:'Rimani immobile. Paura e superstizione calano, ma chi era in cammino continua a muoversi. Puoi farlo due volte per notte.',
 rats:'Un fruscio attira '+target?.name+' verso '+hereName+'. Puoi allontanare una guardia o attirarla in un angolo. Rimarrà sveglia.',
 sleepy:person+' dormirà per i prossimi 7 turni e ignorerà i rumori. Approfittane per passare o bere. Da solo al buio ha metà probabilità di svegliarsi durante il morso.',
 command:person+' lascerà il suo posto per raggiungere '+hereName+' in trance. Da solo al buio il rischio di risveglio si dimezza. Gli altri possono ancora vederti.',
 erase:person+' dimenticherà il tuo volto. Le tracce del morso restano e gli altri testimoni ricordano.',
 dark:'Spegni la lanterna e nasconditi. Puoi attraversare questa stanza al buio. Chi è sveglio vedrà comunque il morso.',
 fog:'Un turno per trasformarti, poi uno ogni due passi. Fino a '+hereName+' percorri '+distance(s.r,to)+(distance(s.r,to)===1?' passo':' passi')+' senza rumore, anche a porte chiuse.',
 fly:'Raggiungi '+hereName+' in un solo volo silenzioso, evitando chi sorveglia il ponte.',
 rope:'Sbarra '+hereName+' con la cima. Nessuno potrà entrare a piedi, nemmeno tu.'
 }
 if(k==='command'&&r===to){aim(id);return}
 let details=[],bad=false
 if(k==='command'&&s.watch==='calls'){
 const escort=commandEscort(to,id)
 if(escort)details.push(escort.name+' andrà a controllare a '+hereName+'.')
 }
 if(k==='dark'&&s.watch==='lamps')details.push('Una guardia può riaccendere la lanterna.')
 try{
 s=structuredClone(orig)
 let base=snapshot(),start=mood(),before=checks().join(),oldNames=witnesses()
 useGift(k,id,to)
 let changes=differences(base,snapshot())
 const awake=s.crew.filter(c=>c.hp&&!asleep(c)&&asleep(orig.crew[c.i])).map(c=>c.name)
 if(awake.length)details.push((awake.length>1?'Si sveglieranno ':'Si sveglierà ')+new Intl.ListFormat('it').format(awake)+'.')
 if(changes.length)details.push('<b>'+changes.join(' · ')+'</b><br>')
 if(start!==mood()||before!==checks().join()||k==='whisper'){
 details.push(exhaustive()?'All’alba apriranno tutte le casse.':checks().length?'Ispezione prevista a '+checks().map(nameOf).join(' e ')+'.':shaken()?'Nessuno scenderà in stiva.':'Nessuna ispezione prevista.')
 bad=panic()||checks().includes(s.r)
 }
 if(start!==mood())details.push(mood()+'. ');let newOnes=witnesses().filter(x=>!oldNames.includes(x))
 if(newOnes.length){bad=true;details.push((newOnes.length>1?'Ti vedranno ':'Ti vedrà ')+new Intl.ListFormat('it').format(newOnes.map(x=>s.crew[x].name))+'.')}
 if(k==='whisper'&&shaken()&&orig.crew[9].hp&&orig.crew[9].r>=18&&s.crew[9].r<18)details.push('Sava lascerà la stiva.')
 if(k==='command'||k==='rats'){
 let p=k==='command'?s.crew[id]:s.crew[target.i]
 details.push(p.name+(p.r===to?' sarà già lì.':' passerà per '+rooms[p.r]+'.'))
 }
 if(!details.length)details.push('Nessun aumento di paura o superstizione.')
 }finally{s=orig}
 const panel=$('panel')
 panel.innerHTML='<div class="row"><h2>'+gifts[k][0]+'</h2><small>'+time(giftTurns(k))+'</small></div><div class="target">'+hereName+' · Nessun costo in sangue</div><p class="desc">'+copy[k]+'</p><p class="effect '+(bad?'warning':'')+'">'+details.join(' ')+'</p><footer class="decision">'+btn('Annulla','draw()')+btn('Usa '+gifts[k][0],call('applyGift',k,id,to),'gold')+'</footer>'
 panel.scrollTop=0
}
function applyGift(k,id,to){
 if(k==='command'){pick(id,to);return}
 if(k==='fog'||k==='fly'){tab=0;go(k);return}
 run(k,id)
}
