const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),assert=require('assert/strict')
const {chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules','playwright'))
process.argv.push('--preview')
const {pm:P,compile}=require('../build.cjs')
compile()
let src=fs.readFileSync('checks/preview.html','utf8')
src=src.replace('\n})();\n</script>\n</body>', '\nglobalThis.dev={cardFace,headquartersCard,markURL,factionTone,openDesk,enterBattle,syncBoard,playResolution,finishResolution,changePlaySpeed,get game(){return game},get replay(){return resolution},aidReceipt,app,illustration,db,setPage,inspect,payLabel,actMap};\n})();\n</script>\n</body>')
fs.writeFileSync('checks/gallery.html',src)
;(async()=>{
 const br=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-networking','--no-first-run']})
 try{
 const page=await br.newPage({viewport:{width:1480,height:880},locale:'zh-CN',reducedMotion:'reduce'}),errors=[]
 const size=(width,height)=>page.setViewportSize({width,height})
 const snap=async n=>{await page.evaluate(async()=>{await Promise.all(Array.from(document.images,im=>im.decode()));await document.fonts.ready});await page.waitForTimeout(130);await page.screenshot({path:'checks/'+n+'.png'})}
 page.setDefaultTimeout(5000)
 page.on('pageerror',e=>{console.error(e.message,e.stack?.slice(0,120));errors.push(e.message)})
 await page.goto(pathToFileURL(path.resolve('checks/gallery.html')).href)
 const deck=P.build([0,1,2],0,[],P.rng(1024))
 deck.name='控制部 · 联防'
 await page.evaluate(d=>{dev.openDesk(d);dev.actMap.tabFilter(0)},deck)
 await page.locator('#sort').selectOption('order')
 await snap('新卡面构筑')
 await size(390,844);await snap('新卡面手机');await size(1280,720);await snap('构筑720')
 await size(1020,570)
 await page.evaluate(()=>{
   dev.app.style.cssText='width:100%;padding:21px 28px;display:grid;grid-template-columns:repeat(3,1fr);gap:26px;background:#15191f;height:100vh;align-items:stretch'
   dev.app.innerHTML=['控制部员工','能源配额','减速弹'].map(name=>dev.cardFace(PM.origin[name])).join('')
 })
 await snap('三类卡面')
 await size(1600,680)
 await page.evaluate(()=>{
  dev.app.style.cssText='display:grid;grid-template-columns:repeat(7,1fr);row-gap:16px;column-gap:22px;width:100%;background:#17191e;padding:28px 42px;min-height:auto'
  dev.app.innerHTML=PM.factions.map((f,i)=>dev.headquartersCard(i)).join('')
 })
 await snap('十四阵营总部')
 await size(1680,880)
 await page.evaluate(()=>{
  dev.app.style.cssText='display:grid;grid-template-columns:repeat(7,1fr);row-gap:12px;column-gap:20px;width:100%;background:#17191e;padding:30px 36px;min-height:auto'
  dev.app.innerHTML=PM.factions.map((f,i)=>dev.cardFace(PM.all.find(c=>c.fi===i&&c.unit&&c.rank&&c.name.length<8&&c.desc.length<27))).join('')
 })
 await snap('十四阵营主色')
 await page.evaluate(()=>dev.app.removeAttribute('style'))
 const ai=P.build([3,1,0],0,[],P.rng(2322))
 const s=P.newGame([deck,ai],{first:0,seed:8})
 for(let i=0;i<2;i++)P.act(s,i,{kind:'swap',ids:[]})
 const add=(p,name)=>{const u=P.soldier(s,p,P.origin[name].id);u.born=0;s.p[p].back.push(u);return u}
 s.p[0].round=6;s.p[0].cap=s.p[0].ap=6
 s.p[1].round=5;s.p[1].cap=5;s.p[1].ap=0
 const analyst=add(0,'情报部员工'),victim=add(1,'安保部员工')
 add(1,'中央本部员工')
 s.p[0].hand=[]
 for(let name of ['控制部员工','惩戒部员工','洞察工作','减速弹','记录部员工','收容单元'])P.give(s,0,P.origin[name].id)
 await size(1480,880)
 await page.evaluate(truth=>{dev.db.speed=0;dev.db.light=true;dev.enterBattle({truth,state:PM.view(truth,0),seat:0,online:false,deck:'',names:['我方','AI'],theme:'重甲推进'})},s)
 const hand=page.locator('.hcard[data-card="L-002"]'),tile=page.locator('.unit[data-card="L-002"]')
 assert.equal((await hand.locator('.paySquare b').textContent()),'2')
 assert.equal((await hand.locator('.paySquare em').textContent()),'部署')
 await hand.hover();await snap('部署之前')
 await hand.click();await page.locator('.gap').first().click();await page.waitForTimeout(950)
 assert.equal((await tile.locator('.paySquare b').textContent()),'1')
 assert.equal((await tile.locator('.paySquare em').textContent()),'行动')
 assert.equal(await page.evaluate(()=>dev.game.state.p[0].ap),4)
 await page.mouse.move(6,400);await snap('部署之后')
 await tile.hover();await page.waitForTimeout(510);await snap('单位放大')
 await page.evaluate(()=>{const g=dev.game,active=PM.units(g.truth,0).find(x=>x.key==='L-002');active.burst=2;g.state=PM.view(g.truth,0);dev.syncBoard()})
 assert.equal((await tile.locator('.paySquare b').textContent()),'3')
 await page.locator('[data-unit="'+analyst.id+'"]').click()
 await page.locator('[data-unit="'+victim.id+'"]').hover()
 assert.ok(await page.locator('#pointerline').isVisible())
 assert.ok(await page.locator('#floatPreview').getByText('无伤').isVisible())
 assert.ok((await page.locator('#floatPreview').textContent()).includes('3 → 1'))
 await snap('攻击瞄准')
 await page.locator('[data-unit="'+victim.id+'"]').click()
 assert.equal(await page.evaluate(()=>dev.game.state.p[0].ap),3)
 assert.ok(await page.locator('#pointerline').isHidden())
 await size(390,844);await snap('手机费用')
 await size(1480,880);await page.mouse.move(0,400)
 const v=P.newGame([deck,P.build([1,0,2],0,[],P.rng(61))],{first:0,seed:5})
 for(let p=0;p<=1;p++){
  P.act(v,p,{kind:'swap',ids:[]})
 }
 v.p[0].cap=9;v.p[0].ap=6;v.p[0].round=9
 v.p[1].cap=8;v.p[1].ap=1;v.p[1].round=8
 v.turn=17
 const place=(p,name)=>{const u=P.soldier(v,p,P.origin[name].id);u.born=0;return u}
 for(let [i,arr] of [[0,['情报部员工','安保部员工','惩戒部员工','记录部员工']],[1,['冷静的警备员','安保盾牌','复苏警卫·警棍','受威胁的警备员']]]){
  v.p[i].back=[...arr.slice(0,2).map(n=>place(i,n)),P.hq(v,i),...arr.slice(2).map(n=>place(i,n))]
  P.hq(v,i).hp=i?14:6
  v.p[i].hand=[]
  for(let name of ['收容单元','控制部员工','减速弹','一级警备员','记录部员工','洞察工作','安保复苏','福利部员工','构筑部员工'])P.give(v,i,P.origin[name].id)
  v.p[i].deck=v.p[i].deck.slice(0,i?28:27)
 }
 v.front=['中央本部员工','福利部员工','培训部员工','控制部文职','研发部员工'].map(n=>place(0,n))
 await page.evaluate(truth=>{dev.enterBattle({truth,state:PM.view(truth,0),seat:0,online:false,deck:'',names:['我方','AI'],theme:'联防'})},v)
 await snap('满员战场')
 assert.equal(await page.locator('.unit').count(),15);assert.equal(await page.locator('.hcard').count(),9)
 await size(1280,720);await snap('满员720')
 await size(390,844);await snap('满员手机')
 await size(1480,880)
 await page.locator('.unit.hq').first().click();await snap('总部详情')
 await page.keyboard.press('Escape')
 await page.emulateMedia({reducedMotion:'no-preference'})
 const fx=await page.evaluate(({s,from,to})=>{
  dev.db.light=false
  PM.find(s,from).hp=1
  dev.enterBattle({truth:s,state:PM.view(s,0),seat:0,online:false,deck:'',names:['我方','AI'],theme:'联防'})
  document.querySelector('[data-unit="'+from+'"]').click()
  document.querySelector('[data-unit="'+to+'"]').click()
  const line=document.querySelector('.attackTrace'),ghost=document.querySelector('.unit.ghost')
  for(const a of document.getAnimations()){a.pause();a.currentTime=164}
  return [!!line,!!ghost,!!document.querySelector('[data-unit="'+from+'"]'),!!line?.style.rotate]
 },{s,from:analyst.id,to:victim.id})
 assert.deepEqual(fx,[true,false,false,true])
 await snap('战斗动效')
 await page.evaluate(()=>document.getAnimations().forEach(a=>a.play()))
 await page.waitForTimeout(760)
 assert.equal(await page.locator('.attackTrace,.unit.ghost').count(),0)
 assert.deepEqual(errors,[])
 console.log('PASS unit, order, reaction, deployment 2 → action 1 → tremor burst 3, targeting and payment')
 }finally{await br.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
