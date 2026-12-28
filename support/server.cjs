// 联机服务器使用编译时同一套规则，仅向每个座位发送其可见视图。
'use strict'
const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const {randomBytes,randomInt,timingSafeEqual}=require('node:crypto'),os=require('node:os')
const rules=typeof PM!=='undefined'?PM:require('../build.cjs').pm
const PORT=7860,HTML='月亮计划卡牌对战.html',minute=60000
function rulesEdition(list){
 let n=2166136261
 for(const c of list){
  const identity=[c.id,c.name,c.rarity,c.cost,c.role,c.attack,c.defense,c.opCost,c.type,c.desc,c.tokenId].join('|')
  for(let i=0;i<identity.length;i++)n=Math.imul(n^identity.charCodeAt(i),16777619)
 }
 return 'pm-lan-1.'+list.length+'.'+(n>>>0).toString(36)
}
function lanHost(host){
 if(host==='localhost')return true
 const a=host.split('.').map(Number)
 return a.length===4&&a.every(n=>Number.isInteger(n)&&n>=0&&n<=255)&&
  (a[0]===127||a[0]===10||a[0]===192&&a[1]===168||a[0]===172&&a[1]>=16&&a[1]<=31||a[0]===169&&a[1]===254)
}
const edition=rulesEdition(rules.all)
function interfaces(){
 return [...new Set(Object.values(os.networkInterfaces()).flat().filter(a=>a&&!a.internal&&a.family==='IPv4'&&lanHost(a.address)).map(a=>a.address))]
}
const token=()=>randomBytes(24).toString('hex')
class PlayError extends Error{
 constructor(status,code,message){super(message);this.status=status;this.code=code}
}
function requireTrue(ok,status=400,code='INPUT',message='请求格式有误'){
 if(!ok)throw new PlayError(status,code,message)
}
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)
const positive=x=>Number.isSafeInteger(x)&&x>0
function nickname(name){
 requireTrue(typeof name==='string')
 name=name.normalize('NFC').trim()
 requireTrue(name.length>0&&Array.from(name).length<=12&&!/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/.test(name),400,'NICK','昵称须为 1 至 12 个可见字符')
 return name
}
function checkDeck(deck){
 const reason=rules.validate(deck)
 requireTrue(!reason,400,'DECK',reason)
 return {fs:[...deck.fs],ids:[...deck.ids]}
}
function intent(a){
 requireTrue(record(a)&&typeof a.kind==='string')
 if(a.kind==='swap'){
  requireTrue(Array.isArray(a.ids)&&a.ids.length<=5&&a.ids.every(positive))
  return {kind:a.kind,ids:a.ids}
 }
 if(a.kind==='end'||a.kind==='concede')return {kind:a.kind}
 requireTrue(['arm','cancel','play','advance','strike'].includes(a.kind)&&positive(a.id))
 let m={kind:a.kind,id:a.id}
 if(a.at!==undefined){
  requireTrue(Number.isInteger(a.at)&&a.at>=0&&a.at<=5)
  m.at=a.at
 }
 if(a.targets!==undefined){
  requireTrue(Array.isArray(a.targets)&&a.targets.length<=12&&a.targets.every(positive))
  m.targets=a.targets
 }
 return m
}
function gameRooms(clock=Date.now,privateRooms=null){
 let rooms=new Map(),receipts=new Map()
 const player=(name,now)=>({token:token(),nick:nickname(name),seen:now,seq:0,history:[]})
 function expire(now){
  for(const [code,r] of rooms){
   const s=r.game
   const online=r.people.some(p=>now-p.seen<(s?20:4)*minute)
   if(!online||s?.phase==='over'&&now-r.ended>10*minute){rooms.delete(code);continue}
   for(const [key,t] of r.viewers)if(now-t>3*minute)r.viewers.delete(key)
  }
  for(const [id,receipt] of receipts)if(now-receipt.time>2*minute||!rooms.has(receipt.code))receipts.delete(id)
 }
 function invited(r,req){
  return !!r&&privateRooms.permits(r.invite,req.invite)
 }
 function catalog(req){
  let out=[]
  for(const r of rooms.values()){
   if(r.game?.phase==='over')continue
   if(privateRooms&&(r.code!==req.code||!invited(r,req)))continue
   out.push({code:r.code,names:r.people.map(p=>p.nick),phase:r.game?.phase||'waiting',
    turn:r.game?.turn||0,viewers:r.viewers.size})
  }
  return out.reverse()
 }
 function lobbyID(){
  let code
  do{code=String(randomInt(100000,1000000))}while(rooms.has(code))
  return code
 }
 function getRoom(code){
  const r=rooms.get(code)
  // 私密房间的会话请求不区分房间号无效与座位无效。
  if(privateRooms)requireTrue(r,403,'TICKET','本次入场凭据已失效')
  requireTrue(r,404,'MISSING','房间不存在或已关闭')
  return r
 }
 function seatFor(r,key){
  requireTrue(typeof key==='string'&&/^[a-f0-9]{48}$/.test(key),403,'TICKET','本次入场凭据已失效')
  const seat=r.people.findIndex(p=>p.token===key)
  requireTrue(seat>=0||r.viewers.has(key),403,'TICKET','本次入场凭据已失效')
  return seat
 }
 function state(r,seat,req,now){
  const s=r.game,me=r.people[seat],seq=me?.seq||0
  const out={code:r.code,names:r.people.map(p=>p.nick),connected:r.people.map(p=>now-p.seen<90000),
   seat,seq,viewers:r.viewers.size,phase:s?.phase||'waiting'}
  if(privateRooms&&me)out.invite=privateRooms.link(r.code,r.invite)
  if(!s||req.version===s.version&&req.seq===seq)return out
  const from=Number.isInteger(req.from)&&req.from>0&&req.from<=s.log.length?req.from:0
  out.from=from
  out.state=rules.view(s,seat,from)
  if(me)out.history=me.history
  return out
 }
 function enter(req,now){
  const {op,ticket}=req
  // 重发创建、入座或观战请求时取回第一次结果，不再新建房间或占第二个座位。
  requireTrue(typeof ticket==='string'&&/^[a-f0-9]{48}$/.test(ticket))
  // 重试也必须持有原来的房间邀请，不能只凭请求编号取回座位。
  if(privateRooms&&op!=='create')requireTrue(invited(rooms.get(req.code),req),403,'INVITE','邀请无效或房间已关闭，请向房主索取完整链接')
  const old=receipts.get(ticket)
  if(old){
   requireTrue(old.op===op&&old.requested===req.code,409,'DUPLICATE','请重新选择房间')
   const r=getRoom(old.code),seat=seatFor(r,old.key)
   return {...state(r,seat,{},now),token:old.key}
  }
  let r,seat,key
  if(op==='create'){
   requireTrue(rooms.size<96,503,'FULL','房间数量已达上限，请稍后再开房')
   const first=player(req.nick,now)
   r={code:lobbyID(),hostDeck:checkDeck(req.deck),people:[first],game:null,viewers:new Map(),ended:0}
   if(privateRooms)r.invite=privateRooms.issue()
   rooms.set(r.code,r);seat=0;key=first.token
  }else if(op==='join'){
   r=getRoom(req.code)
   requireTrue(!r.game,409,'TAKEN','双人席已满，可选择观战')
   const second=player(req.nick,now),deck=checkDeck(req.deck)
   r.game=rules.newGame([r.hostDeck,deck],{seed:randomBytes(4).readUInt32LE(),first:randomInt(2)})
   r.hostDeck=null;r.people.push(second);seat=1;key=second.token
  }else{
   r=getRoom(req.code)
   requireTrue(r.game&&r.game.phase!=='over',409,'INACTIVE','对局尚未开始或已经结束')
   requireTrue(r.viewers.size<48,409,'FULL','观战席已满')
   key=token();seat=-1;r.viewers.set(key,now)
  }
  receipts.set(ticket,{time:now,code:r.code,requested:req.code,op,key})
  return {...state(r,seat,{},now),token:key}
 }
 function route(req){
  const now=clock()
  requireTrue(record(req))
  requireTrue(req.edition===edition,409,'EDITION','版本不一致，请用房主发来的新版 HTML 或打开房主的网址')
  expire(now)
  const {op,code,token:key}=req
  if(op==='list')return privateRooms?{private:true,rooms:catalog(req)}:{rooms:catalog(req)}
  if(op==='create'||op==='join'||op==='watch')return enter(req,now)
  requireTrue(op==='move'||op==='state'||op==='leave')
  const r=getRoom(code),seat=seatFor(r,key),me=r.people[seat],s=r.game
  if(op==='leave'){
   if(!me)r.viewers.delete(key)
   else if(!s)rooms.delete(code)
   else{
    // 左侧房主取消与右侧加入可能同时发出，取消等待绝不能变成认输。
    requireTrue(s.phase==='over',409,'PLAYING','对局已开始，请在战场上选择认输')
    me.token=''
   }
   for(const [id,item] of receipts)if(item.key===key)receipts.delete(id)
   return {left:true}
  }
  if(me)me.seen=now
  else r.viewers.set(key,now)
  if(op==='state')return state(r,seat,req,now)
  requireTrue(me&&s,403,'READ_ONLY','当前无法提交对战操作')
  const a=intent(req.move)
  const simultaneous=a.kind==='swap'&&s.phase==='swap'&&!s.p[seat].ready&&req.version===0
  requireTrue((req.version===s.version||simultaneous)&&me.seq===req.seq,409,'STALE','战场已更新，请重新选择')
  requireTrue(rules.act(s,seat,a),409,'ILLEGAL','行动无效，未消耗卡牌和行动点')
  me.seq++
  if(a.kind==='arm'||a.kind==='cancel'){
   const card=s.p[seat].hand.find(x=>x.id===a.id)
   me.history.push({p:seat,no:s.log.length+.01,kind:'secret',turn:s.turn,msg:rules.cards[card.key].name+(a.kind==='arm'?' 已激活':' 已取消')})
   if(me.history.length>2048)me.history.splice(0,256)
  }
  if(s.phase==='over')r.ended=now
  return state(r,seat,req,now)
 }
 // 仅供同一房主在本机保存、恢复完整对局。网络请求只能进入 route。
 function exportState(){
  return {rooms:[...rooms].map(([code,r])=>[code,{...r,viewers:[...r.viewers]}]),receipts:[...receipts]}
 }
 function importState(snapshot){
  requireTrue(record(snapshot)&&Array.isArray(snapshot.rooms)&&Array.isArray(snapshot.receipts))
  const restored=new Map(snapshot.rooms.map(([code,r])=>[code,{...r,viewers:new Map(r.viewers)}]))
  const retried=new Map(snapshot.receipts)
  rooms=restored;receipts=retried
  expire(clock())
 }
 return {route,sweep:()=>expire(clock()),exportState,importState}
}

