module.exports=async({page,br,snap,size,assert,mode,file})=>{
 const a=(k,v,base=page)=>base.locator('[data-act="'+k+'"]'+(v==null?'':'[data-val="'+v+'"]')+':visible').first()
 const click=(k,v)=>a(k,v).click()
 await click('decks');await click('create');await snap('teams')
 for(let i=0;i<3;i++)await click('pickFi',i)
 await click('beginDesk');assert.ok(await a('saveDeck').isDisabled())
 await page.mouse.move(10,45);await snap('新版空卡组')
 await click('tabFilter',0);await page.locator('#sort').selectOption('order')
 await click('cardAdd');await click('cardAdd')
 await page.mouse.move(10,40);await snap('卡牌构筑')
 await click('inspect');await snap('卡牌详情');await click('dismiss')
 await page.locator('#q').fill('安保部员工');assert.equal(await page.locator('#grid .cardf').count(),1)
 await click('cardAdd');await click('refine');await click('resetFilter');await click('refine');await page.locator('#sort').selectOption('');await click('fill');assert.equal(await page.locator('#decksize').innerText(),'50 / 50')
 await page.mouse.move(10,40);await page.waitForTimeout(2450);await snap('构筑实机');await click('deckMinus');assert.ok(await a('saveDeck').isDisabled());await click('fill')
 await page.locator('#deckName').fill('我的测试');await click('saveDeck');await page.reload()
 await click('decks');assert.equal(await page.locator('.saved').count(),1)
 await click('copyDeck');await click('saveRename');assert.equal(await page.locator('.saved').count(),2)
 await click('renameDeck');await page.locator('#rename').fill('战术手册');await click('saveRename')
 await page.locator('#deckQ').fill('战术手册');assert.equal(await page.locator('.saved').count(),1)
 await click('deleteDeck');await click('agree');assert.equal(await page.locator('.saved').count(),1)
 await click('home');await click('album')
 const imgs=await page.evaluate(async()=>{
  let i=0,seen=new Set()
  for(const c of PM.all){
   if(!seen.has(c.art)){seen.add(c.art);i++}
  }
  return [i,PM.all.length]
 })
 console.log(imgs)
 await click('home');await size(390,844);await snap('mobile')
 await click('decks');await click('editDeck');await snap('mobileeditor')
 await click('tray');await snap('mobiletray');await page.locator('.deckbar [data-act=tray]').click()
 await click('exitDesk');await click('home');await size(1480,880)
 if(mode==='collection')return
 await require('./boardui.cjs')({page,br,snap,size,assert,mode,file,a,click})
}
