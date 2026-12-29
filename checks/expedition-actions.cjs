'use strict'
// 所有专属牌各执行一次合法行动，反制再单独触发。验证卡面数值和战斗投影。
const {pm:P,read}=require('../build.cjs'),assert=require('node:assert/strict')
const {Voyage:V,WarCards:W,cards}=P
const p=V.profile(),deck={...P.build([0,2,3],1,[],P.rng(73)),name:'验收',uid:'print'}
V.begin(p,deck,'inspect',1324)
p.run.equipped=[]
V.battle(p,'normal',-1)
const t=p.run.battle.truth
assert(P.act(t,0,{kind:'swap',ids:[]}))
const counts={单位:0,指令:0,反制:0},keys=new Set()
let seen=0
for(const c of W.extra){
 const s=structuredClone(t),seat=c.foe>=0?1:0,me=s.p[seat]
 s.active=seat
 s.journey.enemy=c.foe;s.journey.phase=W.enemies[c.foe]?.phase||1
 s.journey.drops=s.journey.playerDrops=0
 s.journey.deployments=0
 s.p[0].round=s.p[1].round=3
 me.hand=[];me.cap=me.ap=23
 for(let j=0;j<2;j++){
  const other=P.soldier(s,j,'L-010')
  other.born=0
  s.p[j].back.push(other)
 }
 s.front.push(P.soldier(s,seat,'L-011'))
 const hand=P.give(s,seat,c.id)
 const a=P.moves(s,seat).find(m=>m.id===hand.id)
 assert(a,c.id+' '+c.desc)
 assert(P.act(s,seat,a),c.id)
 if(c.type==='反制'){
  assert.equal(me.reserved,c.cost)
  const attacker=P.units(s,1-seat)[0],target=P.units(s,seat)[0]
  for(const when of new Set(c.abilities.map(a=>a.when)))P.resolve(s,seat,c,when,null,{x:attacker,t:target})
  P.settle(s)
 }else{
  const u=P.units(s,seat).find(u=>u.key===c.id)
  if(c.unit&&u)for(const when of ['S','M','U','H','A','W','L','B','D'])P.trigger(s,u,when,{x:P.units(s,1-seat)[0]})
  P.settle(s)
 }
 assert(!s.queue.length)
 for(const obj of P.entities(s)){
  assert(Number.isFinite(obj.hp)&&Number.isFinite(P.stats(s,obj).atk))
 }
 for(let i of [0,1]){
  assert(!P.view(s,i).p[1-i].hand.length)
  assert(s.p[i].hand.every(h=>cards[h.key]))
  assert(Number.isFinite(s.p[i].cap)&&Number.isFinite(s.p[i].ap))
 }
 assert(!s.log.some(line=>/undefined|NaN/.test(line.msg)),c.name)
 counts[c.type]++
}
const {style}=Function('rng',read('game/art.js')+'\n'+read('game/table-effects.js')+'\nreturn CardFX')(P.rng)
const signatures=new Set(),families=new Set()
for(const c of [...P.all,...W.extra]){
 const desc=style(c)
 assert(desc.sound&&desc.theme&&desc.tint.startsWith('#'))
 if(c.rank===3){
  signatures.add([desc.theme,desc.spokes,desc.orbit,desc.angle,desc.tint,desc.pitch].join('/'))
  families.add(desc.theme)
 }
}
assert.equal(signatures.size,423)
assert(families.size>=10)
const ctx=new Proxy({},{get:()=>()=>ctx})
const document={createElement:()=>({getContext:()=>ctx,toDataURL:()=>true})}
const draw=Function('document','rng','factions','WarCards',read('game/art.js')+'\n'+read('game/symbols.js')+'\n'+read('game/illustrations.js')+'\nreturn c=>expeditionPrint(c,hash(c.id+c.name))')(document,P.rng,P.factions,W)
for(const c of [...W.extra,W.panic]){
 if(!keys.has(c.emblem+'|'+c.art)||c.rank===3){
  assert(draw(c),c.id);keys.add(c.emblem+'|'+c.art);seen++
 }
}
console.log('played all 2000 cards',counts,'| premium FX',signatures.size,'across',families.size,'families | sampled art compositions',seen)
