'use strict'
// 战役规则验收。浏览器交互由 journey-ui.cjs、journey-battle.cjs 和 journey-album.cjs 覆盖。
const assert=require('node:assert/strict')
const {pm:P,verify}=require('../build.cjs')
const {Voyage:V,ExpeditionFight:F,WarCards:W,cards}=P
const rand=P.rng(6202),deck={...P.build([0,2,3],1,[],rand),name:'白箱远征',uid:'test'}
const snapshot=JSON.stringify(deck)
function make(n=1){
 const p=V.profile()
 assert(V.begin(p,deck,'seed'+n,n))
 assert(!V.begin(p,deck,'repeat',n))
 assert.equal(p.run.slots,3)
 assert.equal(p.run.equipped.length,1)
 assert.equal(p.run.inventory.length,50)
 assert(p.run.inventory.every(k=>!cards[k].expedition))
 return p
}
function reload(p){
 const copy=V.profile(JSON.parse(JSON.stringify(p)))
 assert.deepEqual(copy.run,p.run)
 return copy
}
function fakeWin(p){
 const r=p.run,{truth:t,id}=r.battle
 assert.equal(r.state,'battle')
 assert(!V.edit(r,r.deck.ids))
 assert(!V.wear(r,r.equipped[0]))
 assert(!V.resolveBattle(p,id))
 assert(P.act(t,1,{kind:'concede'}))
 assert(V.resolveBattle(p,id))
 assert(!V.resolveBattle(p,id))
 assert.equal(r.state,'reward')
}
verify(true)
assert.equal(P.all.length,1330)
assert.equal(P.pool.length,1274)
assert.equal(W.lineup.length,14)
assert.equal(W.armies.length,26)
assert.equal(new Set(W.extra.map(c=>c.id)).size,2000)
assert.equal(new Set(W.extra.map(c=>c.name)).size,2000)
assert.equal(W.extra.filter(c=>c.rank===3).length,320)
assert.equal(P.all.filter(c=>c.rank===3).length,103)
const fresh=V.profile()
assert.equal(W.extra.filter(c=>V.unlocked(fresh,c)).length,532)
for(const [i,set] of [...W.lineup,...W.armies].entries()){
 assert.equal(set.length,50)
 assert.equal(set.filter(c=>c.rank===3).length,8)
 assert.equal(set.filter(c=>c.unit).length,30)
 for(const c of set){
  assert(P.refs[c.refKey])
  assert(P.validate({...deck,ids:[c.id,...deck.ids.slice(1)]}))
  assert(!P.pool.includes(c))
  assert(!/undefined|NaN/.test(c.desc))
  if(i>=14)assert.equal(c.foe,i-14)
  if(c.type==='反制')assert(c.abilities.length>0)
 }
 if(i<14){
  assert.equal(set.filter(c=>!V.unlocked(fresh,c)).length,12)
  for(const [j,stat] of [{floor:2},{floor:3},{elite:3},{boss:3}].entries()){
   const p=V.profile();Object.assign(p.by[i],stat)
   const group=set.filter(c=>c.unlock===j)
   assert.equal(group.length,3);assert(group.every(c=>V.unlocked(p,c)))
   assert.equal(set.filter(c=>V.unlocked(p,c)).length,j===1?44:41)
  }
 }
}
assert.equal(F.relics.length,47)
assert.equal(new Set(F.relics.map(t=>t.text)).size,47)
assert.equal(F.relics.filter(t=>t.owner>=0).length,13)
assert(F.relics.filter(t=>t.owner>=0).every(t=>t.rank===3))
console.log('14 player sets, 26 enemy sets, 2,000 unique names, normal deck separation and 168 unlocks OK')
const layouts=new Set()
for(let seed=1;seed<=80;seed++){
 const p=make(seed),r=p.run
 if(seed<5)assert.deepEqual(r.map,make(seed).run.map)
 layouts.add(JSON.stringify(r.map.rows.map(row=>row.map(k=>r.map.nodes[k].type))))
 for(const floor of [1,2,3,4]){
  r.floor=floor;r.path=[];r.key=18+seed%4;r.map=V.mapFor(r)
  const {nodes,rows,boss}=r.map
  assert.equal(V.choices(r).length,floor===4?1:3)
  assert.equal(rows.at(-2).length,1)
  assert.equal(nodes[rows.at(-2)[0]].type,'rest')
  assert.equal(rows.at(-1).length,1)
  assert.equal(nodes.at(-1).type,floor===4?'hidden':'boss')
  assert.equal(W.enemies[boss].floor,floor)
  const reachable=new Set(rows[0])
  for(const n of nodes){
   assert(reachable.has(n.k))
   if(n.depth<rows.length-1)assert(n.next.length>0)
   for(const k of n.next){
    assert.equal(nodes[k].depth,n.depth+1)
    reachable.add(k)
   }
   if(n.type==='elite')assert.equal(W.enemies[n.foe].tier,'elite')
  }
  for(const row of rows)for(let i=1;i<row.length;i++){
   const prev=nodes[row[i-1]],next=nodes[row[i]]
   assert(Math.max(...prev.next)<=Math.min(...next.next))
  }
  if(floor===4){
   assert.equal(boss,r.key);assert(rows.every(a=>a.length===1));assert(!nodes.some(n=>n.type==='normal'))
   assert.equal(new Set(nodes.filter(n=>n.type==='elite').map(n=>n.foe)).size,3)
  }else{
   for(let kind of ['rest','event','normal','shop','elite','boss'])assert(nodes.some(n=>n.type===kind))
   assert(!V.visit(p,nodes.at(-1).k));assert(!V.visit(p,V.choices(r)[0],true))
  }
 }
}
assert(layouts.size>70)
console.log('320 connected, non-crossing maps and choice restrictions OK')
const sample=make(127),sampleRun=sample.run
const total=24000
let special=0
for(let n=0;n<total;n++){
 const c=cards[V.getCard(sample,sampleRun)]
 assert(sampleRun.deck.fs.includes(c.fi)&&V.unlocked(sample,c)&&!(c.foe>=0))
 if(c.expedition)special++
}
assert(Math.abs(special/total-.3)<.013)
for(const [type,expected] of Object.entries({normal:[.6,.3,.1],elite:[0,.7,.3],boss:[0,0,1],hidden:[0,0,1]})){
 const seen=[0,0,0]
 for(let n=0;n<total;n++)seen[V.relicRank(sampleRun,type)-1]++
 assert(seen.every((q,i)=>expected[i]?Math.abs(q/total-expected[i])<.013:!q))
 console.log(type+' trinkets',seen)
}
let weights=[]
for(let f=1;f<=3;f++){
 sampleRun.floor=f
 let count=0
 for(let j=0;j<80;j++){
  let other=V.rival(sampleRun)
  assert.equal(other.ids.length,50)
  assert(!F.problem(other,1,{enemy:-1}))
  count+=other.ids.filter(k=>cards[k].expedition).length
 }
 weights.push(count/4000)
}
assert(weights[0]<weights[1]&&weights[1]<weights[2])
console.log('campaign cards',special+'/'+total,'opponent rates',weights)
assert.equal(V.events.length,30)
assert.equal(new Set(V.events.map(e=>e[1])).size,30)
assert.equal(V.events.filter(e=>e[3].some(o=>o[1].includes('other'))).length,2)
assert.equal(V.events.filter(e=>e[3].some(o=>o[1].includes('gate'))).length,4)
let choices=0
for(const [i,[,,icon,options]] of V.events.entries()){
 assert(icon&&options.length>=2&&options.length<=4)
 for(const [j,[name,script]] of options.entries()){
  const p=make(18+i+j),r=p.run
  r.event=i;r.state='event';r.eyes=200
  assert(V.describe(r,script).ok&&name)
  assert(V.decide(p,j));assert(!V.decide(p,j));choices++
  assert(['battle','reward','shop'].includes(r.state))
  if(r.state==='battle')assert(['normal','elite'].includes(r.battle.type))
  if(script.includes('other')){
   const outside=V.reserve(r).filter(k=>!r.deck.fs.includes(cards[k].fi))
   assert.equal(outside.length,script.includes('5')?5:1)
   assert.equal(new Set(outside.map(k=>cards[k].fi)).size,1)
   assert(V.edit(r,[outside[0],...deck.ids.slice(1)]))
  }else assert(r.inventory.every(k=>r.deck.fs.includes(cards[k].fi)))
  reload(p)
 }
}
{
 const p=make(),r=p.run
 r.eyes=0;r.hp=1;r.event=5;r.state='event'
 assert(!V.decide(p,0));assert(!V.decide(p,1));assert.equal(r.hp,1);assert(V.decide(p,2));assert.equal(r.hp,4)
}
console.log('all '+choices+' event choices, off-faction exceptions and unaffordable options OK')
const specials=new Set()
for(let i=0;i<300;i++){
 const p=make(i+50),r=p.run
 if(i>=40)p.defeated=Array.from({length:13},(_,j)=>j+9)
 V.shop(p,r)
 assert.equal(r.stock.length,10)
 assert.equal(new Set(r.stock.slice(0,3).map(t=>t.id)).size,3)
 assert(r.stock.slice(5,8).every(a=>a.kind==='card'))
 assert.equal(r.stock[4].fi,-1)
 assert(r.deck.fs.includes(r.stock[3].fi))
 for(const [n,item] of r.stock.entries()){
  if(n<3){
   assert.equal(item.kind,'relic')
   const t=F.relicIndex[item.id]
   assert(t&&(t.owner<0||p.defeated.includes(t.owner)))
   if(t.owner>=0)specials.add(t.owner)
  }else{
   assert(['pack','card'].includes(item.kind))
   if(item.kind==='pack'){
    assert.equal(item.keys.length,5)
    if(item.fi>=0)assert(item.keys.every(k=>cards[k].fi===item.fi))
   }
   for(const k of item.keys||[item.id])assert(r.deck.fs.includes(cards[k].fi)&&V.unlocked(p,cards[k]))
  }
 }
 if(!i){
  r.eyes=0;assert(!V.buy(p,0));r.eyes=800
  const item=r.stock[0],pack=r.stock[3]
  assert(V.buy(p,0));assert(!V.buy(p,0))
  assert(V.buy(p,3));assert.equal(V.reserve(r).length,5)
  assert.equal(r.eyes,800-item.cost-pack.cost)
  const a=r.eyes
  assert(V.sell(r,item.id));assert(r.eyes-a<item.cost)
  assert(!r.equipped.includes(item.id))
  assert(V.sell(r,pack.keys[0]));assert(!V.sell(r,pack.keys[1]))
  assert(V.depart(r));assert(!V.buy(p,5));r.state='rest';r.rested=false;r.hp=5;r.sales=0
  assert(V.rest(r));assert.equal(r.hp,37);assert(!V.rest(r));assert(!V.sell(r,pack.keys[1]));assert(!V.treasure(p))
  r.camp='';r.rested=false;r.sales=0
  assert(V.sell(r,pack.keys[1]));assert(V.sell(r,pack.keys[2]));assert(!V.sell(r,pack.keys[3]))
  assert(V.edit(r,V.auto(r)));assert(!V.edit(r,[W.armies[0][0].id,...r.deck.ids.slice(1)]))
  reload(p)
 }
}
assert(specials.size>3)
console.log('300 shops, purchase receipts, sale limits, rest and saved drafts OK')
for(let key=18;key<=21;key++){
 let p=make(key),r=p.run
 // 第四层只能由信物进入。每次选择穿过一整层的合法路线。
 r.state='event';r.event=key-18;assert(V.decide(p,0));assert(V.claim(p));assert.equal(r.key,key)
 const sourceId=r.id
 const std=V.choices(r).length
 assert.equal(std,3)
 let steps=0
 for(;steps<100&&p.run&&r.state!=='gate';steps++){
  if(r.state==='map')assert(V.visit(p,V.choices(r)[0]))
  else if(r.state==='shop'||r.state==='rest')assert(V.depart(r))
  else if(r.state==='event'){
   const options=V.events[r.event][3],n=options.findIndex(([,s])=>!s.includes('gate')&&V.describe(r,s).ok)
   assert(V.decide(p,n))
  }else if(r.state==='battle')fakeWin(p)
  else if(r.state==='reward')assert(V.claim(p,r.reward.offer.length?0:-1))
  else throw Error(r.state)
  if(p.run){p=reload(p);r=p.run}
 }
 assert.equal(p.wins,1);assert.equal(r.state,'gate')
 assert.equal(r.id,sourceId);assert.equal(p.by[0].floor,3)
 assert.equal(p.by[0].boss,3)
 let leave=structuredClone(p)
 assert(V.gate(leave,false));assert(!leave.run&&leave.last.won);assert.equal(leave.wins,1)
 assert(V.gate(p,true));assert.equal(r.floor,4)
 assert(V.visit(p,V.choices(r)[0]));assert(V.depart(r))
 for(let g=0;g<3;g++){
  const pass=(key-18)>g
  assert(V.visit(p,V.choices(r)[0],pass))
  if(!pass){assert.equal(r.battle.type,'elite');fakeWin(p);assert(V.claim(p))}
 }
 assert.equal(r.fourth.length,3-(key-18));assert.equal(new Set(r.fourth).size,r.fourth.length)
 assert(V.visit(p,V.choices(r)[0]));if(r.hp<r.maxHp)assert(V.rest(r));assert(V.depart(r))
 assert(V.visit(p,V.choices(r)[0]));assert.equal(r.battle.enemy,key)
 const t=r.battle.truth
 assert(P.act(t,0,P.swapAI(P.view(t,0),0)));assert.equal(t.active,0)
 const old=W.armies[key][0].id
 t.front.push(P.soldier(t,1,old))
 t.p[1].back.push(P.soldier(t,1,old));t.p[1].reserved=1;t.p[1].fatigue=2;t.p[1].hand[0].armed=1
 t.front.push(P.soldier(t,0,deck.ids.find(k=>cards[k].unit)))
 const keep=JSON.stringify([t.p[0],P.units(t,0)])
 P.hq(t,1).hp=-25;assert(!P.check(t));assert.equal(t.journey.phase,2)
 assert.equal(t.journey.enemy,key+4);assert.equal(P.hq(t,1).hp,30);assert.equal(P.hq(t,1).baseHp,30)
 assert.equal(t.p[1].hand.length,5);assert.equal(t.p[1].reserved,0);assert.equal(t.p[1].fatigue,0)
 assert.equal(t.p[1].deck.length,45);assert.equal(P.units(t,1).length,0)
 assert.deepEqual([...t.p[1].deck,...t.p[1].hand.map(x=>x.key)].sort(),W.armies[key+4].map(c=>c.id).sort())
 assert(!t.p[1].hand.some(x=>x.armed));assert.equal(keep,JSON.stringify([t.p[0],P.units(t,0)]))
 assert.equal(P.hit(t,P.hq(t,1),30,false,null),0);assert.equal(t.log.filter(e=>e.kind==='phase').length,1)
 reload(p)
 const lost=structuredClone(p)
 assert(P.act(lost.run.battle.truth,0,{kind:'concede'}));assert(V.resolveBattle(lost,lost.run.battle.id))
 assert(!lost.run&&lost.last.won);assert.equal(lost.wins,1);assert.equal(lost.hidden,0);assert(!lost.defeated.includes(key))
 assert(P.act(t,0,{kind:'end'}))
 assert(!P.stats(t,P.hq(t,1)).imm)
 P.hq(t,1).hp=0;assert(P.check(t));assert.equal(t.winner,0)
 assert(V.resolveBattle(p,r.battle.id))
 assert(V.claim(p));assert.equal(p.hidden,1);assert.equal(p.wins,1)
 assert(p.last.won&&p.last.unpaid&&p.last.xp>0&&p.last.coins>0)
 assert.equal(p.xp,p.last.xp);assert(!p.run)
 assert(!V.finish(p,'double'))
 assert(p.defeated.includes(key));assert(W.armies[key+4].every(c=>V.unlocked(p,c)))
 assert(p.seen.includes(F.relics.find(t=>t.owner===key).id))
}
assert.equal(V.level(139),0);assert.equal(V.level(140),1);assert.equal(V.level(700000),50)
assert.equal(JSON.stringify(deck),snapshot)
console.log('all four branches, optional elites, second-phase discard, immunity, save/resume, late loss and victory OK')
for(let i=0;i<22;i++){
 const p=make(i),r=p.run,e=W.enemies[i]
 r.floor=e.floor
 assert(V.battle(p,e.tier,e.i));fakeWin(p)
 assert(W.armies[i].every(c=>V.unlocked(p,c)))
 assert(p.defeated.includes(i));assert.deepEqual(p.by[2],{floor:0,boss:0,elite:0})
 const award=F.relicIndex[r.relics.at(-1)]
 assert(e.tier==='elite'?award.rank>=2:award.rank===3)
 if(i>=9){
  const trophy=F.relics.find(t=>t.owner===i)
  assert(p.seen.includes(trophy.id))
  const exclude=F.relics.map(t=>t.id).filter(k=>k!==trophy.id)
  assert.equal(V.getRelic(p,r,'shop',exclude,3),trophy.id)
  assert(!V.getRelic(fresh,r,'shop',exclude,3))
 }
}
for(const t of F.relics){
 const p=make(18),r=p.run
 r.equipped=[t.id];r.relics=[t.id]
 assert(V.battle(p,'normal',-1))
 const s=r.battle.truth
 assert(P.act(s,0,P.swapAI(P.view(s,0),0)))
 const u=P.soldier(s,0,W.lineup[0][0].id),o=P.soldier(s,1,W.lineup[2][0].id)
 s.front.push(u,o)
 if(['shield','guard','eggs'].includes(t.when)){
  s.active=1;assert.equal(P.hit(s,P.hq(s,0),6,false,null),6-Number(t.spell))
  if(t.when==='eggs')for(let i=0;i<2;i++)assert.equal(P.hit(s,P.hq(s,0),6,false,null),2)
  assert.equal(P.hit(s,P.hq(s,0),6,false,null),6)
 }else if(t.when==='life'){
  P.hq(s,0).hp=-4;assert(!P.check(s));assert.equal(P.hq(s,0).hp,6);P.hq(s,0).hp=0;assert(P.check(s))
 }else if(!['first','start'].includes(t.when)){
  s.turn=7;s.p[0].round=['third','tri'].includes(t.when)?3:t.when==='even'?2:1
  let action=t.when
  if(['odd','even','third','each','tri'].includes(t.when))action='turn'
  if(['second','melee','mobile'].includes(t.when)){
   action='deploy';s.journey.playerDrops=t.when==='second'?1:0
   if(t.when!=='second')u.key=P.pool.find(c=>c.role===(t.when==='mobile'?'机动':'近战')).id
  }
  if(t.when==='onceDeath')action='death'
  F.pulse(s,0,action,u)
  assert(s.journey.uses[t.id],t.name)
  const count=s.log.filter(e=>e.msg.includes('饰品 · '+t.name)).length
  F.pulse(s,0,action,u)
  assert.equal(s.log.filter(e=>e.msg.includes('饰品 · '+t.name)).length,count,t.name)
 }else assert(s.journey.uses[t.id],t.name)
}
assert(!V.profile({version:2,run:{id:'broken'}}).run)
{
 const p=V.profile()
 assert(V.begin(p,P.build([1,7,9],0,[],P.rng(99)),'checkpoint',99))
 assert(V.profile(p).run)
 for(const change of [
   r=>r.map.rows.unshift([]),r=>r.map.nodes[0].next.push(123456),r=>r.map.boss=-1,
   r=>r.maxHp=1,r=>r.state='battle',r=>r.state='gate',r=>r.state='shop',r=>r.state='reward',r=>r.state='event'
 ]){
  const checkpoint=structuredClone(p)
  change(checkpoint.run)
  assert(!V.profile(checkpoint).run)
 }
 const readback=V.profile({...p,last:{unseen:true},xp:450,defeated:[0,'1',1,1,null,66,22,-1]})
 assert.equal(readback.xp,450);assert.equal(readback.last,null);assert.deepEqual(readback.defeated,[0,1]);assert(readback.run)
}
console.log('incomplete saves rejected, valid active progress and unlocks retained')
console.log('all 22 enemy unlocks, 13 boss trophies, 47 trinket triggers and duplicate protections OK')
