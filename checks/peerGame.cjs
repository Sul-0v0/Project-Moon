'use strict'
// node checks/peerGame.cjs [--release] [--live]
// 默认读取 checks/preview.html，所有信令只在内存内路由。只有显式传 --live 才连接真实信令服务。
const path=require('node:path'),assert=require('node:assert/strict'),fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const {chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright'))
const {createBroker,edgeArgs}=require('./peerFixture.cjs')
const {pm}=require('../build.cjs')
const live=process.argv.includes('--live'),release=process.argv.includes('--release')||process.argv.includes('--built')
const drops=process.argv.includes('--drops')
const file=path.join(__dirname,release?'../月亮计划卡牌对战.html':'preview.html')
const key='ProjectMoon.cards.v11'
const control=(p,act)=>p.locator('[data-act="'+act+'"]:visible').first()
const click=(p,act)=>control(p,act).click()
const shown=(p,selector)=>p.locator(selector).first().waitFor()
const absent=(p,selector)=>p.locator(selector).first().waitFor({state:'detached'})
const noPending=p=>shown(p,'main:not([data-lan-pending])')
function deck(){
 // 只用卡池内可构筑的近战单位，第二轮一定能上场，无需修改任何对战随机数。
 const fs=[1,0,2],ids=[]
 for(const fi of fs){
  const cards=pm.pool.filter(c=>c.fi===fi&&c.rank<=2&&c.role==='近战'&&c.cost<=2&&c.opCost<=1&&c.attack>0&&!c.picks.length)
  ids.push(...cards.flatMap(c=>Array(c.limit).fill(c.id)).slice(0,fi===fs[0]?30:10))
 }
 const d={fs,ids,uid:'A',name:'夜间巡逻',style:0}
 assert.equal(pm.validate(d),'')
 return d
}
async function test(){
 assert.ok(fs.existsSync(file),'请先生成预览或指定 --release')
 const broker=live?null:createBroker(),errors=[],pages=[]
 const args=live?['--no-first-run','--disable-background-networking','--disable-component-update','--disable-sync']:edgeArgs
 const br=await chromium.launch({channel:'msedge',headless:true,args})
 async function client(nick,play){
  const ctx=await br.newContext({viewport:{width:1440,height:850},locale:'zh-CN',reducedMotion:'reduce',serviceWorkers:'block'})
  if(broker)await broker.install(ctx)
  await ctx.addInitScript(({key,nick,decks})=>{
   if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({nick,decks,current:decks[0]?.uid||'',light:true,speed:0,volume:0,bgmVolume:0}))
   // 统计真正打开的数据通道。只取计数，不记录私密消息和 ICE 地址。
   const send=RTCDataChannel.prototype.send
   window.rtcCheck={last:null,count:0,received:0,fail:'',moves:0,discarded:0}
   RTCDataChannel.prototype.send=function(message){
    if(this!==rtcCheck.last){
     rtcCheck.last=this
     rtcCheck.count++
     rtcCheck.received=0
     this.addEventListener('message',()=>{if(this===rtcCheck.last)rtcCheck.received++})
    }
    // 故意丢弃一次出站操作，或在房主执行成功后只丢掉回执。均用真实数据通道，不查看手牌。
    if(typeof message==='string'&&message.startsWith('[')){
     const [key,index,total,part]=JSON.parse(message)
     if(!index&&total===1&&part.startsWith('{')&&JSON.parse(part).op==='move'){
      rtcCheck.moves++
      const fail=rtcCheck.fail
      rtcCheck.fail=''
      if(fail==='request'){rtcCheck.discarded++;this.close();return}
      if(fail==='response'){
       const ignore=e=>{
        if(typeof e.data!=='string'||!e.data.startsWith('[')||JSON.parse(e.data)[0]!==key)return
        e.stopImmediatePropagation()
        this.removeEventListener('message',ignore,true)
        rtcCheck.discarded++;this.close()
       }
       this.addEventListener('message',ignore,true)
      }
     }
    }
    return send.call(this,message)
   }
  },{key,nick,decks:play?[deck()]:[]})
  const p=await ctx.newPage()
  pages.push(p)
  p.on('pageerror',e=>errors.push(nick+': '+e.message))
  p.setDefaultTimeout(live?30000:21000)
  await p.goto(pathToFileURL(file).href)
  await click(p,'online')
  await shown(p,'#peerCode')
  // 这组必须真正走 RTC。加密中继的回退与重连单独在 relayGame 验证。
  await p.locator('#peerRelay').uncheck()
  assert.equal(await p.locator('#netNick').inputValue(),nick)
  assert.equal(await p.evaluate(()=>typeof window.Peer),'undefined')
  return p
 }
 async function session(p){
  return p.evaluate(key=>JSON.parse(sessionStorage.getItem(key+'.seat.'+location.pathname)),key)
 }
 async function ready(p,selector){
  await p.waitForFunction(sel=>document.querySelector(sel)||document.querySelector('#netStatus.bad'),selector)
  const error=await p.locator('#netStatus.bad').textContent({timeout:150}).catch(()=>'')
  if(error)throw Error(error)
 }
 async function reload(p,selector){
  const old=await session(p)
  await p.reload()
  await ready(p,selector)
  const next=await session(p)
  assert.ok(old?.token&&next?.token===old.token&&next?.code===old.code&&next?.seat===old.seat,'刷新应恢复原座位')
 }
 async function pass(p,q){
  await shown(p,'.turnTag.your')
  await noPending(p)
  await click(p,'pass')
  await shown(q,'.turnTag.your')
  await absent(p,'.turnTag.your')
 }
 let step='初始化'
 try{
  const [h,g,w]=await Promise.all([client('甲方房主',true),client('乙方玩家',true),client('观战席',false)])
  const all=[h,g,w]
  assert.equal(await w.locator('#netDeck').count(),0)
  step='校验邀请码与连接取消'
  await g.locator('#peerCode').fill('123456')
  await click(g,'netJoin')
  await shown(g,'#netStatus.bad')
  if(broker){
   assert.equal(broker.size,0)
   await g.locator('#peerCode').fill('PM-AAAAA-AAAAA-AAAAA-AAAAA')
   await click(g,'netJoin')
   await click(g,'netAbort')
   await noPending(g)
   assert.equal(await session(g),null)
  }
  step='开房和等待阶段刷新'
  await click(h,'netCreate')
  await ready(h,'#netRoom')
  const secret=await h.locator('#netInvite').inputValue()
  assert.ok(/^PM-([A-Z2-9]{5}-){3}[A-Z2-9]{5}$/.test(secret),'邀请码格式有误')
  assert.match(await h.locator('#netRoom').textContent(),/^[1-9]\d{5}$/)
  if(!live)await reload(h,'#netInvite')
  assert.ok(await h.locator('#netInvite').inputValue()===secret,'刷新后邀请码变化')
  const hostId=broker?.ids().find(id=>id.startsWith('pm-room-'))
  if(broker){
   assert.ok(hostId)
   await broker.suspend(hostId)
   await h.waitForFunction(()=>document.querySelector('#peerNotice')?.innerText.includes('信令'))
   broker.resume(hostId)
   await h.waitForFunction(()=>document.querySelector('#peerNotice')?.innerText.trim()==='')
  }
  step='好友加入和观战'
  await g.locator('#peerCode').fill(secret.toLowerCase())
  await click(g,'netJoin')
  await ready(g,'.swapCard')
  await shown(h,'.swapCard')
  await w.locator('#peerCode').fill(secret)
  await click(w,'netWatch')
  await ready(w,'.mulligan')
  assert.equal(await w.locator('.swapCard').count(),0)
  assert.equal(await h.locator('.swapCard').count()+await g.locator('.swapCard').count(),9)
  const sessions=await Promise.all(all.map(session))
  assert.deepEqual(sessions.map(x=>x.seat),[0,1,-1])
  assert.equal(new Set(sessions.map(x=>x.code)).size,1)
  assert.equal(new Set(sessions.map(x=>x.token)).size,3)
  assert.ok(sessions.every(x=>x.mode==='peer'&&x.friendCode===secret))
  step='双方换牌'
  await click(g,'swapCard')
  await shown(g,'.swapCard.replace')
  await Promise.all([click(h,'redraw'),click(g,'redraw')])
  await Promise.all(all.map(p=>shown(p,'.battlehead')))
  assert.equal(await w.locator('.hcard,[data-act=pass],[data-act=netShare]').count(),0)
  for(const p of [h,g]){
   await click(p,'netShare')
   assert.ok(await p.locator('#netInvite').inputValue()===secret,'邀请观战应使用同一邀请码')
   await click(p,'dismiss')
  }
  console.log('PASS '+(live?'live':'isolated')+' three independent clients, room, invite, spectator, redraw and hidden hands')
  step='数据通道断开与自动重连'
  const count=await g.evaluate(()=>{rtcCheck.last.close();return rtcCheck.count})
  if(broker){
   await broker.suspend(hostId)
   try{await shown(g,'#netOffline')}finally{broker.resume(hostId)}
  }
  await g.waitForFunction(n=>rtcCheck.count>n&&rtcCheck.received>=2&&rtcCheck.last.readyState==='open',count)
  await absent(g,'#netOffline')
  assert.ok((await session(g)).token===sessions[1].token,'断线后座位应保持不变')
  step='推进至玩家第二轮'
  let actor=await h.locator('.turnTag.your').count()?h:g
  for(let n=0;n<4;n++){
   if(actor===g&&parseInt(await g.locator('.turnTag span').innerText())>=2)break
   const next=actor===h?g:h
   await pass(actor,next)
   actor=next
  }
  assert.ok(actor===g)
  step='玩家部署并核对三端'
   if(drops)await g.evaluate(()=>rtcCheck.fail='response')
  const hand=g.locator('.hcard.handUnit.usable').first()
  const id=await hand.getAttribute('data-card')
  await hand.click()
  await g.locator('.lower .gap').first().click()
  const unit='.unit[data-card="'+id+'"]'
  await Promise.all(all.map(p=>shown(p,unit)))
  const deployed=await g.locator(unit).getAttribute('data-unit')
   if(drops)assert.equal(await g.evaluate(()=>rtcCheck.discarded),1,'已确认部署的回复应被测试主动丢弃一次')
  for(const p of all)assert.equal(await p.locator(unit).getAttribute('data-unit'),deployed)
  step='刷新双方并恢复战场'
  await reload(g,unit)
  await reload(h,unit)
  assert.equal(await h.locator(unit).getAttribute('data-unit'),deployed)
  assert.equal(await g.locator(unit).getAttribute('data-unit'),deployed)
   if(drops)await g.evaluate(()=>rtcCheck.fail='request')
   await pass(g,h)
   if(drops){
    assert.equal(await g.evaluate(()=>rtcCheck.discarded),1)
    assert.equal(await g.evaluate(()=>rtcCheck.moves),2,'仅未抵达的结束回合请求应补交一次')
    console.log('PASS delivery loss, acknowledgement loss and identical next turn')
   }
   await pass(h,g)
  step='移动到前线'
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
  console.log('PASS reconnect, turn order, deploy, both players reload, move and strike',id,totals[0])
  step='房主投降并优先离席'
  await click(h,'quitBattle');await click(h,'agree')
  await shown(h,'.conclusion')
  assert.equal(await h.locator('.conclusion h1').innerText(),'战败')
  await click(h,'leaveBattle')
  await shown(h,'#peerCode')
  assert.equal(await session(h),null)
  assert.equal(await h.evaluate(()=>Object.keys(sessionStorage).some(x=>x.startsWith('pm.direct.host.'))),false)
  await Promise.all([g,w].map(p=>shown(p,'.conclusion')))
  assert.equal(await g.locator('.conclusion h1').innerText(),'胜利')
  assert.match(await w.locator('.conclusion h1').innerText(),/乙方玩家 获胜/)
  for(const p of [g,w]){
   await click(p,'leaveBattle');await shown(p,'#peerCode')
   assert.equal(await session(p),null)
  }
  if(broker){
   step='观众首次建卡组，切换联机方式后保留邀请码'
   await w.locator('#peerCode').fill(secret)
   await click(w,'netStarter')
   await shown(w,'#netDeck')
   const starter=await w.evaluate(key=>JSON.parse(localStorage.getItem(key)).decks[0],key)
   assert.equal(pm.validate(starter),'')
   assert.ok(await w.locator('#peerCode').inputValue()===secret)
   await w.locator('[data-act=netMode][data-val=server]').click()
   await shown(w,'#netAddress')
   await w.locator('[data-act=netMode][data-val=peer]').click()
   assert.ok(await w.locator('#peerCode').inputValue()===secret)
   step='上一局宽限期间可以开新房并关闭'
   await click(h,'netCreate');await ready(h,'#netRoom')
   assert.ok(await h.locator('#netInvite').inputValue()!==secret)
   await click(h,'netCancel');await shown(h,'#peerCode')
   assert.equal(await session(h),null)
   assert.equal(broker.stats().blocked,0)
  }
  assert.deepEqual(errors,[])
  console.log('PASS concession, host leaves first, final view for both remaining clients, session cleanup',broker?.stats()||'live broker')
 }catch(e){
  console.error('FAILED',step,broker?.stats()||'live broker',errors)
  for(const p of pages)console.error(await p.evaluate(()=>({
   screen:document.querySelector('main')?.className,
   status:document.querySelector('#netStatus')?.innerText,
   network:document.querySelector('#netOffline')?.innerText,
   turn:document.querySelector('.turnTag')?.innerText,
   hand:document.querySelectorAll('.hcard').length,
   channels:window.rtcCheck?.count,
   ownTurn:!!document.querySelector('.turnTag.your'),moves:window.rtcCheck?.moves,
   discarded:window.rtcCheck?.discarded,pending:document.querySelector('main')?.hasAttribute('data-lan-pending'),
   phase:window.rtcCheck?.last?.readyState
  })).catch(()=>null))
  throw e
 }finally{await br.close()}
}
test().catch(e=>{console.error(e.stack);process.exitCode=1})
