'use strict'
// 按帧记录一局中盘的六次合法操作。画面、声音和战报都使用游戏的实际实现。
const {pathToFileURL}=require('node:url'),path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright'))
const {pm:P}=require('../build.cjs')
const fps=25,width=1280,height=720
function excerpt(){
 const s=P.newGame([P.build([0,7,4],1,[],P.rng(81)),P.build([1,8,12],1,[],P.rng(47))],{first:1,seed:112})
 for(let p=0;p<2;p++)assert(P.act(s,p,{kind:'swap',ids:[]}))
 s.turn=18
 for(let p=0;p<2;p++){
  const m=s.p[p];m.round=m.cap=m.ap=8;m.hand=[];m.deck.length=31
  for(const key of (p?['K-034','K-017','K-078','K-092']:['L-009','L-014','L-007','L-091','L-018','L-085']))P.give(s,p,key)
 }
 const troop=(p,key,hp,left=false)=>{
  const u=P.soldier(s,p,key);u.hp=hp;u.born=4
  if(left)s.p[p].back.unshift(u);else s.p[p].back.push(u)
  return u
 }
 const spy=troop(0,'L-003',3,true),gun=troop(0,'L-010',3),shield=troop(1,'K-005',1,true)
 P.hq(s,0).hp=9;P.hq(s,1).hp=3
 assert(P.act(s,1,{kind:'arm',id:s.p[1].hand[0].id}))
 assert(P.act(s,1,{kind:'end'}))
 let before=P.view(s,0),records=[]
 const move=a=>{
  const n=s.log.length
  assert(P.act(s,0,a),'invalid '+JSON.stringify(a))
  records.push({events:s.log.slice(n),next:P.view(s,0)})
 }
 const play=(key,t)=>move(P.moves(s,0).find(a=>a.id===s.p[0].hand.find(h=>h.key===key).id&&(!t||a.targets[0]===t.id)))
 const strike=(a,t)=>move({kind:'strike',id:a.id,targets:[t.id]})
 strike(spy,shield)
 play('L-007')
 const ready=P.units(s,0).find(a=>a.key==='L-007')
 move({kind:'advance',id:ready.id,at:0})
 play('L-014',ready)
 strike(ready,shield)
 strike(gun,P.hq(s,1))
 assert.equal(s.winner,0)
 console.log(records.map(a=>a.events.map(x=>x.msg).join(' · ')).join('\n'))
 return {records,before}
}
async function reel(){
 const sample=excerpt()
 const br=await chromium.launch({headless:true,channel:'msedge',args:['--autoplay-policy=no-user-gesture-required','--no-first-run','--disable-background-networking']})
 try{
 const page=await br.newPage({locale:'zh-CN',viewport:{width,height},reducedMotion:'no-preference'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,180))})
 await page.goto(pathToFileURL(path.join(__dirname,'gallery.html')).href)
 const mime=await page.evaluate(()=>['video/mp4;codecs=avc1.42001f,mp4a.40.2','video/mp4;codecs=avc1,mp4a.40.2','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus'].filter(t=>MediaRecorder.isTypeSupported(t)))
 console.log('encoding',mime)
 if(process.argv.includes('--probe'))return
 await page.evaluate(async({sample,fps})=>{
  const clock=window.frameClock={now:0,timer:0,next:0,index:0,at:12,done:false}
  const original=window.requestAnimationFrame
  window.requestAnimationFrame=cb=>{
   if(cb.name==='tickResolution'){clock.next=cb;return 999999}
   return original.call(window,cb)
  }
  const audio=new OfflineAudioContext(2,48000*39,48000)
  Object.defineProperty(audio,'currentTime',{get:()=>clock.now/fps})
  window.NativeAudioContext=window.AudioContext;window.AudioContext=function(){return audio}
  dev.db.speed=1;dev.db.volume=86;dev.db.light=false
  dev.enterBattle({state:sample.before,seat:0,online:false,deck:'',names:['我方','AI · K公司']})
  window.audioRender=async()=>(window.track=await audio.startRendering()).length
  await document.fonts.ready
  window.step=async n=>{
   clock.now=n
   if(clock.next){
    const cb=clock.next;clock.next=null
    cb(clock.timer+=1000/fps)
   }else if(n>=clock.at&&sample.records.length){
    const {events,next}=sample.records.shift()
    dev.playResolution(events,next,()=>{clock.at=clock.now+9;if(!sample.records.length)clock.done=true})
    clock.timer=performance.now()
   }
   await Promise.all([...document.images].filter(x=>!x.complete).map(x=>x.decode()))
   return {end:clock.done,kind:document.getElementById('resolution')?.dataset.step}
  }
 },{sample,fps})
 let frames=[],last='',lines=[]
 for(let n=0;n<920;n++){
  const {end,kind}=await page.evaluate(n=>step(n),n)
  if(last!==kind){lines.push([n,kind||'table']);last=kind}
  if(end)await page.waitForTimeout(320)
  const shot=await page.screenshot({type:'jpeg',quality:94})
  frames.push(shot)
  if(end){for(let i=0;i<36;i++)frames.push(shot);break}
 }
 assert.deepEqual(errors,[]);console.log('frames',frames.length,lines)
 assert(!lines.some(([,kind])=>kind==='kill'||kind==='death'))
 assert.deepEqual(lines.filter(([,kind])=>kind==='finish').length,1)
 assert(frames.length<920)
 await page.evaluate(()=>audioRender())
 const peaks=await page.evaluate(n=>{
  let result=[],channel=track.getChannelData(0)
  for(let i=0;i<n;i+=24000){
   let max=0;for(let j=i;j<i+24000;j++)max=Math.max(max,Math.abs(channel[j]))
   result.push(+max.toFixed(2))
  }
  return result
 },frames.length*48000/fps)
 console.log('audio',peaks.join(' '))
 assert(Math.max(...peaks)>.04&&Math.max(...peaks)<1)
 await page.exposeFunction('filmFrame',i=>frames[i].toString('base64'))
 const movie=await page.evaluate(async({count,fps,mime,width,height})=>{
  const frames=[]
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:false})
  canvas.width=width;canvas.height=height
  const ctxSound=new window.NativeAudioContext({sampleRate:48000})
  const src=ctxSound.createBufferSource();src.buffer=window.track
  const stream=canvas.captureStream(0),video=stream.getVideoTracks()[0]
  const speakers=ctxSound.createMediaStreamDestination()
  src.connect(speakers);stream.addTrack(speakers.stream.getAudioTracks()[0])
  const rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:6000000,audioBitsPerSecond:160000})
  const chunks=[]
  rec.ondataavailable=e=>chunks.push(e.data)
  const done=new Promise(ok=>rec.onstop=ok)
  const preload=i=>filmFrame(i).then(async uri=>{
   const b=await fetch('data:image/jpeg;base64,'+uri).then(x=>x.blob())
   frames[i]=await createImageBitmap(b)
  })
  for(let i=0;i<Math.min(35,count);i++)await preload(i)
  const sleep=t=>new Promise(ok=>setTimeout(ok,t))
  await ctxSound.resume()
  ctx.drawImage(frames[0],0,0)
  rec.start(1000)
  const t0=ctxSound.currentTime;src.start(t0)
  let lag=0
  for(let i=0;i<count;i++){
   if(i+35<count)preload(i+35)
   while(!frames[i])await sleep(4)
   let delta=1000*(t0+i/fps-ctxSound.currentTime)
   lag=Math.max(lag,-delta)
   if(delta>0)await sleep(delta)
   ctx.drawImage(frames[i],0,0);video.requestFrame();frames[i].close()
  }
  await sleep(1000/fps);rec.stop();src.stop();await done;await ctxSound.close()
  const file=new Blob(chunks,{type:mime})
  if(file.size<100000)throw Error('编码失败 '+file.size)
  const data=await new Promise(ok=>{const reader=new FileReader();reader.onload=()=>ok(reader.result.split(',').at(-1));reader.readAsDataURL(file)})
  return {data,lag}
 },{count:frames.length,fps,mime:mime[0],height,width})
 const filename='战斗演出预览.'+(mime[0].includes('mp4')?'mp4':'webm')
 const output=Buffer.from(movie.data,'base64')
 assert(output.length>100000)
 fs.writeFileSync(path.join(__dirname,filename),output)
 console.log(filename,'delay',movie.lag,'ms',frames.length/fps,'s')
 const verify=await page.evaluate(async filename=>{
  const source=document.createElement('video');source.muted=true
  source.src=filename
  await new Promise((ok,fail)=>{source.onloadeddata=ok;source.onerror=()=>fail(Error('preview decode failed'));source.load()})
  await new Promise((ok,fail)=>{source.onseeked=ok;source.onerror=()=>fail(Error('preview seek failed'));source.currentTime=15})
  return [source.videoWidth,source.videoHeight,source.duration]
 },filename)
 assert.deepEqual(verify.slice(0,2),[width,height]);console.log('preview decodes',verify)
 }finally{await br.close()}
}
reel().catch(e=>{console.error(e.stack);process.exitCode=1})
