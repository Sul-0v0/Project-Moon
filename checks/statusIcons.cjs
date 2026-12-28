'use strict'
// node checks/statusIcons.cjs [--release]
// 使用正式素材和规则，内存中的页面仅增加战局入口。测试不写入游戏或个人存档。
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright'))
const {pm:P}=require('../build.cjs')
const release=process.argv.includes('--release')||process.argv.includes('--built')
const file=path.resolve(__dirname,release?'../月亮计划卡牌对战.html':'preview.html')
const target='https://pm-status.invalid/'
const read=fs.readFileSync(file,'utf8')
const end=read.lastIndexOf('\n})();\n</script>')
assert(end>0,'找不到页面脚本末尾')
const pageHTML=read.slice(0,end)+`
 window.placeBoard=truth=>{
  db.light=true;db.speed=0;db.volume=0
  document.body.classList.add('light')
  enterBattle({truth,state:PM.view(truth,0),seat:0,online:false,deck:'',names:['我方','AI · T公司']})
 }
`+read.slice(end)

function fixture(){
 const rows=[['L-003','L-005',null,'K-006','L-001'],['T-001','T-002',null,'T-057']]
 const fronts=[[],['T-033','R-081','T-016']]
 const hands=[['L-009','L-029','LIB-010','K-034','L-019'],['T-006','R-006','T-009','R-009']]
 const decks=[[0,1,7],[2,3,5]].map((fs,p)=>P.build(fs,0,[...rows[p].filter(Boolean),...fronts[p],...hands[p]],P.rng(37+p)))
 const s=P.newGame(decks,{first:0,seed:87}),ids={}
 for(const p of [0,1])assert(P.act(s,p,{kind:'swap',ids:[]}))
 s.turn=13
 for(const p of [0,1]){
  const side=s.p[p],base=P.hq(s,p)
  ids['HQ'+p]=base.id
  side.round=side.cap=7-p;side.ap=p?2:5
  side.deck.push(...side.hand.splice(0).map(i=>i.key))
  const take=k=>{
   const i=side.deck.indexOf(k)
   assert.notEqual(i,-1,k)
   side.deck.splice(i,1)
  }
  const deploy=key=>{
   if(!key)return base
   take(key)
   const u=P.soldier(s,p,key)
   if(key!=='K-006')u.born--
   ids[key]=u.id
   return u
  }
  side.back=rows[p].map(deploy)
  s.front.push(...fronts[p].map(deploy))
  for(const key of hands[p]){take(key);P.give(s,p,key)}
 }
 const op=(key,k,n=1)=>P.applyOp(s,0,P.cards['L-003'],null,P.find(s,ids[key]),{k,n})
 op('T-016','T',9);op('T-016','E');op('T-016','E');op('T-016','T',2)
 op('T-016','B');op('T-033','S',3);op('T-057','I')
 const fresh=structuredClone(s)
 const rabbit=fresh.p[1].hand.find(x=>x.key==='R-006')
 fresh.p[1].hand=fresh.p[1].hand.filter(x=>x!==rabbit)
 const quick=P.soldier(fresh,1,rabbit.key)
 fresh.p[1].back.push(quick);ids[rabbit.key]=quick.id
 P.suppress(s,P.find(s,ids['L-001']))
 const normal=structuredClone(s)
 op('T-016','S',2);op('T-016','A',3)
 const six=structuredClone(s)
 op('T-016','R',2);op('T-016','V')
 const overflow=structuredClone(s)
 const clear=structuredClone(normal)
 P.suppress(clear,P.find(clear,ids['L-005']))
 const gapFour=structuredClone(normal)
 gapFour.p[0].deck.push(gapFour.p[0].back.pop().key)
 const waiting=P.find(gapFour,ids['K-006'])
 waiting.sink=2;waiting.trem=3
 const gapSix=structuredClone(gapFour)
 Object.assign(P.find(gapSix,ids['K-006']).flags,{A:2,V:1})
 return {normal,fresh,six,overflow,clear,gapFour,gapSix,ids}
}
const scene=fixture()
const tile=key=>'.unit[data-unit="'+scene.ids[key]+'"]'
const marker=(key,status)=>tile(key)+' .markers [data-status="'+status+'"]'
const common={
 'L-003':['coop','guarded'],'L-005':['guard','armor','coop'],HQ0:['guarded'],
 'K-006':['regen','tired'],'L-001':['muted'],
 'T-001':['coop','guarded'],'T-002':['guard'],HQ1:['guarded'],'T-057':['ambush','immune'],
 'T-033':['armor','sink'],'R-081':['bypass'],'T-016':['fury','bind','tremor','burst']
}