function bodyOf(req){
 const limit=16384
 return new Promise((resolve,reject)=>{
  let chunks=[],length=0
  req.on('error',reject)
  req.on('aborted',()=>reject(new PlayError(400,'INPUT','请求已中止')))
  req.on('data',chunk=>{
   if(length>limit)return
   length+=chunk.length
   if(length>limit){
    reject(new PlayError(413,'TOO_LARGE','请求过大'))
    chunks.length=0;return
   }
   chunks.push(chunk)
  })
  req.on('end',()=>{
   if(length>limit)return
   try{resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')))}
   catch{reject(new PlayError(400,'INPUT','请提交有效的数据'))}
  })
 })
}
function privateService(raw){
 let address
 if(typeof raw==='string'&&/^https:\/\/(?:\[[\da-f:.]+\]|[^\s\x00-\x20\x7f:/\\?#@%*]+)(?::\d{1,5})?\/?$/i.test(raw)){
  try{address=new URL(raw)}catch{}
 }
 if(!address||address.port==='0'||!address.hostname.startsWith('[')&&
  !address.hostname.split('.').every(x=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(x))){
  throw Error('--public-url 需要完整的 HTTPS 站点地址，例如 https://game.example.org，可带端口，不可带路径或账号。')
 }
 const {origin,host}=address
 return {origin,host,
  issue:()=>randomBytes(16).toString('hex'),
  permits:(secret,input)=>typeof input==='string'&&/^[0-9a-f]{32}$/.test(input)&&timingSafeEqual(Buffer.from(secret,'hex'),Buffer.from(input,'hex')),
  link:(code,secret)=>origin+'/#room='+code+'&invite='+secret
 }
}
function makeServer({file=path.join(__dirname,HTML),clock=Date.now,publicUrl}={}){
 const proxy=publicUrl===undefined?null:privateService(publicUrl)
 const hub=gameRooms(clock,proxy),traffic=new Map()
 const clear=setInterval(()=>{
  hub.sweep()
  for(const [key,v] of traffic)if(Date.now()-v.time>60000)traffic.delete(key)
 },60000)
 clear.unref()
 function throttle(addr){
  const now=Date.now(),bucket=traffic.get(addr)||{time:now,tokens:160}
  bucket.tokens=Math.min(160,bucket.tokens+(now-bucket.time)*.05)
  bucket.time=now;traffic.set(addr,bucket)
  requireTrue(bucket.tokens>=1,429,'BUSY','请求过于频繁，请稍后再试')
  bucket.tokens--
 }
 const server=http.createServer({maxHeaderSize:8192,requestTimeout:12000,headersTimeout:8000},async(req,res)=>{
  function reply(status,data){
   if(res.headersSent||res.destroyed)return
   res.statusCode=status
   res.setHeader('Content-Type','application/json; charset=utf-8')
   res.setHeader('Cache-Control','no-store')
   res.end(data===undefined?'':JSON.stringify(data))
  }
  try{
   res.setHeader('X-Content-Type-Options','nosniff')
   res.setHeader('X-Frame-Options','DENY')
   res.setHeader('Referrer-Policy','no-referrer')
   const peer=req.socket.remoteAddress.replace(/^::ffff:/,''),addr=req.socket.localAddress.replace(/^::ffff:/,''),port=req.socket.localPort
   const host=req.headers.host?.toLowerCase(),suffix=port===80?'':':'+port
   const origin=req.headers.origin
   const read=req.method==='GET'||req.method==='HEAD'
   if(proxy){
    // 仅信任本机代理套接字和原始 Host。不使用 Forwarded 或 X-Forwarded-* 判断地址、来源或限流。
    requireTrue(peer==='127.0.0.1'&&addr==='127.0.0.1',403,'PROXY_ONLY','仅接受本机反向代理')
    requireTrue(host===proxy.host&&req.headersDistinct.host?.length===1,403,'HOST','请使用房主提供的 HTTPS 站点')
    requireTrue(read&&origin===undefined||origin==='null'||origin===proxy.origin,403,'ORIGIN','请通过本地游戏文件或房主的 HTTPS 站点连接')
   }else{
    requireTrue(lanHost(peer)&&lanHost(addr),403,'LAN_ONLY','仅支持本机和局域网')
    requireTrue(host===addr+suffix||host===addr+':'+port||addr.startsWith('127.')&&(host==='localhost'+suffix||host==='localhost:'+port),403,'HOST','请使用房主提供的局域网地址')
   }
   throttle(peer)
   if(read){
    if(req.url==='/favicon.ico')return reply(204)
    requireTrue(['/', '/index.html', '/'+encodeURIComponent(HTML)].includes(req.url.split('?')[0]),404,'MISSING','页面不存在')
    let stat
    try{stat=await fs.promises.stat(file)}catch{}
    requireTrue(stat?.isFile(),503,'NO_HTML','请把《月亮计划卡牌对战.html》和《联机服务.cjs》放在同一文件夹')
    const etag='"'+stat.size+'-'+Math.floor(stat.mtimeMs)+'"'
    res.setHeader('Cache-Control','private, no-cache')
    res.setHeader('ETag',etag)
    res.setHeader('Content-Type','text/html; charset=utf-8')
    if(req.headers['if-none-match']===etag){res.statusCode=304;return res.end()}
    res.setHeader('Content-Length',stat.size)
    if(req.method==='HEAD')return res.end()
    const fileStream=fs.createReadStream(file)
    res.on('close',()=>fileStream.destroy())
    fileStream.on('error',()=>res.destroy())
    return fileStream.pipe(res)
   }
   requireTrue(req.url==='/pm',404,'MISSING','联机地址无效')
   if(!proxy)requireTrue(!origin||origin==='null'||origin==='http://'+host,403,'ORIGIN','请通过本地游戏文件或房主地址连接')
   if(origin){
    res.setHeader('Vary','Origin')
    res.setHeader('Access-Control-Allow-Origin',origin)
   }
   if(req.method==='OPTIONS'){
    res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers','Content-Type')
    res.setHeader('Access-Control-Max-Age','300')
    if(req.headers['access-control-request-private-network']==='true')res.setHeader('Access-Control-Allow-Private-Network','true')
    return reply(204)
   }
   requireTrue(req.method==='POST',405,'METHOD','联机请求需要使用 POST')
   requireTrue(/^application\/json(?:;.*)?$/i.test(req.headers['content-type']||''),415,'INPUT','请提交 JSON')
   const data=await bodyOf(req),answer=hub.route(data)
   if(!proxy&&(data.op==='create'||answer.phase==='waiting')){
    const ip=addr.startsWith('127.')&&server.address()?.address==='0.0.0.0'?(interfaces()[0]||addr):addr
    answer.invite='http://'+ip+suffix+'/#room='+answer.code
   }
   reply(200,answer)
  }catch(e){
   if(!req.complete)req.resume()
   if(e instanceof PlayError)return reply(e.status,{error:e.message,code:e.code})
   console.error('处理联机请求失败',e?.message)
   reply(500,{error:'联机服务暂时出错，请重新连接',code:'SERVICE'})
  }
 })
 server.on('close',()=>clearInterval(clear))
 return server
}
function launch(args){
 let port,local=false,publicUrl
 for(let i=0;i<args.length;i++){
  const arg=args[i]
  if(arg==='--local')local=true
  else if(arg==='--public-url'||arg.startsWith('--public-url=')){
   if(publicUrl!==undefined)throw Error('只能指定一个 HTTPS 站点。')
   publicUrl=arg==='--public-url'?args[++i]:arg.slice('--public-url='.length)
   if(!publicUrl)throw Error('请在 --public-url 后填写 HTTPS 站点地址。')
   local=true
  }else if(port===undefined&&/^\d+$/.test(arg))port=Number(arg)
  else throw Error('用法：node 联机服务.cjs [端口] [--local | --public-url https://game.example.org]')
 }
 port??=PORT
 if(!Number.isInteger(port)||port<1||port>65535)throw Error('请输入 1 至 65535 的有效端口。')
 const s=makeServer({publicUrl}),origin=publicUrl?new URL(publicUrl).origin:''
 s.on('error',e=>{
  const flags=origin?' --public-url '+origin:local?' --local':''
  console.error(e.code==='EADDRINUSE'?'端口已占用。可尝试 node 联机服务.cjs '+(port===65535?7860:port+1)+flags:'联机服务启动失败。'+e.message)
  process.exitCode=1
 })
 s.listen(port,local?'127.0.0.1':'0.0.0.0',()=>{
  if(origin){
   console.log('\n月亮计划 · 私密邀请对战\n')
   console.log('代理上游    http://127.0.0.1:'+port+'  （仅本机）')
   console.log('站点地址    '+origin+'/')
   console.log('由本机反向代理提供 HTTPS，保留公开 Host 和原始 Origin。请勿转发本机端口到公网。')
   console.log('在站点创建房间后，向好友发送完整邀请链接。')
  }else{
   console.log('\n月亮计划 · 局域网对战\n')
   console.log('本机打开    http://127.0.0.1:'+port+'/')
   if(!local){
    const addresses=interfaces()
    for(const a of addresses)console.log('好友打开    http://'+a+':'+port+'/')
    if(!addresses.length)console.log('暂未找到局域网地址，可连接同一 Wi-Fi 后重启。')
   }
  }
  if(!fs.existsSync(path.join(__dirname,HTML)))console.log('未找到《'+HTML+'》。请将它放在服务文件旁或直接用已有 HTML 连接。')
  console.log('\n只在可信网络使用。对局期间请保留此窗口，按 Ctrl+C 停止服务。\n')
 })
}
module.exports={makeServer,edition,gameRooms,PORT}
if(require.main===module){
 try{launch(process.argv.slice(2))}
 catch(e){console.error(e.message);process.exitCode=1}
}
