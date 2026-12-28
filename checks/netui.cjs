'use strict'
const path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict')
const {chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules','playwright'))
const {start,makeHTML,file,P,legalDeck}=require('./net.cjs')
const fs=require('node:fs'),build=require('../build.cjs')
const built=process.argv.includes('--built')
const htmlFile=built?path.join(__dirname,'..','月亮计划卡牌对战.html'):file
const serverFile=path.join(__dirname,'..','联机服务.cjs')
const probe=process.argv.includes('--escaped')?"\n// source probe ' ` $" + "{x} </script> </ScRiPt> \\\\ ' \" 日":''
const KEY='ProjectMoon.cards.v11'
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const a=(p,k)=>p.locator('[data-act="'+k+'"]:visible').first()
const click=(p,k)=>a(p,k).click()
const shot=async(p,name)=>{
 await p.evaluate(async()=>{await document.fonts.ready;await Promise.all(Array.from(document.images,img=>img.decode()))})
 await p.waitForTimeout(140);await p.screenshot({path:path.resolve(__dirname,'net-'+name+'.png')})
}
const notBusy=p=>p.waitForSelector('main:not([data-lan-pending])')
async function status(p){
 await p.waitForSelector('.lanStatus.ok')
}
;(async()=>{
 const compiled="'use strict'\n"+build.core+'\n'+build.read('support/server.cjs')+probe+'\n'
 const source=built?fs.readFileSync(serverFile,'utf8'):compiled
 if(!built)makeHTML(probe)
 else console.log('Root server matches current engine:',source===compiled)
 const {url,close}=built?await start(htmlFile,require(serverFile).makeServer()):await start()
 let br,clients=[],errors=[]
 try{
  br=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-networking','--no-first-run']})
  async function client(name,d,site=url){
   const ctx=await br.newContext({viewport:{width:1440,height:850},locale:'zh-CN',reducedMotion:'reduce'})
   const p=await ctx.newPage(),responses=[]
   clients.push(p)
   await p.addInitScript(({KEY,d,name})=>{
    if(!localStorage.getItem(KEY)){
     const decks=d?[{...d,name:'联防 · 调度',uid:'D',style:0}]:[]
     localStorage.setItem(KEY,JSON.stringify({decks,current:'D',nick:name,light:true,volume:0}))
    }
   },{KEY,d,name})
   p.setDefaultTimeout(16000)
   p.on('pageerror',e=>{errors.push(e.message);console.log(name,e.stack?.slice(-550))})
   p.on('console',m=>{
    if(m.type()==='error'&&!/ERR_INTERNET_DISCONNECTED|ERR_FAILED|ERR_ABORTED/.test(m.text()))console.log(name,m.text().slice(0,250))
   })
   p.on('response',async r=>{
    if(r.url()!==url+'/pm'||r.request().method()!=='POST')return
    try{let data=await r.json();if(data.state)responses.push(data)}catch{}
   })
   p.responses=responses
   await p.goto(site)
   return p
  }
  const A=await client('房主',legalDeck(),pathToFileURL(htmlFile).href)
  await click(A,'online')
  await A.locator('[data-act=netMode][data-val=server]').click()
  await shot(A,'连接')
  await click(A,'netGuide');await A.locator('.lanInstructions').waitFor()
  const [download]=await Promise.all([A.waitForEvent('download'),click(A,'netDownload')])
  assert.equal(download.suggestedFilename(),'联机服务.cjs')
  const result=fs.readFileSync(await download.path(),'utf8')
  assert.equal(result===source,true,'Downloaded server does not match the compiler output')
  await download.delete()
  console.log('PASS byte-identical Node server exported from',built?'root release':'latest preview',Buffer.byteLength(result),'bytes',probe?'with embedded quotes, backticks and HTML end tags':'')
  await click(A,'dismiss')
  await A.locator('#netAddress').fill(url)
  await click(A,'netConnect');await status(A)
  await click(A,'netCreate')
  const code=await A.locator('#netRoom').textContent()
  assert.match(code,/^\d{6}$/)
  await shot(A,'等待');await A.reload()
  await A.locator('#netRoom').waitFor()
  assert.equal(await A.locator('#netRoom').textContent(),code)
  const invite=await A.locator('#netInvite').inputValue()
  assert.equal(invite,url+'/#room='+code)
  const B=await client('访客',legalDeck(),invite)
  await status(B);assert.equal(await B.locator('#netCode').inputValue(),code)
  await shot(B,'房间')
  await B.setViewportSize({width:390,height:844});await shot(B,'房间手机')
  await B.setViewportSize({width:1440,height:850});await click(B,'netJoin')
  await Promise.all([A,B].map(p=>p.locator('.swapCard').first().waitFor()))
  const O=await client('观众',null)
  await click(O,'online');await status(O)
  await shot(O,'观战入口')
  await O.setViewportSize({width:360,height:780});await shot(O,'观战入口手机')
  await O.setViewportSize({width:1440,height:850})
  await click(O,'netWatch')
  await O.locator('.mulligan').waitFor()
  assert.equal(await O.locator('.swapCard').count(),0)
  assert.equal((await A.locator('.swapCard').count())+(await B.locator('.swapCard').count()),9)
  await click(B,'swapCard');await Promise.all([click(A,'redraw'),click(B,'redraw')])
  await Promise.all(clients.map(p=>p.locator('.battlehead').waitFor()))
  assert.equal(await O.locator('.hcard,[data-act=pass]').count(),0)
  assert.equal(await A.locator('.turnTag.your').count()+await B.locator('.turnTag.your').count(),1)
  await shot(O,'观战')
  let p=await A.locator('.turnTag.your').count()?A:B,q=p===A?B:A
  await q.context().setOffline(true)
  await q.locator('#netOffline').waitFor()
  let dropped=false
  // 模拟行动被服务端接收、但响应在送达前丢失。重连后只应结束一次回合。
  async function interrupt(route){
   const req=route.request()
   if(req.method()==='POST'&&req.postDataJSON().move?.kind==='end'&&!dropped){
    const response=await route.fetch()
    assert.ok(response.ok())
    dropped=true
    await route.abort('failed')
   }else await route.continue()
  }
  await p.route(url+'/pm',interrupt)
  await click(p,'pass')
  await p.locator('#netOffline').waitFor()
  await p.unroute(url+'/pm',interrupt)
  assert.ok(dropped)
  await q.context().setOffline(false);await q.locator('.turnTag.your').waitFor()
  await p.locator('#netOffline').waitFor({state:'detached'})
  assert.equal(await p.locator('.turnTag.your').count(),0)
  assert.equal(p.responses.at(-1).state.turn,2)
  await q.locator('#netOffline').waitFor({state:'detached'})
  console.log('PASS offline file, browser invite, spectator opening and reconnect')
  ;[p,q]=[q,p]
  let armed=false,played=false
  for(let turn=0;turn<24;turn++){
   await p.locator('.turnTag.your').waitFor()
   const active=p.locator('.hcard.usable')
   let reacting,actor
   for(let i=0;i<await active.count();i++){
    const h=active.nth(i),c=P.cards[await h.getAttribute('data-card')]
    if(c.type==='反制'&&!reacting)reacting=h
    if(c.unit&&!actor)actor=h
   }
   if(reacting&&!armed){
    const id=await reacting.getAttribute('data-card')
    await reacting.click()
    await p.locator('.hcard.armed').first().waitFor()
    await p.reload()
    await p.locator('.hcard.armed').first().waitFor()
    await wait(120)
    assert.equal(await p.locator('.hcard.armed').first().getAttribute('data-card'),id)
    assert.equal(await O.locator('.armed').count(),0)
    assert.equal(await q.locator('.armed').count(),0)
    await p.locator('.hcard.armed').first().click()
    await p.locator('.hcard.armed').waitFor({state:'detached'})
    armed=true
   }
   if(actor&&!played){
    const uid=await actor.getAttribute('data-card')
    await actor.click();await p.locator('.gap').first().click()
    for(let i=0;i<3&&await p.locator('.unit.aimable').count();i++)await p.locator('.unit.aimable').first().click()
    await notBusy(p)
    await O.locator('.unit[data-card="'+uid+'"]').first().waitFor()
    await q.locator('.unit[data-card="'+uid+'"]').first().waitFor()
    played=true
    await shot(O,'旁观战场')
   }
   if(played&&armed)break
   await click(p,'pass')
   ;[p,q]=[q,p]
  }
  assert.ok(armed&&played)
  for(const r of O.responses){
   assert.equal(r.seat,-1)
   for(const seat of r.state.p){
    assert.equal(seat.hand.length,0)
    assert.equal(seat.reserved,0)
    assert.equal(seat.deck,undefined)
   }
   assert.equal(r.history,undefined)
  }
  await click(O,'quitBattle');await status(O)
  await O.locator('#netCode').fill(code)
  assert.equal(await O.locator('#netEnter').textContent(),'观战')
  await click(O,'netEnter');await O.locator('.battlehead').waitFor()
  await O.setViewportSize({width:390,height:844});await shot(O,'旁观手机')
  assert.equal(await O.locator('.turnTag small').isVisible(),false,'观战窄屏重复显示了回合文字')
  assert.ok(await O.locator('.turnTag span').evaluate(el=>parseFloat(getComputedStyle(el).fontSize)>=10),'观战轮次不可见')
  await O.setViewportSize({width:812,height:375});await shot(O,'旁观横屏')
  assert.equal(await O.locator('.turnTag small').isVisible(),false)
  await O.setViewportSize({width:390,height:844})
  await click(A,'quitBattle');await click(A,'agree')
  await Promise.all(clients.map(c=>c.locator('.conclusion').waitFor()))
  assert.equal(await A.locator('.conclusion h1').textContent(),'战败')
  assert.equal(await B.locator('.conclusion h1').textContent(),'胜利')
  assert.match(await O.locator('.conclusion h1').textContent(),/访客 获胜/)
  for(const client of clients){await click(client,'leaveBattle');await status(client)}
  await click(A,'netCreate');await A.locator('#netRoom').waitFor()
  await click(A,'netCancel');await status(A)
  await A.locator('#netAddress').fill(invite);await click(A,'netConnect');await status(A)
  assert.equal(await A.locator('#netCode').inputValue(),code)
  await click(A,'netHome');await A.locator('.tile-online').waitFor()
  assert.deepEqual(errors,[])
  console.log('PASS 2 players + 1 viewer, mobile room, code URL, state recovery, hidden reaction, unit deployment, concede, observer leave/rejoin, close room')
 }catch(e){
  for(let i=0;i<clients.length;i++){
   const p=clients[i]
   await p.screenshot({path:'checks/net-debug'+i+'.png'}).catch(()=>{})
   console.log(i,await p.locator('body').innerText().then(t=>t.slice(0,300)).catch(()=>'closed'))
  }
  throw e
 }finally{await br?.close();await close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
