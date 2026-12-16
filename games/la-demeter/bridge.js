const $=q=>document.querySelector(q),cv=$('canvas'),g=cv.getContext('2d'),img=new Image,cream='#ffebb7',mint='#87f6d5',red='#ff776b'
img.src='ponte.png'
let s,selected,mode,history,preview,drag,anim,k,dx,dy,fields,mask,stamp=0
const range=document.createElement('canvas'),rg=range.getContext('2d')
range.width=512;range.height=768
function resize(){
 let z=Math.min(2,devicePixelRatio||1);cv.width=cv.clientWidth*z;cv.height=cv.clientHeight*z
 k=Math.min(cv.clientWidth/1024,cv.clientHeight/1536);dx=(cv.clientWidth-1024*k)/2;dy=(cv.clientHeight-1536*k)/2
}
function area(){
 mask=null
 if(selected<0||mode)return
 let f=fields[selected],a=s.crew[selected].p,pixels=rg.createImageData(512,768),bits=new Uint8Array(512*768)
 for(let y=Math.max(1,Math.floor((a[1]-speed)/2));y<=Math.min(766,(a[1]+speed)/2);y++)
 for(let x=Math.max(1,Math.floor((a[0]-speed)/2));x<=Math.min(510,(a[0]+speed)/2);x++){
 let q=[2*x,2*y];if(inside(q)&&f.some(n=>n.cost+dist(n.p,q)<=speed&&clear(n.p,q)))bits[y*512+x]=1
 }
 for(let i=0;i<bits.length;i++)if(bits[i]){
 let j=i*4,edge=!bits[i-2]||!bits[i+2]||!bits[i-1024]||!bits[i+1024]
 pixels.data[j]=edge?144:55;pixels.data[j+1]=239;pixels.data[j+2]=202;pixels.data[j+3]=edge?247:53
 }
 rg.putImageData(pixels,0,0);mask=range
}
function dot([x,y],r,f,b,w=4){g.beginPath();g.arc(x,y,r,0,7);if(f){g.fillStyle=f;g.fill()}if(b){g.strokeStyle=b;g.lineWidth=w;g.stroke()}}
function glow([x,y],r,col){let f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,col);f.addColorStop(1,col.slice(0,7)+'00');dot([x,y],r,f)}
function line(p,col,w=5,d=[]){g.setLineDash(d);g.strokeStyle=col;g.lineWidth=w;g.beginPath();for(let v of p)g.lineTo(...v);g.stroke();g.setLineDash([])}
function text(t,x,y,size,c=cream){g.fillStyle=c;g.font='bold '+size+'px Georgia';g.textAlign='center';g.strokeStyle='#041120';g.lineWidth=9;g.strokeText(t,x,y);g.fillText(t,x,y)}
function lamp(l,i,t){
 let [x,y]=l.p
 if(l.lit){
 g.save();g.beginPath()
 for(let j=0;j<180;j++){
 let a=j*Math.PI/90,r=radius,p=[x+r*Math.cos(a),y+r*Math.sin(a)]
 while(r>0&&!clear(l.p,p)){r-=4;p=[x+r*Math.cos(a),y+r*Math.sin(a)]}
 g.lineTo(...p)
 }
 g.closePath();g.fillStyle='#ffae2f30';g.fill();g.strokeStyle='#ffd38594';g.lineWidth=3;g.stroke();g.clip()
 g.globalCompositeOperation='screen';glow(l.p,radius,'#ffaa30be');glow(l.p,90+5*Math.sin(t*5),'#ffb342dc');g.restore()
 }
 g.save();g.translate(x,y)
 dot([0,0],mode?49:33,'#10121de6',s.change===i?mint:l.lit?'#fabc5c':'#b2c4cd',mode?6:3)
 dot([0,-16],9,null,cream,3);g.fillStyle=l.lit?'#fff5a9':'#426078';g.fillRect(-12,-12,24,30)
 for(let j of [-15,17])line([[-17,j],[17,j]],cream,5)
 if(l.lit)glow([0,0],48,'#ffc156da')
 if(mode)text(l.lit?'ON':'OFF',0,87,35)
 g.restore()
}
function sailor(c,p,i){
 let [x,y]=p
 g.save();g.translate(x,y);g.shadowColor='#000';g.shadowBlur=9
 if(i===selected&&!mode)dot([0,0],48,'#163936a8',mint,6)
 dot([0,-1],35,'#08101b',cream,2)
 g.shadowBlur=0
 g.fillStyle=c.color;g.beginPath();g.ellipse(0,8,32,20,0,0,7);g.fill()
 dot([0,-9],19,'#dea56e');dot([0,-16],18,'#452b23')
 line([[-19,-16],[18,-16]],cream,9)
 text(c.name[0],0,26,34,'#fff5cd');g.restore()
}
function draw(ms){
 requestAnimationFrame(draw)
 if(!s||!img.naturalWidth||ms-stamp<30)return
 stamp=ms;let t=ms/1000,z=cv.width/cv.clientWidth
 g.resetTransform();g.fillStyle='#04101c';g.fillRect(0,0,cv.width,cv.height);g.setTransform(k*z,0,0,k*z,dx*z,dy*z)
 g.save();g.beginPath();g.rect(0,0,1024,1536);g.clip();g.lineJoin=g.lineCap='round'
 g.drawImage(img,0,0,1024,1536);g.fillStyle='#01091c80';g.fillRect(0,0,1024,1536)
 let frac=anim?Math.min(1,(ms-anim.t)/850):0
 let bat=anim?cut(preview.path,Math.max(0,frac*2-1)*lengthOf(preview.path)).at(-1):s.bat
 g.fillStyle='#0d817c40';g.fillRect(200,endY,624,118)
 line([[194,endY],[830,endY]],mint,4,[15,12]);text('SCIALUPPA',512,1350,43,mint)
 if(mask&&!anim)g.drawImage(mask,0,0,1024,1536)
 for(let [i,l] of lights(s).entries())lamp(l,i,t)
 if(!anim){
 line(s.trace,'#9b95b48a',6,[4,17])
 for(let [i,c] of s.crew.entries())if(active(c)&&c.plan.length>1){
 let p=c.plan.at(-1),col=i===selected?mint:cream
 line(c.plan,'#08131e',13);line(c.plan,col,6);dot(p,18,'#091625',col)
 if(i===selected)text(Math.round(100*lengthOf(c.plan)/speed)+'%',p[0],p[1]-34,35,col)
 }
 if(preview.kind!=='quiet'){
 line(preview.path,red,6,[11,14]);dot(preview.at||preview.path.at(-1),17,'#6d1621',red)
 }
 }
 dot(bat,116,'#fd1b271f','#fd766a99',3);glow(bat,89,'#bb1728a8')
 g.save();g.translate(...bat);g.fillStyle='#070613';g.fill(new Path2D('M0 -49 Q19 -49 21 -20 L46 -38 33 0 52 49 17 38 0 58 -17 38 -52 49 -33 0 -46 -38 -21 -20 Q-19 -49 0 -49'))
 for(let j of [-1,1])line([[j*6,-15],[j*16,-19]],'#ff7359',6);g.restore()
 s.crew.forEach((c,i)=>{if(active(c)){
 let path=preview.kind==='kill'&&preview.c===c&&preview.at?cut(c.plan,preview.travel??speed):c.plan
 sailor(c,anim?cut(path,Math.min(1,frac*2)*speed).at(-1):c.p,i)
 }})
 for(let i=0;i<60;i++){let x=(i*173+1200-t*38%1200)%1200,y=(i*193+t*265)%1600;line([[x,y],[x-8,y+30]],'#c5edf82c',2)}
 g.restore()
}
function save(){history.push({s:structuredClone(s),selected})}
function warning(){
 let n=preview.c?.name
 switch(preview.kind){
 case 'kill':return n+' verrà preso. Cambia rotta o accendi una lampada.'
 case 'blow':return 'Dracula spegnerà la lampada. Hai un turno di vantaggio.'
 case 'block':return 'La luce ferma Dracula. '+n+' guadagna terreno.'
 case 'close':return 'Dracula raggiungerà '+n+'. Al prossimo turno dovrà fuggire.'
 case 'chase':return 'Dracula punta '+n+'. Il tratteggio rosso mostra il suo percorso.'
 default:return 'Via libera. Conferma per raggiungere la scialuppa.'
 }
}
function refresh(note){
 preview=predict(s);let risk=preview.kind==='kill'
 $('#turn').textContent='Turno '+Math.min(turns,s.turn+1)+' / '+turns
 $('#oil').textContent='Olio '+s.oil+'  ·  −'+lights(s).filter(l=>l.lit).length
 $('#msg').textContent=note||(mode?'Tocca una lanterna per cambiarne lo stato. Un cambio per turno.':warning())
 $('#msg').className=risk&&!mode?'danger':''
 $('#lamp').className=mode?'on':''
 $('#lamp').textContent=mode?'Fine':s.change>=0?'Luce ✓':'Lampade'
 $('#play').textContent=risk?'Rischia':'Avanza'
 $('#play').className='primary'+(risk?' danger':'')
 $('#undo').disabled=!history.length
 $('nav').innerHTML=s.crew.map((c,i)=>'<button onclick="pick('+i+')" '+(active(c)?'':'disabled')+' class="'+(i===selected&&!mode?'on':'')+'"><i style="background:'+c.color+'"></i><span>'+c.name+'<em>'+(c.out?'Salvo':c.dead?'Disperso':c.plan.length>1?'In marcia':'Fermo')+'</em></span></button>').join('')
}
function pick(i){if(anim||!active(s.crew[i]))return;selected=i;mode=false;area();refresh()}
function init(){
 s=initial();selected=0;mode=false;history=[];anim=drag=null;fields=s.crew.map(c=>field(c.p));area();refresh('Portane due alla scialuppa. Tocca dentro il bordo verde per muovere Mirko.')
}
function point(e){let r=cv.getBoundingClientRect();return [(e.clientX-r.left-dx)/k,(e.clientY-r.top-dy)/k]}
function nearest(p,arr){return arr.map((c,i)=>({i,d:dist(c.p,p)})).sort((a,b)=>a.d-b.d)[0]}
function changeLamp(p){
 let {i,d}=nearest(p,s.lamps)
 if(d>112)return refresh('Tocca il centro di una delle quattro lanterne.')
 let l=s.lamps[i]
 if(i!==s.change&&!l.lit&&s.oil<=s.lamps.filter(l=>l.lit).length)return refresh('Olio insufficiente. Spegni prima una lampada.')
 save();s.change=i===s.change?-1:i;mode=false;area();refresh()
}
function plan(p){
 if(!inside(p))return false
 let c=s.crew[selected],path=route(fields[selected],p)
 if(drag.way.length>1){
 let a=drag.way.at(-1)
 if(clear(a,p))path=drag.way.concat([p])
 else path=drag.way.concat(route(field(a),p).slice(1))
 }
 c.plan=cut(path,speed)
 if(drag.custom&&dist(p,drag.way.at(-1))>24&&lengthOf(path)<=speed)drag.way=path
 preview=predict(s);$('#msg').textContent=warning();$('#msg').className=preview.kind==='kill'?'danger':''
 return true
}
cv.onpointerdown=e=>{
 if(anim||drag||s.done)return
 let p=point(e)
 if(mode)return changeLamp(p)
 let hit=nearest(p,s.crew.map(c=>active(c)?c:{p:[-500,-500]}))
 if(hit.d<62)pick(hit.i)
 else if(!inside(p))return refresh('Fuori dal ponte o sopra un ostacolo. Tocca le assi libere.')
 cv.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,start:p,custom:hit.d<62,way:[s.crew[selected].p],old:structuredClone(s),moved:false}
}
cv.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return
 let p=point(e)
 if(dist(p,drag.start)>14){drag.moved=true;plan(p)}
}
cv.onpointerup=e=>{
 if(!drag||drag.id!==e.pointerId)return
 let p=point(e)
 if(!drag.custom||drag.moved){
 if(plan(p)||drag.moved)history.push({s:drag.old,selected})
 }
 drag=null;refresh()
}
cv.onpointercancel=()=>{if(drag){s=drag.old;drag=null;refresh()}}
$('#lamp').onclick=()=>{if(anim||drag)return;mode=!mode;area();refresh()}
$('#undo').onclick=()=>{if(anim||drag||!history.length)return;({s,selected}=history.pop());mode=false;area();refresh()}
$('#help').onclick=()=>{if(!anim)$('#rules').showModal()}
$('#restart').onclick=()=>{if(!anim&&confirm('Ricominciare dal primo turno?'))init()}
function go(){
 if(anim||drag||s.done)return
 if(preview.kind==='kill'&&!confirm(preview.c.name+' verrà preso. Confermi gli ordini?'))return
 anim={t:performance.now()};mode=false;$('#msg').textContent='Il ponte scricchiola…'
 setTimeout(()=>{
 let v=preview;commit(s,v);anim=null;history=[]
 let safe=s.crew.filter(c=>c.out).length
 if(s.done){
 let d=$('#ending')
 d.innerHTML='<small>'+safe+' su 3 · '+s.turn+' turni</small><h2>'+(safe===3?'Nessuno resta indietro':safe===2?'Al largo':'La nebbia si chiude')+'</h2><p>'+(safe>=2?'I remi sfiorano l’acqua. Dalla Demeter arriva un ultimo rintocco. Eppure la campana è finita in mare ieri.':'La scialuppa ha bisogno di due rematori. Usa le luci per chiudere un passaggio prima di attraversarlo.')+'</p><button class="primary" onclick="this.parentNode.close();init()">Riprova</button>'
 d.showModal()
 }
 fields=s.crew.map(c=>field(c.p));selected=s.crew.findIndex(active);area()
 refresh(s.done?'Fine della traversata.':v.kind==='blow'?'La fiamma si è spenta. Ora il passaggio è aperto.':v.kind==='kill'?v.c.name+' è scomparso.':undefined)
 },885)
}
$('#play').onclick=go
$('#ending').oncancel=e=>e.preventDefault()
new ResizeObserver(resize).observe(cv);resize();init();requestAnimationFrame(draw)