async function place(page,s){
 await page.evaluate(truth=>window.placeBoard(truth),s)
 await page.evaluate(async()=>{
  await Promise.all([...document.images].map(im=>im.decode()))
  await document.fonts.ready
  await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
 })
}
async function geometry(page,label){
 const errors=await page.evaluate(()=>{
  const failures=[],all=[...document.querySelectorAll('#arena .unit[data-unit]')]
  const rect=n=>n.getBoundingClientRect()
  const overlap=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>.6&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>.6
  const seen=[]
  for(const u of all){
   const tag=u.dataset.card||'HQ'+u.dataset.unit
   const cells=[...u.querySelectorAll('.paySquare,.nodeTitle>b,.nodeStats .atk,.nodeStats .hp,.hpBadge')]
   for(const cell of cells)if(rect(cell).width<1||rect(cell).height<1)failures.push(tag+' 缺少费用或攻防')
   for(const el of u.querySelectorAll('.markers [data-status]')){
    const name=tag+' '+el.dataset.status,b=rect(el),style=getComputedStyle(el)
    if(b.width<6||b.height<6||style.visibility!=='visible'||+style.opacity===0)failures.push(name+' 不可见')
    if(b.left<-.5||b.right>innerWidth+.5||b.top<-.5||b.bottom>innerHeight+.5)failures.push(name+' 越界')
    const svg=el.querySelector('svg')
    if(!svg||rect(svg).width<5||rect(svg).height<5||!el.getAttribute('aria-label'))failures.push(name+' 图标或名称缺失')
    if(el.dataset.count){
     const count=el.querySelector('sup')
     if(!count||rect(count).width<2||rect(count).height<4||count.textContent!==el.dataset.count)failures.push(name+' 层数角标不可见')
    }
    if(el===el.parentElement.firstElementChild&&!u.closest('.withGap')&&(b.left<rect(u).right-rect(u).width*.24||b.top>rect(u).top+4))failures.push(name+' 首个图标不在右上角')
    for(const x of [el,...el.querySelectorAll('svg,sup')]){
     const box=rect(x)
     const crossed=cells.find(c=>overlap(box,rect(c)))
     if(crossed){
      const coords=r=>[r.left,r.top,r.right,r.bottom].map(v=>v.toFixed(1)).join('/')
      failures.push(name+' '+x.tagName+' '+coords(box)+' 覆盖 '+crossed.className+' '+coords(rect(crossed)))
     }
     if(all.some(v=>v!==u&&overlap(box,rect(v))))failures.push(name+' 覆盖相邻卡牌')
    }
    for(const mark of seen)if(overlap(b,mark.b))failures.push(name+' 覆盖 '+mark.name)
    seen.push({name,b})
   }
  }
  if(!seen.length)failures.push('未找到状态图标')
  return [...new Set(failures)]
 })
 assert.deepEqual(errors,[],label)
}
async function verify(page){
 assert.equal(await page.locator('#arena .unit[data-unit]').count(),Object.keys(common).length)
 for(const [key,statuses] of Object.entries(common)){
  const box=page.locator(tile(key)),u=P.find(scene.normal,scene.ids[key]),a=P.stats(scene.normal,u)
  const shown=await box.locator('.markers [data-status]').evaluateAll(es=>es.map(e=>e.dataset.status).sort())
  assert.deepEqual(shown,statuses.slice().sort(),key)
  if(!u.hq){
   assert.equal(await box.locator('.paySquare.paid').getAttribute('aria-label'),'行动 '+a.fee)
   assert.equal(Number(await box.locator('.nodeStats .atk').textContent()),a.atk)
   assert.equal(Number(await box.locator('.nodeStats .hp').textContent()),u.hp)
  }else{
   assert.equal(Number(await box.locator('.hpBadge b').textContent()),u.hp)
   assert.equal(await box.locator('.hqStatuses').textContent(),P.factions[scene.normal.p[u.p].fs[0]].name)
  }
 }
 for(const [key,state] of [['L-003',1],['L-005',1],['T-001',0]]){
  assert.equal(await page.locator(marker(key,'coop')).getAttribute('data-active'),String(state),key)
 }
 for(const [key,status,count] of [['L-005','armor',2],['K-006','regen',2],['T-033','sink',3],['T-016','tremor',5],['T-016','burst',2]]){
  const mark=page.locator(marker(key,status))
  assert.equal(await mark.getAttribute('data-count'),String(count),key+' '+status)
  assert.ok((await mark.textContent()).includes(String(count)),key+' 层数未显示')
 }
}
async function checkDevice(browser,touch){
 const sizes=touch?[[390,844],[320,568],[360,760],[768,1024]]:[[1480,900],[1280,720],[1024,640],[844,390]]
 const [width,height]=sizes[0],errors=[]
 const ctx=await browser.newContext({isMobile:touch,hasTouch:touch,viewport:{width,height},serviceWorkers:'block',locale:'zh-CN',reducedMotion:'reduce'})
 try{
  await ctx.route('**/*',r=>{
   if(r.request().url()===target)return r.fulfill({status:200,contentType:'text/html; charset=utf-8',body:pageHTML})
   errors.push('意外网络请求');return r.abort()
  })
  const page=await ctx.newPage()
  page.setDefaultTimeout(4300)
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(target)
  const hit=async sel=>{
   // 图标由外层状态栏统一处理点击，以像素中心命中测试，不能直接调用 DOM click()。
   const box=await page.locator(sel).boundingBox()
   assert(box,sel)
   const x=box.x+box.width/2,y=box.y+box.height/2
   if(touch)await page.touchscreen.tap(x,y)
   else await page.mouse.click(x,y)
  }
  const opened=page.locator('dialog[open]')
  const detail=async (required,states)=>{
   await opened.waitFor()
   const text=(await opened.textContent()).replace(/\s/g,'')
   for(const term of required)assert.ok(text.includes(term),'详情缺少 '+term)
   const names=await opened.locator('.stateLine [data-status]').evaluateAll(es=>es.map(el=>el.dataset.status).sort())
   assert.deepEqual(names,states.slice().sort())
   await page.keyboard.press('Escape')
   await opened.waitFor({state:'hidden'})
  }
  for(const [w,h] of sizes){
   const size=w+'×'+h
   await page.setViewportSize({width:w,height:h})
   await place(page,scene.normal)
   if(w===width)await page.screenshot({path:path.join(__dirname,touch?'status-phone.png':'status-board.png'),animations:'disabled'})
   await geometry(page,size)
   if(w===width){
    await verify(page)
    await hit(tile('T-016')+' .tokenPortrait')
    await detail([P.cards['T-016'].name,'震颤','引爆','束缚'],common['T-016'])
    await hit(marker('T-033','sink'))
    await detail(['沉沦','重甲'],common['T-033'])
    await hit(marker('T-016','tremor'))
    await detail(['震颤','束缚','引爆','奋战'],common['T-016'])
    await hit(marker('T-001','coop'))
    await detail(['协力','待命'],common['T-001'])
    await hit(marker('L-003','coop'))
    await detail(['协力','已生效'],common['L-003'])
    await hit(tile('HQ0')+' .hpBadge')
    await detail(['我方总部','守护'],common.HQ0)
    await hit(marker('HQ0','guarded'))
    await detail(['守护',P.cards['L-005'].name],common.HQ0)
    await page.locator(tile('L-005')).click({button:'right'})
    await detail([P.cards['L-005'].name,'协力','守护','重甲'],common['L-005'])
    await hit(tile('L-003')+' .tokenPortrait')
    await page.locator(tile('T-016')+'.aimable').waitFor()
    assert.equal(await page.locator('.unit .markers[data-act=unitStatuses]').count(),0)
    await hit(tile('T-016')+' .tokenPortrait')
    assert.equal(await opened.count(),0,'选目标时不应打开详情')
    await page.waitForFunction(id=>!document.querySelector('.unit[data-unit="'+id+'"].selected'),scene.ids['L-003'])
    await page.mouse.move(1,1)
   }
   for(const [name,board] of [['六个状态',scene.six],['超量状态',scene.overflow]]){
    await place(page,board)
    await geometry(page,size+' '+name)
    const marks=page.locator(tile('T-016')+' .markers [data-status]')
    assert.equal(await marks.count(),6,name)
    if(board===scene.overflow&&w===width){
     await hit(marker('T-016','more'))
     await detail(['束缚','奋战','沉沦','震颤','引爆','重甲','再生','伏击'],[...common['T-016'],'sink','armor','regen','ambush'])
    }
   }
   await place(page,scene.fresh)
   await geometry(page,size+' 迅捷与亡语')
   assert.equal(await page.locator(marker('L-001','death')).count(),1)
   assert.equal(await page.locator(marker('R-006','quick')).count(),1)
   assert.equal(await page.locator(marker('R-006','tired')).count(),0)
   await place(page,scene.clear)
   assert.equal(await page.locator(marker('HQ0','guarded')).count(),0)
   assert.equal(await page.locator(marker('L-003','guarded')).count(),0)
   assert.equal(await page.locator(marker('L-003','coop')).getAttribute('data-active'),'0')
   assert.equal(await page.locator(marker('L-005','muted')).count(),1)
   assert.equal(await page.locator(marker('HQ1','guarded')).count(),1)
   for(const [amount,board] of [[4,scene.gapFour],[6,scene.gapSix]]){
    await place(page,board)
    await hit('.hcard[data-card="L-009"]')
    await page.locator('.lower.withGap .gap').first().waitFor()
    assert.equal(await page.locator(tile('K-006')+' .markers [data-status]').count(),amount)
    await geometry(page,size+' 展开部署槽 '+amount+' 状态')
   }
   console.log('PASS',size,'状态图标、六项上限、重叠检查、守护与协力解除')
  }
  assert.deepEqual(errors,[])
 }finally{await ctx.close()}
}
async function run(){
 const br=await chromium.launch({channel:'msedge',headless:true,args:['--no-first-run','--disable-background-networking','--disable-sync','--disable-component-update','--host-resolver-rules=MAP * ~NOTFOUND']})
 try{
  for(const touch of [false,true])await checkDevice(br,touch)
  console.log('PASS',path.basename(file),'桌面和触屏卡面、状态详情、总部受护、目标选择')
 }finally{await br.close()}
}
run().catch(e=>{console.error(e.stack?.slice(0,1300));process.exitCode=1})
