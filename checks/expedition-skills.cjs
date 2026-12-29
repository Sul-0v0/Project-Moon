'use strict'
// 调整强敌后的行为回归。直接检查触发条件、公开描述和第二阶段状态。
const assert=require('node:assert/strict')
const {pm:P}=require('../build.cjs')
const {WarCards:W,ExpeditionFight:F,Voyage:V}=P
function encounter(id,level=5){
 const e=W.enemyById[id],p=V.profile({wins:5,ascent:5}),deck=P.build([7,11,5],1,[],P.rng(2317))
 assert(V.begin(p,deck,'fixtures',510+e.root,level))
 const r=p.run;r.equipped=[];r.floor=e.floor
 if(e.floor===4)r.key=e.root
 r.map=V.mapFor(r)
 assert(V.battle(p,e.tier,e.root))
 const s=r.battle.truth
 s.first=0
 const before=s.p.map(u=>u.cap)
 assert(P.act(s,0,{kind:'swap',ids:[]}))
 const base=P.hq(s,1)
 const ally=()=>{let u=P.soldier(s,1,W.armies[s.journey.enemy][0].id);s.p[1].back.push(u);return u}
 const target=()=>{let u=P.soldier(s,0,W.lineup[1][0].id);s.front.push(u);u.hp=20;u.flags={};return u}
 const act=(event,u)=>F.pulse(s,1,event,u)
 return {p,s,base,ally,target,act,before}
}
for(const e of W.enemies){
 assert(/^https:\/\/(libraryofruina|lobotomycorporation|limbuscompany)\.wiki\.gg\/wiki\//.test(e.wiki[0]))
 const {s,base,before}=encounter(e.id)
 assert.equal(before[0]-before[1],e.floor===1?2:0)
 const skills=structuredClone(s.journey)
 P.suppress(s,base)
 assert.deepEqual(s.journey,skills);assert(!base.muted)
 assert.equal(base.hp,e.tier==='elite'?25:30)
}
{
 const {s,act,base,target}=encounter('kromer'),u=target()
 act('order')
 assert(!u.muted)
 P.suppress(s,base)
 act('order')
 assert(u.muted)
 assert.equal(s.journey.charge,2)
}
{
 const {s,act,base,ally}=encounter('dong')
 base.hp=20;s.p[1].round=1
 ally();act('turn');assert.equal(base.hp,20)
 ally();ally();ally();act('turn');assert.equal(base.hp,21)
}
{
 const {s,act,ally}=encounter('hunt')
 const n=s.p[1].hand.length
 act('death');act('death');assert.equal(s.p[1].hand.length,n)
 act('death');assert.equal(s.p[1].hand.length,n+1)
 const u=ally();u.flags={};act('deploy',u)
 assert(u.flags.Q);assert.equal(s.journey.quick,false)
}
{
 const {s,act,ally}=encounter('valen')
 const u=ally();u.flags={}
 act('move',u);act('move',u);assert.equal(u.buff,1);assert(!u.flags.A)
 const n=s.p[1].hand.length
 act('order');act('order');assert.equal(s.p[1].hand.length,n)
 act('order');assert.equal(s.p[1].hand.length,n+1)
}
{
 const {s,base,act}=encounter('bird')
 P.hit(s,base,6,false,null);assert.equal(base.hp,25);assert.equal(s.journey.eggs,2)
 act('death');assert.equal(s.journey.eggs,1)
 P.hit(s,base,1,false,null);assert.equal(base.hp,25)
 P.hit(s,base,1,false,null);assert.equal(base.hp,24)
}
{
 const {s,act,target}=encounter('priest')
 const a=target(),b=target()
 act('turn');act('turn');assert.equal(a.hp,20)
 act('turn');assert.deepEqual([a.hp,b.hp],[19,19]);assert.equal(s.journey.charge,0)
}
for(const id of ['librarian','ensemble','silence','head']){
 for(const seat of [0,1]){
  const {p,s,base,ally,target}=encounter(id)
  const old=s.journey.enemy,me=s.p[0],foe=s.p[1]
  const mine=target(),other=ally()
  foe.hand[0].armed=7;foe.reserved=2;foe.fatigue=4
  P.hq(s,0).hp=8
  s.active=seat;s.turn=6;s.journey.count=1
  const saved=structuredClone(me)
  base.hp=-8
  P.check(s)
  assert.equal(base.hp,30);assert.equal(base.baseHp,30);assert.equal(s.journey.phase,2)
  assert.equal(s.journey.enemy,old+4);assert.equal(s.journey.count,0)
  assert.equal(foe.hand.length,5);assert.equal(foe.deck.length,45)
  assert.equal(foe.fatigue,0);assert.equal(foe.reserved,0)
  assert(!foe.hand.some(i=>i.armed))
  assert(!P.find(s,other.id));assert(P.find(s,mine.id))
  assert.equal(s.log.filter(e=>e.kind==='panic').length,1)
  assert.equal(s.log.filter(e=>e.kind==='phase').length,1)
  assert.deepEqual(me,saved)
  assert.equal(P.hq(s,0).hp,8)
  assert.deepEqual(new Set(foe.hand.map(i=>i.key).concat(foe.deck)),new Set(W.armies[old+4].map(c=>c.id)))
  P.suppress(s,base)
  P.hit(s,base,1,false,null);assert.equal(base.hp,seat?29:30)
  const restored=V.profile(JSON.parse(JSON.stringify(p))).run.battle.truth
  assert.equal(restored.journey.phase,2)
  assert.equal(P.hq(restored,1).hp,base.hp)
  assert.equal(P.hq(restored,0).hp,8)
  P.hq(restored,1).hp=0;P.check(restored)
  assert.equal(restored.phase,'over');assert.equal(restored.winner,0)
 }
}
console.log('HQ suppression guards, early support, toned-down skills and all 8 hidden transitions with panic OK')
