'use strict'
// node checks/roomMqtt.cjs [--live]
// 默认完全离线。--live 只测试随机临时主题，绝不加载对战 HTML、用户邀请码或卡组。
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const {webcrypto,randomBytes}=require('node:crypto')
const src=path.join(__dirname,'../game/room-mqtt.js')
const urls=['wss://test.mosquitto.org:8081/mqtt','wss://broker.emqx.io:8084/mqtt']
function offline(){
 const topic='diag/room-01',timers=new Map()
 let ws,id=0
 class Socket{
  constructor(url,protocol){this.url=url;this.protocol=protocol;ws=this}
  readyState=0;bufferedAmount=0;sent=[]
  open(){this.readyState=1;this.onopen()}
  send(data){assert.equal(this.readyState,1);this.sent.push([...data])}
  recv(...bytes){this.onmessage?.({data:Uint8Array.of(...bytes).buffer})}
  close(){this.readyState=3}
 }
 const connect=vm.runInNewContext(fs.readFileSync(src,'utf8')+'\nconnectRoomMQTT',{
  URL,TextEncoder,TextDecoder,Uint8Array,ArrayBuffer,WebSocket:Socket,crypto:webcrypto,
  setTimeout:(fn,ms)=>{timers.set(++id,{fn,ms});return id},clearTimeout:key=>timers.delete(key)
 })
 function tick(ms){
  const found=[...timers].find(([,t])=>t.ms===ms)
  assert.ok(found,'timer missing '+ms)
  timers.delete(found[0]);found[1].fn()
 }
 function setup(){
  assert.equal(timers.size,0)
  const log={ready:0,text:[],closed:[]}
  const handle=connect(urls[0],topic,{onReady:()=>log.ready++,onText:t=>log.text.push(t),onClose:r=>log.closed.push(r)})
  return {handle,log}
 }
 function start(){
  const result=setup()
  ws.open()
  assert.equal(ws.protocol,'mqtt')
  assert.deepEqual(ws.sent[0].slice(0,14),[16,34,0,4,77,81,84,84,4,2,0,90,0,22])
  ws.recv(32);ws.recv(2,0);ws.recv(0)
  assert.deepEqual(ws.sent[1],[130,topic.length+5,0,1,0,topic.length,...Buffer.from(topic),0])
  ws.recv(144,3,0,1,0)
  assert.equal(result.log.ready,1)
  return result
 }
 function publish(text,head=48,name=topic){
  const data=[0,name.length,...Buffer.from(name),...Buffer.from(text)]
  let n=data.length
  const bytes=[head]
  do{const v=n%128;n=Math.floor(n/128);bytes.push(n?v|128:v)}while(n)
  return bytes.concat(data)
 }
 assert.throws(()=>connect('ws://example.org',topic,{}))
 for(const input of ['','a#','a+b','a\0b','x'.repeat(513)])assert.throws(()=>connect(urls[0],input,{}))
 {
  const {handle,log}=start()
  const text='x界🌙'.repeat(1536)
  assert.equal(Buffer.byteLength(text),12288)
  assert.throws(()=>handle.send(text+'a'))
  assert.equal(handle.send(text),true)
  assert.deepEqual(ws.sent[2],publish(text))
  const bytes=publish(text)
  for(let i=0;i<8;i++)ws.recv(bytes[i])
  ws.recv(...bytes.slice(8,6000))
  ws.recv(...bytes.slice(6000),...publish('2'),...publish('3'))
  ws.recv(...publish('old',49),...publish('dup',56),...publish('other',48,'diag/room-02'),...publish([0xc0,0x80]),...publish(text+'!'),...publish('next'))
  assert.deepEqual(log.text,[text,'2','3','next'])
  tick(22000);assert.deepEqual(ws.sent.at(-1),[192,0])
  ws.recv(208);ws.recv(0);tick(22000);tick(15000)
  assert.equal(log.closed.length,1)
  handle.close();assert.throws(()=>handle.send('a'))
 }
 {
  const {handle,log}=setup()
  assert.throws(()=>handle.send('a'))
  tick(10000)
  assert.equal(log.closed.length,1)
 }
 {
  const {log}=setup()
  ws.open();ws.recv(32,2,0,0,144,3,0,1,128)
  assert.equal(log.ready,0);assert.equal(log.closed.length,1)
 }
 {
  const {log}=start()
  ws.recv(48,128,128,128,128)
  assert.equal(log.closed.length,1)
 }
 {
  const {handle,log}=start()
  ws.bufferedAmount=3*1024*1024
  assert.throws(()=>handle.send('busy'));assert.equal(log.closed.length,1)
 }
 {
  const {log}=start()
  const fault=ws.onerror,closed=ws.onclose
  fault();closed()
  assert.equal(log.closed.length,1)
 }
 {
  const {handle,log}=start()
  handle.close();handle.close()
  assert.deepEqual(ws.sent.at(-1),[224,0])
  assert.equal(log.closed.length,0)
  assert.equal(timers.size,0)
 }
 console.log('PASS MQTT framing, UTF-8 byte caps, retained/wrong topic rejection, lease, keepalive, cleanup')
}
async function live(){
 const {chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright'))
 const br=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-networking','--no-first-run']})
 const probe=async url=>{
  const topic='websocket-check/'+randomBytes(24).toString('hex')
  const nonce=randomBytes(12).toString('hex')
  const pages=[]
  const before=Date.now()
  try{
   await Promise.all([0,1].map(async i=>{
    const page=pages[i]=await br.newPage()
    await page.addScriptTag({path:src})
    await page.evaluate(({url,topic})=>new Promise((resolve,reject)=>{
     window.got=[];window.lost=''
     window.sock=connectRoomMQTT(url,topic,{
      onReady:()=>resolve(true),onText:t=>got.push(t),
      onClose:r=>{window.lost=r;reject(Error(r))}
     })
    }),{url,topic})
   }))
   for(let i=0;i<2;i++){
    const value=nonce+'-'+i+'-'+(i?'🍀'.repeat(16):'a'.repeat(12288-nonce.length-3))
    await pages[i].evaluate(t=>sock.send(t),value)
    await Promise.all(pages.map(page=>page.waitForFunction(t=>got.includes(t),value,{timeout:9500})))
   }
   for(const page of pages){
    const result=await page.evaluate(()=>{sock.close();return [got.length,lost]})
    assert.deepEqual(result,[2,''])
   }
   console.log('PASS',url,'2 browser contexts, synthetic messages only,',Date.now()-before,'ms')
  }finally{await Promise.all(pages.map(page=>page.close()))}
 }
 try{
  const results=await Promise.allSettled(urls.map(probe))
  for(const [i,result] of results.entries())if(result.status==='rejected'){
   console.error('FAIL',urls[i],result.reason.message.slice(0,140))
   process.exitCode=1
  }
 }finally{await br.close()}
}
offline()
if(process.argv.includes('--live'))live().catch(e=>{console.error(e.message);process.exitCode=1})
