module.exports=async({page,br,snap,size,assert,mode,file,a,click})=>{
 await click('duel');await click('fightAI')
 let swaps=page.locator('.swapCard');assert.ok([4,5].includes(await swaps.count()))
 await click('swapCard');await page.mouse.move(5,90);await snap('起手换牌');await click('redraw')
 const myTurn=()=>page.locator('.turnTag.your').waitFor({timeout:20000})
 await myTurn();await page.waitForTimeout(900);await snap('初始战场')
 let played=false,moved=false,struck=false,dragged=false
 await click('settings');await page.locator('#reduce').check();await page.locator('#battleSpeed').selectOption('0');await click('dismiss')
 await page.mouse.move(10,500)
 for(let rounds=0;rounds<6;rounds++){
  if(await page.locator('.conclusion').count())break
  await myTurn()
  for(let n=0;n<7;n++){
   const u=page.locator('.unit.usable').first(),h=page.locator('.hcard.usable:not(.armed)').first()
   if(await u.count()){
    await u.click()
    if(await page.locator('.aimable').count()){
     const target=page.locator('.aimable').first()
     await target.hover();if(!struck)await snap('攻击预览')
     await target.click();struck=true
    }else if(await page.locator('.gap').count()){await click('gap');moved=true}
    else break
   }else if(await h.count()){
    let b=await h.boundingBox()
    await h.click()
    if(await page.locator('.gap').count()){
     if(!dragged){
      await click('cancelChoice')
      await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.mouse.move(b.x+35,b.y-12,{steps:6})
      let to=await page.locator('.gap').first().boundingBox()
      if(!to)throw Error('无拖拽落点')
      await page.mouse.move(to.x+to.width/2,to.y+to.height/2,{steps:11});await page.mouse.up()
      await page.waitForTimeout(210);dragged=true
     }else await click('gap')
    }
    if(await page.locator('[data-act=confirmUse]').count())await click('confirmUse')
    for(let i=0;i<3&&await page.locator('.aimable').count();i++)await page.locator('.aimable').first().click()
    played=true
   }else break
  }
  if(rounds===3){
   await page.mouse.move(0,1);await page.waitForTimeout(1000);await snap('对局实机')
   await size(1280,720);await snap('board720');await size(390,844);await snap('boardphone');await size(1480,880)
  }
  if(await page.locator('.conclusion').count())break
  if(await page.locator('[data-act=cancelChoice]').count())await click('cancelChoice')
  if(await a('pass').isDisabled())break
  await click('pass')
 }
 if(await page.locator('.conclusion').count())await click('dismiss')
 await click('showLog');await page.waitForSelector('#fullLog');await click('dismiss')
 await click('quitBattle')
 if(await page.locator('[data-act=agree]').count()){await click('agree');await page.waitForSelector('.conclusion');await snap('胜负结算');await click('leaveBattle')}
 console.log({played,moved,struck,dragged})
 assert.ok(played)
 await page.waitForSelector('.tile-duel')
}
