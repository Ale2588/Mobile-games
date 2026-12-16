const $=q=>document.querySelector(q),cv=$('canvas'),g=cv.getContext('2d'),colors=['#e8b052','#b74e38','#4594a2','#796998','#477b58']
let H,Y,rh,drag=null,anim=null
function scale(){let d=Math.min(devicePixelRatio,2),w=cv.clientWidth;cv.width=w*d;cv.height=cv.clientHeight*d;H=500*cv.clientHeight/w;rh=Math.max(68,Math.min(104,(H-51)/3));Y=H-3*rh-22;g.setTransform(cv.width/500,0,0,cv.width/500,0,0)}
function rect(x,y,w,h,f){g.fillStyle=f;g.fillRect(x,y,w,h)}
function dot(x,y,r,f){g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
function line(x,y,u,v,f,w=1){g.strokeStyle=f;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
function path(d,f){g.fillStyle=f;g.fill(new Path2D(d))}
function light(x,y,r,col){let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col);a.addColorStop(1,col.slice(0,7)+'00');dot(x,y,r,a)}
function txt(x,y,t,col,z=16){g.textAlign='center';g.font='600 '+z+'px Georgia';g.strokeStyle='#07121d';g.lineWidth=3;g.strokeText(t,x,y);g.fillStyle=col;g.fillText(t,x,y)}
const xy=i=>[70+i%5*90,Y+Math.floor(i/5)*rh]
function sky(t){
 let sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#0c2036');sky.addColorStop(.52,'#487185');sky.addColorStop(1,'#051829');rect(0,0,500,H,sky)
 for(let i=0;i<60;i++)dot((i*157)%500,(i*i*17)%Math.max(Y,1),.85,'#ffe7bd99')
 let my=Math.max(14,Y*.38);light(401,my,82,'#f8eabd88');dot(401,my,Math.min(26,Y*.35),'#ffedbf')
 for(let j=0;j<4;j++)for(let i=0;i<5;i++)light((j*143+i*28+t*3)%590-45,Y*.55+j*4,32,'#7f9cb349')
 for(let x of [141,316]){
 line(x,Y,x,-50,'#221b1d',8);line(x+2,Y,x+2,0,'#a87449',1)
 for(let u of [-115,-93,102])line(x+u,Y,x,-15,'#152131',1.8)
 g.save();g.translate(x,Y)
 let b=Math.sin(t*1.6+x)*6
 if(Y>54)path('M-65 -115 H64 Q43 -63 68 -28 Q0 '+(-5+b)+' -66 -28 Q-42 -62 -65 -115','#ad9780')
 line(-74,-28,75,-28,'#302224',4);g.restore()
 }
 line(36,Y-19,465,Y-19,'#18202a',3);for(let i=35;i<470;i+=22)line(i,Y-20,i,Y,'#241f25',3)
 for(let x of [53,233,449]){light(x,Y-12,31,'#ffb03ac4');rect(x-3,Y-18,6,10,'#ffe598')}
 let base=Y+rh*3
 path('M0 '+(Y-6)+' H500 L475 '+(base-43)+' Q458 '+(base+25)+' 343 '+(base+17)+' H103 Q22 '+(base+12)+' 14 '+(base-32)+'Z','#231b20')
 for(let i=0;i<5;i++)line(24,base+3*i,470,base+3*i,i%2?'#362328':'#59382a',2)
 for(let i=0;i<160;i++){let x=(i*127+t*12)%540-40,y=base+8+i%22+3*Math.sin(t+i);line(x,y,x+12,y-2,i%3?'#17415c':'#699998',1.5)}
 for(let i=0;i<70;i++){let x=(i*137-t*35%550+550)%550,y=(i*57+t*180)%(H+20);line(x,y,x-5,y+15,'#b4d7f344')}
}
function room(i,t){
 let [x,y]=xy(i),lit=S.lights[i],sel=chosen.some(c=>c.p===i),goal=chosen.some(c=>c.path.at(-1)===i),hot=S.trouble===i
 g.save();g.translate(x,y)
 rect(-45,0,90,rh,'#0b111c');rect(-43,3,86,rh-6,lit?'#6e3c24':'#152b3b')
 for(let u=-40;u<=40;u+=10)line(u,4,u,rh-5,lit?'#2c121968':'#04132369',1.5)
 let floor=rh-23
 rect(-43,floor,86,4,lit?'#a56b3d':'#416074')
 for(let u of [-41,40]){rect(u,2,2,rh-6,lit?'#976036':'#263d4c')}
 if(rooms[i]==='Scala'){
 for(let j=0;j<6;j++)line(8-j*4,floor-j*7,30-j*4,floor-j*7,'#9b7955',3)
 line(10,floor,-14,floor-42,'#543b2e',3);line(30,floor,6,floor-42,'#543b2e',3)
 }else if(!i){
 for(let q=0;q<8;q++){let a=q*Math.PI/4;line(15,floor-19,15+17*Math.cos(a),floor-19+17*Math.sin(a),'#d59955',2.4)}
 dot(15,floor-19,13,'#c1844b');dot(15,floor-19,10,'#483022');dot(15,floor-19,4,'#e1ac68')
 }else if(i===2){path('M-30 6 H23 Q0 25 26 39 Q0 44 -30 32Z','#d4b68c');line(-33,4,30,4,'#382622',4)}
 else if(i===14){rect(9,floor-26,15,26,'#886743');line(14,floor-26,33,floor-38,'#bf9863',4);line(5,floor-20,20,floor-20,'#edc586',4)}
 else if(i===9||i===5){for(let j of [0,19]){rect(-33,floor-j-10,63,8,'#472d25');rect(-28,floor-j-15,53,6,'#a9a081')}}
 else if(i===10||i===12){for(let j of [-22,5,21]){rect(j-11,floor-21,22,21,'#704531');line(j-10,floor-19,j+9,floor-2,'#ac7549',3);line(j-10,floor-2,j+9,floor-19,'#392420',2)}}
 else{dot(17,21,10,'#846444');dot(17,21,7,'#183243');rect(-31,floor-10,45,9,'#432f2b')}
 if(i===14||i>=10&&S.water>=6)rect(-42,floor-Math.min(18,S.water*2),84,Math.min(18,S.water*2),'#3899bc99')
 if(!lit)rect(-43,3,86,rh-6,'#02091c57')
 let u=-29+Math.sin(t*2+i)*1.6
 line(-29,0,u,10,'#0b1119',2);rect(u-5,9,10,14,'#171c22');rect(u-3,11,6,9,lit?'#fff5b1':'#556878')
 if(lit)light(u,15,61+Math.sin(t*5+i)*2,'#ffac34ce')
 if(hot||S.crew.some(c=>c.trap&&c.p===i))rect(-43,3,86,rh-6,'#bd251c66')
 txt(0,rh-5,rooms[i],hot?'#ff8b76':lit?'#ffe5ae':'#bcd3de',16)
 if(sel||goal||hot){g.strokeStyle=hot?'#ff6655':goal?'#8ce9e9':'#ffce70';g.lineWidth=2.5;g.strokeRect(-43,2,86,rh-4)}
 if(hot)txt(29,23,'!','#ff8878',22)
 if(seen(S)&&S.foe===i){path('M-20 '+floor+' L-10 12 Q0 -3 10 12 L20 '+floor+'Z','#050612');dot(-4,15,2,'#ff5038');dot(4,15,2,'#ff5038')}
 g.restore()
}
function draw(ms){
 let t=ms/1000;sky(t)
 rooms.forEach((v,i)=>room(i,t))
 for(let i of [1,3,6,8]){let [x,y]=xy(i);rect(x-9,y+rh-2,18,4,'#ddb476')}
 for(let c of chosen){
 let list=drag?.path||c.path,from=c.p
 for(let n of list){let [x,y]=xy(from),[u,v]=xy(n);line(x,y+rh*.44,u,v+rh*.44,'#99f6e5',3);dot(u,v+rh*.44,4,'#ddfff6');from=n}
 }
 for(let c of S.crew)if(!c.dead){
 let peers=S.crew.filter(b=>!b.dead&&b.p===c.p),[x,y]=xy(c.p)
 if(anim){
 let way=anim.paths[c.id],z=Math.min(way.length-1,Math.max(0,(ms-anim.t)/135)),i=Math.floor(z),p=xy(way[i]),q=xy(way[i+1]??way[i]);x=p[0]+(q[0]-p[0])*(z-i);y=p[1]+(q[1]-p[1])*(z-i)
 }
 x+=(peers.indexOf(c)-(peers.length-1)/2)*Math.min(23,76/peers.length);y+=rh-22
 g.save();g.translate(x,y);let z=Math.min(1,rh/78,3.8/peers.length);g.scale(z,z)
 let swing=anim?3*Math.sin(ms/40):0
 line(-3,-13,-4+swing,0,'#0b1720',5);line(3,-13,4-swing,0,'#0b1720',5)
 path('M-9 -6 L-7 -23 Q0 -28 7 -23 L9 -6Z',colors[c.id]);dot(0,-29,7,'#e4ad7e');rect(-8,-36,16,5,c.id?'#dce4d9':'#f6c465');line(-7,-31,9,-31,'#132134',2)
 txt(0,-10,short[c.id][0],'#fff4cd',13)
 if(chosen.includes(c))path('M-6 -47 H6 L0 -40Z','#ffcf69')
 if(c.trap)txt(0,-36,'!'+c.trap,'#ff7263',18)
 g.restore()
 }
 requestAnimationFrame(draw)
}
