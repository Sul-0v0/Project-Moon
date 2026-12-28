'use strict'
// 三个会话通过真实 HTTP 操作。仅替换房间创建时的局面，行动合法性、战斗结算、视图和通信都由正式代码负责。
const {pm:P,read}=require('../build.cjs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const {start}=require('./net.cjs')
// 标签、防守方、攻击方、预付张数、动作、结算后血量（null 代表已离场）、治疗安瓿消耗张数
const cases=[
 ['受伤后抵平','L-002','L-003',1,'strike',3,1],
 ['同名单位中仅治疗第二个','L-002','L-003',1,'siblings',3,1],
 ['两张安瓿连续触发','L-002','L-003',2,'strike',5,2],
 ['重甲完全抵消','K-016','N-003',1,'strike',7,1],
 ['正好致死时急救','L-001','L-003',1,'strike',2,1],
 ['超杀一点时急救','L-001','N-073',1,'strike',1,1],
 ['超杀两点仍阵亡','L-001','B-031',1,'strike',null,1],
 ['两次急救可挽回超杀','L-001','B-031',2,'strike',2,2],
 ['总部被攻击','L-002','N-073',1,'hq',3,0],
 ['指令伤害不触发','K-016','N-073',1,'order',2,0],
 ['取消并退款','L-002','L-003',1,'cancel',1,0],
 ['免疫仍算受击','L-002','L-003',1,'immune',5,1],
 ['先撤退回手','L-002','L-003',1,'retreat',null,0]]
let test
const PM={...P,newGame(ds,opt){
 const s=P.newGame(ds,{first:0,seed:35})
 for(let p of [0,1])P.act(s,p,{kind:'swap',ids:[]})
 for(let p of [0,1]){const side=s.p[p];side.hand=[];side.ap=side.cap=12;let u=P.soldier(s,p,test[1+p]);u.born=-1;side.back.push(u)}
 if(test[4]==='siblings')s.p[0].back.push(P.soldier(s,0,test[1]))
 if(test[4]==='retreat')P.give(s,0,'W-003')
 for(let i=0;i<2;i++)P.give(s,0,'K-034')
 if(test[4]==='immune')P.give(s,0,'L-029')
 if(test[4]==='order')P.give(s,1,'W-072')
 return s
}}
const out={exports:{}}
vm.runInThisContext('(function(require,module,__dirname,PM){'+read('support/server.cjs')+'})')(require,out,process.cwd(),PM)
const {edition,makeServer}=out.exports,token=()=>crypto.randomBytes(24).toString('hex')
;(async()=>{
 const {close,url:base}=await start(undefined,makeServer())
 const url=base+'/pm'
 const failures=[]
 try{
 let calls=0
 async function request(body,retries=6){
  const res=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({edition,...body})})
  const data=await res.json()
  if(res.status===429&&retries>0){await new Promise(resolve=>setTimeout(resolve,125));return request(body,retries-1)}
  calls++
  if(!res.ok)throw Error(data.error)
  return data
 }
 for(test of cases){
  const [name,defId,atkId,count,kind,expectedHp,expectedUsed]=test
  try{
  const keys=['K-034','K-034',defId]
  if(kind==='siblings')keys.push(defId)
  if(kind==='retreat')keys.push('W-003')
  if(kind==='immune')keys.push('L-029')
  const deck=P.build([0,1,kind==='retreat'?4:7],0,keys,P.rng(4))
  const host=await request({op:'create',nick:'A',ticket:token(),deck}),code=host.code
  const guest=await request({op:'join',nick:'B',ticket:token(),code,deck:P.build([P.cards[atkId].fi,4,7],0,[atkId,...(kind==='order'?['W-072']:[])],P.rng(5))})
  const viewer=await request({op:'watch',ticket:token(),code})
  const read=(u)=>request({op:'state',code,token:u.token})
  let a=await read(host),b=await read(guest),o=await read(viewer)
  const victim=a.state.p[0].back.at(-1),attacker=b.state.p[1].back[1],item=(x,k)=>x.state.p[x.seat].hand.find(h=>h.key===k&&!h.armed)
  const move=(u,v,m)=>request({op:'move',code,token:u.token,version:v.state.version,seq:v.seq,move:m})
  if(kind==='immune'){
   a=await move(host,a,{kind:'play',id:item(a,'L-029').id,targets:[victim.id]});b=await read(guest);o=await read(viewer)
  }
  const pre=a.state.p[0].ap
  if(kind==='retreat')a=await move(host,a,{kind:'arm',id:item(a,'W-003').id})
  for(let n=0;n<count;n++)a=await move(host,a,{kind:'arm',id:item(a,'K-034').id})
  if(kind==='cancel')a=await move(host,a,{kind:'cancel',id:a.state.p[0].hand.find(h=>h.armed).id})
  assert.deepEqual(await read(guest),b);assert.deepEqual(await read(viewer),o)
  const spent=pre-a.state.p[0].ap
  assert.equal(spent,kind==='cancel'?0:kind==='retreat'?3:count,'预付费用与退款')
  a=await move(host,a,{kind:'end'});b=await read(guest)
  const target=kind==='hq'?a.state.p[0].back[0]:victim
  b=await move(guest,b,kind==='order'?{kind:'play',id:item(b,'W-072').id,targets:[victim.id]}:{kind:'strike',id:attacker.id,targets:[target.id]})
  a=await read(host);o=await read(viewer)
  const pick=x=>[x.state.p[0].back.map(u=>u.hp),x.state.log,x.state.p[0].nhand,x.state.version]
  assert.deepEqual(pick(a),pick(b));assert.deepEqual(pick(a),pick(o))
  const activations=a.state.log.filter(e=>e.kind==='counter'&&e.key==='K-034'),spentCards=activations.length
  const heals=a.state.log.filter(e=>e.kind==='heal')
  const hp=P.find(a.state,victim.id)?.hp??null
  assert.equal(P.hq(a.state,0).hp,kind==='hq'?17:20,'总部血量')
  assert.equal(hp,expectedHp,'受击后血量')
  assert.equal(spentCards,expectedUsed,'消耗张数')
  assert.deepEqual(activations.map(e=>e.id),Array(spentCards).fill(victim.id),'反制事件应指向受击者')
  assert.deepEqual(heals.map(e=>e.id),Array(spentCards).fill(victim.id),'治疗事件应指向受击者')
  if(kind==='siblings')assert.equal(a.state.p[0].back[1].hp,3,'同名的其他单位不受影响')
  const injury=a.state.log.find(e=>e.kind==='hurt'&&e.id===victim.id)
  let before=injury?.hp??victim.hp
  for(const [n,tick] of heals.entries()){
   assert.equal(tick.via,'K-034')
   assert.equal(tick.n,2)
   assert.equal(tick.hp,before+2,'治疗事件应包含此段完成后的真实血量')
   assert.ok(tick.no>activations[n].no)
   before=tick.hp
  }
  const deaths=a.state.log.filter(e=>e.kind==='death'&&e.id===victim.id)
  assert.equal(deaths.length,expectedHp===null&&kind!=='retreat'?1:0,'阵亡判定')
  if(deaths.length)assert.ok(heals.at(-1).no<deaths[0].no,'治疗须早于阵亡判定')
  if(kind==='retreat')assert.ok(a.state.p[0].hand.some(h=>h.key===defId),'应正常回手')
  const left=a.state.p[0].hand.filter(h=>h.key==='K-034')
  assert.equal(left.length,2-spentCards)
  b=await move(guest,b,{kind:'end'});let end=await read(host)
  assert.equal(end.state.p[0].hand.filter(h=>h.armed).length,0)
  console.log('PASS',name,'血量',victim.hp,'→',hp??'离场','消耗',spentCards)
  }catch(e){failures.push(name+' '+e.message);console.error('FAIL',name,e.message.slice(0,160))}
 }
 assert.deepEqual(failures,[])
 console.log('PASS',cases.length,'scenarios',calls,'HTTP calls, player and spectator views match')
 }finally{await close()}
})().catch(e=>{console.error(e.stack?.slice(0,700));process.exitCode=1})
