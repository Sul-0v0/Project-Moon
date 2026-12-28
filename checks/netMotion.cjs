'use strict'
// 只在 checks 下生成临时页面，保留正式的 HTTP、协议、轮询、规则和动画。
// 用同一副真实卡组固定开场，确保每次都能连续验证两张反制、一次部署、移动和指令。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm')
const {chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright'))
const {P,nonce,start}=require('./net.cjs'),{read}=require('../build.cjs')
const root=path.join(__dirname,'..'),testFile=path.join(__dirname,'netMotion-'+process.pid+'.html')
const decks=[P.build([0,1,7],0,['L-001','L-002','K-034','K-034'],P.rng(35)),P.build([3,5,0],0,['H-033','R-001','R-018'],P.rng(23))]
function opening(ds){
 const s=P.newGame(ds,{first:0,seed:71})
 for(let p of [0,1])assert.ok(P.act(s,p,{kind:'swap',ids:[]}))
 for(let p of [0,1]){
  const side=s.p[p]
  side.hand=[];side.ap=side.cap=12
  const u=P.soldier(s,p,p?'H-033':'L-002')
  u.born=-1;side.back.push(u)
  for(const k of p?['R-001','R-018']:['K-034','K-034','L-001'])P.give(s,p,k)
 }
 return s
}
function service(){
 const out={exports:{}}
 vm.runInThisContext('(function(require,module,__dirname,PM){'+read('support/server.cjs')+'})')(require,out,root,{...P,newGame:opening})
 return out.exports
}
function prepare(){
 const probe=`
 window.motion={runs:[],scenes:[],send:netMove,skip:()=>finishResolution(),
  info(){return {state:game.state,history:game.history,playing:!!game.presenting,runs:this.runs,scenes:this.scenes}}}
 const renderStep=showScene
 showScene=function(r,step){
  renderStep(r,step)
  window.motion.scenes.push({kind:step.kind,key:step.e.key,cards:document.querySelectorAll('.fxReveal .cardf').length})
 }
 const present=playResolution
 playResolution=function(list,view,done){
  const rec={old:game.state.log.length,events:list.map(e=>e.no),end:view.log.length,version:view.version,done:0}
  window.motion.runs.push(rec)
  return present(list,view,()=>{rec.done++;done()})
 }
 `
 const safeFS={...fs,writeFileSync(file,contents){
  assert.equal(file,path.join(root,'checks','preview.html'))
  const at=contents.lastIndexOf('\n})();\n</script>')
  assert.ok(at>0&&contents.includes('function playResolution('),'请先合并战斗演示接口')
  fs.writeFileSync(testFile,contents.slice(0,at)+probe+contents.slice(at))
 }}
 const out={exports:{}}
 vm.runInThisContext('(function(require,module,__dirname,process){'+read('build.cjs')+'\n})')(m=>m==='fs'?safeFS:require(m),out,root,{argv:['node','build.cjs','--preview']})
 out.exports.compile()
}
async function test(){
 prepare()
 const longPause=process.argv.includes('--long-pause')
 let offset=0
 const {edition,makeServer}=service(),{url,close}=await start(testFile,makeServer({file:testFile,clock:()=>Date.now()+offset}))
 let br
 const errors=[]
 try{
  const req=async body=>{
   const res=await fetch(url+'/pm',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({edition,...body})}),data=await res.json()
   assert.ok(res.ok,data.error||res.statusText)
   return data
  }
  const {token,code}=await req({op:'create',ticket:nonce(),nick:'甲方',deck:decks[0]})
  const other=await req({op:'join',ticket:nonce(),nick:'乙方',code,deck:decks[1]})
  const watch=await req({op:'watch',ticket:nonce(),code})
  const readB=()=>req({op:'state',token:other.token,code})
  let b=await readB()
  const command=async move=>b=await req({op:'move',code,token:other.token,move,seq:b.seq,version:b.state.version})
  br=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-networking','--no-first-run']})
  const init=async (seat,token)=>{
   const ctx=await br.newContext({viewport:{width:1366,height:768},locale:'zh-CN',reducedMotion:'no-preference'})
   await ctx.addInitScript(({seat,token,code,url})=>{
    const key='ProjectMoon.cards.v11'
    localStorage.setItem(key,JSON.stringify({decks:[],light:false,volume:0}))
    sessionStorage.setItem(key+'.seat.'+location.pathname,JSON.stringify({code,token,url,seat}))
   },{seat,token,code,url})
   const page=await ctx.newPage()
   page.setDefaultTimeout(30000)
   page.actions=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',x=>{if(x.type()==='error')errors.push(x.text().slice(0,180))})
   page.on('request',r=>{if(r.url()===url+'/pm'&&r.method()==='POST')page.actions.push(r.postDataJSON())})
   await page.goto(url)
   await page.locator('.battlehead').waitFor()
   return page
  }
  const [p,o]=await Promise.all([init(0,token),init(-1,watch.token)])
  const info=page=>page.evaluate(()=>motion.info())
  const send=move=>p.evaluate(a=>motion.send(a),move)
  const settled=(page,v)=>page.waitForFunction(v=>!motion.info().playing&&motion.info().state.version===v,v)
  const refresh=page=>page.evaluate(()=>{
   window.dispatchEvent(new Event('online'))
   window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))
   document.dispatchEvent(new Event('visibilitychange'))
  })
  const home=await info(p)
  const aids=home.state.p[0].hand.filter(h=>h.key==='K-034')
  assert.equal(home.runs.length,0)
  assert.equal((await info(o)).runs.length,0)
  for(const [kind,id] of [['arm',aids[0].id],['cancel',aids[0].id],['arm',aids[0].id],['arm',aids[1].id]])await send({kind,id})
  assert.equal((await info(p)).history.length,4)
  assert.equal((await info(p)).runs.length,0)
  await Promise.all([o.waitForResponse(r=>r.url()===url+'/pm'&&r.status()===200),o.evaluate(()=>window.dispatchEvent(new Event('online')))])
  const privateCheck=await info(o)
  assert.equal(privateCheck.runs.length,0)
  assert.equal(privateCheck.history.length,0)
  assert.ok(privateCheck.state.p.every(side=>!side.hand.length&&!side.reserved))
  console.log('PASS 首帧前史、暗置和退款均未亮牌，观战没有私有记录')
  await send({kind:'end'});b=await readB()
  await Promise.all([settled(p,b.state.version),settled(o,b.state.version)])
  const before=b.state.log.length,active=b.state.p[1],def=b.state.p[0]
  await command({kind:'strike',id:active.back[1].id,targets:[def.back[1].id]})
  assert.equal(b.state.log.slice(before).filter(e=>e.kind==='counter'&&e.key==='K-034').length,2)
  const strike=b.state
  const pause=page=>page.locator('[data-act=pauseResolution]').click()
  await Promise.all([p,o].map(pause))
  assert.equal(await p.locator('#resolution').getAttribute('data-paused'),'true')
  if(longPause)offset=75000
  const sent=p.actions.length
  await refresh(p);await send({kind:'concede'})
  assert.equal(p.actions.length,sent,'播放期间不应重新拉取或提交')
  const card=active.hand.find(h=>h.key==='R-001')
  await command({kind:'play',id:card.id,at:0})
  const deployed=b.state.p[1].back.find(u=>u.key==='R-001')
  await command({kind:'advance',id:deployed.id,at:0})
  await command({kind:'play',id:active.hand.find(h=>h.key==='R-018').id})
  assert.equal(p.actions.length,sent,'部署移动指令不应中断前一批动画')
  const target=b.state.version
  if(longPause){
   // 等待真实的 45 秒保活。只调服务器时钟，让总暂停时长超过观众的 3 分钟有效期。
   await Promise.all([p,o].map(page=>page.waitForResponse(r=>r.url()===url+'/pm'&&r.request().postDataJSON().from===strike.log.length,{timeout:52000})))
   assert.equal((await info(p)).state.log.length,before)
   assert.equal((await info(o)).state.log.length,before)
   offset+=70000
   assert.ok((await readB()).connected[0])
   const viewer=await req({op:'state',token:watch.token,code})
   assert.equal(viewer.seat,-1)
   console.log('PASS 长暂停保活，观众未被清座，双方播放位置未推进')
  }
  await pause(p)
  await o.reload();await o.locator('.battlehead').waitFor();await settled(o,target)
  const restored=await info(o)
  assert.equal(restored.runs.length,0,'重载不应重放反制或指令')
  assert.ok(restored.state.p.every(side=>!side.hand.length&&!side.reserved))
  await settled(p,target)
  const current=await info(p)
  assert.deepEqual(current.state.log,b.state.log)
  assert.ok(current.runs.every(r=>r.done===1&&r.old+1===r.events[0]&&r.end===r.events.at(-1)))
  assert.deepEqual(current.runs.flatMap(r=>r.events),b.state.log.slice(home.state.log.length).map(e=>e.no))
  const kinds=current.runs.map(r=>r.events.map(no=>b.state.log[no-1].kind).filter(k=>['strike','counter','deploy','move','order'].includes(k))).filter(a=>a.length)
  assert.deepEqual(kinds,[['strike','counter','counter'],['deploy','move','order']])
  assert.deepEqual(current.scenes.filter(s=>s.cards).map(s=>[s.kind,s.key,s.cards]),[
   ['counter','K-034',1],['counter','K-034',1],['deploy','R-001',1],['order','R-018',1]
  ])
  assert.ok(p.actions.some(a=>a.op==='state'&&a.from===current.runs.at(-1).old))
  console.log('PASS 受击双反制与积压部署、移动、指令分批衔接，无重复、遗漏或抢播，重载旁观席不重播')
  await command({kind:'end'})
  await Promise.all([settled(p,b.state.version),settled(o,b.state.version)])
  const mine=(await info(p)).state.p[0].hand.find(h=>h.key==='L-001')
  await send({kind:'play',id:mine.id,at:0})
  await p.waitForFunction(()=>motion.info().playing)
  await p.evaluate(()=>motion.skip())
  await Promise.all([settled(p,b.state.version+1),settled(o,b.state.version+1)])
  const done=await info(p)
  assert.equal(done.runs.at(-1).done,1)
  assert.equal(done.state.p[0].back[0].key,'L-001')
  assert.deepEqual(done.state.log,(await info(o)).state.log)
  await send({kind:'concede'})
  await Promise.all([p,o].map(c=>c.locator('.conclusion').waitFor()))
  assert.deepEqual(errors,[])
  console.log('PASS 本人出牌、立即结算、观战追赶和认输结果一致')
 }catch(e){if(errors.length)console.log(errors);throw e}
 finally{await br?.close();await close()}
}
test().catch(e=>{console.error(e.stack?.slice(0,1200));process.exitCode=1}).finally(()=>{if(fs.existsSync(testFile))fs.unlinkSync(testFile)})
