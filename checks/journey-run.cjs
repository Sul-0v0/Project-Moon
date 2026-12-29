'use strict'
// 用相同起始牌组与地图，将一局合法对战逐步在原版界面重放。只在进入游戏前写入测试专用浏览器的起始存档。
const {P,V,KEY,assert,isolated,run}=require('./journey-browser.cjs')
const simulate=require('./expedition-runs.cjs')
function record(n){
 let initial,commands=[],actions=0
 const cleanup=[]
 function track(obj,key,fn){
  const original=obj[key]
  obj[key]=(...args)=>{
   const record=fn(...args),ok=original(...args)
   if(record)commands.push(record)
   return ok
  }
  cleanup.push(()=>obj[key]=original)
 }
 const labels={visit:'jVisit',edit:'jAuto',wear:'jWear',claim:'jClaim',gate:'jGate',decide:'jDecide',depart:'jDepart',rest:'jRest',treasure:'jTreasure',buy:'jBuy',sell:'jSell'}
 try{
  for(const [key,a] of Object.entries(labels))track(V,key,(r,v,skip)=>{
   if(!initial)initial=structuredClone(r.run?r:{...V.profile({ascent:5,difficulty:5}),run:r})
   if(key==='edit'){
    if(v.join(',')===r.deck.ids.join(','))return
    return {a,ids:v.slice()}
   }
   if(key==='visit')return {a:skip?'jSkip':'jVisit',v,kind:r.run.map.nodes[v].type}
   return {a,v:v===true?1:v}
  })
  track(P,'act',(s,seat,move)=>{
   if(seat===0){actions++;return {a:'move',move:structuredClone(move)}}
   return {a:'enemy'}
  })
  const final=simulate(n,1,5)
  return {initial,commands,actions,final}
 }finally{for(const restore of cleanup)restore()}
}
function pick(){
 for(let k=0;k<64;k++){
  const result=record(Number(process.argv.find(a=>/^\d+$/.test(a))||21810)+k)
  if(result.final.epilogue)return result
 }
 throw Error('找不到通关样本')
}
async function journey(browser){
 const plan=pick(),d=plan.initial.run.deck
 d.uid='through';d.name='全程验证'
 const {page,click,saved,snap}=await isolated(browser,1440,900,{decks:[d],current:d.uid,journey:plan.initial,volume:0,speed:0})
 page.on('console',m=>{if(m.type()==='log'&&m.text().startsWith('UI '))console.log(m.text())})
 await click('duel');await click('campaign')
 console.log('id',plan.final.id,plan.actions,'actions,',plan.final.history.length,'battles')
 try{
  await page.evaluate(async([commands,KEY])=>{
   const saved=()=>JSON.parse(localStorage.getItem(KEY)).journey
   const delay=t=>new Promise(done=>setTimeout(done,t))
   const check=(ok,...args)=>{if(!ok)throw Error(args.join(' '))}
   const query=(act,value)=>'[data-act="'+act+'"]'+(value===undefined?'':'[data-val="'+value+'"]')
   const hit=(act,v)=>{
    const el=(document.querySelector('dialog[open]')||document).querySelector(query(act,v))
    check(el&&!el.disabled,'unavailable',act,v,document.querySelector('dialog[open]')?.innerText?.slice(0,100))
    el.click()
   }
   const wait=async(ok,label)=>{
    const start=performance.now()
    while(!ok()){check(performance.now()-start<12000,'timeout',label);await delay(30)}
   }
   let battle=false,step=0
   for(const {a,v,move:m,ids,kind} of commands){
    step++
    try{
     if(a==='enemy')continue
     if(a==='move'){
      battle=true
      if(m.kind==='swap'){for(const id of m.ids)hit('swapCard',id);hit('redraw');continue}
      await wait(()=>{const t=saved().run?.battle?.truth;return !t||t.active===0},'AI')
      const t=saved().run?.battle?.truth
      check(t?.phase==='play','expected player turn',m.kind)
      if(m.kind==='end')hit('pass')
      else{
       if(m.kind==='advance'||m.kind==='strike')hit('aim',m.id)
       else hit('playHand',m.id)
       if(m.at!=null)hit('gap',m.at)
       for(const target of m.targets||[])hit('aim',target)
       if(m.kind==='play'&&m.at==null&&!m.targets?.length)hit('confirmUse')
      }
      const after=saved().run?.battle?.truth
      if(after)check(after.version>t.version||['arm','cancel'].includes(m.kind),'action not accepted',JSON.stringify(m))
      if(step%6===0)await delay(1)
      continue
     }
     if(battle){
      await wait(()=>document.querySelector('dialog[open] '+query('leaveBattle')),'battle result')
      check(saved().run?.state==='reward','expected victory')
      console.log('UI win',saved().run.floor,saved().run.hp,'HP')
      hit('leaveBattle');battle=false
      check(!document.querySelector('body > .floatHit.deltas'),'damage floating over the campaign page')
     }
     if(a==='jVisit'||a==='jSkip'){
      hit('jSelect',v);hit(a,v)
      console.log('UI path',step,kind)
     }else if(a==='jAuto'){
      hit('jCards');hit(a);hit('jSaveDeck')
      check(saved().run.deck.ids.join(',')===ids.join(','),'deck mismatch')
     }else if(a==='jSell'||a==='jWear'){
      hit(a==='jSell'?'jSellMenu':'jGear');hit(a,v)
      if(document.querySelector('dialog[open]'))hit('dismiss')
     }else hit(a,v)
    }catch(err){throw Error('step '+step+' '+a+' '+JSON.stringify(m||v)+' '+err.message)}
   }
  },[plan.commands,KEY])
  const result=await saved()
  assert(!result.journey.run)
  assert.equal(result.journey.last.stats.cleared,3)
  assert.equal(result.journey.hidden,1)
  assert.equal(result.journey.wins,1)
  assert.equal(result.journey.last.xp,plan.final.xp)
  await snap('hidden-victory')
  await page.reload();await click('duel');await click('campaign')
  assert.equal((await saved()).coins,result.coins)
  assert.equal((await saved()).journey.hidden,1)
  console.log('PASS complete playthrough via buttons, D5',plan.final.history.length,'battles and hidden victory, paid once')
 }catch(e){
  await snap('through-error')
  const r=(await saved()).journey.run
  console.log('state',r?.state,r?.floor,r?.battle?.truth?.turn,r?.battle?.truth?.log?.at(-1));throw e
 }finally{await page.close()}
}
if(process.argv.includes('--plan')){
 const plan=pick()
 console.log(plan.final.id,plan.actions,plan.final.history.length,plan.initial.run.state,plan.initial.run.floor,plan.commands.slice(0,4))
}else run(journey).catch(err=>{console.error(err);process.exitCode=1})
