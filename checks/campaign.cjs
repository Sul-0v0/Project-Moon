'use strict'
// node checks/campaign.cjs [--built] 验收浏览器，--balance 单独验证 196 局难度。只读工程文件。
const path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright'))
const {pm:P,read,core,imageBank}=require('../build.cjs')
const built=process.argv.includes('--built')
const shots=process.argv.includes('--shots')
const key='ProjectMoon.cards.v11'
const seed=P.rng(4321)
const decks=[[12,3,0],[1,4,7]].map((fs,i)=>({...P.build(fs,1,[],seed),uid:'campaign-'+i,name:i?'辐光 · 第二队':'长街小队'}))

// 从实际脚本取关卡定义与出牌算法，测 14 关卡组和双方合法行动，不改动游戏导出。
const script=read('game/campaign.js')
const route=Function('P','const actMap={};const {'+Object.keys(P).join(',')+'}=P;'+script.replace(/return \{entry,choose,record,back,quit,result,canResume\}/,'return {stages,choose,rival,scenes}')+';return Campaign')(P)
function autoMatch(s,player,opponent,opts){
 const g=P.newGame([player,opponent],opts)
 for(let seat=0;seat<2;seat++)assert(P.act(g,seat,P.swapAI(P.view(g,seat),seat)))
 let steps=0
 while(g.phase==='play'&&steps++<800){
  const p=g.active,v=P.view(g,p,g.log.length)
  const move=p?route.choose(v,{campaign:{i:s.i}}):P.think(v,0,0)
  assert(P.act(g,p,move),'第 '+(s.i+1)+' 关非法出牌')
 }
 assert.equal(g.phase,'over')
 return {steps,won:g.winner===0}
}
function balance(){
 // 同一套浅层策略轮换十四个主阵营，各打一遍全部关卡。胜率用于观察强度，不代替玩家实测。
 const totals=[0,0,0,0],wins=[0,0,0,0]
 for(let i=0;i<14;i++){
  const d=P.build([i,(i+1)%14,(i+3)%14],i%3,[],P.rng(7849+i))
  for(const s of route.stages){
   const ai=route.rival(s.i,P.rng(74816+i*10+s.i))
   totals[s.tier]++
   if(autoMatch(s,d,ai,{seed:13+514*i+s.i*203,first:s.i<3?0:(i+s.i)%2}).won)wins[s.tier]++
  }
 }
 console.log('PASS 196 局，四档玩家侧胜场',wins.map((v,i)=>v+'/'+totals[i]).join('，'))
}
function verify(){
 const {stages,rival}=route
 assert.equal(stages.length,14)
 assert.equal(new Set(stages.map(s=>s.fs[0])).size,14)
 let count=0
 for(const s of stages){
  assert(P.cards[route.scenes[s.i]].fi===s.fs[0]&&!s.keys.includes(route.scenes[s.i]))
  assert(s.first>=90&&s.first<=180&&s.again>=30&&s.again<=70)
  if(!s.i)assert.equal(s.first,100)
  for(let k=0;k<6;k++){
   const foe=rival(s.i,seed)
   assert.equal(P.validate(foe),'')
   assert(s.keys.every(id=>foe.ids.includes(id)))
   assert.deepEqual(foe.fs,s.fs)
   if(k)continue
   count+=autoMatch(s,decks[s.i%2],foe,{seed:125+s.i,first:s.i%2}).steps
  }
 }
 if(!shots)console.log('PASS 14 个主题，84 套合法 AI 卡组，14 局实战共 '+count+' 次合法行动')
}
function pageHTML(){
 let html=''
 if(built)html=read('月亮计划卡牌对战.html')
 else{
  const shared=Object.keys(Function(core+';return PM')()).join(',')
  const css=['style','cards','folio','arena','lobby','desk','print','table','binding','rack','sequence','roles','harmony','campaign'].map(k=>read('game/'+k+'.css')).join('\n')
  // 单独开发时不加载商城资源。--built 用已生成的完整客户端执行同一套回归。
  const scripts=['art','mural','illustrations','symbols','interface','hq','roles','collection','stacks','board','sequence','online','skins','music','campaign','main'].map(k=>read('game/'+k+'.js')).join('\n')
  html=read('game/shell.html').replace('</style>',css+'\n</style>')+
   '<script>'+core+'</script>\n<script>\n(()=>{"use strict";const {'+shared+'}=PM;const printedArt='+JSON.stringify(imageBank())+';\n'+
   'const Vault={door(){return ""},active(){return null},owned(i){return i.source==="free"},equipped(){return false}};\n'+
   scripts+'\n})();\n</script></body></html>'
 }
 const start='drawHall();grain();'
 assert(html.includes(start))
 // 所有挂接仅存于此临时页面内，正式发布物不包含任何测试入口。
 return html.replace(start,()=>`window.probe={get game(){return game},get db(){return db},valid:validate,raiseResult:result,win(){
   const g=game,t=g.truth,n=t.log.length
   clearTimeout(g.aiTimer)
   if(!act(t,1,{kind:"concede"}))throw Error('对手认输失败')
   playResolution(t.log.slice(n),view(t,0),scheduleAI)
  }};`+start)
}
async function run(){
 if(process.argv.includes('--balance'))return balance()
 if(!shots)verify()
 const html=pageHTML()
 const br=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-networking','--no-first-run','--host-resolver-rules=MAP * ~NOTFOUND']})
 try{
  const ctx=await br.newContext({viewport:{width:1440,height:900},locale:'zh-CN',serviceWorkers:'block'})
  const url='https://campaign.invalid/offline'
  await ctx.route('**/*',r=>r.request().url()===url?r.fulfill({status:200,contentType:'text/html; charset=utf-8',body:html}):r.abort())
  await ctx.addInitScript(({key,decks})=>{
   if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({decks,current:decks[0].uid,speed:0,volume:0,bgmVolume:0,light:true,coins:9}))
  },{key,decks})
  const p=await ctx.newPage(),errors=[]
  p.setDefaultTimeout(4800)
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
  const el=(a,i)=>p.locator('[data-act="'+a+'"]'+(i==null?'':'[data-val="'+i+'"]')+':visible').first()
  const click=(a,i)=>el(a,i).click()
  const bank=()=>p.evaluate(()=>probe.db.coins)
  const open=async()=>{await click('duel');await click('campaign')}
  const readState=()=>p.evaluate(()=>{const g=probe.game;return [g.deck,g.campaign.id,g.campaign.i,g.truth.phase,g.truth.turn,probe.db.coins]})
  const snap=async label=>{
   if(!shots)return
   await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))})
   const data=await p.screenshot({type:'jpeg',quality:75,fullPage:true})
   console.log('shot_'+label+' '+data.toString('base64'))
  }
  await p.goto(url)
  await click('duel')
  await snap('entry')
  await click('campaign')
  assert.equal(await p.locator('.cpStop').count(),7)
  for(const [width,height] of [[1440,900],[1280,720],[1024,768],[768,1024],[390,844],[360,740]]){
   await p.setViewportSize({width,height})
   const info=await p.evaluate(()=>{
    const box=q=>document.querySelector(q).getBoundingClientRect()
    const canvas=box('.cpMap'),nodes=[...document.querySelectorAll('.cpStop small')].map(n=>n.getBoundingClientRect())
    const outside=nodes.filter(n=>n.left<canvas.left-1||n.right>canvas.right+1||n.bottom>canvas.bottom+1)
    const overlap=nodes.filter((a,i)=>nodes.some((b,j)=>j>i&&a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom))
    return {bad:outside.length+overlap.length,end:Math.ceil(box('.cpAction').bottom),overflow:document.querySelector('#app').scrollWidth>document.querySelector('#app').clientWidth+1}
   })
   if(!shots)console.log(width,height,info)
   if(!shots){assert.equal(info.bad,0);assert(!info.overflow);assert(info.end<=height+12)}
   if([1440,390].includes(width))await snap(width)
  }
  await p.setViewportSize({width:390,height:844})
  await click('cpChapter',1)
  await click('cpStation',13)
  assert.equal(await el('cpPlay').count(),0)
  await snap('night')
  if(shots)return
  await click('cpStation',0)
  await click('cpDeck')
  await click('cpPick',decks[1].uid)
  await click('cpPlay')
  const first=await readState()
  assert.equal(first[0],decks[1].uid)
  assert.equal(first[2],0)
  assert.equal(first[3],'swap')
  await click('quitBattle');await click('cpPark')
  // 即使离开后删除最后一副卡组，未完成的对局仍能从当时的快照继续。
  await p.evaluate(key=>{
   const d=JSON.parse(localStorage.getItem(key));d.decks=[];localStorage.setItem(key,JSON.stringify(d))
  },key)
  await p.reload();await open();await click('cpPlay')
  assert.deepEqual(await readState(),first)
  await p.evaluate(decks=>probe.db.decks=decks,decks)
  await click('redraw')
  assert.equal((await readState())[4],1)
  await p.evaluate(()=>document.querySelector('[data-act=pass]').click())
  await p.evaluate(()=>document.querySelector('[data-act=quitBattle]').click())
  await click('cpPark')
  await p.reload();await open();await click('cpPlay')
  await p.waitForFunction(()=>probe.game.truth.turn>=3&&probe.game.truth.active===0)
  assert.equal((await readState())[1],first[1])
  await click('quitBattle');await click('cpGiveUp')
  await el('cpAgain').waitFor()
  assert.equal(await bank(),9)
  await click('cpAgain')
  assert.notEqual((await readState())[1],first[1])
  const win=async()=>{
   await p.evaluate(()=>probe.win())
   await el('cpAgain').waitFor()
   const value=await bank()
   await p.evaluate(()=>{probe.raiseResult();probe.raiseResult()})
   await p.waitForTimeout(105)
   assert.equal(await bank(),value,'重复打开结算不得发奖')
   return value
  }
  assert.equal(await win(),109)
  await click('leaveBattle')
  await click('cpStation',0)
  await click('cpPlay')
  assert.equal(await win(),139)
  await p.setViewportSize({width:1280,height:720})
  let amount=139
  for(let i=1;i<14;i++){
   await click('cpAgain')
   assert.equal((await readState())[2],i)
   amount+=route.stages[i].first
   assert.equal(await win(),amount)
  }
  assert(await p.locator('.cpEnd h1').innerText()==='全线通关')
  await click('leaveBattle')
  await p.reload();await open()
  assert.equal(await bank(),amount)
  assert.deepEqual(await p.evaluate(()=>probe.db.campaign.wins),[2,...Array(13).fill(1)])
  await click('duel');await click('fightAI',decks[0].uid)
  await p.evaluate(()=>probe.win())
  await el('leaveBattle').waitFor()
  assert.equal(await bank(),amount,'自由对决不得获得闯关奖励')
  assert.deepEqual(errors,[])
  console.log('PASS 地图与手机排版、换组、开局及 AI 回合中断恢复、失败重试、'+amount+' 金币、重玩、防重复结算、全 14 关解锁、自由对决隔离')
 }finally{await br.close()}
}
run().catch(e=>{console.error(e.stack);process.exitCode=1})
