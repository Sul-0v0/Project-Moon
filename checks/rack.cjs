'use strict'
// node checks/rack.cjs 直接验收根目录成品。使用全新浏览器上下文，所有组牌动作都走实际页面。
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const assert = require('node:assert/strict')
const { chromium } = require(path.resolve(path.dirname(process.execPath), '../node_modules', 'playwright'))
const file = path.resolve(__dirname, '..', '月亮计划卡牌对战.html')
const sizes = [[1459,949],[1648,930],[1280,720],[1024,768],[390,844]]
const tile = '#grid .cardf[data-card]'
const failures = []
const check = (ok,message) => {if (!ok) failures.push(message)}

async function test(br) {
  const page = await br.newPage({
    locale:'zh-CN', reducedMotion:'reduce', viewport:{width:1459,height:949}
  })
  page.setDefaultTimeout(5500)
  page.on('pageerror', e => failures.push(e.stack || e.message))
  page.on('console', m => {if (m.type()==='error') failures.push(m.text().slice(0,210))})
  const act = (k,v=null,scope='') => page.locator(scope+'[data-act="'+k+'"]'+(v===null?'':'[data-val="'+v+'"]')+':visible').first()
  const click = (k,v) => act(k,v).click()
  const stable = async () => {
    await page.evaluate(async () => {
      await document.fonts.ready
      await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))
    })
    await page.waitForTimeout(120)
  }
  const amount = async n => {
    await page.waitForFunction(n => document.querySelector('#decksize')?.textContent.replace(/\s/g,'')===n+'/50',n)
    assert.equal(await page.locator('[data-act=saveDeck]').first().isDisabled(), n!==50, '保存按钮与张数不一致')
  }
  const resize = async (width,height) => {
    await page.setViewportSize({width,height})
    await page.mouse.move(1,1)
    await page.locator('#cardscroll').evaluate(el=>{el.scrollTop=0})
    await stable()
  }
  const visible = sel => page.evaluate(sel => {
    const e=document.querySelector(sel)
    if (!e) return false
    const r=e.getBoundingClientRect()
    if (r.width<1 || r.height<1 || r.right<1 || r.left>innerWidth-1) return false
    const p=document.elementFromPoint((r.left+r.right)/2,Math.min(r.bottom-1,r.top+10))
    return !!p && e.contains(p)
  },sel)
  const cardList = () => page.locator(tile).evaluateAll(a=>a.map(c=>{
    const {id,fi,rank,cost,name}=PM.cards[c.dataset.card]
    return {id,fi,rank,cost,name}
  }))
  // 所有卡牌都在页面内，按实际文字行框判定，不依赖卡片在首屏内，也不把弹性容器的空白算为文字。
  const typography = () => page.locator(tile).evaluateAll(cards=>{
    const failures={}, examples={}, maxDepth={}, seen=new Set()
    let fragments=0
    const abbreviated=[]
    function textRects(el){
      const boxes=[], walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT), range=document.createRange()
      for(let t=walker.nextNode();t;t=walker.nextNode()){
        if(!t.nodeValue.trim())continue
        range.selectNodeContents(t)
        for(let r of range.getClientRects())if(r.width>0 && r.height>0)boxes.push(r)
      }
      return boxes
    }
    for(const card of cards){
      const id=card.dataset.card, tags=new Set(), outer=card.getBoundingClientRect()
      const get=sel=>card.querySelector(sel)
      const rect=sel=>get(sel).getBoundingClientRect()
      const rules=get('.printedRules'), text=textRects(rules)
      const name=textRects(get('.cardName')), faction=get('.imprint>span:first-child'), group=get('.imprint>span:last-child')
      const areas=[
        ['等级',[rect('.imprint .grade')]],['阵营',textRects(faction)],['组织',textRects(group)],
        ['牌名',name],['插图',[rect('.printArt>img')]],['阵营徽记',[rect('.printTop .sigil')]],
        ['属性',[rect('.battleMark,.orderMark')]]
      ]
      fragments+=text.length
      seen.add(id)
      if(group.scrollWidth>group.clientWidth+1)abbreviated.push(id+' '+group.textContent)
      function fail(kind,depth){
        if(depth<=1)return
        maxDepth[kind]=Math.max(maxDepth[kind]||0,Math.round(depth*10)/10)
        if(tags.has(kind))return
        tags.add(kind)
        failures[kind]=(failures[kind]||0)+1
        const items=examples[kind]??=[]
        if(items.length<4)items.push(id+' '+PM.cards[id].name)
      }
      function overlap(a,b){
        const dx=Math.min(a.right,b.right)-Math.max(a.left,b.left)
        return dx>1 ? Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top):0
      }
      for(const r of text){
        for(const [kind,boxes] of areas)for(const b of boxes)fail('技能压'+kind,overlap(r,b))
        fail('技能越界',Math.max(outer.left-r.left,r.right-outer.right,outer.top-r.top,r.bottom-outer.bottom))
      }
      if(rules.textContent.trim()&&!text.length)fail('缺少技能字形',2)
      if(!name.length)fail('缺少牌名',2)
      for(const n of name){
        for(const selector of ['.printTop .sigil','.paySquare','.printArt>img'])fail('牌名压'+selector,overlap(n,rect(selector)))
      }
      if(faction.scrollWidth>faction.clientWidth+1)fail('阵营裁切',faction.scrollWidth-faction.clientWidth)
      const span=rect('.imprint .grade')
      fail('等级越界',span.bottom-outer.bottom)
      const ruleStyle=getComputedStyle(rules)
      if(ruleStyle.overflowY!=='visible')fail('技能被裁切',rules.scrollHeight-rules.clientHeight)
    }
    return {checked:seen.size,fragments,abbreviated,failures,maxDepth,examples}
  })
  const measure = () => page.evaluate(sel=>{
    const rect=e=>e.getBoundingClientRect(), box=s=>rect(document.querySelector(s))
    const sc=document.querySelector('#cardscroll'), list=document.querySelector('#rightCards')
    const cells=[...document.querySelectorAll(sel)], all=cells.map(rect), first=all[0]
    const row=all.filter(b=>Math.abs(b.top-first.top)<2)
    const inView=e=>{const b=rect(e);return b.top<rect(sc).bottom && b.bottom>rect(sc).top}
    const dx=e=>Math.max(0,e.scrollWidth-e.clientWidth)
    const deck=box('.deckbar'), grid=box('#grid'), q=box('#q')
    return {
      cols:row.length, cards:cells.length, width:Math.round(first.width), height:Math.round(first.height),
      gap:row[1]?Math.round(row[1].left-first.right):null,
      clipped:all.some(r=>r.left<rect(sc).left-2 || r.right>rect(sc).right+2 || r.left< -2 || r.right>innerWidth+2),
      overlap:all.some((r,i)=>i>=row.length && r.top<all[i-row.length].bottom-1),
      broken:cells.filter(inView).some(c=>{
        const img=c.querySelector('img')
        return !img || !img.complete || !img.naturalWidth
      }),
      overflow:[dx(document.scrollingElement),dx(sc),dx(document.querySelector('#grid'))],
      scroll:sc.scrollHeight-sc.clientHeight, listScroll:list.scrollHeight-list.clientHeight,
      fits:deck.left>=grid.right-1 && deck.right<=innerWidth+1 && deck.bottom<=innerHeight+1,
      query:q.width>0 && q.left>=-1 && q.right<innerWidth+1 && q.top>=-1 && q.bottom<=innerHeight+1,
      listCount:list.querySelectorAll('[data-act=deckMinus]').length,
      toolbarTop:Math.round(q.top), gridTop:Math.round(rect(sc).top)
    }
  },tile)
  await page.goto(pathToFileURL(file).href,{waitUntil:'load'})
  await click('decks')
  await click('create')
  for(const fi of [0,1,7]) await click('pickFi',fi)
  await click('beginDesk')
  await page.locator(tile).first().waitFor()
  await amount(0)
  await page.locator(tile).first().click()
  await amount(1)
  await click('fill')
  await amount(50)
  await page.locator('#toast.show').waitFor({state:'hidden'})
  const pool = await cardList()
  const primaryCount=await page.evaluate(()=>PM.pool.filter(c=>c.fi===0||[1,7].includes(c.fi)&&c.rank<3).length)
  assert(pool.every(c=>c.rank && [0,1,7].includes(c.fi) && (c.fi===0 || c.rank<3)),'牌池出现不合法卡牌')
  assert.deepEqual([...new Set(pool.map(c=>c.fi))].sort(),[0,1,7],'未同时呈现 L、K 和图书馆')
  for(const [width,height] of sizes) {
    await resize(width,height)
    await page.screenshot({path:path.join(__dirname,'rack-'+width+'.png'),animations:'disabled'})
    const m=await measure(), shown=await visible('#rightCards')
    console.log(width+'×'+height,JSON.stringify({...m,shown}))
    const ok=(flag,why)=>check(flag,width+' '+why)
    const type=await typography()
    console.log('逐牌文字',width,JSON.stringify(type))
    ok(type.checked===primaryCount,'逐牌检查数应为 '+primaryCount+'，实测 '+type.checked)
    ok(!Object.keys(type.failures).length,'文字遮挡 '+JSON.stringify(type.failures))
    ok(m.cols===(width===390?2:4),'列数异常 '+m.cols)
    ok(!m.clipped && !m.overlap && m.gap>=0 && m.overflow.every(v=>v<=2),'卡面交叠、被裁切或横向溢出')
    ok(!m.broken,'首屏图片损坏或未载入')
    ok(m.scroll>0 && m.cards>m.cols*2,'卡池无法连续滚动')
    ok(m.query,'搜索框超出视口')
    ok(m.listCount>=17,'右侧清单缺少减牌项')
    ok(width<1280 || (shown && m.fits),'右侧清单被遮挡或挤入卡池')
    ok(width!==390 || !shown,'手机清单默认展开')
    ok(shown || await act('tray').isVisible(),'窄屏没有展开清单的入口')
  }
  // 先取得全部未展开、未筛选的截图，随后逐档执行真实滚动、搜索、费用筛选和清单修改。
  for(const [width,height] of sizes) {
    try {
      await resize(width,height)
      const box=await page.locator('#cardscroll').boundingBox()
      const start=await page.locator('#q').boundingBox()
      const getOffsets=()=>page.evaluate(()=>['#cardscroll','#rightCards'].map(id=>document.querySelector(id).scrollTop))
      const before=await getOffsets()
      await page.mouse.move(box.x+box.width*.46,box.y+box.height*.6)
      await page.mouse.wheel(0,Math.round(box.height*.9))
      await page.waitForFunction(()=>document.querySelector('#cardscroll').scrollTop>1)
      await stable()
      const after=await getOffsets(), end=await page.locator('#q').boundingBox()
      assert.equal(before[1],after[1],'卡池与清单滚动相互干扰')
      assert(Math.abs(start.y-end.y)<2,'搜索栏随卡池滚动')
      await page.mouse.move(1,1)
      await click('cost',2)
      await stable()
      const filtered=await cardList()
      assert(filtered.length && filtered.every(c=>c.cost===2),'二费筛选错误')
      assert((await getOffsets())[0]<2,'筛费后没有返回首行')
      const target=filtered[0], q=page.locator('#q')
      await q.fill(target.name)
      await stable()
      const found=await cardList()
      assert(found.some(c=>c.id===target.id) && found.length<filtered.length,'搜索未命中或未缩小牌池')
      await q.fill('')
      await click('cost',2)
      await stable()
      assert((await cardList()).some(c=>c.cost!==2),'无法取消费用筛选')
      const drawer=!(await visible('#rightCards'))
      if(drawer){await click('tray');await stable()}
      assert(await visible('#rightCards'),'清单无法展开')
      const list=page.locator('#rightCards')
      const lb=await list.boundingBox(), from=await getOffsets()
      const range=await list.evaluate(e=>e.scrollHeight-e.clientHeight)
      if(range>3){
        await page.mouse.move(lb.x+lb.width*.37,lb.y+lb.height*.36)
        await page.mouse.wheel(0,from[1]<range/2?180:-180)
        await page.waitForFunction(y=>document.querySelector('#rightCards').scrollTop!==y,from[1])
        await stable()
        assert.equal((await getOffsets())[0],from[0],'滚动清单时卡池发生偏移')
        await page.mouse.move(1,1)
      }
      const minus=act('deckMinus',null,'#rightCards ')
      await minus.click()
      await amount(49)
      await click('fill')
      await amount(50)
      if(drawer && await visible('#rightCards')){
        const close=act('tray',null,'.deckbar ')
        await (await close.isVisible()?close:act('tray')).click()
        await stable()
        assert(!await visible('#rightCards'),'无法收起清单')
      }
      console.log('交互通过',width)
    } catch(e) {
      failures.push(width+' '+e.message.slice(0,420))
    }
  }
  await resize(1459,949)
  await amount(50)
  await click('saveDeck')
  await page.reload()
  await click('decks')
  assert.equal(await page.locator('.saved').count(),1,'保存卡组后重载丢失')
  await click('create')
  const alt=[3,9,10]
  for(const fi of alt) await click('pickFi',fi)
  await click('beginDesk')
  await page.locator(tile).first().waitFor()
  await amount(0)
  await click('fill')
  await amount(50)
  await page.locator('#toast.show').waitFor({state:'hidden'})
  const alternative=await cardList()
  const expected=await page.evaluate(fs=>PM.pool.filter(c=>fs.includes(c.fi)&&(c.fi===fs[0]||c.rank<3)).length,alt)
  assert.deepEqual([...new Set(alternative.map(c=>c.fi))].sort((a,b)=>a-b),alt)
  for(const [width,height] of sizes){
    await resize(width,height)
    const type=await typography(), m=await measure()
    console.log('R+边狱+呼啸',width,JSON.stringify(type))
    check(type.checked===expected,'R 组牌数不符 '+width+' '+type.checked+' / '+expected)
    check(!m.clipped && !m.overlap && m.overflow.every(v=>v<=2),'R 组卡面溢出 '+width)
    check(!Object.keys(type.failures).length,'R 组文字遮挡 '+width+' '+JSON.stringify(type.failures))
  }
  assert.deepEqual(failures,[])
  console.log('PASS rack',file)
}
;(async()=>{
  const br=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-networking','--no-first-run']})
  try {await test(br)} finally {await br.close()}
})().catch(e=>{console.error(e.stack);if(failures.length)console.error(failures);process.exitCode=1})
