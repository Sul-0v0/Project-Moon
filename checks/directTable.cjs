'use strict'
// 无公网连接。使用内存信令和三个独立的 Edge 上下文，保留浏览器原生 WebRTC。
const path=require('node:path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {setTimeout:wait}=require('node:timers/promises')
const {chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright'))
const {createBroker,edgeArgs}=require('./peerFixture.cjs')
const {nonce,edition,legalDeck}=require('./net.cjs'),{core,read}=require('../build.cjs')
const build=read('build.cjs')
const client=Function('read',build.slice(build.indexOf('function clientScript('),build.indexOf('function compile('))+'\nreturn clientScript("direct")')(read)
const content=core+'\n(()=>{"use strict";\n'+client+'\nwindow.DirectTable=DirectTable\n})();'
const pageURL=pathToFileURL(path.join(__dirname,'../game/shell.html')).href
async function test(){
 const broker=createBroker(),errors=[],pages=[]
 const br=await chromium.launch({channel:'msedge',headless:true,args:edgeArgs})
 async function install(page){
  await page.addScriptTag({content})
  await page.evaluate(edition=>{
   window.edition=edition
   window.messages=[]
   window.wire={size:0,parts:0,count:0,secret:false}
   const original=RTCDataChannel.prototype.send
   RTCDataChannel.prototype.send=function(data){
    if(typeof data==='string'){
     wire.size=Math.max(wire.size,new TextEncoder().encode(data).length)
     wire.count++
     if(window.secret&&data.includes(window.secret))wire.secret=true
     if(data.startsWith('['))wire.parts=Math.max(wire.parts,JSON.parse(data)[2])
    }
    window.lastChannel=this
    return original.call(this,data)
   }
  },edition)
 }
 async function page(){
  const ctx=await br.newContext({serviceWorkers:'block'})
  await broker.install(ctx)
  const p=await ctx.newPage()
  pages.push(p)
  p.setDefaultTimeout(10000)
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(pageURL)
  await install(p)
  return p
 }
 async function open(p,secret,host=false,resume=false){
  await p.evaluate(({friendCode,host,resume})=>{
   window.secret=friendCode
   window.table=DirectTable.open({edition,friendCode,host,resume,onStatus:msg=>messages.push(msg)})
  },{friendCode:secret,host,resume})
 }
 async function ask(p,data,status=200,ms=8500){
  const result=await p.evaluate(async({data,ms})=>{
   try{return {status:200,data:await table.ask({edition,...data},null,ms)}}
   catch(e){return {status:e.status||0,code:e.code,error:e.message}}
  },{data,ms})
  assert.equal(result.status,status,data.op+' '+(result.error||''))
  return status===200?result.data:result
 }
 const enter=(op,extra={})=>({op,nick:'测试玩家',deck:legalDeck(),ticket:nonce(),...extra})
 try{
  const [h,g,w]=await Promise.all([page(),page(),page()])
  const secret=await h.evaluate(()=>{
   const examples=new Set()
   for(let i=0;i<1000;i++){
    const code=DirectTable.generate()
    if(!/^PM-([A-Z2-9]{5}-){3}[A-Z2-9]{5}$/.test(code)||DirectTable.parse(code.toLowerCase())!==code||
     DirectTable.parse(code.replaceAll('-',''))!==code)throw Error('邀请码转码错误')
    examples.add(code)
   }
   if(examples.size!==1000||DirectTable.parse('PM-123')||DirectTable.parse(null))throw Error('邀请码无效')
   return [...examples][0]
  })
  await open(h,secret,true)
  const create=enter('create'),owner=await ask(h,create),code=owner.code
  assert.equal(owner.seat,0);assert.equal(owner.invite,secret)
  assert.equal((await ask(h,create)).token,owner.token)
  await ask(h,enter('create'),409)
  assert.equal(broker.size,1)
  const hostId=broker.ids()[0]
  assert.ok(!hostId.toUpperCase().includes(secret))
  await Promise.all([open(g,secret.toLowerCase()),open(w,secret)])
  // 已知信令 ID 也不能跳过通道验证。额外的临时端点同样由内存信令接管。
  const denied=await w.evaluate(id=>new Promise((resolve,reject)=>{
   const visitor=new Peer('test-without-invite',{secure:true,debug:0}),seen=[]
   const timer=setTimeout(()=>{visitor.destroy();reject(Error('未回收无效通道'))},3500)
   visitor.on('open',()=>{
    const conn=visitor.connect(id,{serialization:'raw',reliable:true})
    conn.on('error',reject)
    conn.on('data',raw=>{
     const msg=JSON.parse(raw)
     seen.push(Object.keys(msg))
     conn.send(JSON.stringify({client:'a'.repeat(48),proof:'0'.repeat(64)}))
    })
    conn.on('close',()=>{clearTimeout(timer);visitor.destroy();resolve(seen)})
   })
  }),hostId)
  assert.deepEqual(denied,[['hello']])
  const conflict=await w.evaluate(async code=>{
   const other=DirectTable.open({edition,friendCode:code,host:true})
   try{await other.ask({op:'create',edition},null,2000)}
   catch(e){return e.code}
   finally{other.destroy()}
  },secret)
  assert.equal(conflict,'TAKEN')
  await ask(g,{op:'list'},403)
  await ask(g,{op:'watch',ticket:nonce(),padding:'x'.repeat(17000)},413)
  await ask(w,enter('create'),403)
  await ask(g,{op:'state',code,token:owner.token},403)
  await ask(g,enter('join',{deck:{ids:[],fs:[]}}),400)
  const request=enter('join',{code:'000000',nick:'副席🧩',padding:'月'.repeat(4000)})
  const guest=await ask(g,request)
  assert.equal(guest.seat,1);assert.equal(guest.code,code)
  assert.equal(guest.invite,secret);assert.equal((await ask(g,request)).token,guest.token)
  const watcher=await ask(w,{op:'watch',ticket:nonce()})
  assert.equal(watcher.seat,-1);assert.equal(watcher.invite,undefined)
  assert.equal(broker.size,3)
  const people=[h,g,w],sessions=[owner,guest,watcher].map(x=>({code,token:x.token}))
  const state=(p,more={},ms)=>ask(people[p],{op:'state',...sessions[p],...more},200,ms)
  const act=(p,move,version,seq,status=200)=>ask(people[p],{op:'move',...sessions[p],move,version,seq},status)
  await ask(w,{op:'state',code,token:guest.token},403)
  await act(2,{kind:'concede'},0,0,403)
  await Promise.all([0,1].map(p=>act(p,{kind:'swap',ids:[]},0,0)))
  let results=await Promise.all(people.map((_,i)=>state(i)))
  for(const [seat,m] of results.entries()){
   assert.equal(m.phase,'play');assert.equal(m.state.version,2)
   assert.equal(m.state.seed,undefined)
   for(const [i,side] of m.state.p.entries()){
    assert.equal(side.deck,undefined);assert.equal(side.hand.length,i===seat?side.nhand:0)
   }
   const text=JSON.stringify(m)
   for(const x of sessions)assert.ok(!text.includes(x.token))
  }
  const active=results[0].state.active
  await act(1-active,{kind:'end'},2,1,409)
  await act(active,{kind:'end'},2,1)
  await broker.suspend(hostId)
  await h.waitForFunction(()=>messages.some(m=>m.includes('信令')))
  assert.equal((await state(1)).state.version,3)
  assert.equal((await state(2)).state.version,3)
  broker.resume(hostId)
  await h.waitForFunction(()=>messages.at(-1)==='')
  assert.equal(broker.size,3)
  await g.evaluate(()=>lastChannel.close())
  await wait(250)
  assert.equal((await state(1)).state.version,3)
  await h.reload()
  await install(h)
  // 在房主私有快照中扩充公开战报，覆盖超出单包大小、含多字节字符的重连。
  const size=await h.evaluate(()=>{
   const key=Object.keys(sessionStorage).find(k=>k.startsWith('pm.direct.host.'))
   const data=JSON.parse(sessionStorage.getItem(key))
   const game=data.hub.rooms[0][1].game
   for(let i=0;i<380;i++)game.log.push({kind:'message',no:game.log.length,msg:'月亮🌙'.repeat(35)+i})
   sessionStorage.setItem(key,JSON.stringify(data))
   return game.log.length
  })
  await open(h,secret,true,true)
  assert.equal((await state(0)).state.log.length,size)
  const resumed=await state(1,{},16000)
  assert.equal(resumed.state.log.length,size)
  assert.equal(resumed.state.log.at(-1).msg,'月亮🌙'.repeat(35)+379)
  assert.equal((await state(2,{},16000)).state.log.length,size)
  const wire=await h.evaluate(()=>window.wire)
  assert.ok(wire.size<16000&&wire.parts>15&&!wire.secret)
  assert.equal((await state(1,{seq:resumed.seq,version:3})).state,undefined)
  const m=await state(0)
  await act(0,{kind:'concede'},3,m.seq)
  await ask(h,{op:'leave',...sessions[0]})
  await h.evaluate(()=>table.destroy(2500))
  assert.equal((await state(1)).state.winner,1)
  await w.evaluate(()=>lastChannel.close())
  await wait(120)
  assert.equal((await state(2)).state.winner,1)
  await wait(2000)
  assert.equal((await ask(g,{op:'state',...sessions[1]},404)).code,'MISSING')
  assert.match((await ask(w,{op:'state',...sessions[2]},404)).error,/离开|关闭/)
  for(const p of [g,w]){
   const info=await p.evaluate(()=>{table.destroy();return wire})
   assert.ok(info.size<16000&&!info.secret)
  }
  await open(w,secret)
  const aborted=await w.evaluate(async()=>{
   const c=new AbortController()
   const work=table.ask({edition,op:'watch',ticket:'a'.repeat(48)},c.signal)
   c.abort()
   return work.catch(e=>e.name)
  })
  assert.equal(aborted,'AbortError')
  assert.match((await ask(w,{op:'watch',ticket:nonce()},0,500)).error,/房主|超时/)
  await w.evaluate(()=>table.destroy())
  await open(h,secret,true,true)
  await ask(h,{op:'state',...sessions[0]},403)
  await h.evaluate(()=>table.destroy())
  for(let i=0;i<40&&broker.size;i++)await wait(50)
  assert.equal(broker.size,0)
  assert.equal(broker.stats().blocked,0)
  assert.deepEqual(errors,[])
  console.log('PASS direct WebRTC, invitation, player + guest + spectator, seat checks, reconnect, reload, multi-frame responses, grace, cancel',wire,broker.stats())
 }catch(e){
  console.error('Broker',broker.stats(),errors)
  for(const p of pages)console.error(await p.evaluate(()=>[window.messages,window.wire]).catch(()=>null))
  throw e
 }finally{await br.close()}
}
test().catch(e=>{console.error(e.stack);process.exitCode=1})
