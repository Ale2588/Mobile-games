const boxes=[[378,640,645,891],[187,344,351,533],[680,367,839,550]]
const outline=[[510,82],[600,126],[774,269],[812,356],[854,590],[875,1130],[842,1297],[733,1380],[317,1380],[179,1290],[144,1130],[164,618],[200,346],[264,251],[420,130]]
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
function inside([x,y]){
 let yes=false
 for(let i=0,j=outline.length-1;i<outline.length;j=i++){
 let [a,b]=outline[i],[c,d]=outline[j]
 if((b>y)!=(d>y)&&x<(c-a)*(y-b)/(d-b)+a)yes=!yes
 }
 return yes&&!boxes.some(([l,t,r,b])=>x>l&&x<r&&y>t&&y<b)
}
function clear([x,y],[u,v]){
 for(let [l,t,r,b] of boxes){
 let dx=u-x,dy=v-y
 if(!dx&&(x<=l||x>=r)||!dy&&(y<=t||y>=b))continue
 let a=dx?(l-x)/dx:-Infinity,c=dx?(r-x)/dx:Infinity,d=dy?(t-y)/dy:-Infinity,e=dy?(b-y)/dy:Infinity
 if(Math.max(0,Math.min(a,c),Math.min(d,e))<Math.min(1,Math.max(a,c),Math.max(d,e))-1e-8)return false
 }
 return true
}
const corners=boxes.flatMap(([l,t,r,b])=>[[l,t],[l,b],[r,t],[r,b]]).filter(p=>inside(p))
function field(p){
 let nodes=[p,...corners],d=nodes.map(()=>Infinity),prev=[],used=[]
 d[0]=0
 for(let k=0;k<nodes.length;k++){
 let a=-1
 for(let i=0;i<d.length;i++)if(!used[i]&&(a<0||d[i]<d[a]))a=i
 if(!Number.isFinite(d[a]))break
 used[a]=true
 nodes.forEach((v,i)=>{let cost=d[a]+dist(nodes[a],v);if(cost<d[i]&&clear(nodes[a],v)){prev[i]=a;d[i]=cost}})
 }
 return nodes.map((p,i)=>{let path=[];for(let j=i;j!=null;j=prev[j])path.unshift(nodes[j]);return {p,path,cost:d[i]}})
}
function route(f,q){
 let best=Infinity,via
 for(let n of f){
 let l=n.cost+dist(n.p,q)
 if(l<best&&clear(n.p,q)){best=l;via=n}
 }
 return via?[...via.path,q]:[f[0].p]
}
function lengthOf(path){let n=0;for(let i=1;i<path.length;i++)n+=dist(path[i-1],path[i]);return n}
function cut(path,budget){
 let result=[path[0]]
 for(let p of path.slice(1)){
 let a=result.at(-1),d=dist(a,p)
 if(!d)continue
 if(d>budget){if(budget>0)result.push(a.map((x,i)=>x+(p[i]-x)*budget/d));break}
 result.push(p);budget-=d
 }
 return result
}
const speed=225,nightSpeed=326,radius=206,endY=1265,turns=9
function initial(){
 let crew=[[499,206],[293,601],[738,630]].map((p,i)=>({p,name:['Mirko','Petrof','Ivan'][i],color:['#bb4433','#388395','#b68b47'][i],plan:[p],out:false,dead:false}))
 return {crew,lamps:[[509,430],[243,798],[765,826],[530,1114]].map((p,i)=>({p,lit:i===1})),bat:[689,1014],turn:0,change:-1,oil:7,trace:[],done:false}
}
function lights(s){return s.lamps.map((l,i)=>({...l,lit:l.lit!==(i===s.change)}))}
function illum(p,l){return l.lit&&dist(p,l.p)<radius&&clear(p,l.p)}
function active(c){return !c.out&&!c.dead}
function predict(s){
 let f=field(s.bat),ls=lights(s)
 for(let c of s.crew.filter(active)){
 let len=lengthOf(c.plan)
 for(let i=0;i<=Math.ceil(len/5);i++){
 let p=cut(c.plan,Math.min(i*5,len)).at(-1)
 if(p[1]<endY&&dist(s.bat,p)<66&&clear(s.bat,p)&&!ls.some(l=>illum(p,l)))return {path:[s.bat],c,kind:'kill',at:p,travel:Math.min(i*5,len)}
 }
 let q=c.plan.at(-1)
 if(q[1]<endY&&dist(s.bat,q)<=116&&clear(s.bat,q)&&!ls.some(l=>illum(q,l)))return {path:[s.bat],c,kind:'kill',at:q}
 }
 let choices=s.crew.filter(c=>active(c)&&c.plan.at(-1)[1]<endY).map(c=>{
 let q=c.plan.at(-1),path=route(f,q)
 return {c,path,cost:lengthOf(path),q}
 }).sort((a,b)=>a.cost-b.cost)
 let prey=choices[0]
 if(!prey)return {path:[s.bat],kind:'quiet'}
 let {c,path,cost}=prey
 let max=Math.min(nightSpeed,cost)
 for(let i=0;i<=Math.ceil(max/3);i++){
 let step=Math.min(max,i*3),pt=cut(path,step).at(-1),id=ls.findIndex(l=>illum(pt,l))
 if(id>=0)return {path:cut(path,Math.max(0,step-3)),c,kind:step<4?'blow':'block',id}
 }
 if(cost<=116)return {path:[s.bat],kind:'kill',c}
 return {path:cut(path,Math.min(nightSpeed,cost-76)),kind:cost<=nightSpeed+116?'close':'chase',c}
}
function commit(s,v){
 let ls=lights(s)
 s.oil-=ls.filter(l=>l.lit).length
 s.lamps=ls;s.change=-1;s.turn++
 s.trace=v.path;s.bat=v.path.at(-1)
 if(v.kind==='blow')ls[v.id].lit=false
 if(v.kind==='kill'){v.c.dead=true;v.c.p=v.at||v.c.plan.at(-1)}
 for(let c of s.crew)if(active(c)){
 c.p=c.plan.at(-1);c.plan=[c.p]
 if(c.p[1]>=endY)c.out=true
 }
 if(!s.oil)ls.forEach(l=>l.lit=false)
 s.done=s.turn>=turns||!s.crew.some(active)||s.crew.filter(c=>c.dead).length>=2
}
