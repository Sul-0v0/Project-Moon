'use strict'
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{pathToFileURL}=require('url')
const {chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules','playwright'))
const file=path.resolve(__dirname,'gallery.html')
;(async()=>{
 const br=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-networking','--no-first-run']})
 try{
  const page=await br.newPage({viewport:{width:1440,height:880},locale:'zh-CN',reducedMotion:'reduce',hasTouch:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message));await page.goto(pathToFileURL(file).href)
  await page.evaluate(()=>{
   let deck=PM.build([0,1,2],0,[],PM.rng(91)),opp=PM.build([2,0,1],0,[],PM.rng(3))
   const s=PM.newGame([deck,opp],{first:0,seed:3})
   for(let i of [0,1])PM.act(s,i,{kind:'swap',ids:[]})
   s.turn=27
   for(let i of [0,1]){
    const pl=s.p[i]
    pl.ap=11;pl.cap=16;pl.round=14
    const place=(name)=>{
     const key=PM.origin[name].id,c=PM.cards[key]
     let u={id:++s.serial,p:i,key,hp:c.defense,buff:0,flags:{...c.flags},coop:[...c.coop],moves:0,hits:0,born:0,immune:0,until:0,sink:0,trem:0,burst:0,cheap:0,muted:false}
     return u
    }
    let t=i?['三级征收员','时间税征收员','征收局出勤','时间操纵']:['控制部员工','安保部员工','惩戒部员工','构筑部员工']
    pl.back=[...t.slice(0,2).map(place),pl.back[0],...t.slice(2).map(place)]
    pl.hand=['控制部员工','安保部员工','惩戒部员工','构筑部员工','时间操纵','三级征收员','记录部员工','能源配额','减速弹'].map(name=>({key:PM.origin[name].id,id:++s.serial,armed:0}))
    if(i)s.front=['时间税征收员','征收局出勤','三级征收员','二级征收员','四级征收员'].map(place)
   }
   dev.db.light=true
   dev.enterBattle({truth:s,state:PM.view(s,0),seat:0,online:false,deck:'',names:['我方','AI · T公司'],theme:'联防'})
  })
  await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(im=>im.decode()))})
  let issues=0
  for(const [width,height] of [[320,568],[360,640],[390,844],[412,915],[540,700],[768,1024],[740,360],[844,390],[915,412],[1024,768],[1180,820],[1280,720],[1440,900],[1920,1080],[2560,1080]]){
   await page.setViewportSize({width,height})
   await page.waitForTimeout(90)
   let problems=await page.evaluate(()=>{
    let trouble=[]
    const sel=q=>[...document.querySelectorAll(q)].filter(n=>n.getBoundingClientRect().width)
    const labels='.pass,.turnTag,.identity,.apbar,.unit,.fightMenu,.prompts,.stock'
    const rect=n=>n.getBoundingClientRect(),tag=n=>n.classList[0],controls=sel(labels)
    for(const [i,x] of controls.entries()){
     const r=rect(x)
     if(r.left<-2||r.right>innerWidth+2||r.bottom>innerHeight+2||r.top<0)trouble.push('出界 '+tag(x))
     for(let y of controls.slice(i+1)){
      let b=rect(y)
      if([tag(x),tag(y)].every(k=>['btn','turnTag'].includes(k)))continue
      let dx=Math.min(r.right,b.right)-Math.max(r.left,b.left),dy=Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top)
      if(dx>4&&dy>4)trouble.push('交叠 '+tag(x)+'/'+tag(y)+' '+Math.round(dx)+'×'+Math.round(dy))
     }
     if(x.matches('.unit,.pass')){
      let h=document.elementFromPoint(r.left+r.width*.5,r.top+r.height*.5)
      if(!h||!x.contains(h))trouble.push('无法点击 '+tag(x))
     }
    }
    let h=rect(sel('.hand')[0])
    if(h.bottom>innerHeight+2||h.height<67)trouble.push('手牌出界 '+Math.round(h.bottom)+' '+Math.round(h.height))
    if(innerWidth>830&&innerWidth>innerHeight||innerWidth>=1.13*innerHeight&&innerHeight<=620){
     let start=sel('.hcard')[0],finish=sel('.hcard').at(-1),ap=rect(sel('.mine .apbar')[0]),stock=rect(sel('.stock.below')[0])
     if(rect(start).left<ap.right-3&&rect(start).top<ap.bottom)trouble.push('手牌压住行动点')
     if(rect(finish).right>stock.left+9&&rect(finish).top<stock.bottom)trouble.push('手牌压住牌库')
    }
    const leaf=innerWidth>830&&innerWidth>innerHeight?sel('.hcard .miniGrade'):sel('.hcard:first-child .miniGrade')
    for(let g of leaf)if(rect(g).bottom>innerHeight+1)trouble.push('等级出界 '+Math.round(rect(g).bottom))
    return [...new Set(trouble)]
   })
   if(problems.length)issues++
   if(problems.length||[844,320,768,1024,390,1440].includes(width))await page.screenshot({path:'checks/size-'+width+'.png'})
   console.log(width,height,problems.join(' / ')||'OK')
  }
  await page.setViewportSize({width:390,height:844})
  const rack=page.locator('.hand'),last=page.locator('.hcard').last()
  const end=await rack.evaluate(n=>{n.scrollLeft=n.scrollWidth;return n.scrollLeft})
  assert.ok(end>0,'竖屏应可以向右翻阅手牌')
  await last.tap()
  assert.equal(await page.locator('.hand .armed').count(),1,'第九张反制应可激活')
  assert.equal(await rack.evaluate(n=>n.scrollLeft),end,'激活反制时手牌跳动')
  await last.tap()
  assert.equal(await page.locator('.hand .armed').count(),0)
  assert.equal(await rack.evaluate(n=>n.scrollLeft),end)
  const action=page.locator('.hcard').nth(7)
  await action.tap()
  assert.ok(await action.evaluate(el=>el.classList.contains('selected')))
  assert.equal(await rack.evaluate(n=>n.scrollLeft),end,'指令选择时手牌跳动')
  await page.keyboard.press('Escape')
  assert.equal(await rack.evaluate(n=>n.scrollLeft),end,'取消选择时手牌跳动')
  const bb=await action.boundingBox()
  await action.dispatchEvent('pointerdown',{button:0,pointerType:'touch',clientX:bb.x+18,clientY:bb.y+21,pointerId:12})
  await action.dispatchEvent('pointermove',{button:0,pointerType:'touch',clientX:bb.x+47,clientY:bb.y+21,pointerId:12})
  await action.dispatchEvent('pointercancel',{pointerType:'touch',pointerId:12})
  assert.equal(await page.locator('.hcard.selected').count(),0,'手牌横向滑动误触发了拖拽')
  console.log('PASS scroll, arm, cancel, select, swipe')
  let b=await page.locator('.unit:not(.hq)').first().boundingBox()
  await page.locator('.unit:not(.hq)').first().dispatchEvent('pointerdown',{button:0,pointerType:'touch',clientX:b.x+18,clientY:b.y+21,pointerId:12})
  await page.waitForTimeout(570)
  await page.locator('#dialog[open] .details').waitFor({timeout:1200})
  assert.deepEqual(errors,[])
  assert.equal(issues,0)
 }finally{await br.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
