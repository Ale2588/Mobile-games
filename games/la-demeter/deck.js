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
 w=board.clientWidth;h=board.clientHeight;k=Math.min(w/336,h/568);ox=w/2-k*180;oy=(h-568*k)/2
 canvas.width=base.width=w*d;canvas.height=base.height=h*d;g=base.getContext('2d');g.setTransform(k*d,0,0,k*d,ox*d,oy*d)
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
 s.edges.forEach((list,i)=>list.forEach(j=>{if(i<j){
 line(...pos[i],...pos[j],'#0b1321a8',6);line(...pos[i],...pos[j],'#c9af7a88',1.7)
 }}))
 for(let i of s.blocked){
 let [x,y]=pos[i];g.save();g.translate(x,y+33);g.rotate(-.16)
 for(let j of [-3,4]){line(-24,j,22,j,'#160d0a',8);line(-24,j,22,j,'#ad6840',5)}
 for(let j of [-13,13])line(j,-8,j,9,'#261617',3)
 g.restore()}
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
let lastState,stamp
function interp(i,j){
 if(i==null||j===i||!s.edges[i].includes(j))return pos[j]
 let f=Math.min(1,(performance.now()-stamp)/180);f=f*f*(3-2*f)
 return pos[i].map((x,k)=>x+(pos[j][k]-x)*f)
}
function draw(ms){
 time=ms/1000;let d=Math.min(devicePixelRatio||1,2);g=canvas.getContext('2d');g.resetTransform();g.clearRect(0,0,canvas.width,canvas.height);g.drawImage(base,0,0)
 g.setTransform(k*d,0,0,k*d,ox*d,oy*d)
 let f=forecast(s),next=f.step,pulse=.5+.5*Math.sin(time*4)
 for(let i=0;i<20;i++){
 let [x,y]=pos[i],lit=s.edges[s.cap].includes(i)
 if(lit){line(...pos[s.cap],x,y,'#fbd687',2.5);glow(x,y,32,'#f4af424d')}
 circ(x,y,lit?22:14,lit?'#312624':'#111d28b8',lit?gold:'#ac957477',lit?2:1.5)
 if(lit)circ(x,y,5,cream)
 }
 if(!s.sleep){
 line(...pos[s.foe],...pos[next],red,3)
 let [x,y]=pos[next];circ(x,y,24+pulse*3,null,red,2.4)
 for(let a of [-1,1])line(x-8,y+8*a,x+8,y-8*a,red,3)
 }
 for(let i of [0,19]){
 let [x,y]=pos[i];if(i===19){for(let j=0;j<8;j++){let a=j*pi/4;line(x,y,x+Math.cos(a)*20,y+Math.sin(a)*20,gold,2)}circ(x,y,13,'#442e21',gold,2);circ(x,y,5,gold)}
 else shape('M170 58 Q174 55 174 49 Q180 38 186 49 Q186 55 190 58Z',gold)
 }
 if(!s.sleep)shadow(...interp(lastState?.foe,s.foe))
 for(let c of s.crew)if(['lost','following'].includes(c.status)){
 let [x,y]=interp(lastState?.[c.name],c.p);sailor(x,y,false)
 if(c.status==='following')circ(x,y,20,null,gold,2)
 label(c.name,x,y+32,(!s.sleep&&next===c.p)?'#ff9279':ice,15)
 }
 sailor(...interp(lastState?.cap,s.cap),true)
 label('TIMONE',180,552,gold,14)
 if(s.sleep)label('CAMPANA',180,32,gold,13)
 if(s.turn===0)label('TU',180,493,cream)
 if(s.level===2)for(let j=0;j<80;j++){let x=j*73%360,y=(j*137+ms*.38)%580;line(x,y,x-5,y+16,'#cbe6ff46',1.3)}
 requestAnimationFrame(draw)
}
function show(){
 $('#night').textContent=['Prima notte · Bonaccia','Seconda notte · Nebbia','Ultima notte · Tempesta'][level]
 $('#safe').innerHTML='<b>'+s.safe+'</b> salvi · min '+s.need
 $('#moves').innerHTML='<b>'+s.left+'</b> mosse'
 $('#cross').textContent=s.cross?'✝︎ 1 croce':'✝︎ Nessuna'
 $('#bell span').textContent='Campana · '+s.bell
 $('#bell').disabled=!s.bell||!!s.sleep
 let {prey,step}=forecast(s),risk=s.crew.find(c=>c.p===step&&['lost','following'].includes(c.status))
 $('#alert').textContent=s.sleep?'Il vampiro si sveglia tra '+s.sleep+(s.sleep===1?' mossa':' mosse'):s.lure?'Verso la campana · '+s.lure+' mosse':risk?'In pericolo · '+risk.name:'Il vampiro punta '+(prey?.name||'te')
 $('#message').textContent=s.note||(!s.turn?'Tocca un cerchio dorato. Prendi i marinai\ne riportane '+(s.need===2?'due':'tre')+' al timone.':s.line.length?'Torna al timone con chi ti segue\no rischia per un altro uomo.':s.safe>=s.need?'Puoi salpare o cercare gli altri.':'Raggiungi un marinaio in azzurro.\nLa croce rossa indica il prossimo attacco.')
 $('#stay').lastChild.textContent=s.safe>=s.need&&!s.line.length?'Salpa':'Attendi'
 if(w!==board.clientWidth||h!==board.clientHeight)art()
 layoutTargets()
}
function layoutTargets(){
 buttons.replaceChildren()
 for(let n of s.edges[s.cap]){
 let b=document.createElement('button'),[x,y]=pos[n],c=s.crew.find(c=>c.p===n&&c.status==='lost')
 let size=Math.max(48,k*66)
 b.style.cssText='left:'+100*(ox+k*x)/w+'%;top:'+100*(oy+k*y)/h+'%;width:'+size+'px;height:'+size+'px'
 b.ariaLabel=c?'Raggiungi '+c.name:n===19?'Timone':n===0?'Prua':'Passo '+(y===pos[s.cap][1]?'':y<pos[s.cap][1]?'avanti ':'indietro ')+(x===180?'al centro':x<180?'a sinistra':'a destra')
 b.onclick=()=>act(n);buttons.append(b)
 }
}
function act(n){
 if(s.done)return
 stamp=performance.now();lastState={cap:s.cap,foe:s.foe};s.crew.forEach(c=>lastState[c.name]=c.p)
 if(n===s.cap&&s.safe>=s.need&&!s.line.length)s.done='win';else move(s,n)
 show()
 if(s.done){
 let win=s.done==='win',more=win&&level<2,score=total+s.safe
 let list=s.crew.filter(c=>c.status==='safe').map(c=>c.name).join(', ')
 dialog.innerHTML='<small>'+score+' salvi · '+(score*100)+' punti</small><h2>'+(more?'Alba sul mare':win?'Whitby, finalmente':'Alla deriva')+'</h2><p>'+(win?list+' hanno superato la notte.':s.done)+'</p><p>'+(more?(level?'Il vento strappa le vele. Hai 24 mosse per salvare tre uomini.':'La nebbia avvolge il ponte. Salva almeno tre uomini e aggira le travi cadute.'):win?'Dal molo contano '+score+' marinai. Nessuno vede il cane nero che corre verso l’abbazia.':'Puoi riprovare la stessa notte. Prova a riportare due uomini insieme al timone.')+'</p><button class="gold" id="next">'+(more?'Prossima notte':win?'Ripeti la sfida':'Riprova la notte')+'</button><button id="new">Nuovo viaggio casuale</button>'
 $('#next').onclick=()=>{if(more){total=score;level++}else if(win)total=level=0;begin()}
 $('#new').onclick=()=>{seed=Math.floor(Math.random()*1e8);total=level=0;begin()}
 dialog.showModal()
 }
}
function begin(){lastState=null;dialog.close();s=game(level,seed);w=0;show()}
function confirmRestart(){if(confirm('Ricominciare dalla prima notte?')){$('#rules').close();total=level=0;begin()}}
dialog.oncancel=e=>e.preventDefault()
$('#help').onclick=()=>$('#rules').showModal()
$('#stay').onclick=()=>act(s.cap)
$('#bell').onclick=()=>act('bell')
function fit(){
 if(!s||!board.clientHeight||!board.clientWidth)return
 if(w!==board.clientWidth||h!==board.clientHeight||canvas.width!==Math.floor(w*Math.min(devicePixelRatio||1,2))){
 art();layoutTargets()
 }
}
window.addEventListener('resize',fit)
new ResizeObserver(fit).observe(board)
begin();requestAnimationFrame(draw)
