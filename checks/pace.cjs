'use strict'
// node checks/pace.cjs 使用已有 gallery.html 和独立无头 Edge，不生成或覆盖任何网页。
const path=require('node:path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright'))
const {pm:P}=require('../build.cjs')
const file=pathToFileURL(path.join(__dirname,'gallery.html')).href

// 使用正式卡牌、引擎和公开视图。指令有群伤、亡语与衍生牌，给暂停、跳过留下可观察的后续事件。
function scene(){
 const seed=P.rng(91),key='L-019'
 const cards=['L-001','L-002']
 const d=[P.build([0,1,7],0,[...cards,key],seed),P.build([0,7,1],1,cards,seed)]
 const s=P.newGame(d,{first:0,seed:193})
 for(let p of [0,1])assert(P.act(s,p,{kind:'swap',ids:[]}))
 for(let p of [0,1]){
  const me=s.p[p]
  me.deck.push(...me.hand.splice(0).map(i=>i.key));me.ap=me.cap=5
  const take=k=>{
   const at=me.deck.indexOf(k)
   assert(at!==-1,k+' 不在预置卡组')
   me.deck.splice(at,1)
  }
  for(let k of cards){
   take(k)
   const unit=P.soldier(s,p,k)
   unit.born=-1
   me.back.push(unit)
  }
  if(p===0){take(key);P.give(s,p,key)}
 }
 const before=P.view(s,0), move=P.moves(s,0).find(a=>a.kind==='play'&&a.id===s.p[0].hand[0].id)
 assert(move && P.act(s,0,move),'指令没有成功结算')
 const after=P.view(s,0),events=after.log.slice(before.log.length)
 assert(events.some(e=>e.kind==='order'&&e.key===key))
 assert(events.length>=4)
 return {key,name:P.cards[key].name,truth:s,before,after,events}
}

