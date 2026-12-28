'use strict'
// 只以现有 gallery.html 和正式卡牌构造战局，战斗和显示均走正式接口。
const path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict')
const {chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright'))
const {pm:P}=require('../build.cjs')
const file=pathToFileURL(path.join(__dirname,'gallery.html')).href
function opening(count){
 const s=P.newGame([P.build([0,1,7],0,['K-034','K-034'],P.rng(42)),P.build([3,5,0],0,[],P.rng(34))],{first:0,seed:16})
 for(const p of [0,1])assert.ok(P.act(s,p,{kind:'swap',ids:[]}))
 s.turn=9
 for(let p of [0,1]){
  const side=s.p[p];side.round=side.ap=side.cap=p?4:5;side.hand=[];side.deck.length=p?40:38
 }
 function unit(p,key,r='back'){
  const u=P.soldier(s,p,key)
  u.born=2
  if(r==='front')s.front.push(u)
  else if(r==='left')s.p[p].back.unshift(u)
  else s.p[p].back.push(u)
  return u
 }
 unit(0,'L-001','left')
 const patient=unit(0,'L-002')
 unit(0,'L-005')
 const attacker=unit(1,'H-033','left')
 unit(1,'R-002');unit(1,'R-001','front')
 for(const id of ['L-009','K-016','L-029','LIB-010'])P.give(s,0,id)
 for(const id of ['R-009','R-003','H-033','L-002'])P.give(s,1,id)
 for(let i=0;i<count;i++){
  const item=P.give(s,0,'K-034')
  assert.ok(P.act(s,0,{kind:'arm',id:item.id}))
 }
 assert.ok(P.act(s,0,{kind:'end'}))
 return {truth:s,source:attacker.id,target:patient.id}
}
;(async()=>{
 const br=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-networking','--no-first-run']})
 try{
  const page=await br.newPage({viewport:{width:1480,height:880},locale:'zh-CN',reducedMotion:'no-preference'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(file)
  await page.evaluate(()=>document.fonts.ready)
  async function scene(name,w,h,count,light,shot=''){
   await page.setViewportSize({width:w,height:h})
   const open=opening(count)
   await page.evaluate(async({truth,light})=>{
    document.querySelectorAll('.floatHit').forEach(n=>n.remove())
    dev.db.light=light;dev.db.volume=0;document.body.classList.toggle('light',light)
    dev.enterBattle({truth,state:PM.view(truth,0),seat:0,online:false,deck:'',names:['我方','AI · R公司'],theme:'机动突击'})
    await Promise.all(Array.from(document.images,img=>img.decode()))
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
   },{truth:open.truth,light})
   const data=await page.evaluate(async({source,target})=>{
    const game=dev.game,s=game.truth,k=s.log.length
    if(!PM.act(s,1,{kind:'strike',id:source,targets:[target]}))throw Error('攻击不合法')
    game.state=PM.view(s,0)
    dev.syncBoard(s.log.slice(k))
    for(const a of document.getAnimations()){
     a.pause()
     a.currentTime=190
    }
    await Promise.all(Array.from(document.images,img=>img.decode()))
    await new Promise(r=>requestAnimationFrame(r))
    const box=n=>{if(!n)return null;let b=n.getBoundingClientRect();return [b.left,b.top,b.right,b.bottom].map(Math.round)}
    const status=document.querySelector('.battleNotice.aidNotice')
    const patient=document.querySelector('[data-unit="'+target+'"]')
    const floating=document.querySelector('.floatHit[data-receiver="'+target+'"]')
    return {notice:status?.innerText||'',title:box(status),unit:box(patient),art:box(patient?.querySelector('.tokenPortrait')),hp:patient?.querySelector('.hp')?.textContent,
      tagged:patient?.classList.contains('treated'),hurt:box(floating?.querySelector('.hurt')),heal:box(floating?.querySelector('.heal')),
      text:floating?.textContent||'',floats:document.querySelectorAll('.floatHit').length,upper:Math.min(...Array.from(document.querySelectorAll('.upper .unit'),e=>e.getBoundingClientRect().top))}
   },{source:open.source,target:open.target})
   if(shot)await page.screenshot({path:path.resolve(__dirname,shot+'.png')})
   console.log(name,JSON.stringify(data))
   assert.ok(data.notice.includes('治疗安瓿')&&data.notice.includes('控制部员工'))
   assert.ok(data.notice.includes(count===2?'3 → 1 → 3 → 5':'3 → 1 → 3'))
   assert.ok(data.tagged)
   assert.equal(Number(data.hp),count===2?5:3)
   assert.ok(data.title[0]>=0&&data.title[2]<=w&&data.title[3]<data.upper,'治疗提示遮挡上方战场')
   if(light)assert.equal(data.floats,0)
   else{
    assert.equal(data.text,count===2?'−2+4':'−2+2')
    assert.ok(data.hurt[3]<=data.heal[1]||data.heal[3]<=data.hurt[1]||data.hurt[2]<=data.heal[0]||data.heal[2]<=data.hurt[0],'治疗和伤害数字重叠')
    const [l,t,r,b]=data.art
    for(const [x,y,X,Y] of [data.hurt,data.heal]){
     assert.ok(y>=t+(b-t)*.55&&Y<=b,'飘字越过插图下沿或遮挡脸部')
     assert.ok(x>=l-5&&X<=r+5,'飘字超出卡宽')
    }
   }
  }
  await scene('桌面',1480,880,1,false,'治疗安瓿')
  // 同一单位被连续攻击时，前一次的 +2 不应留在下一击的 −2 上。
  assert.deepEqual(await page.evaluate(()=>{
   const g=dev.game,s=g.truth,n=s.log.length,victim=s.p[0].back.find(u=>u.key==='L-002')
   if(!PM.act(s,1,{kind:'strike',id:s.front[0].id,targets:[victim.id]}))throw Error('连续攻击不合法')
   g.state=PM.view(s,0);dev.syncBoard(s.log.slice(n))
   return [victim.hp,...Array.from(document.querySelectorAll('.floatHit[data-receiver="'+victim.id+'"]'),el=>el.textContent)]
  }),[1,'−2'])
  await scene('手机',390,844,1,false,'治疗安瓿手机')
  await scene('双安瓿',1280,720,2,false)
  await scene('精简',1480,880,1,true)
  await scene('手机精简',360,780,2,true)
  await page.locator('.battleNotice.aidNotice').waitFor({state:'hidden',timeout:3500})
  assert.deepEqual(errors,[])
  console.log('PASS treatment receipt, HP, target and floating labels')
 }finally{await br.close()}
})().catch(e=>{console.error(e.stack?.slice(0,650));process.exitCode=1})
