'use strict'
const path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url')
const {chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright'))
const {pm:P}=require('../build.cjs')
function scene(){
 const s=P.newGame([P.build([0,1,7],0,[],P.rng(94)),P.build([1,12,7],0,[],P.rng(999))],{first:1,seed:720})
 for(let p=0;p<2;p++)assert(P.act(s,p,{kind:'swap',ids:[]}))
 for(let p=0;p<2;p++){let m=s.p[p];m.round=7;m.ap=m.cap=12;m.hand=[]}
 const u=P.soldier(s,0,'L-002'),v=P.soldier(s,1,'K-015'),w=P.soldier(s,0,'L-003')
 u.born=v.born=w.born=4;u.hp=w.hp=7;v.hp=3;s.front.push(u);s.p[0].back.push(w);s.p[1].back.push(v)
 for(let key of ['K-034','K-034','B-024'])assert(P.act(s,1,{kind:'arm',id:P.give(s,1,key).id}))
 assert(P.act(s,1,{kind:'end'}))
 const initial=P.view(s,0),priv=P.view(s,1),spec=P.view(s,-1),from=s.log.length
 for(let actor of [u,w])assert(P.act(s,0,{kind:'strike',id:actor.id,targets:[v.id]}))
 const after=[P.view(s,0),P.view(s,1),P.view(s,-1)],events=s.log.slice(from)
 u.until=s.p[0].round;u.sink=1;u.flags.R=1
 const opening=P.view(s,1),at=s.log.length
 assert(P.act(s,0,{kind:'end'}))
 const turn={before:opening,events:s.log.slice(at),after:P.view(s,1)}
 let cards=['L-007','L-014','L-007'].map(key=>P.give(s,1,key))
 const current=P.view(s,1),start=s.log.length
 assert(P.act(s,1,P.moves(s,1).find(m=>m.id===cards[2].id)))
 const play={before:current,events:s.log.slice(start),after:P.view(s,1)}
 return {samples:[initial,priv,spec].map((before,i)=>({before,events,after:after[i],seat:[0,1,-1][i]})),turn,play,actor:u.id,victim:v.id}
}
;(async()=>{
 const br=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-networking','--no-first-run']})
 try{
 const page=await br.newPage({viewport:{width:1366,height:768},locale:'zh-CN',reducedMotion:'no-preference'})
 let errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto(pathToFileURL(path.join(__dirname,'gallery.html')).href)
 const data=scene()
 const result=await page.evaluate(data=>{
  dev.db.speed=1;dev.db.volume=0;let counter=[]
  let next
  const raf=window.requestAnimationFrame.bind(window)
  window.requestAnimationFrame=cb=>cb.name==='tickResolution'?(next=cb,100000000):raf(cb)
  window.start=({seat=1,before,after,events})=>{
   dev.enterBattle({seat,state:before,online:false,deck:'',names:['我方','对手']})
   dev.playResolution(events,after)
  }
  window.advance=()=>{const r=dev.replay;r.time=r.step.ms;next(performance.now())}
  for(const sample of data.samples){
   start(sample)
   const out={ap:[],targets:[],arm:[],text:dev.aidReceipt(sample.events).trace}
   let tick=0
   while(dev.replay&&tick++<30){
    const {stage,step}=dev.replay
    if(step.kind==='counter'){
     out.ap.push(stage.p[1].ap);out.targets.push(step.targets)
     out.arm.push([...stage.p[1].hand].filter(c=>c.armed).length)
    }
    if(step.kind==='impact'&&step.attack&&out.err===undefined){
     dev.replay.anims.forEach(anim=>anim.currentTime=495)
     const center=document.querySelector('[data-unit="'+data.actor+'"]').getBoundingClientRect()
     const badge=[...document.querySelectorAll('.fxNumber')].find(el=>el.textContent.includes('回击'))
     out.err=Math.abs(parseFloat(badge.style.top)-(center.top+center.height*.665))
    }
    advance()
   }
   if(dev.replay)throw Error('画面停滞')
   counter.push(out)
  }
  start(data.turn)
  while(dev.replay&&dev.replay.step.kind!=='turn')advance()
  const r=dev.replay,s=r.stage,current=s.p[1],u=PM.find(s,data.actor)
  const onTurn=[current.nhand,current.remain,current.hand.map(c=>c.id),u.flags.R,u.sink,u.until]
  dev.finishResolution()
  start(data.play)
  const hand=dev.replay.stage.p[1].hand.map(c=>c.id)
  dev.finishResolution();start(data.samples[0]);advance();dev.actMap.pauseResolution()
  return {counter,onTurn,hand}
 },data)
 for(const [i,c] of result.counter.entries()){
  const cost=[12,9,12][i]
  assert.deepEqual(c.ap,[cost,cost,cost])
  assert.deepEqual(c.targets,[[data.victim],[data.victim],[data.victim,data.actor]])
  assert.deepEqual(c.arm,i===1?[2,1,0]:[0,0,0])
  assert(c.err<2,'反击飘字移位 '+c.err)
  assert.equal(c.text,'3 → 1 → 3 → 5')
 }
 const m=data.turn.after.p[1]
 assert.deepEqual(result.onTurn,[m.nhand,m.remain,m.hand.map(c=>c.id),0,0,0])
 assert.deepEqual(result.hand,data.play.after.p[1].hand.map(c=>c.id))
 await page.setViewportSize({width:390,height:844})
 await page.waitForFunction(()=>dev.replay.width===390)
 const ok=await page.evaluate(()=>{
  let r=dev.replay
  return r.paused&&r.step.kind==='impact'&&[...document.querySelectorAll('.fxNumber')].length===2&&[...document.querySelectorAll('.fxNumber')].every(el=>parseFloat(el.style.left)<390&&parseFloat(el.style.top)<844)
 })
 assert(ok)
 await page.keyboard.press('Space');await page.keyboard.press('Escape')
 assert(await page.evaluate(()=>!dev.replay&&!dev.game.presenting))
 assert.deepEqual(errors,[])
 console.log('PASS public/own/spectator AP, mixed counters, counterattack coordinates, distinct hands, aid boundaries, turn cleanup and paused rotation')
 }finally{await br.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
