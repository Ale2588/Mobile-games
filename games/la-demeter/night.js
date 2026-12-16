const $=q=>document.querySelector(q),sea=$('#sea'),canvas=$('#ship'),board=$('#board'),buttons=$('#targets'),dialog=$('#result'),pi=Math.PI
let g,w,h,k,ox,oy,time=0,base=document.createElement('canvas'),s,total=0,level=0,seed=+new Date().toLocaleDateString('sv-SE').replaceAll('-',''),roll
const gold='#ffcf79',cream='#fff0c1',ice='#9ae6ed',red='#ff5a47'
function rnd(){roll=(Math.imul(roll,1664525)+1013904223)>>>0;return roll/4294967296}
function circ(x,y,r,f,stroke,b=1){g.beginPath();g.arc(x,y,r,0,pi*2);if(f){g.fillStyle=f;g.fill()}if(stroke){g.lineWidth=b;g.strokeStyle=stroke;g.stroke()}}
function line(x,y,u,v,col,b=1){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=col;g.lineWidth=b;g.stroke()}
function glow(x,y,r,f){let v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,f);v.addColorStop(1,f.slice(0,7)+'00');circ(x,y,r,v)}
function shape(d,f,l,b=1){let p=new Path2D(d);if(f){g.fillStyle=f;g.fill(p)}if(l){g.strokeStyle=l;g.lineWidth=b;g.stroke(p)}return p}
function label(t,x,y,col,size=14){g.textAlign='center';g.font='bold '+size+'px Georgia';g.lineJoin='round';g.lineWidth=4;g.strokeStyle='#04121e';g.strokeText(t,x,y);g.fillStyle=col;g.fillText(t,x,y)}
function art(){
 roll=9817;let d=Math.min(2,devicePixelRatio||1);g=sea.getContext('2d');let W=sea.clientWidth,H=sea.clientHeight
 sea.width=W*d;sea.height=H*d;g.scale(d,d)
 let sky=g.createLinearGradient(0,0,W,H);sky.addColorStop(0,'#061828');sky.addColorStop(.46,'#145067');sky.addColorStop(.72,'#09273c');sky.addColorStop(1,'#020f20');g.fillStyle=sky;g.fillRect(0,0,W,H)
 for(let i=0;i<W*H/100;i++){
 let x=W*rnd(),y=H*rnd(),a=5+rnd()*65,b=rnd()*9;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+a*.35,y-b,x+a,y-a*.18);g.strokeStyle=['#04142c55','#081d3055','#70b8b73d','#77acb625'][i%4];g.lineWidth=rnd()*3;g.stroke()
 }
 w=board.clientWidth;h=board.clientHeight;k=Math.min(w/298,h/288,1.85);ox=w/2-k*180;oy=0
 canvas.width=w*d;canvas.height=h*d;base.width=360*3;base.height=568*3;g=base.getContext('2d');g.scale(3,3)
 let hull='M180 7 Q39 62 43 314 Q44 478 89 528 Q180 572 271 528 Q316 478 317 314 Q321 62 180 7Z'
 for(let i=0;i<32;i++){g.save();g.translate((rnd()-.5)*35,rnd()*29-7);shape(hull,null,i%3?'#a1f2eb20':'#d6fffc45',1+rnd()*3);g.restore()}
 for(let j of [-1,1])for(let i=0;i<1200;i++){
 let y=rnd()*492+24,x=180+j*(150*Math.sqrt(1-((y-310)/302)**2)+rnd()*28);circ(x,y,rnd()*1.7,'#c1f3eb52')}
 g.shadowBlur=23;g.shadowColor='#010b14';shape(hull,'#061628','#061528',10);g.shadowBlur=0
 g.save();g.clip(shape(hull,'#3e2d27'))
 for(let i=0;i<38;i++){
 let x=i*10;for(let y=-rnd()*120;y<566;y+=120){
 g.fillStyle=['#6c4935','#674532','#624331','#77513b','#5b4034'][Math.floor(rnd()*5)]
 g.fillRect(x,y,9,119);for(let n=0;n<12;n++){let a=x+rnd()*9,b=y+rnd()*118;line(a,b,a+.25,b+30*rnd(),'#190c0b35',.7)}
 circ(x+5,y+4,1,'#1b1416')
 }}
 let wash=g.createLinearGradient(32,0,322,0);['#050e20f5','#09162788','#17131c50','#09162788','#050e20f5'].forEach((a,i)=>wash.addColorStop(i/4,a));g.fillStyle=wash;g.fillRect(0,0,360,600)
 for(let y of [83,486]){line(20,y,340,y,'#0c1323',8);line(20,y-3,340,y-3,'#c38d51',1.8)}
 for(let y of [219,353]){
 for(let i=-1;i<=1;i+=2){
 line(180,y,180+i*160,y-69,'#0a1422',3);line(180,y,180+i*160,y+61,'#0a1422',2)
 }
 for(let r of [22,16,10,6])circ(180,y,r,'#221d20','#a37648',1.6)
 for(let x of [56,274]){g.fillStyle='#131b25';g.fillRect(x,y-20,30,40);for(let q=0;q<6;q++)line(x,y-18+q*7,x+30,y-18+q*7,'#734832',3)}
 }
 g.restore();shape(hull,null,'#150f16',12);shape(hull,null,'#a37047',6);shape(hull,null,'#34252a',3);g.setLineDash([6,10]);shape(hull,null,'#ecc181',2);g.setLineDash([])
 for(let [x,y] of [[85,149],[275,149],[48,290],[312,290],[65,450],[295,450],[116,530],[244,530]]){
 glow(x,y,57,'#ff912896');circ(x,y,7,'#281b1e','#bc7644',2);circ(x,y,4,'#ffe5a0');glow(x,y,17,'#ff9212de');circ(x,y,2,'#fffada')
 }
 edges.slice(0,20).forEach((list,i)=>list.forEach(j=>{if(i<j&&j<20){
 line(...pos[i],...pos[j],'#0b1321a8',6);line(...pos[i],...pos[j],'#c9af7a88',1.7)
 }}))
 for(let i=0;i<11000;i++)circ(rnd()*360,rnd()*568,.45,'#fffae518')
}
function sailor(x,y,captain){
 g.save();g.translate(x,y)
 let col=captain?gold:ice
 glow(0,0,40,captain?'#ff9b2de0':'#26b5d483');circ(0,0,18,'#071a2a',col,1.8)
 shape('M-13 10 Q-11 3 0 2 Q11 3 13 10 Q0 21 -13 10',captain?'#bc6631':'#33768a')
 shape('M-8 3 L0 13 8 3 0 7Z',cream)
 circ(0,-2,7,'#efb77d');shape('M-6 -1 Q0 5 6 -1 Q4 10 -3 6Z','#472421')
 shape(captain?'M-10 -10 Q0 -17 10 -10 L7 -6 -7 -6Z':'M-9 -9 Q0 -13 9 -9 L7 -5 -7 -5Z',captain?gold:'#f4eed7')
 line(-8,-5,9,-5,'#0f2338',3)
 if(captain){glow(14,3,21,'#ffa21d');g.fillStyle='#ffed9f';g.fillRect(11,-1,7,10);line(10,-2,19,-2,'#734521',2)}
 g.restore()
}
function shadow(x,y){
 g.save();g.translate(x,y);glow(0,0,48,'#ec231cbb')
 shape('M-6 -12 Q0 -21 7 -12 L10 -3 22 -12 15 3 21 21 6 14 0 23 -6 15 -21 21 -15 3 -22 -12 -9 -3Z','#090b18','#e95341',1.5)
 line(-7,-5,-2,-3,'#ff6c48',2.4);line(7,-5,2,-3,'#ff6c48',2.4);g.restore()
}
let cam=0,stamp=0,from=19,goal,oldCam=0,oldDeck=-1
function visible(){return !s.sleep&&floor(s.foe)===floor(s.cap)&&dist(s.foe,s.cap)<=2}
function clue(){
 if(s.lure)return 'La campana risuona · '+s.lure+' mosse'
 if(s.sleep)return s.turn<3?'Il primo turno di guardia':'Il mare tace. Nessun passo.'
 if(visible())return 'Dracula è nella luce della lanterna!'
 return ['Una lanterna si spegne','Una porta sbatte','Passi sulle assi','Un rumore di unghie'][Math.floor(s.turn/2)%4]+' · '+desc(s.foe)
}
function scene(ms){
 let t=ms/1000,d=Math.min(2,devicePixelRatio||1),deck=floor(s.cap),[cx,cy]=pos[site(s.cap)]
 let f=Math.min(1,Math.max(0,(ms-stamp)/220));f=1-(1-f)**3
 cam=oldCam+(goal-oldCam)*f
 let y0=h/2-k*cam
 g=canvas.getContext('2d');g.resetTransform();g.clearRect(0,0,canvas.width,canvas.height);g.setTransform(k*d,0,0,k*d,ox*d,y0*d)
 g.drawImage(base,0,0,360,568)
 buttons.style.transform='translateY('+k*(goal-cam)+'px)'
 if(deck){
 g.fillStyle=deck===1?'#200d08a8':'#020918c2';g.fillRect(-600,-600,1600,1800)
 for(let y of [83,219,353,486]){
 for(let x of [70,256]){
 g.fillStyle=deck===1?'#743e25':'#533a27';g.fillRect(x,y-13,34,26)
 for(let i=0;i<4;i++)line(x+i*10,y-13,x+i*10,y+13,'#1b1113',2)
 if(deck===2){line(x,y-13,x+34,y+13,'#906341',3);line(x,y+13,x+34,y-13,'#906341',3)}
 else {line(x+4,y-8,x+30,y-8,'#cc9c69',3);line(x+4,y+8,x+30,y+8,'#cc9c69',3)}
 }}
 }else{
 for(let y of [219,353]){
 let billow=6*Math.sin(t*1.6+y)
 g.save();g.translate(180,y)
 shape('M-108 -10 Q-75 '+(19+billow)+' 0 6 Q80 '+(18+billow)+' 108 -10 L96 4 Q70 '+(32+billow)+' 0 17 Q-65 '+(30+billow)+' -96 3Z','#af9673','#e2c29b',1)
 line(-108,-10,108,-10,'#41281b',5);line(-108,-12,108,-12,'#c38d62',1)
 for(let i=-90;i<=90;i+=18)line(i,-10,i-3,10+billow/2,'#483025aa',2)
 circ(0,0,11,'#211823','#c5904e',2);g.restore()
 }}
 let grad=g.createRadialGradient(cx,cy,32,cx,cy,185+Math.sin(t*3)*6)
 grad.addColorStop(0,'#ffb13a28');grad.addColorStop(.57,'#05112255');grad.addColorStop(1,'#010716ee');g.fillStyle=grad;g.fillRect(-800,-800,2000,2100)
 let dest=route(s),step=paths[s.cap][dest][1]
 for(let i=0;i<20;i++){
 let n=deck*20+i,[x,y]=pos[i],lit=edges[s.cap].includes(n)
 if(lit){line(cx,cy,x,y,'#ecc078',2);glow(x,y,36,'#ffb73355')}
 circ(x,y,lit?21:13,lit?'#291e16':'#081223aa',lit?gold:'#756457',lit?2:1)
 if(lit)circ(x,y,4,cream)
 }
 for(let i=0;i<20;i++){
 let n=deck*20+i,[x,y]=pos[i],j=jobAt(s,n),up=edges[n].find(q=>floor(q)!==deck)
 let c=s.crew.find(m=>m.p===n&&!['safe','dead'].includes(m.state))
 if(j||up!=null||n===19){
 let col=j&&!j.left?ice:gold
 if(j)glow(x,y,34,j.left?'#ff8e31aa':'#5addc955')
 if(up!=null){for(let u=-9;u<=9;u+=6)line(x-8,y+u,x+8,y+u,cream,2);for(let u of [-8,8])line(x+u,y-11,x+u,y+11,cream,2)}
 if(n===19){circ(x,y,11,null,gold,2);for(let a=0;a<pi;a+=pi/4)line(x-15*Math.cos(a),y-15*Math.sin(a),x+15*Math.cos(a),y+15*Math.sin(a),gold,2)}
 if(j&&!c&&n!==s.cap)label(j.left||'✓',x,y+5,col,16)
 label(j?j.name:n===19?'Timone':up<n?'Sali':'Scendi',x,y+30,col,13)
 }
 if(c&&n!==s.cap){
 sailor(x,y,false);if(c.state==='line')circ(x,y,19,null,gold,2)
 if(c.state==='held')circ(x,y,22,null,red,3)
 label(c.name,x,y+(j||up!=null||n===19?-23:30),c.state==='held'?red:ice,13)
 }
 if(n===step){let a=x+23,b=y-14+Math.sin(t*4)*2;shape('M'+a+' '+(b-8)+'l6 8 -6 8 -6 -8Z',gold,'#201709',1)}
 }
 if(visible()){let [x,y]=pos[site(s.foe)];shadow(x+(s.hold!=null?21:0),y-4)}
 let [px,py]=pos[site(from)]
 sailor(px+(cx-px)*f,py+(cy-py)*f,true)
 if(!s.turn)label('Tu',cx+31,cy+4,cream)
 if(deck===0)for(let i=0;i<66;i++){let x=i*157%550-95,y=(i*111+t*185)%660-30;line(x,y,x-5,y+14,'#bbdaef38')}
 requestAnimationFrame(scene)
}
function target(p){s.target=p===s.cap?null:p;$('#route').close();s.log='';show()}
function staircase(){return edges[s.cap].find(n=>floor(n)!==floor(s.cap))}
function show(){
 let deck=floor(s.cap),j=jobAt(s,s.cap),st=staircase(),next=route(s),left=s.jobs.reduce((sum,j)=>sum+j.left,0)
 $('#where').textContent=decks[deck]+' · '+(site(s.cap)<7?'Prua':site(s.cap)<13?'Centro':'Poppa')
 $('#miles').textContent=left?left+' miglia':'Whitby in vista'
 $('#progress div').style.width=(15-left)*100/15+'%'
 $('#turn').textContent=(s.limit-s.turn)+(s.limit-s.turn===1?' mossa':' mosse')
 $('#men').textContent='Salvi '+aboard(s)+' · Fila '+s.line.length
 $('#jobs').innerHTML=s.jobs.map((b,i)=>'<button class="'+(!b.left?'ok':next===b.p?'focus':'')+'" onclick="target('+b.p+')">'+b.name+' '+(!b.left?'✓':worker(s,b)?'◷ '+b.left:'· '+b.left)+'</button>').join('')
 $('#work').className=j?.left&&!worker(s,j)?'gold':''
 $('#work').textContent=j?.left&&!worker(s,j)?s.line.length?'Lascia '+s.line.at(-1).name:'Lavora tu':'Attendi'
 if(atRest())$('#work').textContent='Obiettivi'
 $('#stairs').disabled=st==null;$('#stairs').textContent=st==null?'Scale':st<s.cap?'Sali':'Scendi'
 $('#stairs').className=st!=null&&paths[s.cap][next][1]===st?'gold':''
 $('#bell').textContent='Campana '+s.bell;$('#bell').disabled=!s.bell||!!s.lure
 let alarm=s.hold!=null?s.crew[s.hold]:null
 $('#alert').style.color=alarm||visible()?'#ff8c76':'#efc485'
 $('#alert').textContent=alarm?alarm.name+' · '+desc(alarm.p)+' · '+s.life+(s.life===1?' mossa':' mosse'):clue()
 let goalJob=jobAt(s,next),mate=s.crew.find(c=>c.p===next&&c.state==='alone')
 let text=alarm?'«Capitano, aiuto!» Raggiungilo'+(s.bell?' o suona la campana.':' prima che sia tardi.'):
 !s.turn&&s.target===16?'Tocca Petrof, poi segui i rombi dorati fino alle vele.':
 j?.left&&!worker(s,j)?s.line.length?'Lascia un uomo qui a lavorare. Potrai tornare a prenderlo.':'Puoi lavorare tu, un miglio per turno.':
 st!=null&&paths[s.cap][next][1]===st?(st<s.cap?'Sali':'Scendi')+' · '+decks[floor(st)]:
 s.log|| (next===19?'Al timone con due uomini. '+aboard(s)+' già al sicuro.':mate?'Raggiungi '+mate.name+' · '+desc(next):goalJob?goalJob.name+' · '+desc(next):'Segui il rombo dorato.')
 if(alarm&&st!=null&&paths[s.cap][next][1]===st)text=(st<s.cap?'Sali':'Scendi')+' per salvare '+alarm.name+(s.bell?' o suona la campana.':'.')
 if(s.cap===19&&s.turn&&!alarm){
 let open=s.jobs.filter(j=>j.left)
 text=open.length?'Al timone '+aboard(s)+'/2 · Da finire: '+open.map(j=>j.name.toLowerCase()+' ('+j.left+')').join(', ')+'.':aboard(s)<2?'Mancano '+(2-aboard(s)===1?'un marinaio':'due marinai')+' al timone. Segui il rombo.':text
 if(ready(s)&&aboard(s)===1)text='Manca un marinaio al timone. Segui il rombo.'
 }
 if(s.extra){
 $('#alert').textContent='Ultima chiamata · '+(s.limit-s.turn)+' mosse · '+dist(s.cap,19)+' per tornare'
 text=next===19?'Torna subito al timone.':s.crew[s.rescue].name+' ti chiama. '+desc(next)+'.'
 if(alarm&&alarm.id===s.rescue)text=alarm.name+' è in pericolo. Restano '+s.life+' mosse per liberarlo.'
 }
 $('#message').textContent=text
 fit()
}
function fit(){
 if(w!==board.clientWidth||h!==board.clientHeight){art();oldDeck=-1}
 let span=h/(2*k)
 goal=Math.max(Math.min(span-12,284),Math.min(568-Math.min(span-12,284),pos[site(s.cap)][1]))
 if(oldDeck!==floor(s.cap)){oldCam=cam=goal;from=s.cap;oldDeck=floor(s.cap)}
 buttons.replaceChildren()
 for(let n of edges[s.cap])if(floor(n)===floor(s.cap)){
 let b=document.createElement('button'),[x,y]=pos[site(n)],size=Math.max(46,64*k)
 b.style.cssText='left:'+(ox+k*x)+'px;top:'+(h/2+k*(y-goal))+'px;width:'+size+'px;height:'+size+'px'
 b.ariaLabel=s.crew.find(c=>c.p===n&&c.state==='alone')?.name||jobAt(s,n)?.name||(n===19?'Timone':n===paths[s.cap][route(s)][1]?'Segui il rombo':'Passo '+n)
 b.onclick=()=>act(n);buttons.append(b)
 }}
