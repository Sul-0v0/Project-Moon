'use strict'
// V1.1 第九、十节。每个场景只取正式牌，直接布置所需的中盘局面。
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {pm:P}=require('../build.cjs')
const {cards,act,moves,units,hq,view}=P
function deck(keys){
 const fs=[...new Set(keys.map(k=>cards[k].fi).concat([0,1,2]))].slice(0,3)
 const d=P.build(fs,0,keys,P.rng(2026))
 assert.equal(P.validate(d),'')
 return d
}
function match(a,b){
 const s=P.newGame([deck(a),deck(b)],{seed:56,first:0})
 for(const i of [0,1])assert.ok(act(s,i,{kind:'swap',ids:[]}))
 for(const side of s.p){side.hand=[];side.cap=side.ap=12}
 s.log=[]
 return s
}
function place(s,p,id){
 const unit=P.soldier(s,p,id)
 unit.born=-1
 s.p[p].back.push(unit)
 return unit
}
function commit(s,a){
 assert.ok(a,'未找到合法动作')
 assert.ok(act(s,s.active,a),JSON.stringify(a))
}
function use(s,id,target){
 const p=s.active,h=P.give(s,p,id)
 commit(s,moves(s,p).find(m=>m.id===h.id&&m.kind==='play'&&m.targets.length===(target?1:0)&&(!target||m.targets[0]===target.id)))
}
function arm(s,id){
 const i=P.give(s,s.active,id)
 commit(s,{kind:'arm',id:i.id})
 return i
}
function count(s,p,id){return s.p[p].hand.filter(i=>i.key===id).length}
const counters=s=>s.log.filter(e=>e.kind==='counter').map(e=>e.key)
const fire=(s,u,v)=>commit(s,{kind:'strike',id:u.id,targets:[v.id]})
const end=s=>commit(s,{kind:'end'})

