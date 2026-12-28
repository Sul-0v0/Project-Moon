'use strict'
// node checks/relayGame.cjs [--release|--preview] [--ice|--signal|--mqtt|--live|--mqtt-live]
// 本地附加选项：--mixed 观众仅直连，--no-rtc 无 WebRTC API，--noise 重复帧与截断。
// --dual 在部署回执和结束回合请求丢失时，分别从 WebSocket 转 MQTT、再转回。
// 默认只在内存中转发。--live 仅放行 Metapage，--mqtt-live 仅放行 Mosquitto。
// 所有情形下均禁用外部信令、STUN/TURN 和 HTTP。只使用本次测试随机创建的房间。
const path=require('node:path'),assert=require('node:assert/strict'),fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const {setTimeout:wait}=require('node:timers/promises')
const {chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright'))
const {createBroker,edgeArgs}=require('./peerFixture.cjs')
const {pm}=require('../build.cjs')
const mqtt=process.argv.includes('--mqtt-live')||process.argv.includes('--mqtt')
const live=process.argv.includes('--mqtt-live')||process.argv.includes('--live')
const mixed=process.argv.includes('--mixed'),noRTC=process.argv.includes('--no-rtc')
const noise=process.argv.includes('--noise')
const dual=process.argv.includes('--dual')
const release=process.argv.includes('--release')||process.argv.includes('--built')
const file=path.resolve(__dirname,release?'../月亮计划卡牌对战.html':'preview.html')
const metapageURL=/^wss:\/\/router\.metapage\.io\//,mqttURL=/^wss:\/\/test\.mosquitto\.org:8081\/mqtt$/
const relayHost=mqtt?'test.mosquitto.org':'router.metapage.io'
const storageKey='ProjectMoon.cards.v11'
const names=['甲方试验席','乙方试验席','丙方观战席']
const control=(p,act)=>p.locator('[data-act="'+act+'"]:visible').first()
const click=(p,act)=>control(p,act).click()
const shown=(p,selector)=>p.locator(selector).first().waitFor()
const absent=(p,selector)=>p.locator(selector).first().waitFor({state:'detached'})
const noPending=p=>shown(p,'main:not([data-lan-pending])')
const session=p=>p.evaluate(k=>JSON.parse(sessionStorage.getItem(k+'.seat.'+location.pathname)),storageKey)
// 只读取房主保存的动作序号及版本，不读双方牌面和凭据。
const revision=h=>h.evaluate(()=>{
 const key=Object.keys(sessionStorage).find(k=>k.startsWith('pm.direct.host.'))
 const r=JSON.parse(sessionStorage.getItem(key)).hub.rooms[0][1]
 return [r.people[1].seq,r.game.version]
})
function testDeck(){
 const fs=[1,0,2],ids=[]
 for(const fi of fs){
  const cards=pm.pool.filter(c=>c.fi===fi&&c.rank<=2&&c.role==='近战'&&c.cost<=2&&c.opCost<=1&&c.attack>0&&!c.picks.length)
  ids.push(...cards.flatMap(c=>Array(c.limit).fill(c.id)).slice(0,fi===fs[0]?30:10))
 }
 const d={fs,ids,uid:'A',name:'专用验证卡组',style:0}
 assert.equal(pm.validate(d),'')
 return d
}
// 本地仅实现客户端会发出的 MQTT 3.1.1 消息。单次 write 必须是一整个合法包。
function mqttPacket(buf){
 assert.ok(Buffer.isBuffer(buf))
 let i=1,len=0,multiplier=1
 while(i<buf.length){
  const b=buf[i++]
  len+=(b&127)*multiplier
  if(!(b&128))break
  multiplier*=128
  assert.ok(multiplier<=128**3)
 }
 assert.equal(i+len,buf.length)
 return {kind:buf[0],body:buf.subarray(i)}
}
function localMQTT(links,client,raw){
 const {ws}=client,{kind,body}=mqttPacket(raw)
 const reply=bytes=>ws.send(Buffer.from(bytes))
 if(kind===16){
  assert.ok(body.subarray(0,8).equals(Buffer.from([0,4,77,81,84,84,4,2])))
  client.mqttConnected=true
  reply([32,2,0,0]);return
 }
 assert.ok(client.mqttConnected)
 if(kind===130){
  const length=body.readUInt16BE(2)
  assert.equal(body.length,5+length)
  assert.equal(body.at(-1),0)
  client.topic=body.subarray(4,-1).toString()
  assert.ok(client.topic&&!/[+#]/.test(client.topic))
  reply([144,3,body[0],body[1],0]);return
 }
 if(kind===192)return reply([208,0])
 if(kind===224)return
 assert.equal(kind,48)
 const topic=body.subarray(2,2+body.readUInt16BE(0)).toString()
 assert.ok(topic&&topic===client.topic)
 for(const other of links)if(other.topic===topic){
  // 客户端应处理正常回送自己的消息，以及长度和正文跨 WebSocket 帧的情况。
  other.ws.send(raw.subarray(0,1))
  other.ws.send(raw.subarray(1,2))
  other.ws.send(raw.subarray(2))
 }
}
function fixture(noSignal){
 const broker=createBroker(),links=new Set(),frames=[],sensitive=new Set(names),issues=[]
 const stats={opens:[0,0,0],sent:[0,0,0],denied:0,interrupted:0,repeats:0}
 const fault={blocked:'',loss:'',requests:0,replies:0}
 const pathOpen=(seat,kind)=>[...links].some(c=>c.seat===seat&&c.kind===kind&&(kind==='web'||c.topic))
 function inspect(raw){
  const s=String(raw)
  if(/PM-(?:[A-Z2-9]{5}-){3}[A-Z2-9]{5}|"(?:token|ticket|deck|hand|nick|friendCode)"\s*:|[A-Z]-\d{3}","[A-Z]-\d{3}/i.test(s))return false
  for(const value of sensitive)if(value&&s.includes(value))return false
  return true
 }
 async function install(ctx,seat){
  await broker.install(ctx)
  // 比 peerFixture 的通用拦截器优先，仅转发明确允许的服务。其余站点均在本机拦截。
  if(noSignal)await ctx.routeWebSocket(/^wss:\/\/0\.peerjs\.com\//,ws=>{
   stats.denied++
   return ws.close({code:4001,reason:'offline signal'})
  })
  function accept(ws){
   const url=ws.url()
   const kind=mqttURL.test(url)?'mqtt':'web'
   if((!dual&&mqtt!==(kind==='mqtt'))||seat===1&&fault.blocked===kind)
    return ws.close({code:4002,reason:'alternate relay unavailable'})
   if(!inspect(url)){issues.push('URL 泄漏入场信息');return ws.close({code:4005})}
   const remote=live?ws.connectToServer():null
   const client={seat,ws,url,remote,kind}
   stats.opens[seat]++
   links.add(client)
   ws.onClose((code,reason)=>{
    links.delete(client)
    remote?.close().catch(()=>{})
   })
   if(remote)remote.onClose(()=>{
    links.delete(client)
    ws.close().catch(()=>{})
   })
   ws.onMessage(raw=>{
    if(!links.has(client))return
    stats.sent[seat]++
    if(!inspect(raw)){issues.push('消息出现明文');return}
    frames.push(String(raw))
    if(remote){remote.send(raw);return}
    if(kind==='mqtt'){
     if(seat===1&&fault.loss==='request'&&raw[0]===48){fault.requests++;return}
     try{localMQTT(links,client,raw)}catch{issues.push('MQTT 客户端包格式异常')}
     return
    }
    for(const other of links)if(other!==client&&other.url===url){
     if(seat===0&&other.seat===1&&fault.loss==='reply'){fault.replies++;continue}
     const repeat=noise&&typeof raw==='string'&&raw.startsWith('["d",')&&stats.sent[seat]%5===0
     if(repeat)other.ws.send(raw.slice(0,-8))
     other.ws.send(raw)
     if(repeat){other.ws.send(raw);stats.repeats++}
    }
   })
  }
  await ctx.routeWebSocket(metapageURL,accept)
  await ctx.routeWebSocket(mqttURL,accept)
  ctx.on('close',()=>{for(const c of links)if(c.seat===seat)links.delete(c)})
  await ctx.addInitScript(({storageKey,nick,decks,rtcMode})=>{
   if(!localStorage.getItem(storageKey))localStorage.setItem(storageKey,JSON.stringify({nick,decks,current:decks[0]?.uid||'',light:true,speed:0,volume:0,bgmVolume:0}))
   if(rtcMode==='local'){
    const send=RTCDataChannel.prototype.send
    RTCDataChannel.prototype.send=function(msg){
     sessionStorage.setItem('testDirectSent','1')
     return send.call(this,msg)
    }
    return
   }
   if(rtcMode==='absent'){window.RTCPeerConnection=undefined;return}
   // 保留原生协商但没有候选地址，等价于 NAT 穿透和 TURN 都失败。
   const RTC=window.RTCPeerConnection
   window.RTCPeerConnection=class extends RTC {
    constructor(config,...rest){super({...config,iceServers:[],iceTransportPolicy:'relay'},...rest)}
   }
   RTCDataChannel.prototype.send=function(){
    sessionStorage.setItem('testUnexpectedRTC','1')
    throw Error('此场景不应通过 WebRTC 发出数据')
   }
  },{storageKey,nick:names[seat],decks:seat===2?[]:[testDeck()],rtcMode:mixed&&seat!==1?'local':noRTC?'absent':'blocked'})
 }
 async function cut(seat){
  const affected=[...links].filter(c=>c.seat===seat)
  assert.ok(affected.length,'没有中继连接可中断')
  for(const c of affected){
   links.delete(c)
   stats.interrupted++
   await c.ws.close({code:4010,reason:'test interruption'})
   if(c.remote)await c.remote.close().catch(()=>{})
  }
 }
 function check(){
  assert.deepEqual(issues,[])
  assert.equal(broker.stats().blocked,0)
  assert.ok(frames.length&&frames.every(inspect),'转发中出现了明文邀请码、昵称、卡牌或席位凭据')
  assert.ok(stats.sent.slice(0,mixed?2:3).every(x=>x>0))
  if(mixed)assert.equal(stats.opens[2],0,'关闭自动中继后不应连接转发站')
  assert.ok(stats.interrupted>0)
  if(noise)assert.ok(stats.repeats>0)
  if(noSignal)assert.equal(broker.stats().OPEN,0)
  else assert.ok(broker.stats().OFFER&&broker.stats().ANSWER,'应覆盖信令成功、WebRTC 无法建立的情况')
 }
 return {install,cut,check,stats,sensitive,issues,signal:broker.stats,fault,pathOpen}
}
async function ready(p,selector){
 await p.waitForFunction(sel=>document.querySelector(sel)||document.querySelector('#netStatus.bad'),selector)
 if(await p.locator('#netStatus.bad').count())throw Error('加入或开房失败，见连接状态')
 await shown(p,selector)
}
async function reload(p,selector){
 const old=await session(p)
 await p.reload()
 await ready(p,selector)
 const next=await session(p)
 assert.ok(old?.token&&next?.token===old.token&&next?.code===old.code&&next?.seat===old.seat,'刷新应保留席位')
}
async function pass(p,q){
 await shown(p,'.turnTag.your')
 await noPending(p)
 await click(p,'pass')
 await shown(q,'.turnTag.your')
 await absent(p,'.turnTag.your')
}
async function scenario(br,noSignal){
 const label=live?relayHost+' only':(dual?'WSS ↔ MQTT':mqtt?'MQTT':'WSS')+(mixed?' + direct spectator':noRTC?' no RTC API':noSignal?' offline signaling + no ICE':' local signaling + no ICE')
 const router=fixture(noSignal),pages=[],errors=[]
 const timeout=live?46000:34000
 async function client(seat){
  const ctx=await br.newContext({viewport:{width:1440,height:850},locale:'zh-CN',reducedMotion:'reduce',serviceWorkers:'block'})
  await router.install(ctx,seat)
  const p=await ctx.newPage()
  pages[seat]=p
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(timeout)
  await p.goto(pathToFileURL(file).href)
  await click(p,'online')
  await shown(p,'#peerCode')
  assert.equal(await p.locator('#netNick').inputValue(),names[seat])
  assert.ok(await p.locator('#peerRelay').isChecked(),'新座位应按默认配置开启中继')
  if(mixed&&seat===2)await p.locator('#peerRelay').uncheck()
  return p
 }
 let step='打开大厅'
 try{
  const all=await Promise.all([client(0),client(1),client(2)])
  const [h,g,w]=all
  assert.equal(await w.locator('#netDeck').count(),0)
  assert.deepEqual(router.stats.opens,[0,0,0],'只打开大厅不应访问中继')
  step='开房'
  await click(h,'netCreate');await ready(h,'#netRoom')
  const secret=await h.locator('#netInvite').inputValue()
  assert.ok(/^PM-([A-Z2-9]{5}-){3}[A-Z2-9]{5}$/.test(secret),'邀请码格式有误')
  router.sensitive.add(secret)
  router.sensitive.add((await session(h)).token)
  if(!live)await reload(h,'#netInvite')
  assert.ok(await h.locator('#netInvite').inputValue()===secret,'刷新不应换邀请码')
  step='加入玩家'
  await g.locator('#peerCode').fill(secret.toLowerCase())
  await click(g,'netJoin');await ready(g,'.swapCard')
  await shown(h,'.swapCard')
  step='加入观战'
  await w.locator('#peerCode').fill(secret)
  await click(w,'netWatch');await ready(w,'.mulligan')
  assert.equal(await w.locator('.swapCard').count(),0)
  assert.equal(await h.locator('.swapCard').count()+await g.locator('.swapCard').count(),9)
  const entries=await Promise.all(all.map(session))
  assert.deepEqual(entries.map(x=>x.seat),[0,1,-1])
  assert.equal(new Set(entries.map(x=>x.code)).size,1)
  assert.equal(new Set(entries.map(x=>x.token)).size,3)
  assert.ok(entries.every((x,i)=>x.mode==='peer'&&x.relay===!(mixed&&i===2)&&x.friendCode===secret))
  for(const entry of entries)router.sensitive.add(entry.token)
  step='换牌'
  await click(g,'swapCard');await shown(g,'.swapCard.replace')
  await Promise.all([click(h,'redraw'),click(g,'redraw')])
  await Promise.all(all.map(p=>shown(p,'.battlehead')))
  assert.equal(await w.locator('.hcard,[data-act=pass],[data-act=netShare]').count(),0)
  console.log('PASS',label,'host, guest, spectator, redraw')
  if(!dual){
   step='关闭玩家中继并恢复'
   const opened=router.stats.opens[1],sent=router.stats.sent[1]
   await router.cut(1)
   const deadline=Date.now()+timeout
   while(Date.now()<deadline&&(router.stats.opens[1]===opened||router.stats.sent[1]<sent+2))await wait(100)
   assert.ok(router.stats.opens[1]>opened&&router.stats.sent[1]>=sent+2,'玩家应自动重新连接中继')
   await absent(g,'#netOffline')
  }
  assert.ok((await session(g)).token===entries[1].token,'断线不应换座位')
  step='推进至第二轮'
  let actor=await h.locator('.turnTag.your').count()?h:g
  for(let i=0;i<4;i++){
   if(actor===g&&parseInt(await g.locator('.turnTag span').innerText())>=2)break
   const next=actor===h?g:h
   await pass(actor,next);actor=next
  }
  assert.ok(actor===g)
  step='部署'
  const hand=g.locator('.hcard.handUnit.usable').first()
  const id=await hand.getAttribute('data-card')
  await hand.click()
  const beforeDeploy=dual&&await revision(h)
  if(dual){
   step='房主完成部署，回执丢失'
   assert.ok(router.pathOpen(0,'web')&&router.pathOpen(0,'mqtt')&&router.pathOpen(1,'web'))
   router.fault.loss='reply'
  }
  await g.locator('.lower .gap').first().click()
  const unit='.unit[data-card="'+id+'"]'
  if(dual){
   await shown(h,unit)
   assert.ok(router.fault.replies>0)
   assert.equal(await g.locator(unit).count(),0,'玩家不应提前应用未确认的部署')
   router.fault.blocked='web'
   await router.cut(1)
   router.fault.loss=''
  }
  await Promise.all(all.map(p=>shown(p,unit)))
  if(dual){
   assert.ok(router.pathOpen(1,'mqtt')&&!router.pathOpen(1,'web'))
   assert.deepEqual(await revision(h),beforeDeploy.map(v=>v+1),'丢失回执后部署只能执行一次')
   console.log('PASS WSS → MQTT, lost acknowledgement, one deployment')
  }
  const deployed=await g.locator(unit).getAttribute('data-unit')
  for(const p of all)assert.equal(await p.locator(unit).getAttribute('data-unit'),deployed)
  step='双方依次刷新后继续'
  await reload(g,unit);await reload(h,unit)
  for(const p of all)assert.equal(await p.locator(unit).getAttribute('data-unit'),deployed)
  if(dual){
   step='回合结束请求未送达，重新连回首条线路'
   await shown(g,'.turnTag.your')
   await absent(g,'#netOffline')
   await noPending(g)
   assert.ok(router.pathOpen(1,'mqtt'))
   const beforePass=await revision(h)
   router.fault.loss='request'
   await click(g,'pass')
   const deadline=Date.now()+3000
   while(Date.now()<deadline&&router.fault.requests===0)await wait(25)
   assert.ok(router.fault.requests>0)
   assert.deepEqual(await revision(h),beforePass,'请求未送达时不应推进回合')
   router.fault.blocked='mqtt'
   await router.cut(1)
   router.fault.loss=''
   await shown(h,'.turnTag.your');await absent(g,'.turnTag.your')
   assert.ok(router.pathOpen(1,'web')&&!router.pathOpen(1,'mqtt'))
   assert.deepEqual(await revision(h),beforePass.map(v=>v+1),'丢失请求后回合只能推进一次')
   assert.ok((await session(g)).token===entries[1].token)
   console.log('PASS MQTT → WSS, lost request, one turn transition')
  }else await pass(g,h)
  await pass(h,g)
  step='移动'
  await g.locator('.lower '+unit+'.usable').click()
  await g.locator('.front .gap').first().click()
  await Promise.all(all.map(p=>shown(p,'.front '+unit)))
  await pass(g,h);await pass(h,g)
  step='攻击总部'
  await g.locator('.front '+unit+'.usable').click()
  await g.locator('.hq.hostile.aimable').click()
  await Promise.all(all.map(p=>p.waitForFunction(()=>[...document.querySelectorAll('.unit.hq .hpBadge b')].some(b=>Number(b.textContent)<20))))
  const totals=await Promise.all(all.map(p=>p.locator('.unit.hq .hpBadge b').evaluateAll(list=>list.map(x=>Number(x.textContent)).sort((a,b)=>a-b))))
  assert.deepEqual(totals[0],totals[1]);assert.deepEqual(totals[1],totals[2])
  assert.equal(totals[0][0],20-pm.cards[id].attack)
  assert.equal(await w.locator('.hcard').count(),0)
  console.log('PASS',label,'interrupt, reconnect, deployment, both refresh, movement, damage',totals[0])
  step='房主先离席'
  await click(h,'quitBattle');await click(h,'agree');await shown(h,'.conclusion')
  assert.equal(await h.locator('.conclusion h1').innerText(),'战败')
  await click(h,'leaveBattle');await shown(h,'#peerCode')
  await Promise.all([g,w].map(p=>shown(p,'.conclusion')))
  assert.equal(await g.locator('.conclusion h1').innerText(),'胜利')
  assert.ok((await w.locator('.conclusion h1').innerText()).includes(names[1]+' 获胜'))
  for(const p of [g,w]){await click(p,'leaveBattle');await shown(p,'#peerCode')}
  for(const p of all){
   assert.ok(!await session(p),'退出后仍有会话')
   assert.ok(!await p.evaluate(()=>sessionStorage.getItem('testUnexpectedRTC')),'数据绕过中继')
   if(mixed&&p!==g)assert.ok(await p.evaluate(()=>sessionStorage.getItem('testDirectSent')),'观众应直连房主')
  }
  router.check()
  assert.deepEqual(errors,[])
  console.log('PASS',label,'concession, cleanup, no plaintext, expected transports',router.stats)
 }catch(e){
  console.error('FAILED',label,step,router.stats,router.signal(),router.fault,router.issues,errors)
  for(const p of pages)if(p)console.error(await p.evaluate(()=>({
   status:document.querySelector('#netStatus')?.innerText,notice:document.querySelector('#peerNotice')?.innerText,
   offline:document.querySelector('#netOffline')?.innerText,turn:document.querySelector('.turnTag')?.innerText,
   own:!!document.querySelector('.turnTag.your'),pending:document.querySelector('main')?.hasAttribute('data-lan-pending')
  })).catch(()=>null))
  throw e
 }finally{await Promise.all(pages.map(p=>p.context().close().catch(()=>{})))}
}
async function test(){
 assert.ok(fs.existsSync(file),'请先生成预览或指定 --release')
 assert.ok(!(live&&(noRTC||mixed))&&!(noRTC&&mixed),'--no-rtc 和 --mixed 为互斥的本地测试')
 assert.ok(!noise||!live&&!mqtt,'--noise 只用于本地 Metapage 模拟')
 assert.ok(!dual||!live&&!mqtt,'--dual 只用于本地双线路模拟')
 const args=live?edgeArgs.map(s=>s.startsWith('--host-resolver-rules=')?s+',EXCLUDE '+relayHost:s):edgeArgs
 const br=await chromium.launch({channel:'msedge',headless:true,args})
 try{
  if(mixed)await scenario(br,false)
  else if(live||noRTC||process.argv.includes('--signal')||dual&&!process.argv.includes('--ice'))await scenario(br,true)
  else if(process.argv.includes('--ice'))await scenario(br,false)
  else{
   if(!mqtt)await scenario(br,false)
   await scenario(br,true)
  }
 }finally{await br.close()}
}
test().catch(e=>{console.error(String(e.stack).replace(/PM-(?:[A-Z2-9]{5}-){3}[A-Z2-9]{5}|[a-f\d]{48,}/gi,'[redacted]').slice(0,1100));process.exitCode=1})
