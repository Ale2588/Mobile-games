'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../games/il-guardiano-del-faro/game.js'),'utf8');
const storage=new Map([['faro-campaign-v1',JSON.stringify({unlocked:9,best:{9:22}})]]);
const no=()=>{},grad={addColorStop:no};const ctx=new Proxy({}, {get:(t,k)=>k==='createLinearGradient'||k==='createRadialGradient'?()=>grad:no});
function boot(){
 const els={};const dom=()=>({style:{},classList:{add:no,remove:no},getContext:()=>ctx,addEventListener:no});
 const sandbox={document:{getElementById:k=>els[k]??=dom(),createElement:dom,addEventListener:no},window:{addEventListener:no},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},devicePixelRatio:1,requestAnimationFrame:no,console};
 vm.createContext(sandbox);vm.runInContext(src,sandbox);return expr=>vm.runInContext(expr,sandbox)
}
let run=boot();
const key='small-hours:guardiano-del-faro:campaign-v1';
assert.equal(run('progress.highestUnlockedLevel'),1,'Ignore playtest data');
assert.equal(run('watches.filter((w,i)=>accessibleWatch(i)).length'),1);
run('briefing(9);reset(9)');assert.equal(run('watchIndex'),0);assert.equal(run('state'),'menu');
run('reset(0);saved=watch.goal-1;end()');
assert.equal(run('progress.highestUnlockedLevel'),1,'Loss must not unlock');
run('reset(0);saved=watch.goal;end()');assert.equal(run('progress.highestUnlockedLevel'),2);
assert.equal(run('progress.highestCompletedLevel'),1);assert.equal(JSON.parse(storage.get(key)).highestUnlockedLevel,2);
run=boot();assert.equal(run('progress.highestUnlockedLevel'),2,'Reload restores progress');
assert.equal(run('accessibleWatch(1)'),true);assert.equal(run('accessibleWatch(2)'),false);
run('reset(0);saved=0;end()');assert.equal(run('progress.highestUnlockedLevel'),2,'Replay loss must not regress');
for(let i=1;i<10;i++){run('reset('+i+');saved=watch.goal;end()');assert.equal(run('progress.highestCompletedLevel'),i+1);}
assert.equal(run('progress.campaignComplete'),true);assert.equal(run('progress.highestUnlockedLevel'),10);
run=boot();assert.equal(run('progress.campaignComplete'),true);assert.equal(run('watches.filter((w,i)=>accessibleWatch(i)).length'),10);
storage.set(key,JSON.stringify({unlocked:9,best:{9:22}}));run=boot();assert.equal(run('progress.highestUnlockedLevel'),1,'Out of order scores cannot bypass progression');
console.log('PASS: new user, test data ignored, locked access, loss, sequential win, reload, replay, all 10 levels, completion and invalid non-contiguous progress.');
