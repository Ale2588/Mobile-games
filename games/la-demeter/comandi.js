const glyphs={
 sleepy:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12ZM16 3v6m-3-3h6',
 command:'M1 12Q12 -3 23 12Q12 27 1 12ZM16 12a4 4 0 1 1-8 0a4 4 0 1 1 8 0M12 10v4',
 rats:'M6 17Q4 10 11 10L14 10C13 3 21 5 18 11L23 16L19 18H9Q2 18 2 12Q2 8 6 8M10 18l-2 2m9-2 2 2m-1-6h.5',
 erase:'M2 5l20 15M3 11Q12 23 21 11M5 14l-2 3m6 0-1 4m7-4 1 4m3-7 2 3M10 7q6-2 11 4',
 whisper:'M2 8h10a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M4 16h9a3 3 0 1 1-3 3',
 calm:'M4 13v-2m4 5V8m4 11V5m4 11V8m4 5v-2M3 21L21 3',
 dark:'M6 8h12l-1 12H7ZM5 8l7-5 7 5M8 16h8M2 22L22 2',
 wait:'M5 3h14M5 21h14M7 3v4l10 10v4M17 3v4L7 17v4M9 7h6M10 18h4',
 out:'M2 14l5-3 15 2v5L7 21l-5-3zM2 14l5 3 15-4M7 17v4M3 10V5l5-3 13 6v3L8 7z',
 walk:'M4 20L19 5M8 5h11v11',
 fog:'M2 8h11m3 0h6M5 12h15M2 16h6m3 0h11',
 fly:'M1 6Q6 6 10 10l1-4 1 3 2-3v4q4-4 9-4-4 4-4 10-4-2-7 4-3-6-7-4Q5 10 1 6Z',
 drink:'M12 2C10 6 5 11 5 15a7 7 0 0 0 14 0C19 11 14 6 12 2ZM8 15q0 3 3 4',
 rest:'M2 18h20M4 18v-8l8-5 8 5v8M12 9v7m-3-5h6',
 lock:'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 hide:'M2 12Q12 0 22 12Q12 24 2 12ZM3 21L21 3',
 clean:'M4 16L16 4l5 5L9 21H8ZM9 11l7 7M14 21h8',
 special:'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z',
 rope:'M6 20Q2 14 6 8T16 4Q22 6 18 13T8 14Q6 9 12 8L21 21'
}
function glyph(k){
 return '<svg '+(k==='out'?'data-coffin ':'')+'aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"><path d="'+glyphs[k]+'"/></svg>'
}
function inspectCrew(){
 show(rooms[r],here(r).map(p=>btn(p.name+' · '+status(p)+'<small>'+condition(p)+' · '+p.job+' · '+people[p.i][3]+'</small>','modal.close();select('+r+','+p.i+')',p.i===who?'gold':'')).join('')+back())
}
function explainKey(k,id){
 const c=s.crew[id],why=available(k,c)
 if(why)return show(gifts[k][0],'<p>'+gifts[k][2]+'.</p><p class="mint">'+why+'.</p>'+back())
 guide(k,id)
}
function roomAction(key,id){
 const text=key==='special'?special[r]:key==='lock'?[s.locked.includes(r)?'Apri':'Sbarra','Una porta sbarrata blocca gli ingressi. Puoi ancora uscire.']:key==='hide'?['Nasconditi',hints.hide]:['Pulisci',hints.clean]
 const n=key==='clean'||key==='special'?2:1
 show(text[0],'<p>'+text[1]+'</p><p>'+time(n)+' '+outcome(key,id)+'</p>'+btn('Conferma','modal.close();'+call('run',key,id),'gold')+back())
}
function controls(c,plan){
 const id=c?.i??-1,local=!s.in&&s.r===r,crew=here(r),sp=special[r],den=refuges().includes(r)
 let mainKeys='',tools='',hint=''
 const tile=(key,title,fn,n,style='',off=false)=>'<button '+(key==='drink'?'id="drink" ':'')+'class="key '+style+'" onclick="'+fn+'" '+(off?'disabled':'')+'>'+glyph(key)+'<span>'+title+'</span>'+(n!=null?'<sup aria-label="'+time(n)+'">'+n+'</sup>':'')+'</button>'
 const restKey=()=>tile('rest','Riposa qui','rest()',null,riskAtDawn(r)?'danger':'green')
 if(s.in){
 mainKeys=tile('out','Esci dalla cassa',call('run','out'),null,'primary')
 if(r===s.home)mainKeys+=restKey()
 hint=c?people[id][3]:s.blood<hunger?'Devi bere prima dell’alba.':'Scegli una stanza o usa un potere dalla cassa.'
 }else if(!local){
 const p=plan.route
 const eyes=[...new Set(plan.eyes.map(t=>s.crew[t.id].name))]
 hint=!p?'Passaggio chiuso. Usa Nebbia.':eyes.length?'Ti vedrà '+eyes.join(', ')+'.':p.length+(p.length===1?' passo · ':' passi · ')+(plan.back?'Rientro a '+rooms[plan.back.i]+' in '+time(plan.returnCost):'Rientro bloccato')
 if(p&&plan.back&&price('walk',r)[0]+plan.returnCost>=s.left)hint='Troppo tardi per tornare a piedi.'
 if(p&&!eyes.length&&s.chapter!==6&&p.some(i=>[2,5,11,16,21,24].includes(i)))hint='Assi rumorose · '+hint
 for(const m of ['walk','fog','fly']){
 if(m==='fly'&&(s.r>=9||r>=9))continue
 const n=price(m,r)[0]
 mainKeys+=tile(m,m==='walk'?(p?'Cammina':'Chiuso'):gifts[m][0],m==='walk'?call('go',m):call('guide',m,id),n===99?null:n,m==='walk'?'primary':'',n>=s.left)
 }
 }else{
 if(c){
 const quiet=silentBite(c)
 hint=quiet?(wakeLimit(c)-c.stress<.42?'Sta per svegliarsi!':s.blood+c.hp>10?'Sarai sazio prima dell’ultimo sorso.':'Se si agita, lascia subito.'):crew.some(p=>p!==c&&active(p))?'Qualcuno guarda.':active(c)?'È sveglio. Puoi usare Sonno.':lit(r)?'Per bere al buio usa Soffio.':'Non è solo. Rischi un grido.'
 mainKeys+=tile('drink',s.blood>=10?'Sazio':(quiet?'Morso furtivo':'Morso')+' · tieni premuto','',null,'danger',s.blood>=10||s.left<=1)
 }else hint=den?(riskAtDawn(r)||'Rifugio libero. Puoi riposare qui.'):sp&&!s.used.includes(r)?sp[1]:s.hidden?'Sei nascosto.':'Tocca una stanza per muoverti.'
 if(den)mainKeys+=restKey()
 if(sp&&!s.used.includes(r)&&!(r===15&&(!c||c.hp===3)))mainKeys+=tile('special',sp[0],call('roomAction','special',id),2,'primary',s.left<2)
 for(const k of ['hide','lock','clean']){
 if(k==='hide'&&s.hidden||k==='clean'&&!s.trace.includes(r))continue
 const n=k==='clean'?2:1
 const key=tile(k,k==='hide'?'Nasconditi':k==='lock'?(s.locked.includes(r)?'Apri':'Sbarra'):'Pulisci',call('roomAction',k,id),n,'',s.left<n)
 if(!mainKeys)mainKeys=key
 else tools+=key
 }
 }
 if(s.tools.includes('corda')&&!s.locked.includes(r))tools+=tile('rope','Cima',call('explainKey','rope',id),1)
 if(r<9&&c)hint+=' Il corpo cade in mare.'
 if(!local&&!s.in&&s.belief>=52&&s.belief<60)hint='Nebbia rischia una perquisizione. '+hint
 if(!local&&den&&checks().includes(r))hint='Ispezione prevista! '+hint
 if(s.left<=4&&!s.in)hint=(s.blood<hunger?'Devi bere! ':den&&local?'':'Cerca rifugio! ')+hint
 if(exhaustive())hint='Caccia aperta. Ispezionano ogni cassa!'
 const heading='<div class="focus">'+figure(c,true)+'<button onclick="'+(c?'inspectCrew()':'select(s.r)')+'"><small>'+rooms[r]+' · '+(lit(r)?'Luce':'Buio')+'</small><strong>'+(c?(witnesses().includes(id)?'! ':'')+c.name+' · '+status(c)+(crew.length>1?' +'+(crew.length-1):'')+' ›':s.in?'Nella cassa':local?'Sei qui':'Destinazione')+'</strong></button><button class="homeKey" onclick="select(s.r)">◆ '+short[s.r]+'</button></div>'
 const powers=['sleepy','command','rats','erase','whisper','calm','dark','wait'].map(k=>{
 if(k==='wait')return tile(k,'Attendi',call('run','wait'),1,'wait')
 return tile(k,gifts[k][0],call('explainKey',k,id),giftTurns(k),available(k,c)?'muted':'')
 }).join('')
 $('panel').innerHTML='<div class="deckUI">'+heading+'<button class="hint" onclick="showHint()">'+hint+'</button><div class="major">'+mainKeys+'</div>'+(tools?'<div class="tools">'+tools+'</div>':'')+'<div class="powers">'+powers+'</div></div>'
 if(c)bindBite(c)
}
function showHint(){
 const p=preview(r)
 show(rooms[r],'<p>'+$('panel').querySelector('.hint').textContent+'</p><p>'+(!s.in&&r!==s.r&&p.route?'A piedi · '+p.route.length+(p.route.length===1?' passo. ':' passi. ')+'All’arrivo · '+(p.arrive.join(', ')||'nessuno')+'. '+(p.back?'Rientro a '+rooms[p.back.i]+' · '+time(p.returnCost):''):'')+'</p><p>'+advice()+'</p>'+back())
}
