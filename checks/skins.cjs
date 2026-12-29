'use strict'
// node checks/skins.cjs --all --release 核对 423 张超框卡及可叠加的套装。
// node checks/skins.cjs 使用独立浏览器上下文验收，不修改游戏或浏览器存档。
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url')
const {chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules','playwright'))
const {pm}=require('../build.cjs')
const local=k=>path.resolve(__dirname,'..',k),read=k=>fs.readFileSync(local(k),'utf8')
const args=new Set(process.argv.slice(2))
const cards=[...pm.all,...pm.WarCards.extra].filter(c=>c.rank===3)
assert.equal(cards.length,423)
assert.equal(new Set(cards.map(c=>c.id)).size,423)
function checkArchive(){
 const files=cards.map((card,i)=>'art/campaign/foil'+(i<103?i:i+9)+'.webp')
 const inventory=new Set()
 for(const file of files){
  const bytes=fs.readFileSync(local(file))
  assert.equal(bytes.subarray(8,12).toString(),'WEBP',file)
  inventory.add(bytes.toString('base64'))
 }
 assert.equal(inventory.size,423)
 console.log('423 distinct WebP illustrations')
}
function localTest(){
 const html=read(args.has('--release')?'月亮计划卡牌对战.html':'checks/preview.html')
 const start='drawHall();grain();'
 const exportQA='window.skinQA={Skins,Vault,all:[...all,...WarCards.extra],illustration,headquartersCard,home,Music};'
 const unlock=args.has('--all')?"db.vault.owned=Skins.items.filter(i=>i.source!=='free').map(i=>i.id);db.journey.defeated=Array.from({length:22},(_,i)=>i);db.journey.by.forEach(s=>Object.assign(s,{floor:3,elite:3,boss:3}));":''
 assert(html.includes(start)&&html.includes('const Skins='))
 return html.replace(start,start+exportQA+unlock)
}
async function check(browser,url,width,height){
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce',locale:'zh-CN'})
 const errors=[],tag=width>500?'desk':width>350?'phone':'small'
 page.on('pageerror',e=>errors.push(e.message))
 try{
  await page.route(/^https?:/,r=>r.abort())
  await page.goto(url);page.setDefaultTimeout(6000)
  await page.waitForSelector('#app .tile')
  const snap=async(name)=>{
   await page.mouse.move(1,1)
   await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))})
   await page.screenshot({path:path.join(__dirname,'skin-'+tag+'-'+name+'.png'),animations:'disabled'})
  }
  const click=q=>page.locator(q+':visible').first().click()
  await click('[data-act=settings]')
  await click('[data-theme-step="1"]')
  assert.equal(await page.locator('body').getAttribute('data-skin-ui'),'jade')
  const overflow=await page.locator('.skinChooser').evaluate(n=>n.scrollWidth-n.clientWidth)
  assert.ok(overflow<=1,'chooser overflow '+overflow)
  await snap('settings')
  if(await page.locator('#musicVolume').count()){
   const coords=await page.evaluate(()=>['volume','musicVolume'].map(id=>{
    const r=document.getElementById(id).getBoundingClientRect();return [Math.round(r.left),Math.round(r.right)]
   }))
   assert.deepEqual(coords[0],coords[1],'音量滑轨左右边缘应对齐')
   if(!args.has('--release')){
    await click('dialog [data-act=dismiss]')
    await page.evaluate(()=>{
     const song={id:'local-test',kind:'music',source:'free',local:true,name:'未命名录音'.repeat(16),duration:'132:59'}
     skinQA.Music.items.push(song);skinQA.Vault.equip(song)
    })
    await click('[data-act=settings]')
    await page.waitForSelector('#musicTools')
    await page.evaluate(()=>{
     const v=document.getElementById('volume')
     v.value='0';v.dispatchEvent(new Event('input',{bubbles:true}))
    })
    assert.ok(await page.isVisible('.musicMuteNote'),'缺少主音量静音提醒')
    const overflow=await page.evaluate(()=>Array.from(document.querySelectorAll('#dialog .dbody,.trackLine,#musicTools,#dialog .switchline')).flatMap(el=>el.scrollWidth>el.clientWidth+1?[el.className||el.id]:[]))
    assert.deepEqual(overflow,[])
    await snap('music-muted')
    await page.evaluate(()=>{
     const v=document.getElementById('volume')
     v.value='38';v.dispatchEvent(new Event('input',{bubbles:true}))
    })
    assert.ok(!await page.isVisible('.musicMuteNote'),'音量恢复后仍显示静音')
    await snap('music')
    await page.evaluate(()=>skinQA.Vault.equip(skinQA.Music.items.find(i=>i.id==='silent')))
   }
  }
  await click('[data-theme-step="1"]')
  assert.equal(await page.locator('body').getAttribute('data-skin-ui'),'signal')
  await click('[data-theme-step="-1"]')
  await click('dialog [data-act=dismiss]')
  await snap('jade')
  if(width>500){
   const result=await page.evaluate(async()=>{
    const {Skins,Vault,all,illustration,headquartersCard}=skinQA
    const items=Skins.items
    const checks={ids:new Set(items.map(i=>i.id)).size,card:0,hq:0,locked:0}
    const preview=document.createElement('div');preview.id='skinTest'
    preview.style='position:fixed;inset:0;z-index:99999;background:#100e0c;padding:14px;display:grid;grid-template-columns:repeat(5,1fr);gap:7px 12px'
    document.body.append(preview)
    const allPics=new Set()
    for(const item of items){
     const div=document.createElement('div')
     div.style='min-width:0;display:flex;align-items:center;justify-content:center;flex-direction:column;overflow:hidden'
     div.innerHTML='<div style="width:242px">'+Skins.preview(item)+'</div>'+item.name
     preview.append(div)
     if(item.kind==='card'||item.kind==='hq'){
      const active=Vault.active(item.kind)
      const size=item.kind==='hq'||item.id==='original'?14:Skins.visible(item).length
      for(let i=0;i<size;i++){
       const uri=Skins.artFor(item,i)
       if(item.id==='original'){if(uri)throw Error('原装套无单独异画');continue}
       if(!uri)throw Error('缺少图册 '+item.id+' '+i)
       const pic=new Image();pic.src=uri;await pic.decode()
      }
      if(active!==Vault.active(item.kind))throw Error('预览改变了装备')
     }
     if(!Vault.owned(item)){checks.locked++;continue}
     if(item.kind==='card')Vault.equip(Skins.items.find(i=>i.id==='original'))
     Vault.equip(item)
     if(item.kind==='card'){
      for(const card of all){
       const alternate=Skins.cardArt(card)
       if(!!alternate!==item.cards.includes(card.id))throw Error('卡牌异画不匹配 '+card.id)
       if(alternate){
        if(alternate!==illustration(card))throw Error(card.name)
        const img=new Image();img.src=alternate;await img.decode()
        if(img.naturalWidth!==288)throw Error('大小异常')
        checks.card++;allPics.add(alternate)
       }
      }
     }
     if(item.kind==='hq'&&item.id!=='map')for(let i=0;i<14;i++){
      const uri=Skins.hqArt(i)
      if(!uri||!headquartersCard(i).includes(uri))throw Error('总部异画未生效')
      allPics.add(uri);checks.hq++
     }
    }
    if(!checks.locked){
     for(const item of items.filter(i=>i.kind==='card'))Vault.equip(item)
     assertStack()
     function assertStack(){
      const equippedArt=all.filter(card=>Skins.cardArt(card))
      if(equippedArt.length!==423||equippedArt.some(c=>c.rank!==3))throw Error('套装没有同时启用')
      Vault.equip(items.find(i=>i.id==='original'))
      if(all.some(card=>Skins.cardArt(card)))throw Error('初版插画没有重置')
     }
    }
    checks.distinct=allPics.size
    return checks
   })
   assert.equal(result.ids,50)
   if(!result.locked){assert.equal(result.card,423);assert.equal(result.hq,70);assert.equal(result.distinct,493)}
   console.log('Skin checks',result)
   await snap('catalog')
   await page.locator('#skinTest').evaluate(el=>el.remove())
  }
  const equip=async id=>page.evaluate(id=>{
   const {Skins,Vault}=skinQA,item=Skins.items.find(i=>i.id===id)
   if(item&&Vault.owned(item))Vault.equip(item)
  },id)
  await equip('signal');await snap('signal')
  if(width>500&&args.has('--all'))for(const id of ['velvet','petal','luna','sol']){await equip(id);await snap(id)}
  await equip('jade');await equip('docks');await equip('silk');await equip('lamps')
  if(args.has('--all')){
   await click('[data-act=vault][data-val=owned]')
   await click('[data-act=vFilter][data-val=card]')
   await snap('owned')
   for(const [kind,id] of [['card','relic'],['hq','silk']]){
    if(kind==='hq')await click('[data-act=vFilter][data-val=hq]')
    await click('[data-act=vPick][data-val='+id+']')
    if(width>880)await click('.vHero [data-act=vMore]')
    await page.waitForSelector('#vGallery .vThumbs')
    assert.equal(await page.locator('#vGallery .vThumbs button').count(),14)
    await click('#vGallery [data-act=vArtNext]')
    assert.equal(await page.locator('#vGallery .vLargeArt>span b').textContent(),'2 / 14')
    await page.keyboard.press('ArrowRight')
    assert.equal(await page.locator('#vGallery .vLargeArt>span b').textContent(),'3 / 14')
    await snap('atlas-'+kind)
    await click('dialog [data-act=dismiss]')
   }
   await click('[data-act=home]')
  }
  if(args.has('--all')&&width>=350){
   await click('[data-act=decks]')
   await snap('empty')
   await click('[data-act=create]')
   for(const i of [0,1,2])await click('[data-act=pickFi][data-val="'+i+'"]')
   await click('[data-act=beginDesk]')
   await snap('editor')
  }
  if(await page.evaluate(()=>!!globalThis.dev)){
   await page.evaluate(()=>{
    let a=PM.build([0,1,2],0,[],PM.rng(34)),b=PM.build([5,11,13],0,[],PM.rng(71))
    const s=PM.newGame([a,b],{first:0,seed:421})
    for(let i of [0,1])PM.act(s,i,{kind:'swap',ids:[]})
    dev.enterBattle({truth:s,state:PM.view(s,0),seat:0,online:false,deck:'',names:['我方','AI'],theme:'安保'})
   })
   await snap('docks')
   if(width>500&&args.has('--all'))for(const id of ['gala','wild','kiln','rail']){await equip(id);await snap(id)}
  }
  assert.deepEqual(errors,[])
  console.log('PASS',width,height)
 }catch(e){console.error(errors);throw e}finally{await page.close()}
}
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-networking','--no-first-run','--host-resolver-rules=MAP * ~NOTFOUND']})
 try{
  if(args.has('--release')||args.has('--all'))checkArchive()
  if(!args.has('--only-pack')){
   // 资源齐备后约 96 MB，使用临时文件以免调试协议再次按 base64 封装整页。
   const fixture=path.join(__dirname,'gallery-fixture-'+process.pid+'.html'),url=pathToFileURL(fixture).href
   fs.writeFileSync(fixture,localTest(),{flag:'wx'})
   try{
    await check(browser,url,1459,949)
    await check(browser,url,390,844)
    if(args.has('--all'))await check(browser,url,320,680)
   }finally{fs.unlinkSync(fixture)}
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
