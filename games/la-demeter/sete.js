const time=n=>n+(n===1?' turno':' turni')
const stepsLabel=()=>s.steps?s.steps+(s.steps===1?' passo libero':' passi liberi'):'3 passi / turno'
const satiety=()=>s.blood<hunger?'Affamato':s.blood<4?'Inquieto':s.blood<7?'Appagato':'Sazio'
const mood=()=>exhaustive()?'Caccia aperta':panic()?'Perquisizione':shaken()?'Evitano la stiva':'Vigili'
function indicators(){
 $('stats').innerHTML='<span>Notte '+s.night+'/10<br>'+stepsLabel()+'</span><div class="thirst"><b id="sat">'+satiety()+'</b><div class="meter"><div id="fill"></div></div></div><span>Alba fra<br>'+time(s.left)+'</span>'
 $('temper').innerHTML='<button onclick="explain()"><span>'+meterTitle('Paura',s.fear,0)+'</span><div class="meter fear"><div style="width:'+s.fear+'%"></div></div></button><button onclick="explain()"><span>'+meterTitle('Superstizione',s.belief,1)+'</span><div class="meter belief"><div style="width:'+s.belief+'%"></div></div></button>'+btn(mood(),'explain()',exhaustive()||panic()?'red':shaken()?'good':'')
 flowing()
}
function flowing(){
 $('fill').style.width=s.blood*10+'%'
 $('sat').textContent=satiety()
}
function explain(){
 show(mood(),'<p class="mint">'+advice()+'</p><p>Paura da 30 a 69 e superstizione sotto 60 tengono libera la stiva. A 70 di paura o 60 di superstizione gli uomini perquisiscono due rifugi. A 95 di paura, 90 di superstizione o tre testimoni li aprono tutti.</p><p>La paura tiene i curiosi lontani dalle casse quando la barra è nella fascia verde. Il sussurro li spaventa. Nel panico scendono insieme.</p><p>I prodigi, le grida e gli avvistamenti alimentano la superstizione. Quando è alta, la paura non basta più. Se una barra arriva nella zona rossa, aprono ogni rifugio.</p><p>Puoi lasciar calmare gli uomini da Poteri, bruciare le deposizioni nello studio o liberare la scialuppa per spiegare le sparizioni.</p><p>All’alba · '+(checks().map(nameOf).join(', ')||'Nessuna ispezione')+'</p>'+back())
}
let feeding=null
function bindBite(c){
 let button=$('drink')
 if(!button)return
 button.oncontextmenu=e=>e.preventDefault()
 button.onpointerdown=e=>{
 if(e.button||feeding||button.disabled)return
 e.preventDefault()
 button.setPointerCapture(e.pointerId)
 beginHold(c,e.pointerId)
 }
 button.onlostpointercapture=e=>release(e)
 button.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat&&!feeding)beginHold(c,-1)}}
 button.onkeyup=e=>{if([' ','Enter'].includes(e.key))release()}
}
function beginHold(c,pointer){
 startMove('Morso · '+c.name);let b=feeding=beginBite(c)
 b.pointer=pointer;b.last=performance.now()
 document.body.classList.add('feeding')
 $('pulse').classList.toggle('soft',b.silent)
 $('pulse').innerHTML='<div class="cameo">'+figure(c,true)+'</div><small>'+c.name+' · '+condition(c)+'</small><div class="beat">♥</div><h2 id="breath">Un respiro profondo.</h2><div class="stream"><div id="flow"></div></div><p>Lascia per staccarti</p>'
 advance(b.last)
}
function advance(t){
 let b=feeding
 if(!b)return
 let c=s.crew[b.id],elapsed=Math.min(b.silent&&b.wake===Infinity?1:.18,Math.max(0,(t-b.last)/1000))
 b.last=t
 while(elapsed>0&&c.hp&&s.blood<10){const slice=Math.min(.035,elapsed);swallow(b,slice);elapsed-=slice;if(s.left===2&&b.taken>=.81||s.left===3&&b.taken>=1.76)break}
 flowing()
 let warning=b.silent&&b.wake-c.stress<.42
 let risk=b.silent?(warning ? .93 : 0):c.stress/b.limit
 $('flow').style.width=s.blood*10+'%'
 $('breath').textContent=!c.hp?'Silenzio.':warning?'Si agita… Lascia ora!':b.silent?(c.hp<.6?'Un ultimo battito…':c.hp<1.6?'Il polso si affievolisce…':'Respira piano.'):b.cried?'Un grido. Ti ha visto!':b.awake?'Ha gli occhi aperti!':risk>.87?'Trattiene il fiato…':risk>.60?'Le dita si contraggono.':risk>.35?'Il polso accelera.':'Un respiro profondo.'
 $('pulse').classList.toggle('warning',risk>.60||b.cried)
 $('pulse').style.setProperty('--tempo',(b.silent&&!warning?1+b.taken*.35:Math.max(.26,1-risk*.7))+'s')
 if(!c.hp||s.blood>=10||s.left===2&&b.taken>=.81||s.left===3&&b.taken>=1.76)return release()
 b.frame=requestAnimationFrame(advance)
}
function release(e){
 let b=feeding
 if(!b||e?.pointerId!=null&&e.pointerId!==b.pointer)return
 feeding=null;cancelAnimationFrame(b.frame);document.body.classList.remove('feeding')
 endBite(b);finish()
}
for(let event of ['pointerup','pointercancel','blur','pagehide'])window.addEventListener(event,release,true)
document.addEventListener('visibilitychange',()=>{if(document.hidden)release()})
