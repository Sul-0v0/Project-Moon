'use strict'
// 每张牌置于双边各有两名单位的合法目标场景中，验证战斗引擎可打出并结清事件。
// 衍生只放到测试手牌，同时单独确认构筑接口拒绝。
const assert=require('node:assert/strict'),{pm:P}=require('../build.cjs')
const cards=P.all.filter(c=>c.fi>=9&&c.fi<=13)
assert.equal(cards.length,5*95)
const fixture=P.build([9,10,11],1,[],P.rng(87))
function state(){
 const s=P.newGame([fixture,fixture],{seed:911,first:0})
 for(let p=0;p<2;p++)assert.ok(P.act(s,p,{kind:'swap',ids:[]}))
 for(let p=0;p<2;p++){
  s.p[p].hand=[];s.p[p].ap=s.p[p].cap=12
  for(let name of ['罪人小队','军人思维']){
   const u=P.soldier(s,p,P.origin[name].id)
   u.flags.A=1;u.trem=3;u.sink=1;u.hp--;u.born=-1
   s.p[p].back.push(u)
  }
 }
 return s
}
let tested=0,generated=0
for(const c of cards){
 const s=state(),tag=c.id+' '+c.name
 assert.ok(c.ref&&P.refs[c.refKey][0].startsWith('https://'),tag)
 if(c.rank===0){
  const fs=[c.fi,(c.fi+1)%14,(c.fi+2)%14]
  assert.ok(P.deckProblem({fs,ids:[c.id]}),tag)
  assert.ok(c.bornFrom.length>0,tag);generated++
 }else assert.equal(c.limit,4-c.rank,tag)
 const item=P.give(s,0,c.id), move=P.moves(s,0).find(m=>m.id===item.id)
 assert.ok(move,tag)
 const before=s.p[0].ap;assert.ok(P.act(s,0,move),tag)
 if(c.unit){
  const body=P.units(s,0).find(u=>u.key===c.id)
  assert.ok(body,tag);assert.ok(P.stats(s,body).fee>=0,tag)
 }
 assert.ok(s.p[0].ap>=0&&s.p[0].ap<=s.p[0].cap,tag)
 assert.equal(s.queue.length,0,tag)
 if(c.type==='反制'){
  assert.ok(item.armed,tag)
  const target=P.units(s,0)[0],attacker=P.units(s,1)[1]
  target.flags={};target.coop=[];target.hp=12
  attacker.buff=3;attacker.hp=12
  assert.ok(P.act(s,0,{kind:'end'}),tag)
  let when=c.abilities[0].when
  let m
  if(when==='P'||when==='C'){
   const extra=P.give(s,1,P.origin[when==='P'?'巢内居民':'罪人招募'].id)
   m=P.moves(s,1).find(x=>x.id===extra.id)
  }else if(when==='T')m=P.moves(s,1).find(x=>x.kind==='advance')
  else m=P.moves(s,1).find(x=>x.kind==='strike'&&x.id===attacker.id&&x.targets[0]===(when==='Y'?target.id:P.hq(s,0).id))
  assert.ok(m,tag);assert.ok(P.act(s,1,m),tag)
  assert.ok(s.log.some(x=>x.kind==='counter'&&x.key===c.id),tag)
 }
 assert.ok(!s.p[0].hand.some(i=>i.id===item.id),tag)
 assert.ok(before>=c.cost,tag);tested++
}
function deploy(s,name,id){
 let i=P.give(s,0,P.origin[name].id)
 let move=P.moves(s,0).find(m=>m.id===i.id&&(!id||m.targets[0]===id))
 assert.ok(move,name);assert.ok(P.act(s,0,move),name)
}
{
 const s=state(), enemy=P.units(s,1)
 deploy(s,'调律者')
 for(let u of enemy)assert.ok(u.muted&&u.hp<=P.cards[u.key].defense-2)
}
for(let cap of [5,6,12,24]){
 const s=state();s.p[0].ap=s.p[0].cap=cap
 deploy(s,'奇点专利')
 assert.equal(s.p[0].cap,Math.min(24,cap+1))
 assert.equal(s.p[0].ap,cap-4)
 assert.equal(s.p[0].hand.length,Number(cap>=6))
}
for(let bound of [false,true]){
 const s=state(),u=P.units(s,1)[0];u.hp=9
 if(bound)P.applyOp(s,0,{type:'指令'},null,u,{k:'B',n:1})
 deploy(s,'推奴人·制伏',u.id);assert.equal(u.hp,bound?6:8)
}
console.log('已打出 '+tested+' 张，禁止构筑的衍生 '+generated+' 张，调律者、奇点专利、推奴人·制伏专项通过。')
