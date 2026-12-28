'use strict'
// 对照正式动作，而不是只比较卡牌名、费用或效果文案。忽略数字、兵种及分句排列。
const assert=require('node:assert/strict'),{pm:P,imageBank}=require('../build.cjs')
function signature(c){
 // 相同的固定对象拆成多句仍是同一套效果。用户点选或随机选取两次有独立意义。
 const code=a=>{
  if(!a.when)return [a.k]
  const actions=a.steps.map(op=>op.k+op.cond).sort()
  return 'eiujlaoryzq'.includes(a.mode)?[a.when+a.mode+'{'+actions.join('|')+'}']:actions.map(op=>a.when+a.mode+'{'+op+'}')
 }
 return [Object.keys(c.flags).sort(),c.aura?'Y':'',c.token||'',c.coop.flatMap(code).sort(),c.abilities.flatMap(code).sort()].join(';')
}
const added=P.all.filter(c=>Number(c.id.split('-').at(-1))>80)
assert.equal(P.factions.length,14);assert.equal(added.length,210)
assert.deepEqual(P.all.filter(c=>c.isNew).map(c=>c.id),added.map(c=>c.id))
assert.equal(P.all.length,1330);assert.equal(P.pool.length,1274);assert.equal(P.keys.length,16)
for(const f of P.factions){
 const chosen=added.filter(c=>c.fi===f.idx)
 assert.equal(P.all.filter(c=>c.fi===f.idx).length,95)
 assert.equal(chosen.length,15)
 for(const style of f.ways)assert.equal(chosen.filter(c=>c.way===style).length,5,f.name+' '+style)
 assert(chosen.every(c=>c.rank&&c.ref&&P.refs[c.refKey]&&c.way))
 const deck=P.build([f.idx,(f.idx+1)%14,(f.idx+2)%14],0,chosen.map(c=>c.id),P.rng(4054+f.idx))
 assert.equal(P.validate(deck),'');assert(chosen.every(a=>deck.ids.includes(a.id)))
}
for(const key of [c=>c.desc.trim(),signature]){
 const list=Object.values(Object.groupBy(P.all,key)).filter(g=>g.length>1)
 assert.deepEqual(list.map(g=>g.map(c=>c.id+': '+c.desc)),[],'技能重复')
}
for(const c of P.all){
 assert(c.desc.trim(),c.id+' 牌面无效')
 assert(!(c.role==='歼灭'&&c.flags.J),c.id+' 歼灭自带无视守护')
 for(const a of [...c.coop,...c.abilities].filter(a=>a.when)){
  assert(!(a.when==='M'&&a.mode==='w'),c.id+' 进入前线时敌方不可能占据前线')
  assert(!(a.when==='D'&&a.mode==='s'),c.id+' 亡语无法对自身生效')
  for(const op of a.steps)if(a.mode==='d')assert(!op.cond||'fchml'.includes(op.cond),c.id+' 无目标条件 '+op.cond)
 }
}
const team=P.build([0,1,2],0,[],P.rng(239))
function setup(id){
 const s=P.newGame([team,team],{first:0,seed:882})
 for(let p=0;p<2;p++)assert(P.act(s,p,{kind:'swap',ids:[]}))
 s.p[0].ap=s.p[0].cap=12;s.p[0].hand=[]
 let item=P.give(s,0,id)
 function run(){
  const a=P.moves(s,0).find(m=>m.id===item.id)
  assert(a&&P.act(s,0,a),id+' 未成功出牌')
 }
 return {s,run}
}
for(const id of ['R-058','V-048']){
 const {s,run}=setup(id)
 const live=[0,2,3].map(armor=>{
  const u=P.soldier(s,1,'L-002')
  u.hp=3;u.flags.A=armor;s.p[1].back.push(u)
  return u
 })
 run()
 assert.deepEqual(live.map(u=>[u.hp,u.burst]),id==='R-058'?[[0,0],[2,1],[3,1]]:[[-1,0],[3,0],[3,0]])
}
for(const id of ['N-088','WH-011']){
 const {s}=setup('L-001'),u=P.soldier(s,0,'L-002')
 u.born=0;s.p[0].back.push(u)
 P.give(s,1,id).armed=1
 assert(P.act(s,0,{kind:'advance',id:u.id,at:0}))
 assert(P.stats(s,u).bound)
 assert.deepEqual([u.buff,u.sink],id==='N-088'?[-1,0]:[0,2])
}
for(const id of ['T-046','R-076']){
 const {s,run}=setup(id);run()
 assert(P.cards[id].effect.includes('2 张'));assert.deepEqual(s.p[0].hand.map(x=>x.key),[P.cards[id].tokenId,P.cards[id].tokenId])
}
for(const id of ['WH-063','B-094']){
 for(const count of [0,3,4]){
  const {s,run}=setup(id)
  for(let i=0;i<count;i++)s.p[0].back.push(P.soldier(s,0,'L-002'))
  run()
  assert.equal(P.units(s,0).filter(x=>x.key===P.cards[id].tokenId).length,Math.min(4-count,2))
  assert(P.cards[id].desc.includes('2 个'))
 }
}
for(const amount of [0,1,2]){
 const {s,run}=setup('V-006'),victim=P.soldier(s,1,'K-016')
 victim.hp=8;victim.flags.A=amount;s.p[1].back.push(victim)
 run()
 assert.equal(victim.hp,[4,7,8][amount])
 assert.equal(s.log.filter(a=>a.id===victim.id&&['hurt','block'].includes(a.kind)).length,3)
}
for(const id of ['K-034','W-044','B-024']){
 const {s}=setup('L-001'),att=P.soldier(s,0,'L-002'),target=P.soldier(s,1,'K-015')
 att.hp=5;att.born=0;s.front.push(att);s.p[1].back.push(target);target.hp=4
 P.give(s,1,id).armed=1
 assert(P.act(s,0,{kind:'strike',id:att.id,targets:[target.id]}))
 assert.equal(s.log.filter(a=>a.kind==='counter'&&a.key===id).length,1)
 if(id==='K-034')assert.equal(target.hp,4)
 if(id==='W-044'){assert(!P.find(s,target.id));assert.equal(att.sink,1);assert(s.p[1].hand.some(i=>i.key===target.key))}
 if(id==='B-024'){assert.equal(target.hp,2);assert.equal(P.stats(s,target).armor,1);assert.equal(P.stats(s,att).atk,1)}
}
if(process.argv.includes('--art')){
 const bank=imageBank(),urls=P.all.map(c=>bank[c.id]);assert.equal(new Set(urls).size,1330)
 for(let url of urls){
  let b=Buffer.from(url,'base64');assert.equal(b.toString('ascii',8,12),'WEBP')
  const extended=b.toString('ascii',12,16)==='VP8X'
  const w=extended?b.readUIntLE(24,3)+1:b.readUInt16LE(26)&16383
  const h=extended?b.readUIntLE(27,3)+1:b.readUInt16LE(28)&16383
  assert.deepEqual([w,h],[256,256])
 }
}
console.log('PASS 14×95, 210 added in 42 styles, no repeated descriptions or action templates, independent hits and counters, summon limits.')
