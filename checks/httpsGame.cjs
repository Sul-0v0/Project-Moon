'use strict'
// node checks/httpsGame.cjs [--release]
// Edge 访问保留域名。Playwright 扮演 HTTPS 入口，真实 HTTP 上游仅监听 IPv4 回环。
// 不生成证书，不解析域名，不篡改浏览器的 Origin，不启动任何公网服务。
const assert=require('node:assert/strict'),path=require('node:path'),http=require('node:http'),fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const {chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright'))
const {edgeArgs}=require('./peerFixture.cjs')
const {compiled,start,legalDeck,nonce,P}=require('./net.cjs')
const released=process.argv.includes('--release')
const file=path.join(__dirname,released?'../月亮计划卡牌对战.html':'preview.html')
const {makeServer,edition}=released?require('../联机服务.cjs'):compiled()
const domain='cards.example.invalid:8443',base='https://'+domain,key='ProjectMoon.cards.v11'
const action=(p,k)=>p.locator('[data-act="'+k+'"]:visible').first().click()
const visible=(p,s)=>p.locator(s).first().waitFor()
const session=p=>p.evaluate(k=>JSON.parse(sessionStorage.getItem(k+'.seat.'+location.pathname)),key)
const clean=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
async function test(){
 assert.ok(fs.existsSync(file),'请先生成预览，或传入 --release')
 const {server,close}=await start(file,makeServer({file,publicUrl:base}))
 const port=server.address().port
 assert.equal(server.address().address,'127.0.0.1')
 const traces=[],blocked=[],errors=[],pages=[]
 const hiddenName='对照房间'
 let step='启动',browser,inviteKey='',room='',otherSecret='',finished=false
 function upstream(method,route,headers,body){
  return new Promise((resolve,reject)=>{
   const req=http.request({host:'127.0.0.1',port,path:route,method,headers},res=>{
    const chunks=[]
    res.on('data',chunk=>chunks.push(chunk));res.on('error',reject)
    res.on('end',()=>resolve({status:res.statusCode,headers:res.headers,body:Buffer.concat(chunks)}))
   })
   req.on('error',reject);req.end(body)
  })
 }
 function inspect(client,headers,request,reply,pageURL){
  const data=JSON.parse(reply.body.toString('utf8')),origin=headers.origin
  const entry={client,op:request.op,method:request.move?.kind,origin,status:reply.status,private:data.private,count:data.rooms?.length,seat:data.seat}
  traces.push(entry)
  assert.equal(request.edition,edition)
  assert.equal(headers.host,domain)
  assert.equal(origin,pageURL.startsWith('file:')?'null':base)
  assert.equal(headers.referer,undefined)
  assert.equal(headers.cookie,undefined)
  assert.equal(reply.headers['access-control-allow-origin'],origin)
  assert.equal(reply.headers['cache-control'],'no-store')
  assert.ok(!reply.body.includes(hiddenName)&&!reply.body.includes(otherSecret),'不应显示未获邀请的其他房间')
  if(request.op==='list'){
   assert.equal(data.private,true)
   const authorized=!!inviteKey&&request.invite===inviteKey&&request.code===room
   assert.equal(data.rooms.length,authorized&&!finished?1:0)
   for(const x of data.rooms){
    assert.equal(x.code,room)
    assert.deepEqual(Object.keys(x).sort(),['code','names','phase','turn','viewers'])
   }
  }else if(request.op==='join'||request.op==='watch'){
   if(reply.status===200)assert.ok(request.invite===inviteKey&&request.code===room)
   else if(request.invite!==inviteKey){assert.equal(reply.status,403);assert.equal(data.code,'INVITE')}
  }else assert.equal(request.invite,undefined)
  if(data.seat===-1){assert.equal(data.history,undefined);assert.equal(data.invite,undefined)}
  if(data.seat===0||data.seat===1){
   assert.ok(data.invite?.startsWith(base+'/#room='+data.code+'&invite='))
   if(inviteKey)assert.ok(data.invite.endsWith(inviteKey))
  }
  if(data.state){
   if(data.state.phase==='over')finished=true
   assert.equal(data.state.seed,undefined)
   for(const [i,person] of data.state.p.entries()){
    assert.equal(person.deck,undefined)
    if(i!==data.seat){assert.equal(person.hand.length,0);assert.equal(person.reserved,0)}
   }
  }
 }
 async function client(name,d,site=pathToFileURL(file).href){
  const ctx=await browser.newContext({viewport:{width:1440,height:850},locale:'zh-CN',serviceWorkers:'block',reducedMotion:'reduce'})
  // 即使站点本身设置了 Cookie，API 也只使用游戏发放的座位凭据。
  await ctx.addCookies([{name:'pm_fixture',value:'unused',url:base+'/',secure:true}])
  await ctx.routeWebSocket(/.*/,ws=>{blocked.push('WebSocket');return ws.close({code:4003,reason:'offline test'})})
  await ctx.route(/^https?:\/\//i,async route=>{
   const req=route.request(),u=new URL(req.url())
   if(u.origin!==base){
    blocked.push(u.protocol+'//'+u.host)
    return route.abort('blockedbyclient')
   }
   try{
    const source=req.frame().url(),raw=await req.allHeaders(),headers={host:u.host}
    for(const k of ['origin','content-type','access-control-request-method','access-control-request-headers','cookie','referer'])if(k in raw)headers[k]=raw[k]
    const buffer=req.postDataBuffer()
    const reply=await upstream(req.method(),u.pathname+u.search,headers,buffer)
    if(req.method()==='POST'){
     assert.equal(u.pathname+u.search,'/pm')
     inspect(name,headers,JSON.parse(buffer.toString('utf8')),reply,source)
    }
    const output={...reply.headers}
    for(const k of ['content-length','transfer-encoding','connection','keep-alive'])delete output[k]
    await route.fulfill({status:reply.status,headers:output,body:reply.body})
   }catch(e){
    errors.push(e.message)
    await route.abort('failed').catch(()=>{})
   }
  })
  await ctx.addInitScript(({key,d,name})=>{
   if(!localStorage.getItem(key)){
    const decks=d?[{...d,uid:'D',style:0,name:'联机测试'}]:[]
    localStorage.setItem(key,JSON.stringify({decks,current:'D',nick:name,light:true,speed:0,volume:0,bgmVolume:0}))
   }
  },{key,d,name})
  const p=await ctx.newPage()
  p.setDefaultTimeout(18000)
  p.on('pageerror',e=>errors.push(name+' '+e.message))
  pages.push(p)
  await p.goto(site)
  if(site.startsWith('file:')){
   await action(p,'online')
   await p.locator('[data-act=netMode][data-val=server]').click()
  }
  await visible(p,'#netAddress')
  return p
 }
 async function connected(p){
  await p.waitForFunction(()=>document.querySelector('#netStatus.ok,#netStatus.bad'))
  if(!await p.locator('#netStatus.ok').count())throw Error(await p.locator('#netStatus').innerText())
 }
 async function connect(p,address){
  await p.locator('#netAddress').fill(address)
  await action(p,'netConnect');await connected(p)
  assert.equal(await p.locator('#netAddress').inputValue(),base)
 }
 async function reload(p,selector){
  const old=await session(p)
  await p.reload();await visible(p,selector)
  const next=await session(p)
  assert.ok(old.token===next.token&&old.seat===next.seat&&old.url===base&&next.url===base,'必须使用同一座位重连')
 }
 async function privateList(p,count){
  assert.equal(await p.locator('.lanMember').count(),count)
  assert.equal((await p.locator('#netList').innerText()).includes(hiddenName),false)
  if(!count)assert.match(await p.locator('#netList').innerText(),/仅限邀请|邀请已失效/)
 }
 try{
  const hidden=await upstream('POST','/pm',{host:domain,origin:base,'content-type':'application/json'},
   JSON.stringify({edition,op:'create',ticket:nonce(),nick:hiddenName,deck:legalDeck()}))
  assert.equal(hidden.status,200)
  otherSecret=JSON.parse(hidden.body).invite.split('&invite=')[1]
  assert.match(otherSecret,/^[0-9a-f]{32}$/)
  browser=await chromium.launch({channel:'msedge',headless:true,args:edgeArgs})
  step='本地文件拒绝非法网址'
  const h=await client('甲方房主',legalDeck())
  const invalid=['http://'+domain,'http://203.0.113.42:7860','ftp://cards.example.invalid/',
   'https://guest:pw@'+domain,base+'/rooms',base+'/?room=123456',base+'/#room=12345',
   base+'/#room=123456&invite=short',base+'/#invite='+'0'.repeat(32),'https://cards.example.invalid:65536/']
  for(const address of invalid){
   await h.locator('#netAddress').fill(address)
   await action(h,'netConnect')
   await visible(h,'#netStatus.bad')
   assert.equal(traces.length,0,'无效地址不得发起请求')
   assert.equal(blocked.length,0,'不应尝试连接明文公网地址')
  }
  step='本地文件连接 HTTPS 并创建私密房间'
  await connect(h,domain)
  await privateList(h,0)
  await action(h,'netCreate');await visible(h,'#netRoom')
  room=await h.locator('#netRoom').innerText()
  const invite=await h.locator('#netInvite').inputValue()
  inviteKey=invite.split('&invite=')[1]
  assert.match(inviteKey,/^[0-9a-f]{32}$/)
  assert.ok(invite===base+'/#room='+room+'&invite='+inviteKey)
  assert.equal((await session(h)).seat,0)
  assert.ok(!JSON.stringify(await clean(h)).includes(inviteKey))
  await reload(h,'#netInvite')
  assert.ok(await h.locator('#netInvite').inputValue()===invite)
  step='本地观众无邀请、只有房号或密钥错误'
  const w=await client('观众席',null)
  await connect(w,base)
  await privateList(w,0)
  await w.locator('[data-act=netTab][data-val="1"]').click()
  await w.locator('#netCode').fill(room)
  await action(w,'netEnter')
  await visible(w,'#netStatus.bad')
  assert.match(await w.locator('#netStatus').innerText(),/邀请/)
  assert.equal(await session(w),null)
  await connect(w,base+'/#room='+room+'&invite='+otherSecret)
  await privateList(w,0)
  await action(w,'netEnter')
  await visible(w,'#netStatus.bad')
  assert.match(await w.locator('#netStatus').innerText(),/邀请/)
  assert.equal(await session(w),null)
  assert.ok(!JSON.stringify(await clean(w)).includes(otherSecret))
  console.log('PASS file → simulated HTTPS, invalid URL rejection, invite-only list and no room enumeration')
  step='HTTPS 托管端打开邀请'
  const g=await client('乙方玩家',legalDeck(),invite)
  await connected(g)
  assert.equal(await g.evaluate(()=>location.origin),base)
  assert.ok(await g.locator('#netAddress').evaluate(el=>el.readOnly))
  assert.equal(await g.locator('#netCode').inputValue(),room)
  await privateList(g,1)
  await action(g,'netJoin')
  await Promise.all([visible(g,'.swapCard'),visible(h,'.swapCard')])
  assert.equal(new URL(g.url()).hash,'')
  assert.equal((await session(g)).seat,1)
  step='本地观众粘贴完整邀请、双方换牌'
  await connect(w,invite)
  await privateList(w,1)
  await action(w,'netWatch');await visible(w,'.mulligan')
  assert.equal(await w.locator('.swapCard').count(),0)
  assert.equal((await session(w)).seat,-1)
  await action(g,'swapCard')
  await Promise.all([action(h,'redraw'),action(g,'redraw')])
  const all=[h,g,w]
  await Promise.all(all.map(p=>visible(p,'.battlehead')))
  await reload(g,'.battlehead')
  await action(g,'netShare')
  assert.ok(await g.locator('#netInvite').inputValue()===invite)
  await action(g,'dismiss')
  assert.equal(await w.locator('.hcard,[data-act=pass],[data-act=netShare]').count(),0)
  console.log('PASS hosted full invitation, file spectator, private opening hands, reconnect and share')
  step='激活反制并重连、取消、部署、传递回合'
  let actor=await h.locator('.turnTag.your').count()?h:g,armed=false,played=false
  for(let i=0;i<22;i++){
   const other=actor===h?g:h
   await visible(actor,'.turnTag.your')
   const hands=actor.locator('.hcard.usable')
   const keys=await hands.evaluateAll(list=>list.map(x=>x.dataset.card))
   const counter=keys.find(id=>P.cards[id].type==='反制')
   if(counter&&!armed){
    await actor.locator('.hcard.usable[data-card="'+counter+'"]').first().click()
    await visible(actor,'.hcard.armed')
    await reload(actor,'.hcard.armed')
    assert.equal(await other.locator('.hcard.armed').count()+await w.locator('.hcard.armed').count(),0)
    await actor.locator('.hcard.armed').first().click()
    await actor.locator('.hcard.armed').waitFor({state:'detached'})
    armed=true
   }
   const unit=keys.find(id=>P.cards[id].unit)
   if(unit&&!played){
    await actor.locator('.hcard.usable[data-card="'+unit+'"]').first().click()
    await actor.locator('.lower .gap').first().click()
    await Promise.all(all.map(p=>visible(p,'.unit[data-card="'+unit+'"]')))
    played=true
   }
   if(armed&&played&&i>0)break
   await action(actor,'pass')
   await visible(other,'.turnTag.your')
   actor=other
  }
  assert.ok(armed&&played)
  step='观众退席并从 HTTPS 站点重新进入'
  await action(w,'quitBattle');await visible(w,'#netAddress')
  await w.goto(invite);await connected(w)
  await action(w,'netWatch');await visible(w,'.battlehead')
  assert.equal(new URL(w.url()).hash,'')
  assert.equal(await w.locator('.hcard').count(),0)
  step='认输和清理房间'
  await action(h,'quitBattle');await action(h,'agree')
  await Promise.all(all.map(p=>visible(p,'.conclusion')))
  assert.equal(await h.locator('.conclusion h1').innerText(),'战败')
  assert.equal(await g.locator('.conclusion h1').innerText(),'胜利')
  assert.match(await w.locator('.conclusion h1').innerText(),/乙方玩家 获胜/)
  for(const p of all){
   await action(p,'leaveBattle')
   await connected(p)
   await privateList(p,0)
   assert.equal(await session(p),null)
  }
  await connect(h,invite);await privateList(h,0)
  assert.deepEqual(blocked,[])
  assert.deepEqual(errors,[])
  assert.equal(traces.filter(t=>t.op==='watch'&&t.status===403).length,2)
  assert.ok(traces.some(t=>t.op==='join'&&t.origin===base&&t.status===200))
  for(const origin of ['null',base])assert.ok(traces.some(t=>t.op==='watch'&&t.origin===origin&&t.status===200))
  for(const method of ['swap','arm','cancel','play','end','concede'])assert.ok(traces.some(t=>t.method===method&&t.status===200),method)
  console.log('PASS private reactions, deploy, turns, hosted spectator, concede and close',traces.length,'real loopback API requests')
 }catch(e){
  console.error('FAILED',step,errors,blocked,traces.slice(-4))
  for(const p of pages)console.error(await p.evaluate(()=>({
   page:location.protocol,status:document.querySelector('#netStatus')?.innerText,
   offline:!!document.querySelector('#netOffline'),room:!!document.querySelector('#netRoom'),
   swap:document.querySelectorAll('.swapCard').length,battle:!!document.querySelector('.battlehead')
  })).catch(()=>null))
  throw e
 }finally{await browser?.close();await close()}
}
test().catch(e=>{console.error(e.stack);process.exitCode=1})
