'use strict'
// node checks/peerFixture.cjs
// const {createBroker,edgeArgs}=require('./peerFixture.cjs')
// const broker=createBroker()
// 对每个独立测试上下文先 await broker.install(ctx)，再 await ctx.newPage()。
// broker.size / broker.ids() 仅表示信令在线，已连接的 WebRTC 在信令中断后仍可使用。
// await broker.disconnect(id) 断开一次。await broker.suspend(id) 一直拒绝到 broker.resume(id)。
const edgeArgs=['--no-first-run','--disable-background-networking','--disable-component-update',
 '--disable-sync','--disable-features=WebRtcHideLocalIpsWithMdns',
 '--host-resolver-rules=MAP * ~NOTFOUND,EXCLUDE localhost,EXCLUDE 127.0.0.1']

function createBroker(){
 const live=new Map(),offline=new Set(),installed=new WeakSet()
 const counts={OPEN:0,OFFER:0,ANSWER:0,CANDIDATE:0,EXPIRE:0,'ID-TAKEN':0,blocked:0}
 function forget(entry){
  if(live.get(entry.id)===entry) live.delete(entry.id)
 }
 function send(socket,type,src,payload){
  counts[type]++
  socket.send(JSON.stringify({type,src,payload}))
 }
 function accept(context,socket){
  const url=new URL(socket.url()),id=url.searchParams.get('id')
  if(url.origin!=='wss://0.peerjs.com'||url.pathname!=='/peerjs'||!id){
   counts.blocked++
   return socket.close({code:4003,reason:'offline test: invalid endpoint or ID'})
  }
  if(offline.has(id))return socket.close({code:4001,reason:'offline test: blocked'})
  if(live.has(id))return send(socket,'ID-TAKEN')
  const entry={id,socket,context}
  live.set(id,entry)
  socket.onClose(()=>forget(entry))
  socket.onMessage(raw=>{
   if(live.get(id)!==entry)return
   let msg
   try{msg=JSON.parse(String(raw))}catch{counts.blocked++;return}
   const {type,dst,payload}=msg||{}
   if(type==='HEARTBEAT')return
   // 这里只传递建立数据通道所需的描述与 ICE 候选。来源取自连接，忽略消息自报的 src。
   if(!['OFFER','ANSWER','CANDIDATE'].includes(type)||payload?.type!=='data'||!payload.connectionId||
      (type==='CANDIDATE'?!payload.candidate?.candidate:!payload.sdp?.sdp)){
    counts.blocked++
    return
   }
   const target=live.get(dst)
   if(target)send(target.socket,type,id,payload)
   else if(type==='OFFER')send(socket,'EXPIRE',dst)
  })
  send(socket,'OPEN')
 }
 async function install(ctx){
  if(installed.has(ctx))return
  // 所有信令由内存路由处理，不创建监听端口，也不向公网服务器发起请求。
  await ctx.route(/^https?:\/\//i,route=>route.abort('blockedbyclient'))
  await ctx.routeWebSocket(/.*/,socket=>accept(ctx,socket))
  // 保留浏览器原生 RTC 和 DTLS/SCTP，移除 PeerJS 默认注入的外部 STUN/TURN。
  await ctx.addInitScript(()=>{
   const RTC=window.RTCPeerConnection
   window.RTCPeerConnection=new Proxy(RTC,{
    construct(target,[config,...rest],newTarget){
     return Reflect.construct(target,[{...config,iceServers:[]},...rest],newTarget)
    }
   })
  })
  function release(){
   for(const entry of live.values())if(entry.context===ctx)forget(entry)
  }
  ctx.on('close',release)
  ctx.on('page',page=>page.on('close',()=>{if(!ctx.pages().length)release()}))
  installed.add(ctx)
 }
 async function disconnect(id){
  const entry=live.get(id)
  if(!entry)return false
  forget(entry)
  await entry.socket.close({code:4001,reason:'offline test: signal lost'})
  return true
 }
 return {
  install,get size(){return live.size},ids:()=>[...live.keys()],stats:()=>({...counts}),
  disconnect,disconnectAll:()=>Promise.all([...live.keys()].map(disconnect)),
  suspend(id){offline.add(id);return disconnect(id)},
  resume(id){return offline.delete(id)}
 }
}
module.exports={createBroker,edgeArgs}

async function smoke(){
 const path=require('node:path'),assert=require('node:assert/strict')
 const {pathToFileURL}=require('node:url')
 const {setTimeout:wait}=require('node:timers/promises')
 const {chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright'))
 const broker=createBroker(),errors=[]
 const br=await chromium.launch({channel:'msedge',headless:true,args:edgeArgs})
 async function start(id){
  const ctx=await br.newContext({serviceWorkers:'block'})
  await broker.install(ctx)
  const page=await ctx.newPage()
  page.setDefaultTimeout(9500)
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(pathToFileURL(path.join(__dirname,'../game/shell.html')).href)
  await page.addScriptTag({path:path.join(__dirname,'../support/peerjs/peerjs.min.js')})
  await page.evaluate(id=>{
   window.issues=[]
   const peer=window.peer=new Peer(id,{secure:true,debug:0})
   peer.on('error',e=>issues.push(e.type))
   peer.on('connection',c=>{
    c.on('error',e=>issues.push(e.type))
    c.on('data',message=>c.send(message))
   })
  },id)
  await page.waitForFunction(()=>peer.open||issues.length)
  assert.deepEqual(await page.evaluate(()=>issues),[])
  return page
 }
 async function ping(page,serialization,seq){
  const value=serialization==='json'?{type:'ping',seq}:'ping-'+seq
  await page.evaluate(({serialization,value})=>{
   window.received=null
   if(!window.link||link.serialization!==serialization){
    if(window.link)link.close()
    const c=window.link=peer.connect('fixture-host',{reliable:true,serialization})
    c.on('data',reply=>window.received=reply)
    c.on('error',e=>issues.push(e.type))
    c.on('open',()=>c.send(value))
   }else link.send(value)
  },{serialization,value})
  await page.waitForFunction(()=>window.received!==null)
  assert.deepEqual(await page.evaluate(()=>window.received),value)
  assert(await page.evaluate(()=>link.dataChannel instanceof RTCDataChannel&&link.dataChannel.ordered&&
   link.dataChannel.readyState==='open'&&link.peerConnection.getConfiguration().iceServers.length===0))
 }
 try{
  const [host,guest]=await Promise.all([start('fixture-host'),start('fixture-guest')])
  assert.equal(broker.size,2)
  // ID 冲突或找不到对手时由 PeerJS 自己报告错误，已有的双方不应丢失连接。
  assert.equal(await guest.evaluate(()=>new Promise(resolve=>{
   const duplicate=new Peer('fixture-host',{secure:true,debug:0})
   duplicate.once('error',e=>resolve(e.type))
   duplicate.once('open',()=>resolve('unexpected-open'))
   setTimeout(()=>resolve('timeout'),3000)
  })),'unavailable-id')
  await guest.evaluate(()=>{peer.connect('fixture-missing',{reliable:true,serialization:'raw'})})
  await guest.waitForFunction(()=>issues.length)
  assert.deepEqual(await guest.evaluate(()=>issues.splice(0)),['peer-unavailable'])
  assert.equal(broker.size,2)
  await ping(guest,'json',1)
  await broker.suspend('fixture-host')
  await host.waitForFunction(()=>peer.disconnected)
  assert.deepEqual(broker.ids(),['fixture-guest'])
  await host.evaluate(()=>peer.reconnect())
  await host.waitForFunction(()=>peer.disconnected&&issues.length===2)
  assert.deepEqual(broker.ids(),['fixture-guest'])
  await ping(guest,'json',2)
  broker.resume('fixture-host')
  await host.evaluate(()=>peer.reconnect())
  await host.waitForFunction(()=>peer.open)
  assert.equal(broker.size,2)
  await ping(guest,'raw',3)
  await broker.disconnectAll()
  await Promise.all([host,guest].map(p=>p.waitForFunction(()=>peer.disconnected)))
  assert.equal(broker.size,0)
  await ping(guest,'raw',4)
  assert.deepEqual(await host.evaluate(()=>issues),['network','network','network'])
  assert.deepEqual(await guest.evaluate(()=>issues),['network'])
  await host.evaluate(()=>peer.reconnect())
  await host.waitForFunction(()=>peer.open)
  await host.evaluate(()=>peer.destroy())
  for(let n=0;n<50&&broker.size;n++)await wait(20)
  assert.equal(broker.size,0)
  await guest.evaluate(()=>peer.reconnect())
  await guest.waitForFunction(()=>peer.open)
  await guest.reload()
  for(let n=0;n<50&&broker.size;n++)await wait(20)
  assert.equal(broker.size,0,'刷新页面需要释放信令 ID')
  const stats=broker.stats()
  assert.equal(stats.blocked,0)
  assert.equal(stats.OFFER,2)
  assert.equal(stats.EXPIRE,1)
  assert.equal(stats['ID-TAKEN'],1)
  assert.equal(stats.ANSWER,2)
  assert(stats.CANDIDATE>0)
  assert.deepEqual(errors,[])
  console.log('PASS PeerJS 1.5.5 isolated Edge contexts, RTC json/raw, offline signaling, disconnect and reconnect',stats)
 }catch(e){
  console.error('Broker',broker.stats(),'page errors',errors)
  throw e
 }finally{await br.close()}
}
if(require.main===module)smoke().catch(e=>{console.error(e.stack);process.exitCode=1})
