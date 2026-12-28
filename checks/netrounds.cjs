'use strict'
// 仅通过客户端能得到的 JSON 消息决策。首局走真实 HTTP，其余局复用同一服务器路由。
const assert=require('node:assert/strict')
const {compiled,edition,nonce,P,start}=require('./net.cjs')
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const seen=new Set(),actions={},endings={}
let requests=0,total=0,turns=0
function deck(start){
 const fs=[0,1,2].map(j=>(start+j)%P.factions.length)
 seen.add(fs[0])
 const {ids}=P.build(fs,start%3)
 return {fs,ids}
}
function merge(client,data){
 const {seat}=client
 assert.equal(data.seat,seat)
 if(data.token)client.token=data.token
 if(!data.state)return
 const s=data.state
 assert.equal(data.from||0,client.state?.log.length||0)
 s.log=(client.state?.log||[]).concat(s.log)
 for(const prop of ['serial','seed','hiddenSequence','queue','mock'])assert.equal(prop in s,false)
 for(let i=0;i<2;i++){
  const player=s.p[i]
  assert.equal('deck' in player,false)
  if(i===seat)assert.equal(player.hand.length,player.nhand)
  else{
   assert.deepEqual(player.hand,[])
   assert.equal(player.reserved,0)
  }
 }
 if(seat===-1)assert.equal('history' in data,false)
 if(seat>=0)assert.ok(data.history.every(x=>x.p===seat&&x.kind==='secret'))
 Object.assign(client,{state:s,seq:data.seq})
}
function publicInfo(client){
 const s=client.state
 return {...s,p:s.p.map(m=>({...m,hand:[],ap:Math.min(m.cap,m.ap+m.reserved),reserved:0}))}
}
async function match(first,call){
 const request=async body=>{requests++;return call({edition,...body})}
 const a=await request({op:'create',ticket:nonce(),nick:'上弦',deck:deck(first)})
 const code=a.code
 const b=await request({op:'join',ticket:nonce(),nick:'下弦',deck:deck(first+7),code})
 const o=await request({op:'watch',ticket:nonce(),code})
 const seats=[a,b,o].map(data=>{const client={seat:data.seat,seq:0};merge(client,data);return client})
 const update=async(c,move)=>{
  const answer=await request({op:move?'move':'state',code,token:c.token,seq:c.seq,version:c.state?.version,from:c.state?.log.length||0,move})
  merge(c,answer)
  return answer
 }
 await update(seats[0])
 for(const c of seats.slice(0,2))await update(c,P.think(c.state,c.seat,0))
 await update(seats[0]);await update(seats[2])
 let count=0
 while(seats[2].state.phase==='play'){
  assert.ok(++count<1000,'对局未结束')
  const observer=seats[2],before=observer.state,p=before.active
  const client=seats[p],other=seats[1-p]
  assert.deepEqual(publicInfo(client),before)
  assert.deepEqual(publicInfo(other),before)
  const move=P.think(client.state,p,0)
  actions[move.kind]=(actions[move.kind]||0)+1
  const mine=await update(client,move)
  const wait=await update(other),watch=await update(observer)
  assert.equal(mine.seq,client.seq)
  if(move.kind==='arm'||move.kind==='cancel'){
   assert.equal(client.state.version,before.version)
   assert.equal(wait.state,undefined)
   assert.equal(watch.state,undefined)
  }else assert.equal(client.state.version,before.version+1)
  if(count%17===0){
   // 模拟断线和重新载入页面。完整视图要和增量更新得到的视图相同。
   const reset={seat:client.seat,token:client.token,seq:0}
   await update(reset)
   assert.deepEqual(reset.state,client.state)
   assert.equal(reset.seq,client.seq)
  }
 }
 const result=seats[2].state
 assert.equal(result.phase,'over')
 assert.ok(P.hq(result,0).hp<=0||P.hq(result,1).hp<=0)
 assert.deepEqual(publicInfo(seats[0]),result)
 assert.deepEqual(publicInfo(seats[1]),result)
 for(const [i,event] of result.log.entries())assert.equal(event.no,i+1)
 for(const c of seats)await request({op:'leave',code,token:c.token})
 endings[result.reason]=(endings[result.reason]||0)+1
 total+=count;turns+=result.turn
}
;(async()=>{
 const n=P.factions.length
 const {url,close}=await start()
 try{
  await match(0,async body=>{
   for(let i=0;i<30;i++){
    const response=await fetch(url+'/pm',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
    const data=await response.json()
    if(response.status===429){await sleep(40);continue}
    assert.ok(response.ok,JSON.stringify(data))
    return data
   }
   throw Error('请求超时')
  })
  console.log('PASS one complete HTTP match',turns,'turns',total,'actions',requests,'requests')
 }finally{await close()}
 const hub=compiled().gameRooms()
 for(let i=1;i<n;i++)await match(i,body=>JSON.parse(JSON.stringify(hub.route(JSON.parse(JSON.stringify(body))))))
 assert.equal(seen.size,n)
 assert.equal(hub.route({op:'list',edition}).rooms.length,0)
 console.log('PASS',n,'matches and main factions',turns,'turns',total,'actions',requests,'requests',actions,endings)
})().catch(err=>{console.error(err.stack.slice(0,1800));process.exitCode=1})
