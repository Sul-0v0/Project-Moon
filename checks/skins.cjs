'use strict'
// node checks/skins.cjs --pack 仅在原始插画图集更新后重建嵌入资源。
// node checks/skins.cjs 使用独立浏览器上下文验收，不修改游戏或浏览器存档。
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url')
const {chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules','playwright'))
const {pm}=require('../build.cjs')
const local=k=>path.resolve(__dirname,'..',k),read=k=>fs.readFileSync(local(k),'utf8')
const args=new Set(process.argv.slice(2)),source=read('game/skins.js')
const bank='art/skin-bank.json',manifest=JSON.parse(source.match(/const sheets=(\{[^\n]+\})/)[1])
const ids=numbers=>numbers.map((n,i)=>pm.factions[i].mark+'-'+String(n).padStart(3,'0'))
const urls=Object.values(manifest).flatMap(ids)
assert.equal(urls.length,70);assert.equal(new Set(urls).size,70)
assert.ok(urls.every(id=>pm.pool.some(c=>c.id===id)))
async function pack(browser){
 const page=await browser.newPage(),art={}
 try{
  for(const [name,nums] of Object.entries(manifest)){
   const png=local('art/skin-'+name+'.png')
   await page.goto(pathToFileURL(png).href)
   const tiles=await page.evaluate(async()=>{
    const img=document.images[0];await img.decode()
    const w=img.naturalWidth,h=img.naturalHeight
    if(w!==1254||h!==1254)throw Error('图集尺寸改变，请复核切分坐标')
    const tile=document.createElement('canvas');tile.width=tile.height=256
    const g=tile.getContext('2d',{alpha:false});g.imageSmoothingQuality='high'
    return Array.from({length:14},(_,n)=>{
     const x=n%4,y=n>>2,pad=6
     g.drawImage(img,Math.round(x*w/4)+pad,Math.round(y*h/4)+pad,w/4-2*pad,h/4-2*pad,0,0,256,256)
     return tile.toDataURL('image/webp',.86).split(',')[1]
    })
   })
   ids(nums).forEach((id,i)=>{art[id]=tiles[i]})
  }
  assert.equal(new Set(Object.values(art)).size,70)
  const json=JSON.stringify(art)
  fs.writeFileSync(local(bank),json);console.log('Atlas',Object.keys(art).length,'WebP images, JSON bytes',json.length)
 }finally{await page.close()}
}
function localTest(){
 let html=read(args.has('--release')?'月亮计划卡牌对战.html':'checks/gallery.html')
 const start='drawHall();grain();'
 const updated=source.replace('/* SKIN_BANK */{}',()=>read(bank))
 // 旧的离线检查页没有商店时，仅在内存中接入当前商店源码，并使用模拟的全收藏测试存档。
 if(args.has('--release'))assert.ok(html.includes('const Skins=')&&html.includes('const Vault=')&&html.includes('const Music='),'请先完成构建以检查正式版')
 if(!html.includes('const Skins=')){
  const mount=read('game/vault.js')+'\n'+"db.vault.owned=Skins.items.filter(i=>i.source!=='free').map(i=>i.id);"
  const a=html.indexOf('const $=(q,base=document)'),b=html.indexOf('const registry=[',a)
  if(a<0||b<a)throw Error('gallery 接口位置已变更')
  html=html.slice(0,a)+read('game/interface.js')+'\n'+html.slice(b)
  html=html.replace('function illustration(card){','function illustration(card){const skinTest=Skins.cardArt(card);if(skinTest)return skinTest;')
   .replace('districtMap(fi)}','Skins.hqArt(fi)||districtMap(fi)}')
   .replace("modal('设置',"+String.fromCharCode(96),"modal('设置',"+String.fromCharCode(96)+'$'+'{Skins.chooser()}')
   .replace(start,()=>updated+'\n'+mount+'\n'+start+'Skins.apply();')
  if(!html.includes('const Music=')&&fs.existsSync(local('game/music.js'))){
   const settings=read('game/main.js').match(/function settings\(\)\{[\s\S]*?\n\}/)[0]
   html=html.replace(/function settings\(\)\{[\s\S]*?\n\}/,()=>settings).replace(start,()=>read('game/music.js')+'\n'+start)
  }
 }else if(!args.has('--release')){
  const a=html.indexOf('const Skins='),b=html.indexOf('})()',html.indexOf('return {items,preview',a))
  if(a>=0&&b>a)html=html.slice(0,a)+updated+html.slice(b+4)
 }
 const exportQA='window.skinQA={Skins,Vault,all,illustration,headquartersCard,home,Music};'
 const unlock=args.has('--all')?"db.vault.owned=Skins.items.filter(i=>i.source!=='free').map(i=>i.id);":''
 html=html.replace(start,start+exportQA+unlock)
 const css=['harmony','vault','skins'].map(k=>'game/'+k+'.css').filter(k=>fs.existsSync(local(k))).map(read).join('\n')
 return args.has('--release')?html:html.replace('</style>',()=>css+'\n</style>')
}
async function check(browser,html,width,height){
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce',locale:'zh-CN'})
 const errors=[],tag=width>500?'desk':width>350?'phone':'small'
 page.on('pageerror',e=>errors.push(e.message))
 try{
  const url=pathToFileURL(local('checks/gallery.html')).href
  await page.route(/^https?:/,r=>r.abort())
  await page.route(url,r=>r.fulfill({status:200,body:html,contentType:'text/html;charset=UTF-8'}))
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
      for(let i=0;i<14;i++){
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
        if(img.naturalWidth!==256)throw Error('大小异常')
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
      if(equippedArt.length!==70)throw Error('套装没有同时启用')
      Vault.equip(items.find(i=>i.id==='original'))
      if(all.some(card=>Skins.cardArt(card)))throw Error('初版插画没有重置')
     }
    }
    checks.distinct=allPics.size
    return checks
   })
   assert.equal(result.ids,25)
   if(!result.locked){assert.equal(result.card,70);assert.equal(result.hq,70);assert.equal(result.distinct,140)}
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
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-networking','--no-first-run']})
 try{
  if(args.has('--pack'))await pack(browser)
  if(!args.has('--only-pack')){
   const html=localTest()
   await check(browser,html,1459,949)
   await check(browser,html,390,844)
   if(args.has('--all'))await check(browser,html,320,680)
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
