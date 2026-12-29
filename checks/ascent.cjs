'use strict'
const assert=require('node:assert/strict')
const {pm:P}=require('../build.cjs'),{Voyage:V,WarCards:W,ExpeditionFight:F}=P
const deck={...P.build([0,3,6],0,[],P.rng(142)),uid:'t',name:'演练'}
const profile=V.profile(),clone=x=>V.profile(JSON.parse(JSON.stringify(x)))
for(let lv=0;lv<=5;lv++){
 const p=profile
 assert.equal(p.ascent,lv)
 assert(!V.begin(p,deck,'illegal',87,lv+1))
 assert(!V.begin(p,deck,'illegal',87,-1))
 assert(!V.begin(p,deck,'illegal',87,.5))
 assert(V.begin(p,deck,'round-'+lv,87+lv,lv))
 const r=p.run
 assert.equal(r.hp,lv>=4?50:80)
 assert.equal(r.maxHp,r.hp);assert.equal(r.difficulty,lv)
 assert.equal(clone(p).run.difficulty,lv)
 for(let floor=1;floor<=3;floor++){
  r.floor=floor
  for(let n=0;n<9;n++){
   const m=V.mapFor(r)
   const elites=m.nodes.filter(t=>t.type==='elite')
   assert(elites.length>=(lv?5:3));assert(elites.length<=(lv?6:4))
   const safe=new Set(m.rows[0])
   for(const t of m.nodes)if(safe.has(t.k)&&t.type!=='elite')for(const k of t.next)safe.add(k)
   assert(safe.has(m.nodes.at(-1).k))
  }
 }
 for(let n=0;n<12;n++){
  V.shop(p,r)
  const offset=lv>=3?2:3
  assert.equal(r.stock.length,lv>=3?7:10)
  assert.equal(r.stock.filter(x=>x.kind==='relic').length,offset)
  assert.equal(r.stock.slice(0,-2).filter(x=>x.kind==='card').length,offset)
  assert.equal(r.stock.slice(0,-2).filter(x=>x.kind==='pack').length,offset-1)
  assert(r.stock.slice(-2).every(x=>['pack','card'].includes(x.kind)))
  r.eyes=100
  assert(V.buy(p,offset));assert(V.sell(r,V.reserve(r).at(-1)))
  assert.equal(V.sell(r,V.reserve(r).at(-1)),lv<3)
  assert(!V.sell(r,V.reserve(r).at(-1)))
  assert(V.depart(r))
 }
 // 每站首笔交易锁定行动，切换页面或读档都不能清除。
 r.state='rest';r.hp=1;r.sales=0;r.rested=false;r.camp=''
 const rain=clone(p)
 assert(V.rest(r));assert.equal(r.hp,lv>=4?21:33)
 assert(!V.rest(r));assert(!V.sell(r,V.reserve(r).at(-1)));assert(!V.treasure(p));assert(!V.treasure(clone(p)))
 const seller=clone(rain)
 assert(!V.sell(seller.run,'fake'));assert(V.canCamp(seller.run))
 assert(V.sell(seller.run,V.reserve(seller.run).at(-1)))
 const s=clone(seller)
 assert(!V.rest(s.run));assert(!V.treasure(s));assert(V.sell(s.run,V.reserve(s.run).at(-1)))
 assert(!V.sell(s.run,V.reserve(s.run).at(-1)));assert.equal(s.run.sales,2)
 const thief=clone(rain)
 thief.run.eyes=V.treasureCost-1
 assert(!V.treasure(thief));assert(V.canCamp(thief.run));thief.run.eyes++
 assert(V.treasure(thief));assert.equal(thief.run.eyes,0)
 assert(!V.treasure(thief));assert(!V.rest(thief.run));assert(!V.sell(thief.run,thief.run.inventory.at(-1)))
 assert(!V.rest(clone(thief).run))
 assert(V.depart(r))
 r.equipped=[];r.floor=1
 for(const [enemy,type,hp] of [[-1,'normal',20],[0,'elite',25],[9,'boss',30],[18,'hidden',30]]){
  const g=clone(p);g.run.floor=enemy===18?4:1;g.run.hp=19
  assert(V.battle(g,type,enemy))
  const {truth:t,id}=g.run.battle
  assert.equal(P.hq(t,0).hp,19);assert.equal(P.hq(t,1).hp,hp)
  P.health(t,P.hq(t,1),7);assert.equal(P.hq(t,1).hp,hp)
  assert.equal(t.p[0].deck.length+t.p[0].hand.length,50)
  const mine=P.view(t,0)
  assert(P.act(t,0,{kind:'swap',ids:mine.p[0].hand.map(x=>x.id)}))
  const state=clone(g)
  assert(state.run&&state.run.battle)
  const me=t.p[0],bad=W.panic.id
  const count=me.deck.filter(k=>k===bad).length+me.hand.filter(i=>i.key===bad).length
  assert.equal(count,lv===5?3:0)
  assert.equal(t.log.filter(e=>e.kind==='panic').length,lv===5?1:0)
  if(lv===5){
   assert.equal(me.deck.length+me.hand.length,53)
   const event=t.log.find(e=>e.kind==='panic')
   assert.equal(event.n,2);assert(me.hand.some(c=>c.id===event.id&&c.key===bad))
   assert(!g.run.inventory.includes(bad));assert(!g.run.deck.ids.includes(bad))
   assert(!P.pool.includes(W.panic))
   assert.equal(W.panic.cost,3);assert.equal(W.panic.type,'指令')
   me.ap=me.cap=3
   const before=me.hand.length
   P.hq(t,0).immune=t.turn;t.journey.relics=['r11']
   assert(P.act(t,0,{kind:'play',id:event.id,targets:[]}))
   assert.equal(P.hq(t,0).hp,18);assert.equal(me.ap,0);assert.equal(me.hand.length,before)
   assert(!t.journey.uses.r11)
  }
  P.hq(t,0).hp=13
  assert(P.act(t,1,{kind:'concede'}));assert(V.resolveBattle(g,id));assert.equal(g.run.hp,13)
  if(type!=='hidden'){
   assert(V.claim(g));assert.equal(g.run.hp,13)
   assert(V.battle(g,'normal',-1));assert.equal(P.hq(g.run.battle.truth,0).hp,13)
  }
 }
 r.floor=3;r.key=20
 assert(V.battle(p,'boss',17))
 assert(P.act(r.battle.truth,1,{kind:'concede'}));assert(V.resolveBattle(p,r.battle.id))
 assert.equal(p.ascent,Math.min(5,lv+1));assert.equal(clone(p).ascent,p.ascent)
 assert(V.claim(p));assert(V.gate(p,false));assert.equal(p.wins,lv+1)
 assert.equal(p.last.coins,lv>=2?Math.floor(145*.75):145)
 assert.equal(p.last.xp,270)
 const old=clone(p)
 assert(V.begin(old,deck,'repeat',1,0));old.run.floor=3
 assert(V.battle(old,'boss',15));assert(P.act(old.run.battle.truth,1,{kind:'concede'}));assert(V.resolveBattle(old,old.run.battle.id))
 assert.equal(old.ascent,p.ascent)
}
console.log('difficulty 0–5, unlock progression, stock, trading, treasure, panic, HP after combat and floor changes OK')
let b=V.profile()
V.begin(b,deck,'lottery',9)
const sums=[0,0],r=b.run
for(let n=0;n<1000;n++){
 r.relics=[];r.equipped=[];r.inventory=deck.ids.slice()
 Object.assign(r,{state:'rest',camp:'',rested:false,sales:0,eyes:V.treasureCost})
 assert(V.treasure(b))
 if(r.reveal.keys){
  sums[0]++
  const keys=r.reveal.keys
  assert.equal(keys.length,5);assert.equal(new Set(keys.map(k=>P.cards[k].fi)).size,1)
  assert(keys.every(k=>deck.fs.includes(P.cards[k].fi)&&V.unlocked(b,P.cards[k])))
 }else{
  sums[1]++
  assert.equal(r.relics.length,1)
 }
 assert.equal(r.eyes,0);assert(!V.treasure(b))
}
assert(Math.abs(sums[0]-500)<60)
console.log('treasure: pack/trinket',sums)
for(const e of W.enemies){
 assert.equal(e.skills.length,e.tier==='elite'?1:2)
 if(e.tier==='elite')continue
 const p=V.profile()
 V.begin(p,deck,'traits',e.i+900)
 assert(V.battle(p,e.tier,e.root))
 const s=p.run.battle.truth
 assert(P.act(s,0,{kind:'swap',ids:[]}))
 if(e.phase===2){P.hq(s,1).hp=0;P.check(s)}
 const enemy=P.hq(s,1),skill=e.skills[1],unit=P.soldier(s,1,W.armies[e.i][0].id),target=P.soldier(s,0,W.lineup[0][0].id)
 s.p[1].back.push(unit);s.front.push(target)
 unit.hp=3;target.hp=30;s.p[1].round=1
 for(let i=0;i<skill.interval;i++)F.pulse(s,1,skill.event,unit)
 assert.equal(s.journey.count,0)
 assert(s.log.some(l=>l.msg.includes(e.hall+' · '+skill.name)),e.name+' '+skill.name)
 assert.equal(enemy.hp,30)
}
console.log('nine elite powers and two permanent abilities per boss phase OK')
