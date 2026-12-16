function coffin(){
 return '<svg class="coffin" aria-hidden="true" viewBox="0 0 34 22" fill="#16352f" stroke="currentColor" stroke-width="1.5"><path d="M2 7 9 2l22 4v11L9 20l-7-5Z"/><path d="m2 7 7 6 22-3M9 13v7M8 7l15 1M13 5v5" fill="none"/></svg>'
}
function riskAtDawn(i){
 return checks().includes(i)?'Apriranno questo rifugio.':witnesses().length>=3?'Tre testimoni ti denunceranno.':s.blood<hunger?'Non hai sangue sufficiente.':live().length<2?'La nave andrà alla deriva.':''
}
function dens(){
 const alerts=riskAtDawn(-1)
 const cards=refuges().map(i=>{
 const cost=price('walk',i)[0],bad=checks().includes(i),local=i===s.r
 let walk=local?'Sei qui':cost===99?'Via chiusa':cost>=s.left?'Troppo lontano':cost?time(cost)+' a piedi':'Passi liberi'
 const plan=!local&&cost<s.left?preview(i):null
 let info=bad?'Ispezione prevista':plan?.eyes.length?'Sarai visto a piedi':!local&&cost>=s.left?(s.left>2?'Prova la nebbia':'Fuori portata'):'Nessuna ispezione'
 return {rank:(bad?200:0)+(plan?.eyes.length?100:0)+cost,html:btn(coffin()+'<b>'+rooms[i]+'</b> · '+walk+'<small>'+info+'</small>',call('chooseDen',i),'den '+(bad?'unsafe':plan?.eyes.length||cost>=s.left?'caution':''))}
 }).sort((a,b)=>a.rank-b.rank)
 show('Rifugi per l’alba','<p>Scegli una meta. '+(s.in?'Per cambiare rifugio, esci dalla cassa. ':'')+'Quando arrivi, premi <b>Riposa qui</b>. Le ispezioni possono cambiare durante il tragitto.</p>'+(alerts?'<p class="alert">'+alerts+'</p>':'')+'<div class="dens">'+cards.map(x=>x.html).join('')+'</div>'+(s.tools.includes('chiave')?'':'<p>Prendi la chiave in Cabina per dormire anche lì.</p>')+back())
}
function chooseDen(i){
 modal.close();tab=0;select(i)
 if(i===s.r)rest()
}