for(const [order,hits,returns] of [['W-072',1,0],['W-011',1,1],['K-028',2,0]]){
 test('召来时间受到「'+cards[order].name+'」伤害，每段实际失血各给一张怀表',()=>{
  const s=match([order],['T-023']),target=place(s,1,'T-023')
  use(s,order,target)
  assert.equal(count(s,1,'T-023'),returns,'撤退应当回到手牌')
  assert.equal(count(s,1,'T-005'),hits,'失血触发不能因撤退或随后的致死伤害丢失')
  assert.equal(s.log.filter(e=>e.kind==='death').length,order==='K-028'?1:0)
 })
}
test('狂焰被致死伤害击中，受伤与亡语各一次',()=>{
 const s=match(['W-072','N-073'],['N-028'])
 const ally=place(s,0,'N-073'),enemy=place(s,1,'N-028')
 use(s,'W-072',enemy)
 assert.equal(P.find(s,enemy.id),undefined)
 assert.equal(count(s,1,'N-024'),1)
 assert.equal(ally.hp,cards['N-073'].defense-1)
})
test('先抑制后造成伤害，狂焰不再触发受伤或亡语',()=>{
 const s=match(['N-072','N-073'],['N-028'])
 const ally=place(s,0,'N-073'),enemy=place(s,1,'N-028')
 use(s,'N-072',enemy)
 assert.equal(P.find(s,enemy.id),undefined)
 assert.equal(ally.hp,cards['N-073'].defense)
 assert.equal(count(s,1,'N-024'),0)
})
test('受到伤害时的协力包含不同友方协力能力',()=>{
 const s=match(['W-072'],['K-016','L-002'])
 const guard=place(s,1,'K-016'),other=place(s,1,'L-002')
 use(s,'W-072',guard)
 assert.equal(guard.hp,2,'普通技能不被重甲抵消')
 assert.equal(other.flags.R,1)
})
for(const [first,last] of [['LM-050','W-069'],['W-069','LM-050']]){
 test('总部受击且失血，最后一个空位优先留给「'+cards[first].name+'」',()=>{
  const s=match([first,last,...Array(3).fill('N-073')],['N-073'])
  const attacker=place(s,1,'N-073')
  for(let n=0;n<3;n++)place(s,0,'N-073')
  arm(s,first);arm(s,last);end(s)
  fire(s,attacker,hq(s,0))
  assert.equal(counters(s)[0],first)
  assert.equal(units(s,0).at(-1).key,cards[first].tokenId)
  assert.equal(units(s,0).length,4)
 })
}
for(const [first,last] of [['W-033','WH-067'],['WH-067','W-033']]){
 test('同一次攻击先触发「'+cards[first].name+'」，再按当前合法目标判定后续反制',()=>{
  const s=match([first,last],['N-073']),attacker=place(s,1,'N-073')
  arm(s,first);arm(s,last);end(s)
  const before=count(s,1,'N-073')
  fire(s,attacker,hq(s,0))
  assert.equal(counters(s)[0],first)
  assert.equal(P.find(s,attacker.id),undefined)
  assert.equal(count(s,1,'N-073')-before,first==='W-033'?1:0)
  assert.equal(count(s,0,'W-033'),first==='W-033'?0:1)
  assert.equal(count(s,0,'WH-066'),1)
 })
}
test('免疫总部受到攻击但未失血，只激活受击反制',()=>{
 const s=match(['L-038','W-069','LM-050'],['N-073']),attacker=place(s,1,'N-073')
 use(s,'L-038',hq(s,0))
 const waiting=arm(s,'W-069');arm(s,'LM-050');end(s)
 fire(s,attacker,hq(s,0))
 assert.equal(hq(s,0).hp,20)
 assert.deepEqual(counters(s),['LM-050'])
 assert.ok(s.p[0].hand.includes(waiting)&&waiting.armed>0)
})
test('总部仅受到指令伤害，不视为攻击',()=>{
 const s=match(['W-069','LM-050'],['LIB-010'])
 const waiting=arm(s,'LM-050');arm(s,'W-069');end(s)
 use(s,'LIB-010',hq(s,0))
 assert.equal(hq(s,0).hp,18)
 assert.deepEqual(counters(s),['W-069'])
 assert.ok(s.p[0].hand.includes(waiting)&&waiting.armed>0)
})
for(const id of ['T-047','LCB-038']){
 test('「'+cards[id].name+'」打掉总部血量后被中空次元回手，仍应取得衍生牌',()=>{
  const s=match(['W-033'],[id]),attacker=place(s,1,id)
  arm(s,'W-033');end(s)
  const token=cards[id].tokenId
  const before=count(s,1,token),inHand=count(s,1,id)
  fire(s,attacker,hq(s,0))
  assert.equal(hq(s,0).hp,20-cards[id].attack)
  assert.deepEqual(counters(s),['W-033'])
  assert.equal(P.find(s,attacker.id),undefined)
  assert.equal(count(s,1,id),inHand+1)
  assert.equal(count(s,1,token),before+1,'总部损失血量时已获得独立效果')
 })
}
test('总部免疫时攻击者仍被中空次元回手，但没有失血奖励',()=>{
 const s=match(['W-033','L-038'],['T-047']),attacker=place(s,1,'T-047')
 use(s,'L-038',hq(s,0));arm(s,'W-033');end(s)
 fire(s,attacker,hq(s,0))
 assert.equal(hq(s,0).hp,20)
 assert.deepEqual(counters(s),['W-033'])
 assert.equal(P.find(s,attacker.id),undefined)
 assert.equal(count(s,1,'T-005'),0)
})
test('预付后补点、继续公开花费及取消退款均不泄露隐藏状态',()=>{
 const prepare=()=>{
  const s=match(['L-025','T-014','W-072'],['T-023'])
  const target=place(s,1,'T-023')
  const secret=P.give(s,0,'L-025')
  return {s,target,secret}
 }
 const a=prepare(),b=prepare(),me=a.s.p[0]
 const equalPublic=()=>{for(const viewer of [1,-1])assert.deepEqual(view(a.s,viewer),view(b.s,viewer))}
 commit(a.s,{kind:'arm',id:a.secret.id})
 equalPublic()
 for(const t of [a,b])use(t.s,'T-014')
 equalPublic()
 assert.deepEqual([me.ap,me.reserved],[11,1])
 for(const t of [a,b])use(t.s,'W-072',t.target)
 equalPublic()
 assert.deepEqual([me.ap,me.reserved],[9,1])
 commit(a.s,{kind:'cancel',id:a.secret.id})
 equalPublic()
 assert.deepEqual([me.ap,me.reserved],[10,0])
 assert.deepEqual(view(a.s,0),view(b.s,0))
})
