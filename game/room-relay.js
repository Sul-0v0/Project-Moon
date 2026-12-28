// 备用通道。公共服务只做短时转发，浏览器本地文件也可用。每个座位独立握手，
// 观众虽持有同一邀请码，也没有其他连接的临时私钥。实际入座仍经过直连层验证。
function openRoomRelay({host,route,proof,accept,availability}){
 const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true}),sub=crypto.subtle
 const p256={name:'ECDH',namedCurve:'P-256'},aes={name:'AES-GCM',length:256}
 const bytes=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0))
 const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a)))
 const id=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('')
 const valid=x=>typeof x==='string'&&/^[0-9a-f]{32}$/.test(x)
 const pub=x=>typeof x==='string'&&/^B[A-Za-z0-9+/]{86}=$/.test(x)
 const joinText=(c,pk)=>'pm-relay-v1/offer/'+route+'/'+c+'/'+pk
 const ackText=(c,pk,s,pk2)=>'pm-relay-v1/answer/'+route+'/'+c+'/'+pk+'/'+s+'/'+pk2
 const paths=[{name:'web'},{name:'mqtt'}]
 let disposed=false,selected=null,available=false
 async function keypair(){
  const pair=await sub.generateKey(p256,false,['deriveBits'])
  return {key:pair.privateKey,pk:b64(await sub.exportKey('raw',pair.publicKey))}
 }
 async function traffic(key,other,transcript){
  const remote=await sub.importKey('raw',bytes(other),p256,false,[])
  const shared=await sub.deriveBits({name:'ECDH',public:remote},key,256)
  const base=await sub.importKey('raw',shared,'HKDF',false,['deriveKey'])
  const salt=await sub.digest('SHA-256',enc.encode(transcript))
  const derive=role=>sub.deriveKey({name:'HKDF',hash:'SHA-256',salt,info:enc.encode('pm-room/'+role)},base,aes,false,['encrypt','decrypt'])
  const [out,back]=await Promise.all([derive('host'),derive('guest')])
  return host?{send:out,recv:back}:{send:back,recv:out}
 }
 function iv(seq){
  const v=new Uint8Array(12)
  new DataView(v.buffer).setUint32(8,seq)
  return v
 }
 function notify(){
  const ready=paths.some(p=>p.bus?.ready)
  if(ready!==available&&!disposed){available=ready;availability(ready)}
 }
 function raw(bus,frame){
  if(bus.dead||!bus.ready||bus.socket.bufferedAmount>2*1024*1024)throw Error('线路繁忙')
  bus.socket.send(JSON.stringify(frame))
 }
 // 每个房客只选一条线路，另一条连接及时释放。消息在同一条有序通道上按序加解密。
 function connection(bus,c,s,keys){
  const handlers=new Map()
  let sent=0,received=0,queue=Promise.resolve(),pending=0
  const conn={relay:true,open:true,
   get bufferSize(){return pending},
   get dataChannel(){return bus.socket},
   on(event,fn){handlers.set(event,fn)},
   send(text){
    if(!conn.open||typeof text!=='string'||pending>=2600)throw Error('中继连接不可用')
    const data=enc.encode(text)
    if(data.length>8700)throw Error('中继消息过长')
    pending++
    queue=queue.then(async()=>{
     if(!conn.open)return
     if(++sent>0xffffffff)throw Error()
     const box=await sub.encrypt({name:'AES-GCM',iv:iv(sent)},keys.send,data)
     if(conn.open)raw(bus,['d',c,s,host?1:0,sent,b64(box)])
     pending--
    }).catch(()=>conn.close())
   },
   async read(frame){
    const [,,sid,side,n,blob]=frame
    if(sid!==s||side!==(host?0:1)||!Number.isSafeInteger(n)||n<=received||n>0xffffffff||typeof blob!=='string'||blob.length>11700)return
    let text
    try{text=dec.decode(await sub.decrypt({name:'AES-GCM',iv:iv(n)},keys.recv,bytes(blob)))}catch{return}
    if(!conn.open)return
    if(n!==received+1){conn.close();return}
    received=n
    handlers.get('data')?.(text)
   },
   close(){
    if(!conn.open)return
    conn.open=false
    bus.links.delete(c)
    handlers.get('close')?.()
    if(!host&&selected===bus&&!disposed){selected=null;stopBus(bus,true)}
   }
  }
  bus.links.set(c,conn)
  accept(conn)
  if(!handlers.has('data'))conn.close()
  if(conn.open)handlers.get('open')?.()
 }
 async function read(bus,frame){
  const [kind,c,a,b,sig]=frame
  if(bus.dead||!valid(c))return
  if(kind==='d'){
   const link=bus.links.get(c)
   if(link&&frame.length===6)await link.read(frame)
   return
  }
  if(host&&kind==='j'&&frame.length===4&&pub(a)&&typeof b==='string'&&!bus.links.has(c)&&bus.links.size<50){
   if(!await proof(joinText(c,a),b)||bus.dead)return
   const {key,pk}=await keypair(),s=id(),transcript=ackText(c,a,s,pk)
   const keys=await traffic(key,a,transcript),signature=await proof(transcript)
   if(bus.dead)return
   raw(bus,['a',c,s,pk,signature])
   connection(bus,c,s,keys)
  }else if(!host&&!selected&&kind==='a'&&frame.length===5&&c===bus.offer?.c&&valid(a)&&pub(b)&&typeof sig==='string'){
   const offer=bus.offer,transcript=ackText(c,offer.pk,a,b)
   if(!await proof(transcript,sig)||bus.dead)return
   const keys=await traffic(offer.key,b,transcript)
   if(selected||bus.dead||disposed||offer!==bus.offer)return
   selected=bus
   bus.offer=null
   clearInterval(bus.beacon)
   for(const p of paths)if(p!==bus.path){clearTimeout(p.timer);p.timer=null;if(p.bus)stopBus(p.bus,false)}
   connection(bus,c,a,keys)
  }
 }
 function stopBus(bus,retry){
  if(bus.dead)return
  bus.dead=true
  clearTimeout(bus.timer);clearInterval(bus.beacon)
  if(bus.path.bus===bus)bus.path.bus=null
  try{bus.socket?.close()}catch{}
  for(const link of [...bus.links.values()])link.close()
  if(selected===bus)selected=null
  if(retry&&!disposed){
   const p=bus.path
   p.failures=Math.min((p.failures||0)+1,6)
   schedule(p,Math.min(30000,600*2**(p.failures-1))+Math.random()*350)
   if(!host&&!selected)for(const other of paths)if(other!==p&&!other.bus&&!other.timer)schedule(other,400)
  }
  notify()
 }
 function schedule(p,ms){
  clearTimeout(p.timer)
  p.timer=setTimeout(()=>{p.timer=null;start(p)},ms)
 }
 function start(path){
  if(disposed||path.bus||selected)return
  const bus=path.bus={path,ready:false,links:new Map(),queue:Promise.resolve(),waiting:0}
  const onClose=()=>stopBus(bus,true)
  async function beacon(){
   if(bus.dead||selected)return
   if(!bus.offer||Date.now()-bus.offer.at>4800){
    const {key,pk}=await keypair(),c=id(),mac=await proof(joinText(c,pk))
    bus.offer={c,key,pk,mac,at:Date.now()}
   }
   const {c,pk,mac}=bus.offer
   if(!bus.dead&&!selected)raw(bus,['j',c,pk,mac])
  }
  function onReady(){
   if(bus.dead||disposed)return
   clearTimeout(bus.timer)
   path.failures=0
   bus.ready=true
   notify()
   if(!host){
    beacon().catch(onClose)
    bus.beacon=setInterval(()=>beacon().catch(onClose),1350)
   }
  }
  function onText(text){
   if(bus.dead||!bus.ready||typeof text!=='string'||text.length>12288||text.length<12||bus.waiting>=2600)return
   let frame
   try{frame=JSON.parse(text)}catch{return}
   if(!Array.isArray(frame)||frame.length>6)return
   if(frame[0]==='d'&&frame[3]===(host?1:0))return
   if(frame[0]===(host?'a':'j'))return
   bus.waiting++
   bus.queue=bus.queue.then(()=>read(bus,frame)).catch(()=>{}).finally(()=>{bus.waiting--})
  }
  bus.timer=setTimeout(onClose,8500)
  try{
   if(path.name==='web'){
    const socket=bus.socket=new WebSocket('wss://router.metapage.io/'+route)
    socket.onopen=onReady
    socket.onmessage=e=>onText(e.data)
    socket.onerror=socket.onclose=onClose
   }else bus.socket=connectRoomMQTT('wss://test.mosquitto.org:8081/mqtt','pm-game/v1/'+route,{onReady,onText,onClose})
  }catch{onClose()}
 }
 start(paths[0])
 schedule(paths[1],host?850:1300)
 return {close(){
  disposed=true
  for(const p of paths){clearTimeout(p.timer);if(p.bus)stopBus(p.bus,false)}
 }}
}
