'use strict'
// 仅模拟换牌选择，规则、组牌、战斗决策均复用游戏原实现。无需写出测试数据。
const {isMainThread,Worker,parentPort,workerData}=require('node:worker_threads')
const assert=require('node:assert/strict')
const {pm:P}=require('../build.cjs')
const {features,build,rng,cards,shuffle,swapAI,think,act,view,newGame,units,hq}=P
const types=['current','curve','answer']
// 两个方案只读己方手牌，不使用下一张牌或对手私有信息。
function opening(v,p,which){
 if(!which||v.first===p)return swapAI(v,p)
 const hand=v.p[p].hand,keep=new Set()
 const cost=i=>cards[i.key].cost
 const ready=i=>cards[i.key].unit&&!cards[i.key].picks.some(m=>'oi'.includes(m))
 const bodies=hand.filter(ready).sort((a,b)=>cost(a)-cost(b)||cards[b.key].defense-cards[a.key].defense)
 const early=bodies.filter(i=>cost(i)<=2)
 if(which===1){
  // 尽量找到一费、二费各一张；有廉价单位才留下一张三费单位。
  for(const n of [1,2]){const i=early.find(h=>cost(h)===n);if(i)keep.add(i.id)}
  const next=bodies.find(i=>cost(i)===3)
  if(keep.size&&next)keep.add(next.id)
 }else{
  // 保留便宜单位和一张前期解牌。三费单位优先能争回场面的远程、机动、快攻或登场解场。
  for(const i of early.slice(0,2))keep.add(i.id)
  const clear=hand.filter(i=>!cards[i.key].unit&&cost(i)<=2&&features(cards[i.key]).clear)
   .sort((a,b)=>Number(features(cards[b.key]).removal)-Number(features(cards[a.key]).removal)||cost(a)-cost(b))[0]
  if(clear)keep.add(clear.id)
  const swing=bodies.find(i=>{const c=cards[i.key];return c.cost===3&&(c.role!=='近战'||c.flags.Q||features(c).clear)})
  if(swing)keep.add(swing.id)
 }
 return {kind:'swap',ids:hand.filter(h=>!keep.has(h.id)).map(h=>h.id)}
}
function decks(i,seed){
 const rand=rng(seed+Math.imul(i,721031))
 const a=i%14,b=(a+1+Math.floor(i/14)%13)%14
 return [a,b].map(f=>build([f,...shuffle(Array.from({length:14},(_,n)=>n).filter(x=>x!==f),rand).slice(0,2)],-1,[],rand))
}
function pair(i,seed,depth){
 const ds=decks(i,seed),rows=[]
 for(let first of [0,1]){
  const p=1-first,cache=new Map(),row=[]
  for(let n=0;n<3;n++){
   const s=newGame(ds,{first,seed:(seed+Math.imul(i,2654435769))>>>0})
   assert.ok(act(s,first,opening(view(s,first),first,0)))
   const move=opening(view(s,p),p,n),k=move.ids.sort((a,b)=>a-b).join()
   if(cache.has(k)){row.push({...cache.get(k),ran:0});continue}
   assert.ok(act(s,p,move))
   let turns=0,early=false,board=0,playable=false,played1=false
   while(s.phase==='play'&&turns++<1000){
    let u=s.active,round=s.p[u].round
    if(s.turn===2&&s.p[p].hand.some(i=>cards[i.key].unit&&cards[i.key].cost===1))playable=true
    const m=think(view(s,u,s.log.length),u,depth)
    if(u===p&&round<=2&&m.kind==='play'&&cards[s.p[p].hand.find(i=>i.id===m.id).key].unit){early=true;if(round===1)played1=true}
    if(s.turn===8&&m.kind==='end')board=units(s,p).length-units(s,first).length
    assert.ok(act(s,u,m))
   }
   assert.equal(s.phase,'over')
   const out={ran:1,win:s.winner===p?1:s.winner<0?.5:0,turn:s.turn,swaps:move.ids.length,available:+playable,one:+played1,early:+early,board,k}
   cache.set(k,out);row.push(out)
  }
  rows.push(row)
 }
 return rows
}
if(!isMainThread){
 const {seed,depth,n,workers,id}=workerData
 for(let i=id;i<n;i+=workers)parentPort.postMessage({i,pair:pair(i,seed,depth)})
}else{
 const n=+(process.argv[2]||546),seed=+(process.argv[3]||32173),depth=+(process.argv[4]||1),workers=+(process.argv[5]||4)
 const res=[],start=Date.now()
 let count=0
 const mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length
 function report(){
  const pairs=res.filter(Boolean),rows=pairs.flat()
  const round=x=>+x.toFixed(2)
  console.log('seed',seed,'depth',depth,'paired-openings',rows.length,'unique-runs',rows.flat().reduce((a,r)=>a+r.ran,0),'seconds',Math.round((Date.now()-start)/1000))
  for(let t=0;t<3;t++){
   const m=k=>mean(rows.map(v=>v[t][k]))
   const deltas=pairs.map(q=>mean(q.map(v=>v[t].win-v[0].win))),d=mean(deltas),ci=1.96*Math.sqrt(mean(deltas.map(x=>(x-d)**2))/(pairs.length-1))
   const changed=rows.filter(v=>v[t].k!==v[0].k)
   console.log(types[t],JSON.stringify({secondWins:round(m('win')*rows.length),secondPct:round(m('win')*100),delta:round(d*100),paired95:[round((d-ci)*100),round((d+ci)*100)],changed:changed.length,flips:[changed.filter(v=>v[t].win>v[0].win).length,changed.filter(v=>v[t].win<v[0].win).length],swaps:round(m('swaps')),deployedBy1:round(m('one')*100),deployedBy2:round(m('early')*100),unitsAt4:round(m('board')),meanTurns:round(m('turn'))}))
  }
 }
 for(let id=0;id<workers;id++){
  const w=new Worker(__filename,{workerData:{id,n,seed,depth,workers}})
  w.on('message',r=>{res[r.i]=r.pair;if(++count===n||count%182===0)report()})
  w.on('error',e=>{throw e})
 }
}
