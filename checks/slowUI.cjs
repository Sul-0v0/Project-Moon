'use strict'
// 由父级更新 checks/gallery.html 后运行 node checks/slowUI.cjs。
// 使用真实的交战与反制逻辑，浏览器端只点击可见元素，直接读取界面状态做断言。
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const {chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules','playwright'))
const {pm:P}=require('../build.cjs')
const gallery=path.resolve(__dirname,'gallery.html')
const id=name=>P.origin[name].id
const troop=id('惩戒部员工'),victim=id('安保盾牌'),order=id('本能工作'),second=id('洞察工作')
const counter1=id('缴纳罚金'),counter2=id('现场摄录')
function fixture(){
 const self=[troop,order,second,id('控制部员工'),id('精神伤害护盾')],enemy=[victim,counter2,counter1,id('可靠的警备员')]
 const a=P.build([0,1,2],0,self,P.rng(107)),b=P.build([1,2,0],2,enemy,P.rng(515))
 const s=P.newGame([a,b],{first:1,seed:704})
 for(let i of [0,1])assert.ok(P.act(s,i,{kind:'swap',ids:[]}))
 const slots=[self,enemy]
 for(const p of [0,1]){
  const pl=s.p[p]
  pl.round=p?10:9;pl.ap=pl.cap=pl.round
  const stock=pl.deck.concat(pl.hand.map(i=>i.key))
  pl.hand=[]
  for(const key of slots[p]){
   const i=stock.indexOf(key)
   assert.ok(i>=0,key);stock.splice(i,1);P.give(s,p,key)
  }
  // 留出此前回合的抽牌空间，避免开局动画中出现额外的同名牌。
  pl.deck=stock.filter(k=>!slots[p].includes(k)).slice(0,31)
 }
 s.turn=19
 function move(key,kind){
  const h=s.p[1].hand.find(i=>i.key===key)
  const m=P.moves(s,1).find(m=>m.id===h.id&&m.kind===kind)
  assert.ok(m,key);assert.ok(P.act(s,1,m),key)
 }
 move(victim,'play')
 // 手牌中顺序相反，防止把列表顺序误认为激活顺序。
 move(counter1,'arm');move(counter2,'arm')
 assert.ok(P.act(s,1,{kind:'end'}))
 assert.equal(s.active,0);assert.equal(s.p[0].ap,10)
 assert.equal(s.p[1].ap,6)
 assert.equal(s.p[1].hand.filter(h=>h.armed).length,2)
 return {truth:s,start:s.log.length}
}

// 在页面上记录步骤及亮牌时长。计时从首次看见这个步骤开始，允许中间夹入伤害特效。
function boot(truth){
 dev.db.light=false
 dev.db.speed=1
 dev.enterBattle({truth,state:PM.view(truth,0),seat:0,online:false,deck:'',names:['我方','AI · K公司'],theme:'安保反击'})
 window.sequence=[]
 const record=()=>{
  const box=document.getElementById('resolution')
  const step=box?.dataset.step||box?.querySelector('[data-step]')?.dataset.step
  if(!box||!step||!dev.game.presenting||!box.getClientRects().length)return
  const card=box.querySelector('.cardf[data-card]')?.dataset.card||''
  const last=window.sequence.at(-1)
  if(last?.step!==step||last?.card!==card)window.sequence.push({step,card,at:Math.round(performance.now())})
 }
 new MutationObserver(record).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-step','data-card','hidden']})
 return Promise.all([...Array.from(document.images,img=>img.decode()),document.fonts.ready]).then(()=>true)
}
function state(start){
 const {truth:t,state:v,choice,presenting}=dev.game
 const unit=PM.units(t,0)[0],other=PM.units(t,1)[0]
 return {
  ap:t.p[0].ap,shown:v.p[0].ap,enemyAP:t.p[1].ap,
  version:t.version,hp:unit?.hp,other:other?.hp,move:unit?.moves,hit:unit?.hits,
  armor:unit?.flags.A||0,regen:unit?.flags.R||0,count:PM.units(t,0).length,
  counters:t.p[1].hand.filter(h=>h.armed).length,enemyCards:t.p[1].hand.length,
  current:t.active,selected:choice?.id||null,busy:!!presenting,
  events:t.log.slice(start).filter(e=>['deploy','move','strike','order','counter'].includes(e.kind)).map(e=>[e.kind,e.key,e.n])
 }
}
async function run(br,width,height,tag){
 const errors=[],mobile=width<600,{truth,start}=fixture()
 const page=await br.newPage({viewport:{width,height},locale:'zh-CN',reducedMotion:'no-preference',hasTouch:mobile,deviceScaleFactor:1})
 page.setDefaultTimeout(14000)
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack?.slice(0,350))})
 const loc=s=>page.locator(s)
 const hand=key=>loc('.hcard[data-card="'+key+'"]')
 const tile=key=>loc('.lane .unit[data-card="'+key+'"]:not(.ghost)')
 const tap=async l=>mobile?l.tap():l.click()
 const screenshot=n=>page.screenshot({path:path.join(__dirname,'慢动作-'+tag+'-'+n+'.png'),animations:'allow'})
 const ready=async()=>{
  await page.waitForFunction(()=>!dev.game.presenting&&!dev.game.busy)
  await page.waitForFunction(()=>!document.querySelector('#resolution [data-act=skipResolution]')?.getClientRects().length)
 }
 const check=async(ap,actions,ownHP,enemyHP)=>{
  await ready()
  const x=await page.evaluate(state,start)
  assert.equal(x.ap,ap,'真实行动点')
  assert.equal(x.shown,ap,'视图行动点')
  assert.equal(+await loc('.playerbar.mine .apbar b').textContent(),ap,'界面行动点')
  assert.equal(x.current,0,'意外切换回合')
  assert.equal(x.enemyAP,6,'预留过费用的反制不能再次扣费')
  assert.equal(x.version,truth.version+actions,'同一行动只允许提交一次')
  assert.equal(x.selected,null,'残留选择')
  assert.equal(x.count,1,'单位数量')
  assert.deepEqual([x.hp,x.other],[ownHP,enemyHP],'战斗血量')
  assert.equal(x.move,actions>=2?1:0)
  assert.equal(x.hit,actions>=3?1:0)
  assert.equal(x.counters,actions>=4?0:2)
  assert.equal(x.regen,actions>=4?1:0)
  assert.equal(x.armor,actions>=5?1:0)
  const events=[['deploy',troop,3],['move',troop,1],['strike',troop,1],['order',order,1],['counter',counter1,0],['counter',counter2,0],['order',second,2]]
  assert.deepEqual(x.events,events.slice(0,actions+(actions>=4?2:0)),'确认每次行动只记录一次且按激活次序触发')
 }
 const until=async(step,key='')=>{
  await page.waitForFunction(({step,key})=>{
   const r=document.querySelector('#resolution')
   if(!r||!dev.game.presenting||!r.getClientRects().length)return false
   if(r.dataset.step!==step&&!r.querySelector('[data-step="'+step+'"]'))return false
   if(!key)return true
   return !!r.querySelector('.cardf[data-card="'+key+'"]')?.getClientRects().length
  },{step,key})
 }
 async function frame(step,name,key='',delay=185){
  await until(step,key)
  // 演出采用独立时钟，大图加载或设备较慢时按真实画面进度采帧。
  if(['move','strike'].includes(step)){
   const trail=step==='move'?'slidePath':'strikePath'
   await page.waitForFunction(({trail,ratio})=>{
    const target=document.querySelector('#resolution .'+trail)
    return target?.getAnimations().some(a=>{
     const n=Number(a.effect.getTiming().duration)
     return n>0&&a.currentTime>=ratio*n
    })
   },{trail,ratio:step==='move'?.44:.48})
  }else if(delay)await page.waitForTimeout(delay)
  if(key){
   const card=loc('#resolution .cardf[data-card="'+key+'"]:visible')
   assert.equal(await card.count(),1,'应只看到当前亮牌')
   const r=await card.boundingBox()
   assert.ok(r&&r.width>=(mobile?114:145)&&r.height>r.width,'亮牌尺寸异常 '+key+' '+JSON.stringify(r))
   assert.ok(r.x>=-2&&r.x+r.width<=width+2&&r.y>=-2&&r.y+r.height<=height+2,'亮牌超出视口 '+JSON.stringify(r))
  }
  assert.ok(await page.evaluate(()=>!!dev.game.presenting),'捕捉到过短的步骤 '+step)
  await screenshot(name)
 }
 try{
  await page.goto(pathToFileURL(gallery).href)
  assert.ok(await page.evaluate(()=>!!globalThis.dev?.enterBattle),'gallery.html 未导出 dev.enterBattle')
  await page.evaluate(boot,truth)
  assert.equal(await page.evaluate(()=>dev.db.light||matchMedia('(prefers-reduced-motion: reduce)').matches),false)
  assert.equal(await hand(troop).count(),1)
  assert.equal(await hand(troop).locator('.paySquare em').textContent(),'部署')
  await tap(hand(troop))
  const gap=loc('.lane.lower .gap').first()
  assert.ok(await gap.isVisible(),'未提供部署空位')
  await tap(gap)
  await frame('deploy','01部署',troop,445)
  await check(7,1,3,4)
  assert.equal(await tile(troop).locator('.paySquare em').textContent(),'行动')
  assert.equal(+await tile(troop).locator('.paySquare b').textContent(),1)
  await tap(tile(troop))
  await tap(loc('.lane.front .gap').first())
  await frame('move','02移动','',415)
  await frame('impact','02移动触发技能','',205)
  await check(6,2,3,3)
  assert.equal(await loc('.lane.front .unit[data-card="'+troop+'"]').count(),1)
  await tap(tile(troop))
  assert.ok(await tile(victim).evaluate(el=>el.classList.contains('aimable')),'攻击目标未高亮')
  await tap(tile(victim))
  await frame('strike','03攻击','',360)
  await frame('impact','03伤害与回击','',185)
  await check(5,3,2,1)
  await tap(hand(order))
  assert.ok(await tile(troop).evaluate(el=>el.classList.contains('aimable')))
  await tap(tile(troop))
  await frame('order','04指令',order,405)
  await frame('counter','05反制缴纳罚金',counter1,405)
  await frame('counter','06反制现场摄录',counter2,405)
  await check(4,4,4,1)
  const after=await page.evaluate(state,start)
  assert.equal(after.enemyCards,4,'缴纳罚金获得一怀表、两张反制共抽两张')
  await tap(hand(second))
  // 双击同一目标，随后点跳过。即使还有足够行动点也不能重复执行该指令。
  await tile(troop).dblclick({delay:15})
  await until('order',second)
  const skip=loc('#resolution [data-act=skipResolution]').first()
  await skip.waitFor({state:'visible'})
  const pause=loc('#resolution [data-act=pauseResolution]')
  if(await pause.count()){
   await page.waitForTimeout(420)
   await tap(pause)
   await loc('#resolution[data-paused=true]').waitFor({state:'visible'})
   const sample=()=>page.evaluate(()=>[document.querySelector('.fxProgress b')?.style.transform,dev.game.truth.version,dev.game.truth.p[0].ap])
   const held=await sample()
   await screenshot('07暂停')
   await page.waitForTimeout(290)
   assert.deepEqual(await sample(),held,'暂停时进度及真实状态不可改变')
   await tap(pause)
   await loc('#resolution[data-paused=false]').waitFor({state:'visible'})
  }
  assert.equal(await page.evaluate(()=>!!dev.game.presenting),true)
  await tap(skip)
  await page.waitForFunction(()=>!dev.game.presenting,null,{timeout:850})
  await check(2,5,4,1)
  await page.waitForTimeout(350)
  await check(2,5,4,1)
  await screenshot('08跳过后')
  const sequence=await page.evaluate(()=>window.sequence)
  const show=sequence.filter(e=>['order','counter'].includes(e.step)&&e.card).map(e=>e.card)
  assert.deepEqual(show,[order,counter1,counter2,second],'反制须依次亮牌，不丢牌或重复播放')
  for(let step of ['deploy','move','strike','impact'])assert.ok(sequence.some(e=>e.step===step),'缺少动画步骤 '+step)
  assert.deepEqual(errors,[])
  console.log('PASS',tag,width+'×'+height,sequence.map((e,i)=>e.step+(e.card?'['+e.card+']':'')+(i===sequence.length-1?'':' '+(sequence[i+1].at-e.at)+'ms')).join(' → '))
 }catch(e){
  console.error(tag,await page.evaluate(()=>window.sequence).catch(()=>null),await page.evaluate(state,start).catch(()=>null))
  await screenshot('异常').catch(()=>{})
  throw e
 }finally{await page.close()}
}
;(async()=>{
 if(!fs.existsSync(gallery))throw Error('请先更新 checks/gallery.html')
 const br=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-networking','--no-first-run']})
 try{
  const profiles=[[1459,949,'桌面'],[390,844,'手机']].filter(x=>!process.argv[2]||process.argv[2]===x[2])
  assert.ok(profiles.length,'参数只能省略或填桌面、手机')
  for(const p of profiles)await run(br,...p)
 }finally{await br.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
