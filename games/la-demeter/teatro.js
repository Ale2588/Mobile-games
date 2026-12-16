const cuts=[0,482,772,1108,1480,1799,2172]
function figure(c,bust=false){
 if(c&&!bust)return posed(c)
 const n=c?[1,4,2,4,2,3,3,4,5,2][c.i]:0
 const w=cuts[n+1]-cuts[n],x=cuts[n]
 const head=[160,600,965,1295,1640,1990][n]
 const box=bust?[head-136,0,272,272]:[x,0,w,724]
 return '<svg aria-hidden="true" class="'+(bust?'face':'doll')+'" viewBox="'+box.join(' ')+'"><image href="miniature.png" width="2172" height="724"/></svg>'
}
function sailor(c){
 const mark=!c?'◆':asleep(c)?'zᶻ':c.trance?'✦':c.i===7?'◈':''
 return '<div class="man '+posture(c)+'" data-actor="'+(c?c.i:'conte')+'" '+(c?'onclick="event.stopPropagation();locationTap('+c.r+','+c.i+')"':'')+'>'+figure(c)+(mark?'<em>'+mark+'</em>':'')+'</div>'
}
function chest(){
 return '<svg class="chest" viewBox="516 642 171 100" aria-hidden="true"><image href="stiva.png" width="1774" height="887"/></svg>'
}
const signed=n=>n>0?'+'+n:String(n)
function snapshot(){
 return {fear:s.fear,belief:s.belief,seen:witnesses().length,trace:s.trace.length,left:s.left,checks:checks().map(nameOf).join(', '),mood:mood(),sat:satiety(),events:s.events.length}
}
function differences(a,b){
 return [['fear','Paura'],['belief','Superstizione'],['seen','Testimoni'],['trace','Tracce']].filter(([k])=>a[k]!==b[k]).map(([k,label])=>label+' '+signed(b[k]-a[k]))
}
let previous=null,result=null
function startMove(title){previous={...snapshot(),title}}
function afterMove(){
 if(!previous)return
 const a=previous,b=snapshot(),parts=differences(a,b)
 if(s.events.slice(a.events).some(t=>t.includes('muore in silenzio')))parts.unshift('Morte silenziosa')
 if(s.events.slice(a.events).some(t=>t.includes('fuori bordo')))parts.unshift('Fuori bordo')
 if(a.sat!==b.sat)parts.push(b.sat)
 if(a.checks!==b.checks)parts.push(b.checks?'Ispezione a '+b.checks:'Ispezioni annullate')
 else if(a.mood!==b.mood)parts.push(b.mood)
 const lines=s.events.slice(a.events)
 const reason=lines.find(t=>t.includes('ti ha visto'))||s.report||lines.at(-1)||'Nessun allarme.'
 result={title:a.title,parts,reason,lines,turns:a.left-b.left,delta:[b.fear-a.fear,b.belief-a.belief]}
 previous=null
}
function recap(){
 if(!result)return book()
 show(result.title,'<p class="mint">'+[time(result.turns),...result.parts].join(' · ')+'</p><p>'+(result.lines.length?result.lines.join(' '):result.reason)+'</p><p>'+advice()+'</p>'+back())
}
function advice(){
 if(witnesses().length>=3)return 'Almeno tre uomini ti riconoscono. Usa Oblio su un testimone o brucia le deposizioni nello Studio.'
 if(panic())return (s.belief>=60?'I prodigi hanno convinto gli uomini a cercarti.':'La paura ha spinto gli uomini a cercarti.')+' Prova Silenzio o libera la scialuppa.'
 if(shaken())return 'Gli uomini evitano la stiva. Altri spaventi potrebbero spingerli a cercarti.'
 return 'Un sussurro può allontanare i curiosi dalla stiva. La paura aiuta finché resta nella fascia verde.'
}
function paintReport(){
 if(!result||forecast||orderId>=0)return
 $('logline').innerHTML='<button class="recap" onclick="recap()"><small>'+result.title+'  ›</small> '+(result.parts.join(' · ')||result.reason)+'</button>'
}
function meterTitle(title,val,i){
 let d=result?.delta[i]
 return title+' '+val+(d?' <b>'+signed(d)+'</b>':'')
}
const hints={clean:'Elimina gli indizi che guidano le ispezioni',lock:'Controlla chi può entrare',hide:'Evita gli sguardi finché resti qui'}
function outcome(key,id){
 const orig=s,from=snapshot()
 try{
 s=structuredClone(orig);act(key,r,id)
 const b=snapshot(),parts=differences(from,b)
 if(from.checks!==b.checks)parts.push(b.checks?'Ispezione a '+b.checks:'Nessuna ispezione')
 else if(b.mood!==from.mood)parts.push(b.mood)
 if(s.day)parts.unshift('Arriva l’alba')
 return parts.length?'<small class="cost">'+parts.join(' · ')+'</small>':''
 }finally{s=orig}
}
function stepFor(c){
 if(asleep(c)||c.wait||c.target===null&&c.i!==(s.lead??7))return 0
 return destination(c)-c.r
}
function posture(c){
 if(!c)return 'conte'
 if(asleep(c))return 'sleeping'
 const step=stepFor(c)
 return step?'walking'+(step===1?' right':''):'awake'
}
function posed(c){
 const col=[0,3,1,3,1,2,2,3,4,1][c.i]
 const row=asleep(c)?0:stepFor(c)?2:1
 const boxes=[
 [[10,10,315,179],[326,10,308,179],[637,10,318,179],[956,10,323,179],[1281,10,324,179]],
 [[87,200,195,425],[370,200,200,425],[665,200,260,425],[1005,200,232,425],[1308,200,253,425]],
 [[4,630,319,341],[328,630,317,341],[645,630,313,341],[959,630,321,341],[1281,630,331,341]]
 ]
 const box=boxes[row][col]
 return '<svg class="doll" aria-hidden="true" viewBox="0 0 '+box[2]+' '+box[3]+'" preserveAspectRatio="xMidYMax meet"><svg width="'+box[2]+'" height="'+box[3]+'" overflow="hidden" viewBox="'+box.join(' ')+'"><image href="pose.png" width="1619" height="971"/></svg></svg>'
}
const lampSign='<svg aria-hidden="true" class="lamp" viewBox="0 0 16 21"><path d="M6 5V3a2 2 0 0 1 4 0v2M2 7h12L10 4H6L2 7M3 8l1 9h8l1-9ZM2 19h12" stroke="#ffe2a0" stroke-width="1.6" fill="#432613"/><path fill="#fff6bb" d="M5 9h6l-.6 7H6Z"/></svg>'
