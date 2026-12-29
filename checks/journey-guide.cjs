'use strict'
// 第三层胜利后从掉落页退出，再以新难度出发，跨刷新核对奖励和选择。
const {P,V,deck,isolated,run,assert}=require('./journey-browser.cjs')
async function one(browser,width,height,level){
 const p=V.profile({wins:level,ascent:level,difficulty:level})
 assert(V.begin(p,deck,'guide',2243,level))
 const r=p.run
 r.key=19;r.floor=3;r.map=V.mapFor(r);r.stats.boss=2;r.stats.cleared=2
 assert(V.battle(p,'boss',r.map.boss))
 assert(P.act(r.battle.truth,1,{kind:'concede'}))
 assert(V.resolveBattle(p,r.battle.id))
 assert.equal(p.ascent,level+1)
 const {page,click,saved}=await isolated(browser,width,height,{journey:p,coins:120})
 try{
  await click('rules')
  const read=()=>page.locator('#dialog').innerText()
  assert((await read()).includes('自由对决和好友对战双方各 20 血'))
  assert((await read()).includes('难度 4 和 5 为 50 血'))
  assert((await read()).includes('第二阶段会回满 30 血'))
  await click('rules',4)
  assert((await read()).includes('战役内换牌'))
  await click('dismiss')
  await click('duel');await click('campaign')
  assert((await page.locator('.jMessages').innerText()).includes('已解锁难度 '+(level+1)))
  await click('jClaim',-1)
  assert((await page.locator('body').innerText()).includes('第三层已通关'))
  await click('jGate',0)
  const after=await saved()
  assert.equal(after.journey.wins,level+1);assert(after.journey.last.won)
  assert.equal(after.journey.difficulty,level)
  await page.reload()
  await click('duel');await click('campaign');await click('jDone')
  assert.equal((await saved()).coins,after.coins)
  await click('jDifficulty')
  assert.equal(await page.locator('.jLevel:enabled').count(),level+2)
  assert.equal(await page.locator('.jLevel[aria-pressed=true]').getAttribute('data-val'),String(level))
  await click('jLevel',level+1)
  await click('jStart')
  const next=(await saved()).journey.run
  assert.equal(next.difficulty,level+1);assert.equal(next.hp,level+1>=4?50:80)
  assert.equal(next.maxHp,next.hp)
  console.log('PASS',width,height,'difficulty',level,'->',level+1,'guide, third-floor unlock, leave, reload, choose and start')
 }finally{await page.close()}
}
run(async browser=>{await one(browser,1440,900,0);await one(browser,390,844,4)}).catch(e=>{console.error(e);process.exitCode=1})