async function check(br){
 const page=await br.newPage({locale:'zh-CN',viewport:{width:1470,height:900},reducedMotion:'no-preference'})
 const errors=[]
 page.setDefaultTimeout(5500)
 page.on('pageerror',e=>errors.push(e.stack||e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,280))})
 const button=act=>page.locator('[data-act="'+act+'"]:visible').first()
 const hit=act=>button(act).click()
 const overlay=page.locator('#resolution')
 const prefs=()=>page.evaluate(()=>({speed:dev.db.speed,light:dev.db.light}))
 const dialog=page.locator('#dialog')
 const panel=async()=>{
  await hit('settings')
  await page.locator('#battleSpeed').waitFor()
 }
 const options=async(speed,light)=>{
  assert.deepEqual(await prefs(),{speed,light})
  assert.equal(await page.locator('#battleSpeed').inputValue(),String(speed))
  assert.equal(await page.locator('#reduce').isChecked(),light)
 }
 const configure=async(speed,light,reload=false)=>{
  await panel()
  await page.locator('#battleSpeed').selectOption(String(speed))
  await page.locator('#reduce').setChecked(light)
  await options(speed,light)
  if(reload){
   await page.reload({waitUntil:'load'})
   await panel()
   await options(speed,light)
  }
  await hit('dismiss')
  await dialog.waitFor({state:'hidden'})
 }
 await page.goto(file,{waitUntil:'load'})
 const missing=await page.evaluate(()=>['enterBattle','playResolution','finishResolution','changePlaySpeed'].filter(k=>typeof globalThis.dev?.[k]!=='function'))
 assert.deepEqual(missing,[],'gallery.html 缺少调试入口 '+missing.join(', '))
 assert.deepEqual(await prefs(),{speed:1,light:false})
 for(const [speed,light] of [[1.6,false],[2.5,false],[0,true],[1,true],[0.65,false]])await configure(speed,light,true)
 console.log('PASS 设置五档重载、即时数值 0、减少动画独立')
 const fixture=scene()
 const begin=async()=>page.evaluate(f=>{
  dev.enterBattle({truth:f.truth,state:f.before,seat:0,online:false,names:['我方','对方'],deck:'',theme:''})
  const probe=window.paceProbe={done:0,t0:performance.now()}
  dev.playResolution(f.events,f.after,()=>{probe.done++;probe.elapsed=performance.now()-probe.t0})
  return {done:probe.done,presenting:!!dev.game.presenting}
 },fixture)
 const paused=async value=>{
  await page.waitForFunction(value=>{
   const el=document.querySelector('#resolution')
   return el && (el.dataset.paused==='true')===value && !!dev.game.presenting
  },value)
 }
 const digest=()=>page.evaluate(()=>{
  const el=document.querySelector('#resolution')
  return {
   paused:el?.dataset.paused,body:el?.innerText,step:el?.dataset.step,
   progress:el?.querySelector('.fxProgress b')?.style.transform,
   animationTimes:[...(el?.querySelector('.fxScene')?.getAnimations({subtree:true})||[])].map(a=>a.currentTime),
   cards:[...(el?.querySelectorAll('[data-card]')||[])].map(c=>c.dataset.card),
   completed:paceProbe.done,version:dev.game.state.version,
   log:dev.game.state.log.length
  }
 })
 const freeze=async()=>{
  await paused(true)
  await page.waitForTimeout(120)
  const before=await digest()
  assert.equal(before.completed,0)
  assert(before.step && before.progress,'画面未给出步骤或进度')
  assert.equal(await button('pauseResolution').getAttribute('aria-pressed'),'true')
  await page.waitForTimeout(2400)
  assert.deepEqual(await digest(),before,'暂停时卡牌、文案或结算发生变化')
  assert(await overlay.isVisible())
 }
 const complete=async()=>{
  await page.waitForFunction(()=>paceProbe.done>0&&!dev.game?.presenting)
  await overlay.waitFor({state:'hidden'})
  assert.equal(await overlay.count(),0,'演示结束后残留遮罩')
  assert.equal(await page.locator('#arena').evaluate(e=>e.inert||e.hasAttribute('data-playing')),false,'行动结束后战场仍被锁定')
  const actual=await page.evaluate(()=>({count:paceProbe.done,state:dev.game.state}))
  assert.equal(actual.count,1,'重复提交结算')
  for(const part of ['p','front','log','turn','version','active','phase'])assert.deepEqual(actual.state[part],fixture.after[part],'演示后状态不一致 '+part)
 }
 const repeatSkip=async()=>{
  await page.evaluate(()=>{dev.finishResolution();dev.finishResolution()})
  await page.waitForTimeout(100)
  await complete()
 }
 const leave=async()=>{
  await page.evaluate(()=>dev.actMap.leaveBattle())
  await page.locator('.tile-duel').waitFor()
  assert.equal(await overlay.count(),0)
  assert.equal(await page.evaluate(()=>dev.game),null)
 }
 const showOrder=async()=>{
  await overlay.waitFor({state:'visible'})
  await page.waitForFunction(({name,key})=>{
   const e=document.querySelector('#resolution')
   return e && (e.textContent.includes(name)||[...e.querySelectorAll('[data-card]')].some(el=>el.dataset.card===key))
  },{name:fixture.name,key:fixture.key})
 }
 await begin()
 await showOrder()
 await page.keyboard.press('Space')
 await freeze()
 await page.keyboard.press('Space')
 await paused(false)
 await hit('pauseResolution')
 await paused(true)
 await page.keyboard.press('Escape')
 await complete()
 await repeatSkip()
 await leave()
 console.log('PASS 空格暂停、继续、面板暂停、Esc 和重复跳过')

 await configure(1,true)
 await begin()
 await showOrder()
 assert(await overlay.evaluate(el=>el.classList.contains('quiet')),'减少动画未生效')
 await hit('pauseResolution')
 await freeze()
 await hit('pauseResolution')
 await paused(false)
 await hit('pauseResolution')
 await paused(true)
 await page.evaluate(()=>dev.changePlaySpeed(0))
 await complete()
 await repeatSkip()
 assert.deepEqual(await prefs(),{speed:0,light:true})
 await leave()
 console.log('PASS 减少动画可见指令、按钮暂停与继续、暂停时改为即时')

 const instant=await begin()
 assert(!instant.presenting,'即时模式仍在排队')
 assert(!await overlay.isVisible(),'即时模式仍显示演示层')
 await complete()
 await repeatSkip()
 await leave()
 console.log('PASS 即时模式，最终状态与原结算一致')

 await configure(1.6,false)
 await begin()
 await showOrder()
 await page.keyboard.press('Space')
 await paused(true)
 await leave()
 const exited=await page.evaluate(()=>paceProbe.done)
 await page.waitForTimeout(2300)
 assert.deepEqual(await page.evaluate(()=>[dev.game,paceProbe.done,document.querySelectorAll('#resolution').length,document.body.dataset.screen]),[null,exited,0,'home'],'退出后出现残留结算')
 await begin()
 await showOrder()
 await hit('skipResolution')
 await complete()
 await leave()
 await begin()
 await showOrder()
 await page.waitForFunction(()=>paceProbe.done===1,null,{timeout:18000})
 await complete()
 await leave()
 console.log('PASS 1.6 倍自然结束及进度、动画时间、战场解锁')
 await page.setViewportSize({width:390,height:844})
 await begin()
 await showOrder()
 await hit('pauseResolution')
 await paused(true)
 const prior=await page.evaluate(()=>dev.replay.time)
 for(const rate of [2.5,0.65,1,1.6,2.5]){
  await hit('cycleRate')
  assert.equal((await prefs()).speed,rate)
  assert.equal(await button('cycleRate').textContent(),rate+'×')
  assert.equal(await page.evaluate(()=>dev.replay.time),prior)
 }
 await page.evaluate(()=>dev.changePlaySpeed(3))
 assert.equal((await prefs()).speed,2.5,'速度不能超过 2.5 倍')
 const ratio=await page.evaluate(async()=>{
  dev.actMap.pauseResolution()
  const r=dev.replay,initial=r.time,now=r.last
  for(let i=0;i<8&&r.time===initial;i++)await new Promise(requestAnimationFrame)
  return (r.time-initial)/Math.min(80,r.last-now)
 })
 assert(Math.abs(ratio-2.5)<.01,'实测倍速 '+ratio)
 await page.waitForFunction(()=>paceProbe.done===1,null,{timeout:12000})
 await complete()
 await leave()
 await page.reload({waitUntil:'load'})
 await panel()
 await options(2.5,false)
 assert.equal(await page.locator('#battleSpeed').evaluate(el=>Math.max(...Array.from(el.options,o=>Number(o.value)))),2.5)
 console.log('PASS 手机战斗倍速循环、上限、时间推进、正常结束与回到设置后仍为 2.5×')
 assert.deepEqual(errors,[])
 console.log('PASS 退出时清除暂停、定时器和演示层，可重新进入战斗')
}
;(async()=>{
 const br=await chromium.launch({channel:'msedge',headless:true,args:['--no-first-run','--disable-background-networking']})
 try{await check(br)}finally{await br.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
