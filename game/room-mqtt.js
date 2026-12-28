// 单次 WSS 连接，MQTT 3.1.1 清洁会话。只收发上层加密后的文本，房间负责验签、去重和重连。
function connectRoomMQTT(url,topic,{onReady,onText,onClose}){
 const maxText=12*1024,maxQueue=2*1024*1024
 const encoder=new TextEncoder(),decoder=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true})
 const address=new URL(url)
 if(address.protocol!=='wss:'||address.username||address.password||address.hash)throw Error('中继地址无效')
 if(typeof topic!=='string'||!topic||topic.length>512||/[#+\x00]/.test(topic))throw Error('房间地址无效')
 const name=encoder.encode(topic)
 if(name.length>512||decoder.decode(name)!==topic)throw Error('房间地址无效')
 const client=encoder.encode('pm'+Array.from(crypto.getRandomValues(new Uint8Array(10)),n=>n.toString(16).padStart(2,'0')).join(''))
 const socket=new WebSocket(address.href,'mqtt')
 socket.binaryType='arraybuffer'
 let state='opening',deadline,ping,pong
 function end(reason){
  if(state==='closed')return
  const connected=state==='subscribing'||state==='ready'
  state='closed'
  clearTimeout(deadline);clearTimeout(ping);clearTimeout(pong)
  socket.onopen=socket.onclose=socket.onerror=socket.onmessage=null
  if(connected&&socket.readyState===1)try{socket.send(Uint8Array.of(224,0))}catch{}
  try{socket.close()}catch{}
  if(reason)onClose(reason)
 }
 function write(type,...parts){
  if(socket.readyState!==1||socket.bufferedAmount>maxQueue)throw Error('中继发送通道不可用')
  let size=parts.reduce((n,b)=>n+b.length,0)
  const head=[type]
  do{const digit=size&127;size>>>=7;head.push(size?digit|128:digit)}while(size)
  const packet=new Uint8Array(parts.reduce((n,b)=>n+b.length,head.length))
  packet.set(head)
  let off=head.length
  for(const part of parts){packet.set(part,off);off+=part.length}
  socket.send(packet)
 }
 function heartbeat(){
  if(state!=='ready')return
  try{write(192)}catch{return end('中继连接中断')}
  pong=setTimeout(()=>end('中继心跳超时'),15000)
 }
 function expectPing(){ping=setTimeout(heartbeat,22000)}
 deadline=setTimeout(()=>end('连接中继超时'),10000)
 socket.onerror=socket.onclose=()=>end('中继连接中断')
 socket.onopen=()=>{
  if(socket.protocol!=='mqtt')return end('中继协议不匹配')
  state='connecting'
  // CONNECT / MQTT 3.1.1 / clean session / 90 秒，允许后台标签页的计时器降频。
  try{write(16,[0,4,77,81,84,84,4,2,0,90,0,client.length],client)}
  catch{end('中继连接失败')}
 }
 const topicLength=[name.length>>8,name.length&255]
 function packet(type,body){
  if(state==='connecting'){
   if(type!==32||body.length!==2||body[0]!==0||body[1]!==0)return end('中继拒绝连接')
   state='subscribing'
   write(130,[0,1],topicLength,name,[0])
   return
  }
  if(state==='subscribing'){
   if((type>>4)===3)return // 服务器可以在 SUBACK 前下发保留消息。
   if(type!==144||body.length!==3||body[0]!==0||body[1]!==1||body[2]!==0)return end('中继拒绝加入房间')
   state='ready'
   clearTimeout(deadline);expectPing()
   onReady()
   return
  }
  if(type===208&&body.length===0&&pong){
   clearTimeout(pong);pong=null;expectPing()
   return
  }
  if((type>>4)!==3)return end('中继响应异常')
  // 仅接受实时 QoS 0 消息，拒绝保留记录、其他主题、重复标记和无效的 UTF-8。
  const offset=name.length+2
  if(type!==48||body.length<offset||body.length>offset+maxText||
     body[0]!==topicLength[0]||body[1]!==topicLength[1])return
  for(let i=0;i<name.length;i++)if(body[2+i]!==name[i])return
  let text
  try{text=decoder.decode(body.subarray(offset))}catch{return}
  onText(text)
 }
 // WebSocket 的消息边界不保证和 MQTT 包一致。跨帧只缓存一个有界包，超长发布直接跳过。
 const buf=new Uint8Array(maxText+name.length+2)
 let type=0,shift=0,size=0,used=0,reading=false
 let count=0,since=Date.now()
 socket.onmessage=({data})=>{
  if(!(data instanceof ArrayBuffer)||data.byteLength>4*1024*1024)return end('中继数据异常')
  const bytes=new Uint8Array(data)
  try{
   for(let i=0;i<bytes.length&&state!=='closed';){
    if(!type){
     type=bytes[i++]
     if(!type)return end('中继数据异常')
     size=shift=used=0;reading=false
    }
    if(!reading){
     if(i===bytes.length)return
     const b=bytes[i++]
     size+=(b&127)<<shift
     if(size>4*1024*1024||shift===21&&(b&128)||size>buf.length&&(type>>4)!==3)return end('中继数据过长')
     if(b&128){shift+=7;continue}
     if(shift&&b===0)return end('中继长度异常')
     reading=true
    }
    const take=Math.min(size-used,bytes.length-i)
    if(size<=buf.length)buf.set(bytes.subarray(i,i+take),used)
    used+=take;i+=take
    if(used===size){
     if(Date.now()-since>=1000){since=Date.now();count=0}
     if(++count>1024)return end('中继消息过于频繁')
     if(size<=buf.length)packet(type,buf.subarray(0,size))
     type=0
    }
   }
  }catch{end('中继数据处理失败')}
 }
 return {
  send(text){
   if(state!=='ready')throw Error('中继尚未就绪')
   if(typeof text!=='string'||text.length>maxText)throw Error('中继消息过长')
   const bytes=encoder.encode(text)
   if(bytes.length>maxText)throw Error('中继消息过长')
   try{write(48,topicLength,name,bytes)}
   catch(e){end('中继发送失败');throw e}
   return true
  },
  close(){end()},
  get bufferedAmount(){return socket.bufferedAmount}
 }
}
