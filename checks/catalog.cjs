'use strict'
const fs=require('fs'),assert=require('node:assert/strict')
const {pm:P,imageBank}=require('../build.cjs')
const by={},r=P.rng(907)
const decks=P.factions.map((f,i)=>P.build([i,(i+1)%14,(i+2)%14],i%3,[],r))
function setup(c){
 const s=P.newGame([decks[c.fi],decks[3]],{first:0,seed:23})
 for(const k of [0,1])assert.ok(P.act(s,k,{kind:'swap',ids:[]}))
 for(let p=0;p<2;p++){
  const side=s.p[p];side.hand=[];side.cap=20;side.ap=16
  for(let n=0;n<3;n++){
   let u=P.soldier(s,p,P.origin[n===0?'情报部员工':'控制部文职'].id)
   u.born=-1;u.hp=12;side.back.push(u)
  }
 }
 s.log=[];s.p[0].back[1].coop.push({k:'G',n:1})
 return s
}
function check(s,tag){
 for(const m of s.p){
  assert.ok(m.ap>=0&&m.cap<=24&&m.ap<=m.cap&&m.hand.length<=9&&m.back.length<=5,tag)
  assert.equal(m.back.filter(e=>e.hq).length,1,tag)
  for(const i of m.hand)assert.ok(P.cards[i.key],tag)
 }
 for(const u of P.units(s)){
  const a=P.stats(s,u)
  assert.ok(Number.isInteger(u.hp)&&u.hp>0&&a.atk>=0&&a.fee>=0&&a.armor<=3&&u.sink<=3&&u.trem<=9&&u.burst<=3,tag)
 }
 assert.equal(s.queue.length,0,tag)
}
function play(s,move,tag){
 assert.ok(move,tag+' 没有合法动作')
 assert.ok(P.act(s,s.active,move),tag+' 不能执行 '+JSON.stringify(move));check(s,tag)
}
const end={kind:'end'}
function run(c){
 const s=setup(c),item=P.give(s,0,c.id),tag=c.id+' '+c.name,pre=s.p[0].ap
 const choices=P.moves(s,0).filter(m=>m.id===item.id)
 assert.ok(choices.length,tag)
 if(c.type==='反制'){
  let other=P.view(s,1),spec=P.view(s,-1)
  const arm={kind:'arm',id:item.id},cancel={kind:'cancel',id:item.id}
  play(s,arm,tag);assert.equal(s.p[0].ap,pre-c.cost,tag)
  assert.deepEqual(P.view(s,1),other,tag);assert.deepEqual(P.view(s,-1),spec,tag)
  play(s,cancel,tag);assert.equal(s.p[0].ap,pre,tag);play(s,arm,tag);play(s,end,tag)
  const w=c.abilities[0].when,u=s.p[1].back[1]
  let a
  if(w==='C'||w==='P'){
   const obj=P.give(s,1,P.origin[w==='C'?'能源配额':'控制部文职'].id)
   a=P.moves(s,1).find(x=>x.id===obj.id)
  }else if(w==='T')a={kind:'advance',id:u.id,at:0}
  else a={kind:'strike',id:u.id,targets:[w==='Y'?s.p[0].back[2].id:P.hq(s,0).id]}
  play(s,a,tag)
  assert.ok(!s.p[0].hand.includes(item)&&s.log.some(e=>e.kind==='counter'&&e.key===c.id),tag+' 未触发 '+w)
  by[w]=(by[w]||0)+1
 }else{
  for(const a of choices){
   assert.equal(a.targets.length,c.picks.length,tag)
   assert.equal(new Set(a.targets).size,a.targets.length,tag)
   for(let i=0;i<a.targets.length;i++){
    let t=P.find(s,a.targets[i]),mode=c.picks[i]
    if('eiou'.includes(mode))assert.ok(!t.hq,tag)
    if('iol'.includes(mode))assert.equal(t.p,0,tag)
    if('ej'.includes(mode))assert.equal(t.p,1,tag)
   }
  }
  const one=choices[0]
  if(one.targets.length){
   const before=JSON.stringify(s)
   const bad=one.targets.map((v,i)=>i?one.targets[0]:one.targets.length>1?v:8233922)
   assert.ok(!P.act(s,0,{...one,targets:bad}),tag)
   assert.equal(JSON.stringify(s),before,tag)
  }
  play(s,one,tag)
  assert.ok(!s.p[0].hand.some(i=>i.id===item.id),tag)
  const evt=s.log.find(e=>e.kind===(c.unit?'deploy':'order')&&e.key===c.id)
  assert.equal(evt?.n,c.cost,tag+' 费用记录')
  if(c.unit){
   let u=P.find(s,evt.id)
   if(u){
    if(!P.stats(s,u).flags.Q)assert.ok(!P.moves(s).some(m=>m.id===u.id),tag)
    play(s,end,tag);play(s,end,tag)
    if(P.find(s,u.id)){
     let m=P.moves(s).find(a=>a.id===u.id&&a.kind==='advance')
     if(m)play(s,m,tag)
     if(P.find(s,u.id)){
      play(s,end,tag);play(s,end,tag)
      let hit=P.moves(s).find(a=>a.id===u.id&&a.kind==='strike')
      if(hit)play(s,hit,tag)
      if(P.find(s,u.id)){
       P.applyOp(s,1,{type:'单位'},null,u,{k:'Z',n:1});P.settle(s);check(s,tag)
      }
     }
    }
   }
  }
 }
}
const bank=imageBank()
const print=process.argv.includes('--require-art')
let checked=0
for(const c of P.all){
 assert.ok(c.ref&&P.refs[c.refKey][0].startsWith('https://'))
 assert.ok(!c.name.includes('测试')&&!/undefined|NaN/.test(c.desc))
 if(print)assert.ok(bank[c.id]?.startsWith('UklGR'),c.id+' 插画未内嵌')
 assert.equal(c.limit,c.rank?4-c.rank:0)
 if(!c.rank){
  assert.ok(c.bornFrom?.some(id=>P.cards[id].tokenId===c.id),c.name)
  assert.ok(P.deckProblem({fs:decks[c.fi].fs,ids:[c.id]}))
 }
 if(c.tokenId)assert.ok([...c.abilities,...c.coop].some(a=>a.mode==='d'&&a.steps.some(o=>'TS'.includes(o.k))),c.name+' 衍生卡没有对应动作')
 run(c);checked++
}
const result={checked,units:P.all.filter(c=>c.unit).length,orders:P.all.filter(c=>c.type==='指令').length,counters:Object.values(by).reduce((t,n)=>t+n,0),counterTypes:by,derived:P.all.filter(c=>!c.rank).length,skills:P.keys.length,multipleTargets:P.all.filter(c=>c.picks.length>1).length,art:Object.keys(bank).length}
console.log(JSON.stringify(result));fs.writeFileSync('checks/coverage.json',JSON.stringify(result,null,2))
