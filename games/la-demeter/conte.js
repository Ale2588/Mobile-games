const $=id=>document.getElementById(id), modal=$('page')
let r=3,who=5,timer
function sailor(c){
 const v=!c,coat=v?'#180f1b':['#19324a','#403333','#814438','#314e60','#ad8a67','#334555','#3c5a51','#834331'][c.i]
 return '<div class="man" '+(v?'':'onclick="event.stopPropagation();select('+c.r+','+c.i+')"')+'><em>'+(v?'◆':c.sleep?'zᶻ':c===watch()&&patrol()?'◈':'')+'</em><svg viewBox="0 0 34 65" stroke="#fdd69b" stroke-width=".8"><path fill="#101620" d="M10 35h15l-1 24 6 3H19l-2-20-3 20H4l6-4Z"/><path fill="'+coat+'" d="M12 15L5 19 1 40l5 1 4-15-2 14h18l-2-14 4 15 4-2-3-19-8-5Z"/><path fill="'+(v?'#e1d3bb':'#d99d70')+'" d="M11 6h12l-1 9-5 4-6-5Z"/>'+(v?'<path fill="#510f20" stroke="#ff705f" d="M3 11l14 11 14-11-6 15 8 34H1l8-34Z"/><path fill="#120f19" d="M9 10Q8-4 24 4l1 7-5-5-4 4-4-4Z"/>':'<path fill="#0c1a26" d="M6 8Q5 0 17 2q12 0 10 6l-9 2Z"/><path fill="#eee2be" d="M10 16l7 10 6-10-6 5Z"/>')+'</svg></div>'
}
function btn(label,fn,style='',off=false){return '<button class="'+style+'" onclick="'+fn+'" '+(off?'disabled':'')+'>'+label+'</button>'}
function select(i,id){r=i;who=id??here(i)[0]?.i;draw()}
function draw(){
 try{localStorage.setItem('d9',JSON.stringify(s))}catch{}
 $('stats').innerHTML='<span>Notte '+s.night+'</span><b>♦ Sangue '+s.blood+'/8</b><span>Alba fra '+s.t+' mosse</span>'
 $('ship').innerHTML='<div id="moon">'+(s.remaining===1?'Ultima notte':s.remaining+' tappe a Whitby')+'</div>'+rooms.map((name,i)=>'<button class="room '+(i===r?'active':'')+'" style="left:'+(i%3*100/3)+'%;top:'+([9,38,63][Math.floor(i/3)])+'%" onclick="select('+i+')">'+here(i).map(sailor).join('')+(!s.in&&s.pos===i?sailor(null):'')+'<label>'+(i===s.marked?'⚠ ':i===s.home?'◆ ':'')+name+'</label></button>').join('')+'<div id="sea">'+(s.marked>=0?'Ispezione all’alba · '+rooms[s.marked]:patrol()?'Ronda di Lev → '+rooms[next()]+' fra '+(s.t%2||2)+(s.t%2?' mossa':' mosse'):'Nessuna ronda sul ponte')+'</div>'
 const group=here(r),c=group.find(x=>x.i===who)||group[0],x=cost(r),safe=s.t-x>dist(r,6+r%3)
 let detail='',actions=''
 if(s.in){
 detail=s.magic?'Il sortilegio è compiuto. Esci dalla cassa per cacciare.':s.night===1?'Sei Dracula. Attira un uomo con i ratti o esci e raggiungilo. Ogni alba costa 2 sangue.':'Un sortilegio costa 1 sangue e 1 mossa. Oppure esci subito.'
 actions=btn('Esci dalla cassa','leave()','gold')
 if(c&&!s.magic){
 actions+=btn('Ratti → '+rooms[s.home],'charm('+c.i+','+s.home+')','',!s.blood||r===s.home)+btn('Sogno','charm('+c.i+',-1)','',!s.blood||c.sleep)
 }else actions+=btn('Digiuna','confirmRest()')
 }else if(r!==s.pos){
 detail='Sei in zona «'+rooms[s.pos]+'». '+(safe?'Ti resteranno '+(s.t-x)+' mosse. Rientra in stiva con almeno una mossa.':'Non riuscirai a rientrare prima dell’alba.')
 actions=btn('Vai · '+x+(x===1?' mossa':' mosse'),'travel()','gold',x>s.t)+btn('Torna a te','select(s.pos)')
 }else{
 let wit=group.filter(p=>p!==c&&!p.sleep)
 detail=c?((wit.length?'Ti vede '+wit.map(p=>p.name).join(' e ')+'. ':'')+(c.hp===1?'Un altro sorso lo ucciderà. ':!c.sleep?'È sveglio, ti vedrà. ':'')+'Tocca per un sorso o tieni premuto. Ogni sorso costa una mossa.'):'Tocca un locale per muoverti. Puoi dormire in ciascuno dei tre vani in stiva.'
 if(r>=6)actions+=btn('Riposa qui','rest()','gold')
 if(c)actions+= '<button id="drink" class="red" '+(s.blood>=8?'disabled':'')+'>'+(s.blood>=8?'Sazio':'Bevi da '+c.name)+'</button>'
 if(r<6)actions+=btn('Verso la stiva','select('+(6+r%3)+')')
 if(s.t<=dist(r,6+r%3)+1)detail='Alba imminente! '+(r>=6?'Riposa ora.':'Raggiungi la stiva subito.')
 }
 $('panel').innerHTML='<div class="row"><h2>'+rooms[r]+'</h2><span class="cap">'+(s.in?'Nel rifugio':s.pos===r?'Sei qui':'In caccia')+' · '+(s.fear>=4?'Panico':s.fear>=2?'Allarme':s.fear?'Inquieti':'Calma')+'</span></div><div class="people">'+group.map(p=>btn(p.name+' · '+p.hp+'/3<span>'+roles[p.i]+' · '+(p.sleep?'dorme':'sveglio')+'</span>','select('+r+','+p.i+')',p===c?'chosen':'')).join('')+'</div><p>'+detail+'</p><footer>'+actions+'</footer>'
 let b=$('drink')
 if(b){
 b.onpointerdown=e=>{if(e.button||b.disabled)return;e.preventDefault();stop();sip(c);if(!s.day&&c.hp&&s.blood<8)timer=setInterval(()=>sip(c),950)}
 b.onclick=e=>{if(!e.detail)sip(c)}
 b.oncontextmenu=e=>e.preventDefault()
 }
}
function stop(){clearInterval(timer)}
for(let e of ['pointerup','pointercancel','blur','visibilitychange'])window.addEventListener(e,stop,true)
function sip(c){if(s.day||!c.hp||s.blood>=8||c.r!==s.pos)return stop();bite(c);if(!c.hp||s.day||s.blood>=8||c.r!==s.pos)stop();finish()}
function leave(){move(s.home);select(s.home)}
function charm(i,d){cast(s.crew[i],d);select(s.crew[i].r,i)}
function travel(){move(r);finish()}
function finish(){draw();if(s.day)report()}
function rest(){if(s.pos===s.marked&&s.crew[1].hp)show('Ispezione certa','<p>Volkov aprirà questa cassa. Scegli un altro vano in stiva.</p>'+btn('Resta comunque','sleepNow()','red')+closeBtn());else sleepNow()}
function sleepNow(){retreat();finish()}
function confirmRest(){show('Saltare la caccia?','<p>All’alba consumerai due punti sangue.'+(s.blood<2||s.marked===s.home?' Morirai se resti qui.':'')+'</p>'+btn('Attendi il giorno','sleepNow()')+closeBtn())}
function closeBtn(){return btn('Torna alla nave','modal.close()','gold')}
function show(title,body){modal.innerHTML='<small>La Demeter · 1897</small><h2>'+title+'</h2>'+body;if(!modal.open)modal.showModal();modal.scrollTop=0}
function journal(entries){return entries.map(e=>'<hr><small>Notte '+e.n+' · Giornale di bordo</small><p>'+e.lines.join(' ')+'</p>').join('')}
function book(){show('Giornale di bordo',journal(s.log)+'<hr>'+living().map(c=>c.name+' · '+roles[c.i]+' · '+rooms[c.r]+'<br>').join('')+closeBtn()+btn('Ricomincia','resetAsk()'))}
function resetAsk(){show('Abbandonare il viaggio?',btn('Nuova traversata','fresh()','red')+closeBtn())}
function help(){show('Il clandestino','<p>Sei Dracula. Porta la nave a Whitby in sette tappe con almeno due uomini vivi.</p><p>① Dalla cassa scegli un uomo. I ratti lo attirano da te. Il sogno lo addormenta sul posto. Puoi anche uscire subito.</p><p>② Tocca un locale e vai. Bevi di nascosto. Un sorso vale un sangue. A zero il marinaio muore. Lev si sposta ogni due mosse.</p><p>③ Prima che finiscano le mosse riposa in uno dei tre vani in basso. Ogni alba ti costa 2 sangue. Evita la cassa segnata da ⚠.</p><p>Volkov indaga se lasci tracce. Alla quarta notte serve Petrof con almeno 2 punti di salute. Senza Nikolaj rischi di perdere la rotta.</p>'+closeBtn())}
function report(){show(s.end||'Alba sulla Demeter',(s.won?'<p>Un cane nero balza sul molo di Whitby. Prima che il guardiano si volti, è già sparito.</p>':'')+(s.end?'<small>'+s.score+' punti · '+living().length+' superstiti</small>':'')+journal(s.end?s.log:s.log.slice(-1))+(s.night===3&&!s.end?'<p>Il barometro scende. Domani servirà Petrof in forze.</p>':'')+btn(s.end?'Nuova traversata':'Cala la notte',s.end?'fresh()':'resume()','gold sticky'))}
function resume(){modal.close();s.night++;dusk();select(3)}
function fresh(){modal.close();start(new Date().getDate()%5);select(3,5)}
modal.oncancel=e=>{if(s.day)e.preventDefault()}
try{s=JSON.parse(localStorage.getItem('d9'))}catch{}
if(!s)fresh();else{select(s.in?3:s.pos,s.night===1&&s.in?5:undefined);if(s.day)report()}
