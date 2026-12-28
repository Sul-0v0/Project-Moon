'use strict'
const assert=require('node:assert/strict'),path=require('path'),{pathToFileURL}=require('url')
const {chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright'))
const {pm:P}=require('../build.cjs')
function battle(type='kill'){
 const s=P.newGame([P.build([0,1,7],0,[],P.rng(844)),P.build([1,3,0],1,[],P.rng(445))],{first:0,seed:1872})
 for(let p=0;p<=1;p++)assert.ok(P.act(s,p,{kind:'swap',ids:[]}))
 s.turn=17
 for(let p=0;p<=1;p++){
  const m=s.p[p]
  m.hand=[];m.cap=m.round=p?8:9;m.ap=p?3:9
  const keys=p?['K-002','K-003','K-051','K-057','K-033']:['L-009','L-020','L-018','L-049','L-019','L-066']
  for(const key of keys)P.give(s,p,key)
  m.deck.length=31
 }
 const add=(p,key,line='',hp=0)=>{
  const u=P.soldier(s,p,key);u.born=2;if(hp)u.hp=hp
  if(line==='front')s.front.push(u)
  else if(line==='left')s.p[p].back.unshift(u)
  else s.p[p].back.push(u)
  return u
 }
 add(0,'L-003','left');add(0,'L-010')
 const final=type==='finish',save=type==='save',block=type==='block',ambush=type==='ambush'
 const a=add(0,block?'L-001':ambush?'L-002':'L-007','front',ambush?2:3)
 const b=final?P.hq(s,1):add(1,block?'K-005':ambush?'K-014':type==='rattle'?'L-001':'K-040','left',save?2:0)
 if(final)b.hp=3
 if(save){
  let c=P.give(s,1,'K-034');c.armed=1;s.p[1].reserved=1
  add(1,'K-040','left')
 }
 if(type==='many'){b.hp=2;add(1,'K-001');add(1,'K-014')}
 else add(1,'K-015')
 P.hq(s,0).hp=8
 if(type==='remove'){b.hp=1;P.give(s,0,'N-020')}
 const before=P.view(s,0),from=s.log.length
 let move=type==='concede'?{kind:'concede'}:type==='many'?P.moves(s,0).find(x=>x.id===s.p[0].hand.find(h=>h.key==='L-019').id):{kind:'strike',id:a.id,targets:[b.id]}
 if(type==='remove')move=P.moves(s,0).find(x=>x.id===s.p[0].hand.at(-1).id&&x.targets[0]===b.id)
 assert(P.act(s,0,move),'action '+type)
 return {before,next:P.view(s,0),events:s.log.slice(from),target:b.id,type}
}
async function check(){
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--no-first-run','--disable-background-networking','--autoplay-policy=no-user-gesture-required']})
 try{
 const page=await browser.newPage({locale:'zh-CN',viewport:{width:1366,height:768},reducedMotion:'no-preference'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
 await page.addInitScript(()=>{
  window.soundEvents=[]
  const original=AudioScheduledSourceNode.prototype.start
  AudioScheduledSourceNode.prototype.start=function(...args){
   window.soundEvents.push([document.querySelector('#resolution')?.dataset.step,this.constructor.name,performance.now()])
   return original.apply(this,args)
  }
 })
 await page.goto(pathToFileURL(path.join(__dirname,'gallery.html')).href)
 await page.evaluate(()=>document.fonts.ready)
 for(const [type,w,h,muted] of [['kill',1366,768,false],['kill',390,844,false],['finish',1366,768,false],['finish',390,844,true],['save',1366,768],['block',1366,768],['ambush',1366,768],['many',1366,768],['rattle',1366,768],['remove',1366,768],['concede',1366,768]]){
  const sample=battle(type)
  await page.setViewportSize({width:w,height:h})
  await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))))
  const shot=type==='finish'?1320:305
  await page.evaluate(({sample,muted,shot})=>{
   const {before,next,events,type}=sample
   window.cutLog=[];window.soundEvents=[];window.done=0;window.audit?.disconnect()
   dev.db.light=false;dev.db.volume=muted?0:42;dev.db.speed=['finish','kill'].includes(type)?1:1.6
   dev.enterBattle({state:before,seat:0,online:false,names:['我方','AI · K公司']})
   const track=()=>{
    const el=document.getElementById('resolution')
    if(!el)return
    const kind=el.dataset.step
    if(kind&&cutLog.at(-1)?.kind!==kind){
     const present=id=>{const unit=document.querySelector('[data-unit="'+id+'"]');return !!unit&&getComputedStyle(unit).visibility!=='hidden'}
     cutLog.push({kind,text:el.querySelector('.fxLine').textContent,key:el.querySelector('[data-card]')?.dataset.card,
      body:present(sample.target),vfx:!!document.querySelector('.fxCoup,.cutStamp,.unit.ghost')})
     if(kind==='finish'&&type==='finish'||kind==='impact'&&['kill','many'].includes(type)){
      setTimeout(()=>{if(el.isConnected&&el.dataset.step===kind&&el.dataset.paused==='false')el.querySelector('[data-act=pauseResolution]').click()},shot/(dev.db.speed||1))
     }
    }
   }
   window.audit=new MutationObserver(track)
   audit.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-step']})
   dev.playResolution(events,next,()=>window.done++)
  },{sample,muted,shot})
  if(['finish','kill','many'].includes(type)){
   await page.waitForFunction(()=>document.querySelector('[data-paused=true]')||window.done)
   const info=await page.evaluate(()=>({log:cutLog,heading:document.querySelector('.cutVerdict')?.innerText}))
   if(type==='finish')assert(info.heading,'未捕获总部特写 '+JSON.stringify(info)+errors.join(','))
   else assert(!info.heading,'单位死亡误触发特写')
   await page.screenshot({path:path.join(__dirname,({finish:'总部终结',kill:'单位击破',many:'多重击破'})[type]+(w<500?'手机':'')+'.png')})
   await page.keyboard.press('Space')
  }
  await page.waitForFunction(()=>window.done&&!dev.game.presenting)
  const data=await page.evaluate(()=>({seq:cutLog,done,state:dev.game.state,receipt:document.querySelector('.aidNotice')?.innerText,audio:soundEvents.map(x=>x[0]),count:document.querySelectorAll('#resolution').length}))
  assert.deepEqual(data.state,sample.next,'最终战局不一致')
  assert.equal(data.done,1);assert.equal(data.count,0)
  const kinds=data.seq.map(e=>e.kind)
  if(muted)assert.equal(data.audio.length,0,'静音仍调度了声音')
  else if(!['concede','remove'].includes(type))assert(data.audio.includes('impact'),'丢失音效 '+JSON.stringify(data.audio))
  if(!muted&&type==='finish')assert(data.audio.includes(type),'没有总部重音')
  assert(!kinds.includes('kill')&&!data.audio.includes('kill'))
  if(type!=='finish')assert(!data.seq.some(a=>a.vfx||a.kind==='finish'),'普通单位阵亡出现特写')
  for(const gone of sample.events.filter(e=>e.kind==='death'))assert(!P.find(data.state,gone.id))
  if(type==='concede')assert.equal(kinds.length,0)
  if(type==='finish'){assert.deepEqual(kinds,['strike','impact','finish']);await page.locator('.conclusion').waitFor()}
  if(type==='kill'){assert.deepEqual(kinds,['strike','impact']);assert(!data.seq[1].body)}
  if(type==='remove'){assert.deepEqual(kinds,['order']);assert(!P.find(data.state,sample.target))}
  if(type==='rattle'){assert(data.seq.some(e=>!e.body&&e.text.includes('亡语')));assert(data.state.p[1].hand.some(i=>i.key===P.cards['L-001'].tokenId)||sample.events.some(e=>e.kind==='draw'&&e.key===P.cards['L-001'].tokenId))}
  if(type==='save'){
   assert.equal(data.seq.find(e=>e.kind==='counter').key,'K-034')
   assert.equal(P.find(data.state,sample.target).hp,1)
   assert(data.receipt.includes('2 → −1 → 1'))
   assert(!kinds.includes('kill'))
  }
  if(type==='block')assert(!kinds.includes('kill')&&data.seq[1].text.includes('交战'))
  if(type==='ambush'){assert.deepEqual(kinds,['strike','impact']);assert(data.seq[0].text.includes('伏击'));assert.equal(P.find(data.state,sample.target).hp,2)}
  if(type==='many'){
   assert(sample.events.filter(a=>a.kind==='death').length>=2)
   assert(data.seq.filter(e=>e.kind==='impact'||e.kind==='info').every(e=>!e.body),'群伤后抽牌仍留有阵亡单位')
  }
  console.log('PASS',type,w,kinds.join(' → '),'audio nodes',data.audio.length)
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
if(require.main===module)check().catch(e=>{console.error(e.stack);process.exitCode=1})
module.exports={battle}
