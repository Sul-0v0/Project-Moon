'use strict'
const {P,V,W,F,deck,isolated,run,KEY,assert}=require('./journey-browser.cjs')
const tracks=[]
function battle(enemy,level=0){
 const p=V.profile({ascent:level,difficulty:level})
 V.begin(p,deck,'fx'+enemy,30456,level)
 const r=p.run
 r.equipped=[];r.floor=W.enemies[enemy]?.floor||1;r.key=enemy>=18?enemy:-1
 r.map=V.mapFor(r)
 assert(V.battle(p,W.enemies[enemy]?.tier||'normal',enemy))
 const t=r.battle.truth
 t.first=0
 assert(P.act(t,0,{kind:'swap',ids:[]}))
 const me=t.p[0]
 me.hand=[];me.ap=me.cap=20
 return {p,t,r,me,foe:t.p[1]}
}
async function watch(page){
 await page.addInitScript(()=>{
  const prev=HTMLMediaElement.prototype.play
  window.songChanges=[]
  HTMLMediaElement.prototype.play=function(...args){
   window.songChanges.push(this.src)
   return prev.apply(this,args)
  }
  const list=window.events=[]
  new MutationObserver(records=>{
   for(const r of records)for(const el of r.addedNodes)if(el.nodeType===1&&el.matches('.fxSigil,.fxDrawCard,.fxSecond,.fxVictorySeal,.fxMissile,.fxPanicCard')){
    list.push({cls:el.className,face:!!el.querySelector('img'),text:el.textContent})
   }
  }).observe(document,{childList:true,subtree:true})
 })
}
async function test(browser,width,height){
 const {page,frame,click,saved,snap}=await isolated(browser,width,height,{volume:3,bgmVolume:2,speed:1.6,vault:{sets:['relic','night','glass'],owned:['night','glass']}})
 await watch(page)
 const load=async p=>{
  await page.evaluate(([key,p])=>{
   const db=JSON.parse(localStorage.getItem(key));db.journey=p
   localStorage.setItem(key,JSON.stringify(db))
  },[KEY,p])
  await page.reload();await click('duel');await click('campaign')
  await page.waitForSelector('#arena.inBattle')
 }
 const seen=async()=>page.evaluate(()=>window.events)
 const complete=async()=>page.waitForSelector('#resolution',{state:'detached',timeout:14000})
 const task=async (a,n)=>page.locator('[data-act="'+a+'"][data-val="'+n+'"]').first().evaluate(el=>el.click())
 let {t,p,r,me,foe}=battle(0)
 const legend=P.give(t,0,'L-067'),order=P.give(t,0,'L-020')
 await load(p)
 await task('playHand',legend.id);await task('gap',0)
 await frame('.fxSigil.cast','deploy',.32)
 await frame('.fxDrawCard','draw',.64)
 await complete()
 const info=await seen()
 assert.equal(info.filter(e=>e.cls==='fxDrawCard'&&e.face).length,2)
 assert.equal((await saved()).journey.run.battle.truth.p[0].hand.length,3)
 await task('playHand',order.id);await click('confirmUse')
 await frame('.fxSigil.cast','command',.35,'skipResolution');await complete()
 assert.equal((await saved()).journey.run.battle.truth.p[0].hand.length,3)
 const comb=battle(0)
 const atk=P.soldier(comb.t,0,'L-066'),def=P.soldier(comb.t,1,W.armies[0][0].id)
 atk.born=0;def.hp=1;def.flags={};comb.t.front.push(atk);comb.foe.back.push(def)
 await load(comb.p)
 await task('aim',atk.id);await task('aim',def.id)
 await frame('.fxMissile','attack',.27)
 await frame('.fxVictorySeal','kill',.32)
 await complete()
 const strikeLog=await seen()
 assert(strikeLog.some(e=>e.cls.includes('strike')));assert(strikeLog.some(e=>e.cls.includes('kill')))
 assert(!P.find((await saved()).journey.run.battle.truth,def.id))
 const trap=battle(0);trap.foe.hand=[]
 const trigger=P.give(trap.t,1,'L-078')
 trigger.armed=1;trap.foe.reserved=P.cards[trigger.key].cost
 const deployment=P.give(trap.t,0,'L-011')
 await load(trap.p);await task('playHand',deployment.id);await task('gap',0)
 await complete()
 assert((await saved()).journey.run.battle.truth.log.some(e=>e.kind==='counter'))
 assert((await seen()).filter(e=>e.cls.includes('cast')).length>=2)
 for(let id of width>1000?[18,19,20,21]:[20]){
  const fx=battle(id),s=fx.t
  const actor=P.soldier(s,0,'L-066');actor.born=0;s.front.push(actor)
  const enemy=P.hq(s,1);enemy.hp=1
  await load(fx.p)
  await page.waitForFunction(()=>window.songChanges.length>0)
  const first=await page.evaluate(()=>window.songChanges.at(-1))
  await task('aim',enemy.id)
  assert.equal(await page.locator('#dialog .jHQSkill').count(),2)
  assert((await page.locator('#dialog .jForecast').last().innerText()).includes(' / '))
  if(id===20)await snap('boss-info')
  await click('dismiss')
  await task('aim',actor.id);await task('aim',enemy.id)
  await page.waitForSelector('.fxSecond',{state:'attached'})
  await page.waitForFunction(first=>window.songChanges.at(-1)!==first,first)
  assert((await page.locator('.fxSecond strong').innerText()).includes(W.enemies[id+4].name))
  if(id===20)await frame('.fxSecond','phase',.35)
  const db=await saved(),live=db.journey.run.battle.truth
  assert.equal(live.journey.phase,2);assert.equal(P.hq(live,1).hp,30)
  assert.equal(live.p[1].hand.length,5);assert.equal(live.p[1].deck.length,45)
  assert(live.p[1].hand.every(x=>P.cards[x.key].foe===id+4))
  await complete()
  const backs=(await seen()).filter(e=>e.cls.includes('fxDrawCard'))
  assert.equal(backs.length,5)
  assert(backs.every(e=>!e.face))
  await task('aim',enemy.id)
  assert((await page.locator('#dialog').innerText()).includes('30 / 30'))
  await click('dismiss')
  if(id===20){
   await snap('phase2')
   await page.reload();await click('duel');await click('campaign')
   assert((await page.locator('#arena').innerText()).includes(W.enemies[id+4].hall))
   assert.equal((await saved()).journey.run.battle.truth.journey.phase,2)
  }
 }
 await page.close()
}
run(async browser=>{
 await test(browser,1440,900)
 await test(browser,390,844)
 console.log('deployment, attack, kill, order, counter, draws, enemy backs, boss BGM change and phase save OK')
}).catch(e=>{console.error(e);process.exitCode=1})
