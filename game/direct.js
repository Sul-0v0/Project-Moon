// 直连只在用户开房或进入邀请码时启动。房主执行与独立服务相同的规则，信令只用于找到对方。
const DirectTable=(()=>{
 const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',minute=60000
 const hex=bytes=>Array.from(bytes,n=>n.toString(16).padStart(2,'0')).join('')
 const random=n=>crypto.getRandomValues(new Uint8Array(n))
 const token=()=>hex(random(24))
 const randomBytes=n=>({readUInt32LE:()=>new DataView(random(n).buffer).getUint32(0,true)})
 function randomInt(a,b){
  if(b===undefined){b=a;a=0}
  const size=b-a,limit=Math.floor(4294967296/size)*size
  let x
  do{x=randomBytes(4).readUInt32LE()}while(x>=limit)
  return a+x%size
 }
 function format(s){return 'PM-'+s.match(/.{5}/g).join('-')}
 function generate(){return format(Array.from(random(20),n=>alphabet[n&31]).join(''))}
 function parse(input){
  if(typeof input!=='string'||input.length>128)return ''
  let s=input.normalize('NFKC').toUpperCase().replace(/[\s‐‑–—-]/g,'')
  if(s.length===22&&s.startsWith('PM'))s=s.slice(2)
  return s.length===20&&[...s].every(x=>alphabet.includes(x))?format(s):''
 }
 function open({edition,friendCode,host=false,resume=false,relay=false,onStatus}){
  const rules=PM,secret=parse(friendCode)
  /* CARD_ROOM_AUTHORITY */
  const hub=host?gameRooms():null,links=new Set(),pending=new Map()
  const savedKey='pm.direct.host.v1.'+location.pathname
  const unavailable='暂时联系不到房主，请确认邀请码正确，房主仍在房间中。'
  const gone=()=>new PlayError(404,'MISSING','房主已离开，房间已关闭。')
  const cancelled=()=>Object.assign(Error('操作已取消'),{name:'AbortError'})
  let room='',owner='',created='',lastSave=0,saveFailed=false,left=false
  let peer=null,channel=null,target,authKey,encoder,offline='',lastMessage=''
  let retrySignal,retryLink,retries=0,ending=false,closed=false,suspended=false,fatal=null
  let registered=false,idBusy=false
  let rtc=false,bridge=null,relayReady=false,relayTimer=null,relayRoute='',releaseRoom
  let missing=false,triesRTC=false,hadSignal=false,hadRelay=false
  const totalTraffic={credit:160,at:Date.now()}
  function status(text){
   if(text!==undefined)offline=text
   const msg=offline||(saveFailed?'此浏览器无法保存房间，刷新将中断对局。':'')
   if(ending||closed||msg===lastMessage)return
   lastMessage=msg
   try{onStatus?.(msg)}catch{}
  }
  function save(force=true){
   if(!host||!room||left||ending||closed||!force&&Date.now()-lastSave<30000)return
   lastSave=Date.now()
   try{
    sessionStorage.setItem(savedKey,JSON.stringify({edition,friendCode:secret,room,created,hub:hub.exportState()}))
    saveFailed=false
   }catch{saveFailed=true}
   status()
  }
  function restore(){
   try{
    const state=JSON.parse(sessionStorage.getItem(savedKey))
    if(state?.friendCode!==secret||state.edition!==edition||state.hub.rooms.length!==1)throw Error()
    hub.importState(state.hub)
    const [[code,r]]=hub.exportState().rooms
    if(code!==state.room||!r.people[0].token)throw Error()
    room=code;created=state.created;owner=r.people[0].token
   }catch{throw new PlayError(403,'TICKET','此标签页没有可恢复的房间，请重新开房。')}
  }
  function server(req,link){
   requireTrue(record(req))
   const {op}=req
   if(link){
    requireTrue(['join','watch','state','move','leave'].includes(op),403,'READ_ONLY','仅房主能管理房间')
    if(!room||(ending||left)&&!['state','leave'].includes(op))throw gone()
    if(op==='join'||op==='watch'){
     requireTrue(!link.seatToken||req.ticket===link.ticket,409,'DUPLICATE','已入座，请先离开原座位')
    }else{
     requireTrue(req.token!==owner&&(!link.seatToken||link.seatToken===req.token),403,'TICKET','本次入场凭据已失效')
    }
    req={...req,code:room}
   }else if(op==='create'){
    if(room){
     requireTrue(created===req.ticket&&!left,409,'TAKEN','已有房间，请先关闭当前房间')
     return {...hub.route({op:'state',edition:req.edition,code:room,token:owner}),token:owner}
    }
   }else{
    requireTrue(['state','move','leave'].includes(op)&&owner&&owner===req.token,403,'TICKET','本次入场凭据已失效')
    req={...req,code:room}
   }
   const result=hub.route(req)
   if(link){
    if(op==='leave')link.seatToken=link.ticket=''
    else{
     if(result.token)link.ticket=req.ticket
     link.seatToken=result.token||req.token
     // 已确认入座后回收该座位刷新前留在房主一端的旧中继连接。
     if(link.seatToken)for(const old of links){
      if(old!==link&&old.conn.relay&&old.seatToken===link.seatToken)drop(old)
     }
    }
   }else if(op==='create'){
    room=result.code;owner=result.token;created=req.ticket
   }else if(op==='leave'){
    left=true
    try{sessionStorage.removeItem(savedKey)}catch{}
    tellClosing()
   }
   save(op!=='state')
   return result
  }

  // 每个连接先用随机挑战相互验证邀请码。信令 ID 与验证密钥使用不同的用途标识。
  async function proof(text,signature){
   const bytes=encoder.encode(text)
   if(signature===undefined)return hex(new Uint8Array(await crypto.subtle.sign('HMAC',authKey,bytes)))
   if(typeof signature!=='string'||!/^[a-f0-9]{64}$/.test(signature))return false
   const value=Uint8Array.from(signature.match(/../g),x=>parseInt(x,16))
   return crypto.subtle.verify('HMAC',authKey,value,bytes)
  }
  function cancelBridge(){
   clearTimeout(relayTimer);relayTimer=null
   const old=bridge
   bridge=null;relayReady=false
   old?.close()
  }
  function startBridge(){
   clearTimeout(relayTimer);relayTimer=null
   if(!relay||!relayRoute||bridge||ending||closed||suspended||fatal||!host&&channel?.ready)return
   if(!host)status(triesRTC?'直连尚未接通，正在尝试加密中继…':'正在通过加密中继寻找房主…')
   bridge=openRoomRelay({host,route:relayRoute,proof,availability(yes){
    if(closed||suspended||ending||fatal)return
    relayReady=yes
    if(yes){
     hadRelay=true
     if(host){
      registered=true
      status(peer?.open?'':'加密中继已就绪，好友可凭原邀请码加入。')
      pump()
     }else if(!channel?.ready)status('中继已连接，正在等房主验证邀请码…')
    }else if(host&&!peer?.open)status('正在恢复房间连接，请保持页面开启。')
   },accept(conn){
    if(ending||closed||suspended||fatal||links.size>=50||!host&&channel?.ready){conn.close();return}
    const previous=channel
    attach(conn)
    if(!host&&previous)drop(previous)
   }})
  }
  function planBridge(){
   if(!relay||host||!relayRoute||bridge||relayTimer||closed||suspended||ending||fatal||channel?.ready)return
   relayTimer=setTimeout(startBridge,rtc?2700:0)
  }
  const validNonce=x=>typeof x==='string'&&/^[0-9a-f]{48}$/.test(x)
  function send(link,message){
   if(!links.has(link)||!link.conn.open)throw Error('数据通道已断开')
   link.conn.send(JSON.stringify(message))
  }
  async function authenticate(link,msg){
   if(!record(msg)||link.verifying)throw Error()
   link.verifying=true
   if(host){
    if(!validNonce(msg.client)||typeof msg.proof!=='string')throw Error()
    const pair=link.nonce+msg.client
    if(!await proof('player:'+pair,msg.proof))throw Error()
    send(link,{accept:await proof('host:'+pair)})
   }else if(!link.pair){
    if(!validNonce(msg.hello))throw Error()
    const client=token()
    link.pair=msg.hello+client
    send(link,{client,proof:await proof('player:'+link.pair)})
    link.verifying=false
    return
   }else if(typeof msg.accept!=='string'||!await proof('host:'+link.pair,msg.accept))throw Error()
   if(!links.has(link))return
   clearTimeout(link.timer)
   if(host)link.timer=setTimeout(()=>drop(link),15000)
   link.ready=true
   if(!host){
    if(!link.conn.relay)cancelBridge()
    status(link.conn.relay?'已通过加密中继连接房主。':'');pump()
   }
  }

  // 可靠有序通道。按 UTF-16 切成小块再独立编码，跨块的中文与 emoji 也能无损合并。
  const requestLimit=16384,replyLimit=4*1024*1024
  function consume(bucket,burst,perSecond){
   const now=Date.now()
   bucket.credit=Math.min(burst,bucket.credit+Math.max(0,now-bucket.at)*perSecond/1000)
   bucket.at=now
   if(bucket.credit<1)throw Error()
   bucket.credit--
  }
  function transmit(link,id,body){
   const piece=link.piece
   const text=JSON.stringify(body),count=Math.ceil(text.length/piece)
   requireTrue(text.length<=(host?replyLimit:requestLimit),413,'TOO_LARGE','消息过大，请重新连接')
   for(let i=0;i<count;i++)send(link,[id,i,count,text.slice(i*piece,(i+1)*piece)])
  }
  function incoming(link,raw){
   const piece=link.piece
   if(typeof raw!=='string'||raw.length>piece*2+128)throw Error()
   const msg=JSON.parse(raw)
   if(!link.ready){authenticate(link,msg).catch(()=>drop(link));return}
   if(!host&&msg?.closing){status('房主已离开，正在接收最后的对战结果。');return}
   if(!host&&msg?.closed){fail(gone());return}
   if(!Array.isArray(msg)||msg.length!==4)throw Error()
   const [id,index,count,part]=msg,limit=host?requestLimit:replyLimit
   if(typeof id!=='string'||!/^[0-9a-f]{24}$/.test(id)||!positive(count)||count>Math.ceil(limit/piece)||
    typeof part!=='string'||!part.length||part.length>piece||index!==count-1&&part.length!==piece)throw Error()
   if(!link.parts){
    if(host){
     consume(link,24,10)
     consume(totalTraffic,160,100)
     if(link.conn.bufferSize>256||link.conn.dataChannel?.bufferedAmount>2097152)throw Error()
    }
    link.parts={id,count,chunks:[]}
   }
   const parts=link.parts
   if(parts.id!==id||parts.count!==count||index!==parts.chunks.length)throw Error()
   parts.chunks.push(part)
   if(index+1<count)return
   link.parts=null
   const text=parts.chunks.join('')
   if(text.length>limit)throw Error()
   const body=JSON.parse(text)
   if(host){
    let response
    try{response={data:server(body,link)}}
    catch(e){response=e instanceof PlayError?{error:e.message,status:e.status,code:e.code}:{error:'房间暂时无法处理请求',status:500,code:'SERVICE'}}
    if(response.data){
     clearTimeout(link.timer)
     link.timer=setTimeout(()=>drop(link),link.seatToken?3*minute:15000)
    }
    transmit(link,id,response)
   }else{
    const q=pending.get(id)
    if(!q||q.sent!==link)return
    if(!record(body))throw Error()
    if(typeof body.error==='string')finish(q,new PlayError(body.status,body.code,body.error.slice(0,160)))
    else if(record(body.data))finish(q,null,body.data)
    else throw Error()
   }
  }
  function tellClosing(){
   for(const link of links)if(link.ready)try{send(link,{closing:true})}catch{}
  }
  function drop(link){
   if(!links.delete(link))return
   clearTimeout(link.timer)
   if(channel===link){
    channel=null
    for(const q of pending.values())if(q.sent===link){
     if(q.body.op==='move'||q.body.op==='leave')finish(q,Error('连接中断，请重连以确认操作结果。'))
     else q.sent=null
    }
    if(!closed&&!ending&&!suspended&&!fatal)retryData()
   }
   try{link.conn.close()}catch{}
  }
  function attach(conn){
   const link={conn,piece:conn.relay?1800:3072,ready:false,credit:24,at:Date.now()}
   links.add(link)
   if(!host)channel=link
   link.timer=setTimeout(()=>drop(link),11000)
   conn.on('error',()=>drop(link))
   conn.on('close',()=>drop(link))
   conn.on('open',()=>{
    if(!links.has(link))return
    if(!host)status('已找到房主，正在核对邀请码…')
    if(host)try{send(link,{hello:link.nonce=token()})}catch{drop(link)}
   })
   conn.on('data',raw=>{
    if(!links.has(link))return
    try{incoming(link,raw)}catch{drop(link)}
   })
  }
  function retryData(){
   if(retryLink||closed||suspended||fatal||ending)return
   retryLink=setTimeout(()=>{retryLink=null;pump()},850)
  }
  function retryRegistration(){
   if(!rtc||retrySignal||closed||suspended||ending||fatal||!host&&channel?.conn.relay)return
   if(!host&&relay&&!channel?.ready)startBridge()
   if(!relayReady)status(idBusy?'正在等待原标签页释放房间。':host?'信令暂时离线，正在恢复邀请。已连通的对局可以继续。':'信令暂时离线，正在重连。已连通的对局可以继续。')
   else if(host)status('直连信令暂不可用，好友仍可通过加密中继加入。')
   retrySignal=setTimeout(()=>{
    retrySignal=null
    if(closed||suspended||ending||fatal)return
    if(!peer||peer.destroyed)register()
    else if(peer.disconnected)try{peer.reconnect()}catch{retryRegistration()}
   },Math.min(5000,700*2**Math.min(retries++,3)))
  }
  function register(){
   if(closed||suspended||ending||fatal||!target||!rtc)return
   let p
   try{p=peer=new window.Peer(host?target:'pm-player-'+token(),{secure:true,debug:0})}
   catch{rtc=false;if(relay)startBridge();else fail(new PlayError(400,'DIRECT','浏览器无法启动直连，请使用支持 WebRTC 的浏览器。'));return}
   p.on('open',()=>{
    if(peer!==p)return
    clearTimeout(retrySignal);retrySignal=null;retries=0
    registered=true;idBusy=false;hadSignal=true
    if(host||!bridge)status(host||channel?.ready?'':'已连接信令服务，正在寻找房主…')
    pump()
   })
   p.on('connection',conn=>{
    if(peer!==p||!host||closed||conn.serialization!=='raw'||links.size>=50){
     conn.on('error',()=>{});conn.close();return
    }
    attach(conn)
   })
   p.on('call',call=>call.close())
   p.on('error',e=>{
    if(peer!==p)return
    if(e.type==='peer-unavailable'){
     if(!host&&!channel?.conn.relay){
      missing=true
      if(relay)startBridge()
      else status(unavailable)
      if(channel&&!channel.ready)drop(channel)
      else if(!channel)retryData()
     }
    }else if(['browser-incompatible','invalid-id','invalid-key','ssl-unavailable'].includes(e.type)){
     rtc=false
     if(relay)startBridge()
     else fail(new PlayError(400,'DIRECT','当前浏览器无法连接信令服务，请使用本地 HTML 或 HTTPS。'))
    }else if(e.type==='unavailable-id'&&host){
     if(!resume&&!room)fail(new PlayError(409,'TAKEN','邀请码已被使用，请重新创建房间。'))
     else{idBusy=true;retryRegistration()}
    }else if(e.type==='webrtc'){
     if(!host&&channel&&!channel.ready&&!channel.conn.relay)drop(channel)
    }else retryRegistration()
   })
   p.on('disconnected',()=>{if(peer===p)retryRegistration()})
   p.on('close',()=>{if(peer===p){peer=null;retryRegistration()}})
  }
  function pump(){
   if(closed||ending||suspended||fatal||!pending.size)return
   planBridge()
   if(!host&&rtc&&!channel&&peer?.open&&!retryLink){
    try{
     triesRTC=true
     if(!bridge&&!missing)status('正在尝试与房主直连…')
     attach(peer.connect(target,{serialization:'raw',reliable:true}))
    }
    catch{retryData()}
   }
   for(const q of pending.values()){
    if(q.sent)continue
    if(host){
     // 首次注册后才可操作本机快照，避免复制标签页时两个房主各自推进对局。
     if(!registered||q.body.op==='create'&&!room&&!peer?.open&&!relayReady)continue
     try{finish(q,null,server(q.body,null))}catch(e){finish(q,e)}
    }else if(channel?.ready){
     q.sent=channel;q.sentAt=Date.now()
     try{transmit(channel,q.id,q.body)}catch(e){
      finish(q,e)
      if(!(e instanceof PlayError))drop(channel)
     }
    }
   }
  }
  function finish(q,error,result){
   if(!pending.delete(q.id))return
   clearTimeout(q.timer);clearTimeout(q.retryJoin)
   q.signal?.removeEventListener('abort',q.abort)
   if(error)q.reject(error)
   else{
    if(result.seat>=0)result.invite=secret
    q.resolve(result)
   }
  }
  function ask(body,signal,ms){
   return new Promise((resolve,reject)=>{
    if(fatal)throw fatal
    if(signal?.aborted||ending||closed)throw cancelled()
    requireTrue(record(body))
    requireTrue(pending.size<16,429,'BUSY','请等待前一个请求完成')
    const q={id:hex(random(12)),body,signal,resolve,reject}
    pending.set(q.id,q)
    q.abort=()=>finish(q,cancelled())
    signal?.addEventListener('abort',q.abort,{once:true})
    // 首次入席可能只丢回执，保留原票据让房主返回同一座位。战斗操作仍由序号核对。
    if(!host&&relay&&['watch','join'].includes(body.op)&&(ms??21000)>14000){
     q.retryJoin=setTimeout(()=>{
      if(pending.has(q.id)&&q.sent&&q.sent===channel&&Date.now()-q.sentAt>3700){
       status('尚未收到入场确认，正在重新核对座位…')
       drop(q.sent)
      }
     },11200)
    }
    q.timer=setTimeout(()=>{
     const sent=q.sent
     const message=idBusy?'原房间仍在使用，请返回原标签页或稍后重试。'
      :sent?'房主暂时没有回应，请确认房主页面仍然打开。'
      :!hadSignal&&!hadRelay?(relay?'无法连接信令和中继服务，请检查网络或切换热点后重试。':'连接信令服务超时，请检查网络或启用加密中继。')
      :host?'房间暂时离线，请稍后重新开房。'
      :missing||!hadSignal?'未找到房主，请确认房间仍开启，双方使用同一版游戏和最新邀请码。'
      :!relay?'直连超时，请双方开启加密中继后重新开房。'
      :!hadRelay?'直连超时，中继也不可用。请切换网络，或改用服务器联机。'
      :'房主未回应中继请求。请双方使用新版游戏，开启加密中继后重新开房。'
     finish(q,Error(message))
     if(sent)drop(sent)
    },ms??((host?registered:channel?.ready)?5500:relay?21000:18000))
    pump()
   })
  }
  function teardown(){
   clearTimeout(retryLink);clearTimeout(retrySignal);retryLink=retrySignal=null
   cancelBridge()
   releaseRoom?.();releaseRoom=null
   const p=peer
   peer=null
   for(const link of links)drop(link)
   try{p?.destroy()}catch{}
  }
  function fail(error){
   fatal=error
   for(const q of pending.values())finish(q,error)
   teardown()
  }
  function hide(){
   if(ending||closed)return
   save()
   suspended=true
   registered=false
   teardown()
  }
  function show(){
   if(!suspended||closed||ending)return
   suspended=false
   begin().catch(fail)
  }
  function destroy(graceMs=0){
   if(ending||closed)return
   save()
   ending=true
   window.removeEventListener('pagehide',hide)
   window.removeEventListener('pageshow',show)
   const close=()=>{
    closed=true
    for(const q of pending.values())finish(q,cancelled())
    if(host&&left&&links.size){
     for(const link of links)if(link.ready)try{send(link,{closed:true})}catch{}
     setTimeout(teardown,100)
    }else teardown()
   }
   if(graceMs>0)setTimeout(close,Math.min(graceMs,30000))
   else close()
  }
  async function begin(){
   if(closed||ending||suspended||fatal||!target)return
   // 中继没有独占房号。防止复制标签页恢复出两个同时推进的房主。
   if(host&&relay&&navigator.locks?.request){
    const obtained=await new Promise(resolve=>{
     navigator.locks.request(target,{ifAvailable:true},lock=>{
      if(!lock){resolve(false);return}
      if(closed||ending||suspended||fatal){resolve(false);return}
      return new Promise(done=>{releaseRoom=done;resolve(true)})
     }).catch(()=>resolve(true))
    })
    if(closed||ending||suspended||fatal)return
    if(!obtained)throw new PlayError(409,'TAKEN','房间已在另一个标签页中打开，请返回原页面。')
   }
   status(host?'正在建立好友房间…':'正在连接信令服务…')
   if(host||!rtc)startBridge()
   else planBridge()
   register()
  }
  async function init(){
   if(!secret)throw new PlayError(400,'INVITE','请填写完整的 PM 邀请码。')
   if(!window.crypto?.subtle||!window.WebSocket)throw new PlayError(400,'DIRECT','请使用新版浏览器，从本地 HTML 或 HTTPS 站点打开游戏。')
   rtc=!!window.RTCPeerConnection
   if(!rtc&&!relay)throw new PlayError(400,'DIRECT','浏览器不支持 WebRTC，请双方启用加密中继。')
   if(host&&resume)restore()
   if(rtc)try{loadPeerLibrary()}catch(e){if(!relay)throw e;rtc=false}
   encoder=new TextEncoder()
   const digest=await crypto.subtle.digest('SHA-256',encoder.encode('pm-room-v1:'+secret))
   authKey=await crypto.subtle.importKey('raw',encoder.encode('pm-auth-v1:'+secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify'])
   target='pm-room-'+hex(new Uint8Array(digest).slice(0,24))
   if(relay)relayRoute='pm-'+(await proof('pm/route/v1')).slice(0,48)
   await begin()
  }
  window.addEventListener('pagehide',hide)
  window.addEventListener('pageshow',show)
  init().catch(e=>fail(e instanceof PlayError?e:new PlayError(400,'DIRECT','直连组件加载失败，请重新打开本地 HTML。')))
  return {ask,destroy}
 }
 return {parse,generate,open}
})()
