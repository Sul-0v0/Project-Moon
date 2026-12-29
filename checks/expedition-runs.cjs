'use strict'
// 整局压力测试。玩家仅使用入口组牌、可见的商店与事件选项，无额外补贴。
const {pm:P}=require('../build.cjs'),assert=require('node:assert/strict')
const {Voyage:V,ExpeditionFight:F,WarCards:W,cards}=P
const fs=require('node:fs'),path=require('node:path')
const rating=k=>cards[k].rank+(cards[k].expedition?2:0)
function best(options,value){
 return options.reduce((b,n)=>b===undefined||value(n)>value(b)?n:b,undefined)
}
function outfit(r){
 const res=V.auto(r)
 assert(V.edit(r,res))
 const gear=r.relics.slice().sort((a,b)=>F.relicIndex[b].rank-F.relicIndex[a].rank).slice(0,r.slots)
 for(const id of [...r.equipped])if(!gear.includes(id))assert(V.wear(r,id))
 for(const id of gear)if(!r.equipped.includes(id))assert(V.wear(r,id))
}
function sell(r){
 while(V.canSell(r)){
  const k=best(V.reserve(r),k=>V.price(cards[k]))
  if(!k)return
  assert(V.sell(r,k))
 }
}
function option(p){
 const r=p.run
 const opts=V.events[r.event][3].map(([,s],i)=>({s,i})).filter(o=>V.describe(r,o.s).ok)
 const score=({s})=>s.split(' ').reduce((a,t)=>{
  const [,k,n]=t.match(/^([a-z]+)([0-9]*)$/)
  return a+({gate:r.key<0?400:-5,slot:90,main:n*16,ally:n*12,card:n*14,other:n*9,relic:[41,24,61,117][n||0],shop:r.eyes>100?72:20,
    heal:6*Math.min(+n,r.maxHp-r.hp),gain:+n,pay:-n*.62,hurt:-n*(r.hp>18?6:14),max:+n*15,trade:-55,elite:-98,fight:-26,chance:12,wager:18}[k]??0)
 },0)
 assert(V.decide(p,best(opts,score).i))
}
function shop(p){
 const r=p.run
 sell(r)
 for(let guard=0;guard<10;guard++){
  const list=r.stock.map((item,i)=>({...item,i})).filter(item=>!item.sold&&item.cost<=r.eyes)
  const want=best(list,item=>{
   if(item.kind==='pack')return 3.8
   if(item.kind==='card')return rating(item.id)-.4
   if(item.kind==='relic'){
    const tr=F.relicIndex[item.id]
    return tr.rank*2+(tr.owner>=0?3:0)+(r.slots>r.relics.length?2:-2)
   }
  })
  if(!want||want.kind==='relic'&&F.relicIndex[want.id].rank<=1&&r.relics.length>=r.slots||want.kind==='card'&&rating(want.id)<3)break
  assert(V.buy(p,want.i))
  outfit(r);sell(r)
 }
 assert(V.depart(r))
}
function play(n,depth=1,difficulty=0,options={}){
 const p=V.profile(),fi=n%14,random=P.rng(4105+n*8138)
 const allies=options.mixed?P.shuffle(P.factions.map(f=>f.idx).filter(i=>i!==fi),random).slice(0,2):[(fi+2)%14,(fi+6)%14]
 const deck=P.build([fi,...allies],n%3,[],random)
 if(options.unlocked){
  for(const by of p.by)Object.assign(by,{elite:3,boss:3,floor:3})
  p.defeated=W.enemies.slice(0,22).map(e=>e.i)
 }
 p.ascent=difficulty;p.difficulty=difficulty
 assert(V.begin(p,deck,'run'+n,Math.floor(random()*4294967296),difficulty))
 const r=p.run,history=[]
 let g=0
 while(p.run&&g++<150){
  if(r.state!=='battle')outfit(r)
  switch(r.state){
   case 'map':{
    const keys=V.choices(r),rank=k=>{
     const q=r.map.nodes[k]
     return ({event:r.key<0?65:43,normal:r.hp>16?48:15,elite:r.hp>26&&r.relics.length<r.slots?52:0,rest:r.maxHp-r.hp>=7?86:10,shop:r.eyes>=100?68:22})[q.type]||5
    }
    const to=best(keys,rank)
    assert(V.visit(p,to,r.floor===4&&r.map.nodes[to].type==='elite'))
    break
   }
   case 'battle':{
    const b=r.battle,t=b.truth,rec={floor:r.floor,type:b.type,foe:b.enemy,name:b.name,from:r.hp,up:r.deck.ids.filter(k=>cards[k].expedition).length,gear:[...r.equipped]}
    assert(P.act(t,0,P.swapAI(P.view(t,0),0)))
    let m=0
    while(t.phase==='play'&&m++<800){
     const s=t.active,v=P.view(t,s,t.log.length)
     assert(P.act(t,s,s?V.choose(v,b):P.think(v,0,depth)))
    }
    assert.equal(t.phase,'over')
    history.push({...rec,hp:P.hq(t,0).hp,to:P.hq(t,1).hp,win:t.winner===0,phase:t.journey.phase,turn:t.turn})
    assert(V.resolveBattle(p,b.id))
    break
   }
   case 'event':option(p);break
   case 'shop':shop(p);break
   case 'rest':
    if(r.maxHp-r.hp>=9)assert(V.rest(r))
    else if(r.eyes>=V.treasureCost)assert(V.treasure(p))
    else if(V.reserve(r).length)sell(r)
    else if(r.maxHp>r.hp)assert(V.rest(r))
    assert(V.depart(r));break
   case 'reward':assert(V.claim(p,best(r.reward.offer.map((_,i)=>i),i=>rating(r.reward.offer[i]))??-1));break
   case 'gate':assert(V.gate(p,true));break
   default:throw Error(r.state)
  }
  if(p.run)assert(V.valid(r,p),'invalid save in '+r.state)
 }
 assert(!p.run)
 return {id:n,fi,allies,history,win:p.wins,epilogue:p.hidden,floor:p.last.stats.cleared,reason:p.last.why,xp:p.last.xp}
}
if(require.main===module){
 const runs=[],count=Number(process.argv[2])||16,depth=Number(process.argv[3]??1)
 const suffix=(process.argv[4]||'sample').replace(/[^a-z0-9-]/gi,'')
 for(let n=0;n<count;n++){
  let run=play(n,depth,Number(process.argv[5]||0));runs.push(run)
  if(n%16===15||n===count-1){
   const record=runs.flatMap(t=>t.history),rate=a=>a.filter(r=>r.win).length+'/'+a.length
   console.log('N',n+1,'clear',[1,2,3].map(k=>runs.filter(t=>t.floor>=k).length),'hidden',runs.filter(t=>t.epilogue).length,'battles',rate(record))
   fs.writeFileSync(path.join(__dirname,'expedition-runs-'+suffix+'.json'),JSON.stringify(runs))
  }
 }
 const record=runs.flatMap(t=>t.history)
 for(const foe of [...new Set(record.map(t=>t.foe))].sort((a,b)=>a-b)){
  const rows=record.filter(t=>t.foe===foe)
  console.log(W.enemies[foe]?.name||'ordinary',rows.filter(r=>r.win).length+'/'+rows.length)
 }
}
module.exports=play
