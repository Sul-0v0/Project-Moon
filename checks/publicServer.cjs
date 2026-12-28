'use strict'
// 所有真实请求只发到本机。公开站点通过保留域名和 HTTP 头模拟，不启动公网服务。
const assert=require('node:assert/strict'),http=require('node:http'),path=require('node:path')
const {randomInt,randomBytes}=require('node:crypto')
const {P,edition,compiled,start,nonce,legalDeck}=require('./net.cjs')
const src=require('../build.cjs').read('support/server.cjs')
const root=path.resolve(__dirname,'..'),file=path.join(root,'game','shell.html')
const host='play.example.invalid:8443',origin='https://'+host
const enter=(op,extra={})=>({op,ticket:nonce(),nick:'房主',deck:legalDeck(),...extra})
function cliChecks(){
 const run=Function('require','module','__dirname','process','console','setInterval','PM',src)
 function runWith(...args){
  let bound,handler
  const out={exports:{}},p={argv:['node','联机服务.cjs',...args]},lines=[]
  const load=id=>id==='node:http'?{createServer(options,fn){
   handler=fn
   return {on(){},listen(port,addr,done){bound=[addr,port];done()}}
  }}:id==='node:os'?{networkInterfaces(){return {}}}:require(id)
  load.main=out
  run(load,out,root,p,{log:x=>lines.push(x),error:x=>lines.push(x)},()=>({unref(){}}),P)
  return {bound,handler,status:p.exitCode||0,lines:lines.join('\n')}
 }
 assert.deepEqual(runWith().bound,['0.0.0.0',7860])
 assert.deepEqual(runWith('7861','--local').bound,['127.0.0.1',7861])
 const proxy=runWith('--public-url',origin+'/')
 assert.deepEqual(proxy.bound,['127.0.0.1',7860])
 assert.ok(proxy.lines.includes(origin+'/'))
 assert.deepEqual(runWith('9000','--public-url='+origin).bound,['127.0.0.1',9000])
 assert.deepEqual(runWith('--public-url',origin,'9001').bound,['127.0.0.1',9001])
 for(const args of [['--public-url'],['--public-url='],['--public-url',origin,'--public-url',origin],
  ['--public-url',origin,0],['--public-url',origin,65536],['--public',origin],
  ...['','http://play.example.invalid','https://','https://@play.example.invalid',
    'https://user:pass@play.example.invalid',origin+'/game',origin+'/..',origin+'?',origin+'#',
    'https://*.example.invalid','https://x:0','https://x:65536',origin+'\\'].map(url=>['--public-url',url])]){
  const result=runWith(...args.map(String))
  assert.equal(result.status,1);assert.equal(result.bound,undefined)
 }
 return proxy.handler
}
async function boundaryChecks(){
 const handler=cliChecks()
 for(const [remoteAddress,localAddress] of [['192.168.1.12','127.0.0.1'],['127.0.0.1','10.0.0.2']]){
  let answer
  await handler({method:'GET',url:'/',socket:{remoteAddress,localAddress,localPort:7860},complete:true,
   headers:{host,origin,'x-forwarded-for':'127.0.0.1'},headersDistinct:{host:[host]}},
   {setHeader(){},end(x){answer=JSON.parse(x)}})
  assert.equal(answer.code,'PROXY_ONLY')
 }
}
function browserChecks(){
 const part=src.slice(src.indexOf('class PlayError'),src.indexOf('function bodyOf'))
 const gameRooms=Function('rules','edition','minute','randomInt','randomBytes','token',part+'\nreturn gameRooms')(P,edition,60000,randomInt,n=>({readUInt32LE:()=>randomBytes(n).readUInt32LE()}),nonce)
 let now=0,hub=gameRooms(()=>now)
 const send=req=>hub.route({edition,...req}),restore=()=>{
  const data=JSON.parse(JSON.stringify(hub.exportState()))
  hub=gameRooms(()=>now)
  hub.importState(data)
 }
 const first=enter('create'),owner=send(first),code=owner.code
 const waiting=send(enter('create'))
 restore()
 assert.equal(send(first).token,owner.token)
 const entry=enter('join',{code,nick:'客人'}),other=send(entry),viewer=send(enter('watch',{code}))
 const sync=seat=>send({op:'state',code,token:seat.token})
 for(const m of [owner,other])send({op:'move',code,token:m.token,seq:0,version:0,move:{kind:'swap',ids:[]}})
 const before=[owner,other,viewer].map(sync)
 restore()
 assert.deepEqual([owner,other,viewer].map(sync),before)
 assert.equal(send(entry).token,other.token)
 assert.equal(sync(owner).phase,'play')
 assert.throws(()=>send({op:'exportState'}))
 assert.throws(()=>send({op:'importState',snapshot:{rooms:[],receipts:[]}}))
 now=5*60000;restore()
 assert.throws(()=>sync(viewer));assert.throws(()=>send({op:'state',code:waiting.code,token:waiting.token}))
 assert.equal(sync(other).viewers,0)
 now=26*60000;restore()
 assert.equal(send({op:'list'}).rooms.length,0)
}
async function test(){
 await boundaryChecks();browserChecks()
 const {makeServer}=compiled()
 let now=Date.now(),calls=0
 const {server,close}=await start(file,makeServer({file,publicUrl:origin+'/',clock:()=>now}))
 const port=server.address().port
 assert.equal(server.address().address,'127.0.0.1')
 function call(method,url,headers={},data){
  calls++
  const sent=Array.isArray(headers)?headers:{Host:host,...headers}
  return new Promise((resolve,reject)=>{
   const req=http.request({hostname:'127.0.0.1',port,path:url,method,headers:sent},res=>{
    let text=''
    res.setEncoding('utf8')
    res.on('data',x=>text+=x)
    res.on('end',()=>resolve({status:res.statusCode,headers:res.headers,text}))
    res.on('error',reject)
   })
   req.on('error',reject)
   req.end(data?JSON.stringify({edition,...data}):undefined)
  })
 }
 async function post(data,status=200,headers={}){
  const result=await call('POST','/pm',{Origin:origin,'Content-Type':'application/json',...headers},data)
  assert.equal(result.status,status,JSON.stringify({op:data.op,status:result.status,error:JSON.parse(result.text).error}))
  assert.equal(result.headers['access-control-allow-origin'],headers.Origin||origin)
  assert.equal(result.headers['cache-control'],'no-store')
  return JSON.parse(result.text)
 }
 try{
  const page=await call('GET','/')
  assert.equal(page.status,200);assert.match(page.text,/月亮计划/)
  assert.equal(page.headers['referrer-policy'],'no-referrer')
  assert.equal((await call('HEAD','/index.html')).status,200)
  assert.equal((await call('GET','/server.cjs')).status,404)
  const local=await call('OPTIONS','/pm',{Origin:'null','Access-Control-Request-Method':'POST'})
  assert.equal(local.status,204);assert.equal(local.headers['access-control-allow-origin'],'null')
  const bad='outsider.example.invalid',forward={'X-Forwarded-Host':host,'X-Forwarded-Proto':'https',Forwarded:'host='+host+';proto=https'}
  for(const headers of [{},{Origin:'https://'+bad},{Origin:'http://'+host},{Origin:origin+'/'},
   {Origin:origin,Host:bad,...forward},{Origin:origin,Host:'play.example.invalid',...forward},
   {Origin:origin,Host:'127.0.0.1:'+port,...forward},{Origin:'null',Host:host+'.'+bad}]){
   const res=await call('POST','/pm',headers,{op:'list'})
   assert.equal(res.status,403);assert.equal(res.headers['access-control-allow-origin'],undefined)
  }
  assert.equal((await call('GET','/',{Host:bad,...forward})).status,403)
  assert.equal((await call('OPTIONS','/pm',{Origin:'https://'+bad})).status,403)
  const duplicate=await call('GET','/',['Host',host,'Host',bad])
  assert.ok([400,403].includes(duplicate.status))
  await post({op:'exportState'},400)
  await post({op:'importState'},400)
  await post(enter('create',{deck:{fs:[],ids:[]}}),400)
  const make=enter('create'),owner=await post(make,200,{Origin:'null','X-Forwarded-Host':bad,Forwarded:'host='+bad})
  const {code}=owner
  assert.match(code,/^[1-9]\d{5}$/);assert.match(owner.token,/^[0-9a-f]{48}$/)
  const invite=new URLSearchParams(new URL(owner.invite).hash.slice(1)).get('invite')
  assert.match(invite,/^[0-9a-f]{32}$/);assert.equal(owner.invite,origin+'/#room='+code+'&invite='+invite)
  assert.deepEqual(await post(make),owner)
  const other=await post(enter('create')),otherKey=other.invite.split('&invite=')[1]
  assert.notEqual(otherKey,invite)
  const look=extra=>post({op:'list',...extra}),empty={private:true,rooms:[]}
  const auth={code,invite}
  for(const missing of [{},{code},{invite},{code,invite:otherKey},{code:other.code,invite},
   {code,invite:[invite]},{code,invite:owner.token},{code,invite:invite+'0'},{code:'000000',invite}]){
   assert.deepEqual(await look(missing),empty)
   for(const op of ['join','watch'])assert.equal((await post(enter(op,missing),403)).code,'INVITE')
  }
  assert.deepEqual(await look(auth),{private:true,rooms:[{code,names:['房主'],phase:'waiting',turn:0,viewers:0}]})
  await post(enter('watch',auth),409)
  await post(enter('join',{...auth,deck:{fs:[],ids:[]}}),400)
  const invitation=enter('join',{...auth,nick:'对手'}),guest=await post(invitation,200,{Origin:'null'})
  const watching={op:'watch',ticket:nonce(),...auth},observer=await post(watching)
  assert.equal(guest.invite,owner.invite);assert.equal(observer.invite,undefined)
  for(const [req,seat] of [[invitation,guest],[watching,observer]]){
   assert.equal((await post(req)).token,seat.token)
   assert.equal((await post({...req,invite:otherKey},403)).code,'INVITE')
  }
  const seats=[owner,guest,observer],read=(p,more={})=>post({op:'state',code,token:seats[p].token,...more})
  const move=(p,action,version=0,seq=0,status=200)=>post({op:'move',code,token:seats[p].token,move:action,version,seq},status)
  assert.equal(new Set(seats.map(x=>x.token)).size,3)
  assert.equal((await post(enter('join',auth),409)).code,'TAKEN')
  assert.equal((await post({op:'state',...auth,token:invite},403)).code,'TICKET')
  const forged={op:'state',token:nonce(),code}
  assert.deepEqual(await post(forged,403),await post({...forged,code:'000000'},403))
  assert.deepEqual(await look(),empty)
  assert.deepEqual((await look(auth)).rooms.map(x=>[x.code,x.viewers,x.phase]),[[code,1,'swap']])
  const swap={kind:'swap',ids:[]}
  const replies=await Promise.all([move(0,swap),move(1,swap)])
  for(const reply of replies)assert.equal(reply.invite,owner.invite)
  const states=await Promise.all(seats.map((_,p)=>read(p)))
  for(const [p,m] of states.entries()){
   assert.equal(m.phase,'play');assert.equal(m.state.version,2)
   assert.equal(m.invite,p===2?undefined:owner.invite)
   assert.equal(m.state.seed,undefined)
   for(const [i,side] of m.state.p.entries()){
    assert.equal(side.deck,undefined);assert.equal(side.hand.length,i===p?side.nhand:0)
   }
   const json=JSON.stringify(m)
   for(const s of seats)assert.ok(!json.includes(s.token))
   if(p===2)assert.ok(!json.includes(invite)&&!m.history)
   const ping=await read(p,{seq:m.seq,version:2})
   assert.equal(ping.state,undefined);assert.equal(ping.invite,m.invite)
  }
  assert.equal((await move(2,{kind:'concede'},2,0,403)).code,'READ_ONLY')
  const finish=await move(0,{kind:'concede'},2,1)
  assert.equal(finish.state.winner,1)
  assert.equal((await read(2)).state.winner,1)
  assert.deepEqual(await look(auth),empty)
  await post({op:'leave',code,token:observer.token})
  assert.equal((await post({op:'state',code,token:observer.token},403)).code,'TICKET')
  now+=5*60000
  assert.deepEqual(await look({code:other.code,invite:otherKey}),empty)
  assert.equal((await post(enter('join',{code:other.code,invite:otherKey}),403)).code,'INVITE')
  console.log('PASS',calls,'loopback-only HTTP requests, CLI binding, private invitations, three roles, reconnect, trusted snapshot restore')
 }finally{await close()}
}
test().catch(e=>{console.error(e.stack);process.exitCode=1})
