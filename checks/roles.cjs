'use strict'
// 先在交付的离线页面实际搜索、点开卡牌，再用相同的 cardFace 组件并排检查四种兵种。
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url')
const {chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright'))
const {pm:P}=require('../build.cjs')
const ids=['L-086','K-086','T-086','LIB-084']
const roles=['近战','机动','远程','歼灭']
const file=name=>pathToFileURL(path.join(__dirname,name)).href
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--no-first-run','--disable-background-networking']})
 try{
 const page=await browser.newPage({viewport:{width:1480,height:930},locale:'zh-CN',reducedMotion:'reduce'})
 page.setDefaultTimeout(8000)
 const faults=[]
 page.on('pageerror',e=>faults.push(e.message))
 const snap=async name=>{
  await page.evaluate(async()=>{await Promise.all([...document.images].map(i=>i.decode()));await document.fonts.ready})
  await page.screenshot({path:path.join(__dirname,name+'.png'),animations:'disabled'})
 }
 await page.goto(file('../月亮计划卡牌对战.html'))
 await page.locator('[data-act=album]').first().click()
 const enter=async(s,n)=>{
  await page.locator('#q').fill(s)
  assert.equal(parseInt(await page.locator('#total').innerText()),n,s)
 }
 await enter('新卡',210)
 await snap('本次新增')
 for(const r of roles){
  await enter('新卡 '+r,P.all.filter(c=>c.isNew&&c.role===r).length)
  const pic=page.locator('#grid .unitKind .rolePicture').first()
  assert.equal(await pic.getAttribute('data-role'),r)
  assert.equal(await pic.getAttribute('aria-label'),r)
  await pic.hover()
  const tooltip=await page.locator('.tip:visible').textContent()
  assert(tooltip.includes(r)&&tooltip.includes(P.roleDesc[r]))
  const mark=await pic.evaluate(e=>({size:e.getBoundingClientRect().width,path:e.querySelector('path').getAttribute('d'),txt:e.parentElement.textContent.trim()}))
  assert(mark.size>=18&&mark.path.length>80&&!mark.txt)
  await pic.click()
  assert((await page.locator('dialog .details').textContent()).includes(P.roleDesc[r]))
  await page.keyboard.press('Escape')
  await page.locator('dialog').waitFor({state:'hidden'})
 }
 for(const fi of P.factions){
  await page.locator('#ff').selectOption(String(fi.idx))
  await enter('新卡',15)
 }
 await page.goto(file('gallery.html'))
 await page.evaluate(()=>dev.openDesk())
 await page.evaluate(ids=>{
  document.querySelector('#grid').innerHTML=ids.map(id=>dev.cardFace(PM.cards[id],{action:'inspect',mode:'collect'})).join('')
 },ids)
 const grid=page.locator('#grid')
 const traces=await grid.locator('.unitKind .rolePicture').evaluateAll(es=>es.map(e=>[e.dataset.role,e.querySelector('path').getAttribute('d')]))
 assert.deepEqual(traces.map(a=>a[0]),roles);assert.equal(new Set(traces.map(a=>a[1])).size,4)
 await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.querySelectorAll('#grid img')].map(i=>i.decode()))})
 const rects=await grid.locator('.cardf').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().toJSON()))
 const x=Math.max(0,rects[0].left-9),y=Math.max(0,rects[0].top-11)
 assert.equal(rects.at(-1).top,rects[0].top)
 await page.screenshot({path:path.join(__dirname,'四种兵种.png'),clip:{x,y,width:rects.at(-1).right-x+9,height:rects.at(-1).bottom-y+12}})
 await page.evaluate(()=>dev.actMap.rules(1))
 assert.equal(await page.locator('.roleGuide .rolePicture').count(),4)
 await snap('兵种说明')
 await page.evaluate(()=>dev.actMap.dismiss())
 const deck=P.build([0,1,7],0,[],P.rng(21));deck.name='控制部 · 增援'
 await page.evaluate(d=>dev.openDesk(d),deck)
 const avail=P.pool.filter(c=>c.isNew&&(c.fi===0||[1,7].includes(c.fi)&&c.rank<3))
 await enter('新卡',avail.length)
 assert.equal(await page.locator('#grid .cardf').count(),avail.length)
 await snap('新增卡构筑')
 await page.setViewportSize({width:390,height:844})
 await enter('新卡 远程',avail.filter(c=>c.role==='远程').length)
 await snap('新增卡手机构筑')
 const s=P.newGame([deck,deck],{first:0,seed:12})
 for(let p of [0,1])assert(P.act(s,p,{kind:'swap',ids:[]}))
 s.p[0].hand=[]
 for(let id of ids){s.p[0].back.push(P.soldier(s,0,id));P.give(s,0,id)}
 await page.evaluate(state=>dev.enterBattle({state,seat:0,online:false,deck:'',names:['我方','AI']}),P.view(s,0))
 for(const [width,height] of [[390,844],[1480,920]]){
  await page.setViewportSize({width,height})
  for(let sel of ['.handStats','.nodeStats']){
   let data=await page.locator(sel+' .rolePicture').evaluateAll(es=>es.map(e=>[e.dataset.role,e.getBoundingClientRect().width, getComputedStyle(e.querySelector('svg')).fill]))
   assert.deepEqual(data.map(x=>x[0]),roles)
   assert(data.every(x=>x[1]>=8&&x[2]!=='none'),JSON.stringify(data))
  }
 }
 assert.deepEqual(faults,[])
 console.log('PASS embedded release, 14 ×15, all 4 pictograms, tooltips, card details, guide, mobile and desktop hand, field, rack and new-card search')
 }finally{await browser.close()}
})().catch(err=>{console.error(err.stack);process.exitCode=1})