function act(n){
 if(s.done)return
 oldCam=cam;from=s.cap;stamp=performance.now();advance(s,n);show()
 finishUI()
}
function answer(go){
 decide(s,go);dialog.close();show();finishUI()
}
function finishUI(){
 if(s.choice!==null){
 let c=s.crew[s.choice],steps=2*dist(19,c.p)
 dialog.innerHTML='<small>Il faro di Whitby</small><h2>«Capitano, sono '+c.name+'!»</h2><p>Il porto è davanti a te. Da '+desc(c.p).toLowerCase()+' arriva una voce.</p><p>Gli uomini al timone possono tenere la rotta per <b>8 mosse</b>. Per andare e tornare ne servono almeno <b>'+steps+'</b>. Se non torni in tempo, perdi la nave.</p><button class="gold" onclick="answer(false)">Entra in porto · '+aboard(s)+' salvi</button><button onclick="answer(true)">Torna a prendere '+c.name+'</button>'
 dialog.showModal();return
 }
 if(!s.done)return
 let win=s.done==='win',points=aboard(s)*100+Math.max(0,44-s.turn)*5+20*s.bell
 let list=s.crew.filter(c=>c.state==='safe').map(c=>c.name)
 let title=win?'Whitby · '+points+' punti':s.done.includes('lanterna')?'Nel buio':s.done.includes('abbastanza')?'Equipaggio perduto':s.extra?'Troppo tardi':'Tempo scaduto'
 let story=win?(s.extra&&s.crew[s.rescue].state==='safe'?'«Sapevo che sarebbe tornato.»<br>':'')+'A terra con te: '+list.join(', ')+'. Sul molo un cane nero corre verso l’abbazia.':s.done
 dialog.innerHTML='<small>'+s.turn+' mosse · '+aboard(s)+' al timone</small><h2>'+title+'</h2><p>'+story+'</p><button class="gold" onclick="begin()">Rigioca</button><button onclick="begin(true)">Cambia viaggio</button>'
 dialog.showModal()
}
function atRest(){return s.cap===19&&!s.jobs.some(j=>worker(s,j))&&!s.extra}
function manifest(){
 let d=$('#route')
 d.innerHTML='<small>Giornale di bordo</small><h2>Equipaggio</h2><p>Al timone <b>'+aboard(s)+'/2</b> · Croci <b>'+s.cross+'</b><br>'+(ready(s)?'Lavori completati.':'Da finire: '+s.jobs.filter(j=>j.left).map(j=>j.name.toLowerCase()).join(', ')+'.')+' Tocca un nome per trovare il marinaio.</p>'+s.crew.map(c=>'<button '+(['line','safe','dead'].includes(c.state)?'disabled':'')+' onclick="target('+c.p+')">'+c.name+' · '+({line:'Ti segue',safe:'Salvo',dead:'Disperso',held:'In pericolo',work:'Al lavoro'}[c.state]||desc(c.p))+'</button>').join('')+'<button onclick="target(19)">Timone · Coperta</button><button class="gold" onclick="this.parentNode.close()">Torna al gioco</button><button onclick="if(confirm(\'Ricominciare il viaggio?\'))begin()">Ricomincia</button>'
 d.showModal()
}
function begin(random=false){
 dialog.close();$('#route').close();if(random)seed+=1+2*Math.floor(Math.random()*90)
 s=initial(seed);oldDeck=-1;show()
}
$('#work').onclick=()=>atRest()?manifest():act('act')
$('#bell').onclick=()=>act('bell')
$('#stairs').onclick=()=>{if(staircase()!=null)act(staircase())}
$('#help').onclick=()=>$('#rules').showModal()
$('#map').onclick=manifest
dialog.oncancel=e=>e.preventDefault()
new ResizeObserver(fit).observe(board)
begin();requestAnimationFrame(scene)
