'use strict'
// 只在两个独立的临时上下文内做自测，不传卡组或用户数据。
const path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),crypto=require('node:crypto')
const {chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright'))
const id=()=> 'pmcheck-'+crypto.randomBytes(18).toString('hex')
;(async()=>{
 const br=await chromium.launch({channel:'msedge',headless:true,args:['--no-first-run','--disable-background-networking']})
 try{
  async function start(name){
   const page=await br.newPage()
   page.on('console',m=>console.log('signal',m.type(),m.text().slice(0,130).replaceAll(/pmcheck-[0-9a-f]+/g,'{self}')))
   page.on('websocket',ws=>{console.log(new URL(ws.url()).origin);ws.on('socketerror',e=>console.log('ws error',String(e).slice(0,70)))})
   await page.goto(pathToFileURL(path.join(__dirname,'../game/shell.html')).href)
   await page.addScriptTag({path:path.join(__dirname,'../support/peerjs/peerjs.min.js')})
   if(process.argv.includes('--relay'))await page.evaluate(tcp=>{
    const RTC=window.RTCPeerConnection
    window.RTCPeerConnection=class extends RTC{constructor(o,...args){
     const iceServers=o?.iceServers?.map(s=>tcp&&Array.isArray(s.urls)?{...s,urls:s.urls.map(url=>url+'?transport=tcp')}:s)
     super({...o,iceServers,iceTransportPolicy:'relay'},...args)
     this.addEventListener('icecandidateerror',e=>console.log('ICE',e.errorCode))
     this.addEventListener('icecandidate',e=>console.log('generated',e.candidate?.type||'done'))
    }}
   },process.argv.includes('--tcp'))
   await page.evaluate(name=>new Promise((ok,fail)=>{
    const peer=window.testPeer=new Peer(name,{secure:true,debug:0})
    peer.on('error',e=>fail(Error(e.type)))
    peer.on('connection',c=>c.on('data',d=>c.send(d)))
    peer.on('open',()=>ok(true))
    setTimeout(()=>fail(Error('broker timeout')),15000)
   }),name)
   return page
  }
  const host=id(), pages=await Promise.all([start(host),start(id())])
  const pong=await pages[1].evaluate(host=>new Promise((ok,fail)=>{
   const link=testPeer.connect(host,{reliable:true,serialization:'json'})
   link.on('open',()=>link.send('ping'))
   link.on('data',d=>ok(d))
   link.on('error',e=>fail(Error(e.type)))
   testPeer.on('error',e=>fail(Error(e.type)))
   setTimeout(()=>fail(Error('pair timeout')),16000)
  }),host)
  assert.equal(pong,'ping')
  console.log('PASS encrypted WebRTC data via PeerJS Cloud rendezvous',process.argv.includes('--relay')?'relay only':'normal')
 }finally{await br.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1})
