'use strict'
// 使用独立无头浏览器单独注入样式，保持打包产物不变。
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url')
const {chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules','playwright'))
const args=new Set(process.argv.slice(2)),base=args.has('before')
const gallery=path.resolve(__dirname,'gallery.html')
const output=(tag,name)=>path.join(__dirname,'style-'+(base?'before-':'')+tag+'-'+name+'.png')
const style=path.resolve(__dirname,'../game/harmony.css')
const chosen=name=>args.size===0||[...args].every(a=>['before','phone','desk','small','all','short'].includes(a))||args.has(name)
const fixtures=[['desk',1459,949],['phone',390,844],['small',320,680],['short',1280,720]]
const checkLayout=async(page,name,tag)=>{
 const collisions=await page.evaluate(()=>{
 const root=document.getElementById('dialog').open?document.getElementById('dialog'):document.getElementById('app'),tooWide=[]
 for(const el of [root,...root.querySelectorAll('.libTools,.saved,.tags,.head,.team,.switchline,.dbody,.actionline,.rgrid,.selectHead,.teamGrid,.ally,.alliances,.deckButtons,.deckList,.filters,#filtersPanel,.rackFoot,.rackTools,.rackHead,.mast,.foot,.conclusion,.conclusion .row')]){
 if(!el.clientWidth||el.scrollWidth<=el.clientWidth+2)continue
 tooWide.push([el.className,el.clientWidth,el.scrollWidth])
 }
 return tooWide
 })
 if(collisions.length)console.warn(tag,name,JSON.stringify(collisions))
}
async function inspect(br,[tag,width,height]){
 const page=await br.newPage({viewport:{width,height},locale:'zh-CN',deviceScaleFactor:1,reducedMotion:'reduce',hasTouch:width<500})
 try{
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 await page.route(/^https?:/,route=>route.abort())
 page.setDefaultTimeout(4000)
 await page.goto(pathToFileURL(gallery).href)
 await page.waitForSelector('#app .tile')
 if(!base)await page.addStyleTag({path:style})
 await page.evaluate(()=>{dev.db.volume=0;dev.db.speed=0;dev.db.light=true;document.body.classList.add('light')})
 const click=(what,val)=>page.locator('[data-act="'+what+'"]'+(val==null?'':'[data-val="'+val+'"]')+':visible').first().click()
 const snap=async name=>{
  if(!chosen(name))return
  await page.mouse.move(1,1)
  await page.evaluate(()=>Promise.all([document.fonts.ready,...[...document.images].filter(i=>i.getBoundingClientRect().width).map(i=>i.decode().catch(()=>null))]))
  await checkLayout(page,name,tag)
  await page.screenshot({path:output(tag,name),animations:'disabled'})
 }
 const close=()=>page.locator('dialog [data-act=dismiss]').first().click()
 await snap('home')
 await click('settings');await snap('settings');await close()
 await click('rules');await snap('rules');await click('rules',2);await snap('keys');await close()
 if(chosen('album')){await click('album');await snap('album');await click('home')}
 await click('decks');await snap('empty')
 await click('create');await snap('teams')
 for(const i of [0,1,2])await click('pickFi',i)
 await snap('chosen')
 await click('beginDesk');await snap('editor')
 await click('refine');await snap('filters');await click('refine')
 await page.evaluate(()=>{
 const sets=[[0,1,2],[11,10,13],[7,9,4],[8,12,0]],names=['控制部 · 联防','拉曼却领学院联防队伍','紫色的收录典藏','后巷来客']
 dev.db.decks=sets.map((s,i)=>({...PM.build(s,0,[],PM.rng(20+i)),uid:'demo'+i,name:names[i]}))
 dev.db.current='demo0'
 })
 await click('exitDesk')
 await snap('library')
 await click('home');await click('duel');await snap('duel')
 if(chosen('result')||chosen('play')||chosen('quit')){
 await page.evaluate(()=>{
 const s=PM.newGame([dev.db.decks[0],dev.db.decks[1]],{first:0,seed:704})
 for(let i of [0,1])PM.act(s,i,{kind:'swap',ids:[]})
 dev.enterBattle({truth:s,state:PM.view(s,0),seat:0,online:false,deck:'demo0',names:['我方','AI · 拉曼却领'],theme:'安保反击'})
 })
 await snap('play');await click('quitBattle');await snap('quit');await click('agree')
 await page.waitForSelector('dialog.finish',{timeout:5000})
 await snap('result')
 }
 if(errors.length)throw new Error(errors.join('/'))
 console.log('PASS',tag)
 }finally{await page.close()}
}
;(async()=>{
 const br=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-networking','--no-first-run']})
 const restricted=fixtures.some(([t])=>args.has(t))
 try{
 for(const f of fixtures)if(restricted?args.has(f[0]):args.has('all')||f[2]>800)await inspect(br,f)
 }finally{await br.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
