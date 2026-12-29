'use strict'
const path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url')
const {chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright'))
const {pm:P}=require('../build.cjs'),V=P.Voyage,KEY='ProjectMoon.cards.v11'
const url=pathToFileURL(path.resolve(__dirname,process.argv.includes('--release')?'../月亮计划卡牌对战.html':'preview.html')).href
const deck={...P.build([0,2,3],1,[],P.rng(124)),uid:'fixture',name:'夜班 · 钟摆行动'}
const errors=[]
async function test(browser,width,height){
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1})
 page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
 page.setDefaultTimeout(5000)
 const snap=async tag=>{
  await page.waitForTimeout(170)
  const issues=await page.evaluate(()=>[...document.querySelectorAll('main button,main input,main select,dialog[open] button')].filter(n=>n.offsetWidth>0&&(n.getBoundingClientRect().right>innerWidth+3||n.getBoundingClientRect().left< -3)&&!n.closest('.jOffers,.hand')).map(n=>n.className+' '+n.textContent.slice(0,10)))
  if(issues.length)console.warn(tag,'overflow',issues.slice(0,5))
  await page.screenshot({path:path.join(__dirname,'journey-'+width+'-'+tag+'.png'),fullPage:true})
 }
 const click=(act,n)=>page.locator('[data-act="'+act+'"]'+(n==null?'':'[data-val="'+n+'"]')).first().click()
 const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY)
 const seed=async journey=>{
  const data={decks:[deck],current:deck.uid,volume:0,speed:0,coins:325,journey}
  await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[KEY,data])
  await page.reload();await click('duel');await click('campaign')
 }
 await page.goto(url)
 await click('duel');await snap('solo');await click('campaign');await snap('empty')
 await click('jQuick');await snap('landing');await click('jStart');await snap('map')
 await click('jCards');await snap('cards');await click('dismiss')
 await click('jGear');await snap('gear');await click('dismiss')
 await click('jPass');await snap('pass');await click('dismiss')
 const profile=V.profile();V.begin(profile,deck,'t',17)
 const run=profile.run
 await seed(profile);await snap('road')
 const n=V.choices(run).find(k=>run.map.nodes[k].type==='normal')
 await click('jSelect',n);await click('jVisit',n);await snap('opening')
 await click('jCards');assert.equal(await page.locator('[data-act="jRemove"]').count(),0);await click('dismiss')
 await click('redraw');await click('quitBattle');await click('jPark');await page.reload()
 assert.equal((await saved()).journey.run.state,'battle')
 await click('duel');await click('campaign');await snap('battle')
 await click('quitBattle');await click('jConcede');await page.waitForSelector('[data-act="leaveBattle"]');await click('leaveBattle');await snap('end')
 assert(!(await saved()).journey.run)
 V.shop(profile,run);await seed(profile);await snap('shop')
 run.state='event';run.event=0;await seed(profile);await snap('event');await click('jDecide',0);await snap('loot')
 run.state='rest';run.hp=9;await seed(profile);await click('jRest');await snap('rest')
 V.battle(profile,'elite',0)
 await seed(profile);await click('redraw');await snap('elite')
 await page.close()
}
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--no-first-run','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']})
 try{for(const [w,h] of [[1440,900],[390,844],...(process.argv.includes('--wide')?[[1024,720],[320,645],[820,640]]:[])])await test(browser,w,h);assert.deepEqual(errors,[]);console.log('browser journey OK')}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
