'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {randomBytes}=require('node:crypto')
const vm=require('node:vm')
const root=path.resolve(__dirname,'..'),program=path.join(root,'build.cjs'),input=require(program)
const P=input.pm
const file=path.join(__dirname,'netPreview.html')
function compiled(){
 const out={exports:{}}
 const src="'use strict'\n"+input.core+'\n'+input.read('support/server.cjs')+'\n'
 vm.runInThisContext('(function(require,module,__dirname){'+src+'})')(require,out,root)
 return out.exports
}
function makeHTML(extra=''){
 const out={exports:{}}
 let text=fs.readFileSync(program,'utf8').replace("'checks/preview.html'","'checks/netPreview.html'")
 if(extra)text=text.replace("JSON.stringify(read('support/server.cjs'))",()=>"JSON.stringify(read('support/server.cjs')+"+JSON.stringify(extra)+")")
 if(text.includes("write('checks/preview.html'")||!text.includes("'checks/netPreview.html'"))throw Error('预览路径不匹配')
 vm.runInThisContext('(function(require,module,__dirname,process){'+text+'\n})')(require,out,root,{argv:['node','build.cjs','--preview']})
 out.exports.compile()
}
const {makeServer,edition}=compiled()
const nonce=()=>randomBytes(24).toString('hex')
function legalDeck(){
 const fs=[0,1,2]
 const ids=[]
 for(let f of fs){
  // 两类交互都需要起手机会。混合低费反制和无选取要求的单位，避免满手后再也抽不到部署牌。
  const subset=P.pool.filter(c=>c.fi===f&&(f===0||c.rank<3)).sort((a,b)=>a.cost-b.cost)
  const take=(filter,n)=>subset.filter(filter).flatMap(c=>Array(c.limit).fill(c.id)).slice(0,n)
  ids.push(...take(c=>c.type==='反制',f===0?12:6),...take(c=>c.unit&&!c.picks.length,f===0?18:4))
 }
 const d={fs,ids}
 assert.equal(P.validate(d),'')
 return d
}
async function start(fileName=file,server=makeServer({file:fileName})){
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)})
 const url='http://127.0.0.1:'+server.address().port
 return {server,url,close:async()=>{server.closeAllConnections();await new Promise(resolve=>server.close(resolve))}}
}
module.exports={start,file,nonce,makeHTML,P,edition,legalDeck,compiled}
async function test(){
 const {url,close}=await start(path.join(root,'game','shell.html'))
 let calls=0
 async function request(payload,status=200,extra={}){
  calls++
  const response=await fetch(url+'/pm',{method:'POST',headers:{'Content-Type':'application/json',Origin:'null',...extra},body:JSON.stringify({edition,...payload})})
  const data=await response.json()
  assert.equal(response.status,status,JSON.stringify({op:payload.op,status:response.status,message:data.error}))
  if(response.status===200)assert.equal(response.headers.get('access-control-allow-origin'),'null')
  return data
 }
 const handshake=(op,more={})=>({op,ticket:nonce(),nick:'甲',deck:legalDeck(),...more})
 try{
  let r=await fetch(url+'/')
  assert.match(await r.text(),/月亮计划/)
  const tag=r.headers.get('etag');assert.equal((await fetch(url+'/',{headers:{'if-none-match':tag}})).status,304)
  assert.equal((await fetch(url+'/联机服务.cjs')).status,404)
  r=await fetch(url+'/pm',{method:'OPTIONS',headers:{Origin:'null','access-control-request-private-network':'true'}})
  assert.equal(r.status,204);assert.equal(r.headers.get('access-control-allow-private-network'),'true')
  await request({op:'list'},403,{Origin:'https://example.invalid'})
  await request({op:'list',edition:'outdated'},409)
  await request({op:'list'},415,{'Content-Type':'text/plain'})
  await request({op:'list',padding:'-'.repeat(17000)},413)
  const d=legalDeck()
  for(const deck of [null,{...d,ids:d.ids.slice(1)},{...d,ids:d.ids.concat(d.ids[0])},{...d,ids:Array(50).fill(d.ids[0])},
    {...d,fs:[1,1,2]},{...d,ids:[P.all.find(c=>!c.rank).id,...d.ids.slice(1)]},{...d,ids:['invalid',...d.ids.slice(1)]}])
   await request(handshake('create',{deck}),400)
  await request(handshake('create',{nick:'<script>'}),400)
  const h=handshake('create'),host=await request(h),code=host.code
  assert.equal((await request(h)).token,host.token)
  assert.equal(host.state,undefined)
  assert.equal(host.invite,url+'/#room='+host.code)
  const open=await request({op:'list'})
  assert.equal(open.rooms.length,1)
  assert.deepEqual(open.rooms[0],{code,names:['甲'],phase:'waiting',turn:0,viewers:0})
  await request({op:'state',code,token:nonce()},403)
  await request(handshake('join',{code,deck:{fs:[],ids:[]}}),400)
  await request(handshake('watch',{code}),409)
  const guest=await request(handshake('join',{code,nick:'乙'}))
  await request(handshake('join',{code,nick:'丙'}),409)
  const observer=await request({op:'watch',code,ticket:nonce()})
  const sessions=[host,guest,observer].map(m=>({code,token:m.token}))
  const read=(p,x={})=>request({op:'state',...sessions[p],...x})
  const act=(p,status,move,version=status.state.version,error=200)=>request({op:'move',...sessions[p],move,seq:status.seq,version},error)
  const privateOK=(data,p)=>{
   assert.equal(data.seat,p===2?-1:p)
   const T=data.state
   assert.ok(T)
   assert.equal(T.seed,undefined);assert.equal(T.serial,undefined);assert.equal(T.hiddenSequence,undefined)
   if(p===2)assert.equal(data.history,undefined)
   for(let i=0;i<2;i++){
    assert.equal(T.p[i].deck,undefined);assert.equal(T.p[i].hand.length,p===i?T.p[i].nhand:0)
    if(p!==i)assert.equal(T.p[i].reserved,0)
   }
   for(let {token} of sessions)assert.equal(JSON.stringify(data).includes(token),false)
  }
  let a=await read(0),b=await read(1)
  privateOK(a,0);privateOK(b,1);privateOK(await read(2),2)
  assert.equal(a.state.p[0].nhand+b.state.p[1].nhand,9)
  await act(2,observer,{kind:'concede'},0,403)
  await request({op:'leave',...sessions[0]},409)
  await act(0,a,{kind:'swap',ids:[-7]},0,400)
  await act(1,b,{kind:'swap',ids:[a.state.p[0].hand[0].id]},0,409)
  const swap={kind:'swap',ids:[]}
  await Promise.all([act(0,a,swap),act(1,b,swap)])
  a=await read(0);b=await read(1)
  assert.equal(a.state.phase,'play');assert.equal(a.state.version,2)
  let p=a.state.active
  await act(1-p,[a,b][1-p],{kind:'end'},2,409)
  await act(p,[a,b][p],{kind:'play',id:9999,at:0,targets:[]},2,409)
  let state,armed,owner
  for(let turn=0;turn<50;turn++){
   state=await read(p)
   const action=P.moves(state.state,p).find(m=>m.kind==='arm')
   if(action){
    const before=await read(1-p),beforeWatch=await read(2)
    owner=p
    armed=await act(p,state,action)
    const cost=P.cards[state.state.p[p].hand.find(h=>h.id===action.id).key].cost
    assert.equal(armed.state.p[p].ap,state.state.p[p].ap-cost)
    assert.equal(armed.state.version,state.state.version)
    assert.ok(armed.state.p[p].hand.find(h=>h.id===action.id).armed)
    assert.equal(armed.history.length,1)
    assert.deepEqual(await read(1-p),before);assert.deepEqual(await read(2),beforeWatch)
    assert.equal((await read(2,{version:beforeWatch.state.version,seq:0})).state,undefined)
    await act(p,state,action,state.state.version,409)
    const cancelled=await act(p,armed,{kind:'cancel',id:action.id})
    assert.equal(cancelled.state.p[p].ap,state.state.p[p].ap)
    assert.deepEqual((await read(p)).history,cancelled.history)
    assert.deepEqual(await read(1-p),before)
    const rearm=await act(p,cancelled,action)
    const ended=await act(p,rearm,{kind:'end'})
    assert.equal(ended.state.active,1-p)
    const after=await read(2,{from:rearm.state.log.length})
    assert.equal(after.from,rearm.state.log.length)
    assert.equal(after.state.p[p].ap,state.state.p[p].ap)
    privateOK(await read(1-p),1-p);privateOK(after,2)
    break
   }
   await act(p,state,{kind:'end'});p=1-p
  }
  assert.ok(armed)
  let g=await read(1-owner)
  const finish=await act(1-owner,g,{kind:'concede'})
  assert.equal(finish.state.winner,owner)
  assert.equal((await read(2)).state.winner,owner)
  assert.equal((await request({op:'list'})).rooms.length,0)
  for(const session of sessions)await request({op:'leave',...session})
  const other=await request(handshake('create'))
  await request({op:'leave',code:other.code,token:other.token})
  await request({op:'state',code:other.code,token:other.token},404)
  let now=0
  const hub=compiled().gameRooms(()=>now)
  const send=payload=>hub.route({edition,...payload})
  const timed=send(handshake('create'));now+=5*60000
  assert.equal(send({op:'list'}).rooms.length,0)
  assert.throws(()=>send({op:'state',...timed}),/房间不存在/)
  console.log('PASS',calls,'real HTTP requests: three seats, strict decks, concurrent swaps, no cost or activation leaks, repeat protection, room expiry')
 }finally{await close()}
}
if(require.main===module)test().catch(e=>{console.error(e.stack);process.exitCode=1})
