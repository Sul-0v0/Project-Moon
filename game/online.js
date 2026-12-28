// 文件版仅在用户主动联机或恢复本标签页对局时联网。直连由房主执行规则，服务器模式使用同一套座位视图。
const lanMatch=(()=>{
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
 const edition=rulesEdition(all),storageKey=KEY+'.seat.'+location.pathname
 const hosted=location.protocol==='https:'||location.protocol==='http:'&&lanHost(location.hostname)
 const localURL='http://127.0.0.1:7860'
 let net=null
 const randomTicket=()=>Array.from(crypto.getRandomValues(new Uint8Array(24)),n=>n.toString(16).padStart(2,'0')).join('')
 const codeOK=x=>typeof x==='string'&&/^[1-9]\d{5}$/.test(x)
 const keyOK=x=>typeof x==='string'&&/^[a-f0-9]{32}$/.test(x)
 function session(){
  try{
   const x=JSON.parse(sessionStorage.getItem(storageKey))
   if(!x||!codeOK(x.code)||!/^[a-f0-9]{48}$/.test(x.token)||![-1,0,1].includes(x.seat))return null
   // 旧版座位没有中继选择，恢复时沿用原有的联网方式。
   if(x.mode==='peer')return DirectTable.parse(x.friendCode)?{...x,relay:x.relay===true}:null
   if(address(x.url)===x.url)return {...x,mode:'server'}
  }catch{}
  return null
 }
 function forget(){try{sessionStorage.removeItem(storageKey)}catch{}}
 function remember(n){
  const {code,token,url,seat,uid,mode,friendCode,invite,relay}=n
  try{sessionStorage.setItem(storageKey,JSON.stringify({code,token,url,seat,uid,mode,friendCode,invite,relay}))}
  catch{toast('浏览器禁用了会话存储，刷新可能无法恢复座位')}
 }
 function endpoint(value){
  let u,raw=String(value||'').trim()
  if(!/^https?:\/\//i.test(raw))raw=(/^(localhost|\d+\.\d+\.\d+\.\d+)(:|\/|$)/i.test(raw)?'http://':'https://')+raw
  try{u=new URL(raw)}catch{throw Error('请填写完整邀请链接或服务器地址')}
  if(!['/','/index.html'].includes(u.pathname)||u.search||u.username||u.password)throw Error('请使用服务器首页地址或完整邀请链接')
  if(u.protocol!=='https:'&&!(u.protocol==='http:'&&lanHost(u.hostname)))throw Error('公网服务器必须使用 HTTPS，局域网请用内网 IPv4 地址')
  if(hosted&&u.origin!==location.origin)throw Error('请直接打开邀请链接，或用本地 HTML 切换服务器')
  const hash=new URLSearchParams(u.hash.slice(1)),code=hash.get('room'),key=hash.get('invite')
  if(u.hash&&(!codeOK(code)||key!==null&&!keyOK(key)))throw Error('邀请不完整，请重新复制整条链接')
  return {url:u.origin,code,key}
 }
 const address=value=>endpoint(value).url
 function openDirect(n,host,resume){
  n.directNote=''
  n.direct=DirectTable.open({edition,friendCode:n.friendCode,host,resume,relay:n.relay,onStatus(msg){
   if(net!==n)return
   n.directNote=msg
   if(!n.token){
    if(n.lock)connectStatus(n,msg||n.joining,'wait')
    return
   }
   const node=$('#peerNotice')
   if(node)node.textContent=msg||node.dataset.fallback||''
   else if(msg)toast(msg)
  }})
 }
 async function request(n,data,signal,ms){
  if(signal?.aborted)throw Error('操作已取消')
  if(n.mode==='peer'){
   if(!n.direct)openDirect(n,n.seat===0,!!n.token)
   return n.direct.ask({edition,...data},signal,ms??(n.synced?5500:undefined))
  }
  const controller=new AbortController(),stop=()=>controller.abort()
  signal?.addEventListener('abort',stop,{once:true})
  const timer=setTimeout(stop,ms||6500)
  try{
   let res,body
   try{
    const key=keyOK(n.inviteKey)&&['list','watch','join'].includes(data.op)?{invite:n.inviteKey,code:n.codeInput}:{}
    res=await fetch(n.url+'/pm',{method:'POST',credentials:'omit',redirect:'error',cache:'no-store',
     headers:{'Content-Type':'application/json'},referrerPolicy:'no-referrer',
     body:JSON.stringify({edition,...key,...data}),signal:controller.signal})
    body=await res.json()
    if(!body||typeof body!=='object')throw Error()
   }catch{
    throw Error(n.url.startsWith('https:')?'连接失败，请核对 HTTPS 地址和服务器状态。':'连接失败，请确认已启动本地服务，且浏览器允许访问局域网。')
   }
   if(!res.ok)throw Object.assign(Error(body.error||'请求失败，请重试'),{status:res.status,code:body.code})
   return body
  }finally{clearTimeout(timer);signal?.removeEventListener('abort',stop)}
 }
 function stop(n=net){
  if(!n)return
  clearTimeout(n.timer)
  n.request?.abort()
  n.direct?.destroy(n.grace||0)
  if(n===net)net=null
  delete app.dataset.lanPending
  $('#netOffline')?.remove()
 }
 function schedule(n,fn,ms){
  clearTimeout(n.timer)
  n.timer=setTimeout(()=>{if(n===net&&!n.lock)fn(n)},ms)
 }
 function operation(n){
  clearTimeout(n.timer)
  n.request?.abort()
  const ctl=n.request=new AbortController()
  return {signal:ctl.signal,live:()=>n===net&&!ctl.signal.aborted}
 }
 function pending(n,yes){
  n.lock=yes
  app.toggleAttribute('data-lan-pending',yes)
  if($('#peerCancel'))$('#peerCancel').hidden=!yes||!!n.token
  if(screen==='lan')for(const el of $$('#peerRelay,#peerCode,[data-act=netMode],[data-act=netStarter],#netAddress,#netNick,#netCode,#netDeck,[data-act=netCreate],[data-act=netConnect],[data-act=netJoin],[data-act=netWatch],[data-act=netEnter],[data-act=netCancel]',app)){
   el.disabled=yes
  }
  if(game?.online)game.busy=yes
 }
 function chooseDeck(n){
  const d=getD(n.uid)||current()
  if(d&&!validate(d)){n.uid=d.uid;return d}
  return null
 }
 function illustrationOfHQ(fi){
  return `<img class="lanMap" src="${Skins.hqArt(fi)||districtMap(fi)}" alt=""><img class="lanSeal" src="${stampArt(fi)}" alt="">`
 }
 function previewDeck(n){
  const d=chooseDeck(n),target=$('#lanPreview')
  if(!target)return
  if(!d){
   target.innerHTML=`<div class="lanBlank">${ico('cards',32)}<strong>还没有出战卡组</strong><span>可以快速组一套 50 张的卡组，也可直接观战。</span><div class="row">${btn('去构筑','netDecks','','plus','sm')}${btn('快速组牌','netStarter','','spark','sm primary')}</div></div>`
   return
  }
  const fi=d.fs[0]
  target.innerHTML=`<div class="lanFort" style="--light:${lightFi(fi)}">${illustrationOfHQ(fi)}<div><strong>${esc(registry[fi][1])}</strong><span>${ico('heart',15)} 20</span></div></div>${composition(d,false)}`
 }
 function connectStatus(n,label,mode='',retryOp=''){
  const status=$('#netStatus')
  if(!status)return
  const changed=status.className!=='lanStatus '+mode
  status.className='lanStatus '+mode
  status.textContent=label
  const options=$('#peerRecover')
  if(!options)return
  options.hidden=!retryOp
  if(retryOp){
   const retry=$('[data-act=netTryAgain]',options)
   retry.dataset.val=retryOp
   retry.textContent=retryOp==='create'?'重新开房':retryOp==='watch'?'重试观战':'重试加入'
  }
  if(changed&&mode&&!dialog.open)status.parentElement.scrollIntoView({block:'nearest'})
 }
 function drawList(n){
  const list=$('#netList')
  if(!list)return
  const allRooms=n.rooms,rows=allRooms.filter(r=>(r.phase==='waiting')===!n.watch)
  const slots=allRooms.filter(r=>r.phase==='waiting').length
  $('#netAvailable').textContent=slots
  $('#netPlaying').textContent=allRooms.length-slots
  for(const el of $$('[data-act=netTab]'))el.setAttribute('aria-pressed',String(n.watch===!!+el.dataset.val))
  const code=$('#netCode').value.trim(),match=allRooms.find(r=>r.code===code)
  const watch=match?match.phase!=='waiting':n.watch
  $('#netEnter').textContent=watch?'观战':'加入'
  if(!n.connected){
   list.innerHTML=`<div class="lanBlank lanIntro">${ico('net',32)}<h3>连接对战服务器</h3><p>粘贴好友的完整邀请链接，或输入服务器地址。<br>如果你拿到的是 PM 邀请码，请切换到「异地直连」。</p><button class="textbtn" data-act="netGuide">查看开房步骤</button></div>`
   return
  }
  if(n.private&&!allRooms.length){
   list.innerHTML=`<div class="lanBlank">${ico('shield',32)}<h3>仅限邀请</h3><p>${n.inviteKey?'邀请已失效或房间已关闭。请向好友索取新链接。':'创建房间，或使用含房间密钥的完整邀请链接。'}</p></div>`
   return
  }
  if(!rows.length){
   list.innerHTML=`<div class="lanBlank">${ico(n.watch?'eye':'cross',32)}<h3>${n.watch?'暂无进行中的对局':'暂无开放房间'}</h3><p>${n.watch?'对战开始后，可在这里进入观战席。':'选择出战卡组，创建第一个房间。'}</p></div>`
   return
  }
  list.innerHTML=rows.map(r=>{
   const names=r.names.map(x=>`<span>${esc(x)}</span>`).join('<em>VS</em>')
   return `<div class="lanMember ${code===r.code?'matched':''}"><b>${esc(r.code)}</b>
    <div class="lanNames">${names}</div>
    <small>${n.watch?(r.phase==='swap'?'正在换牌':'第 '+Math.ceil(Number(r.turn)/2)+' 轮')+'　'+ico('eye',15)+' '+Number(r.viewers):'等待对手'}</small>
    ${btn(watchFor(r)?'观战':'加入',watchFor(r)?'netWatch':'netJoin',r.code,watchFor(r)?'eye':'go','sm')}</div>`
  }).join('')
  function watchFor(r){return r.phase!=='waiting'}
 }
 // 像素夜景。电缆在两座灯塔间跨过城区。
 let night=''
 function skyline(){
  if(night)return night
  const g=pixels(432,148,104),{w,h,rand,c,rect,pt,line,ring,oval,poly,rnd,one}=g
  const grad=c.createLinearGradient(0,0,0,h)
  ;['#0b1023','#163750','#519393','#f0b879'].forEach((col,i)=>grad.addColorStop(i/3,col))
  rect(0,0,w,h,grad)
  function halo(x,y,r,color){
   const f=c.createRadialGradient(x,y,0,x,y,r)
   f.addColorStop(0,color);f.addColorStop(1,'#86f5ff00');rect(x-r,y-r,2*r,2*r,f)
  }
  for(let i=0;i<180;i++)pt(rnd(0,w),rnd(0,71),one(['#d7fff5bb','#99dfdd63','#f1bf7470']))
  for(let i=0;i<32;i++)rect(rnd(30,w),rnd(40,82),rnd(21,85),rnd(1,4),'#b6ddfb11')
  halo(297,51,56,'#b0eaff99')
  for(let y=27;y<=75;y++)for(let x=273;x<=321;x++)if((x-297)**2+(y-51)**2<=576&&(x-289)**2+(y-45)**2>576)pt(x,y,'#ffeeb1')
  ;['#2a5766','#173749','#102131'].forEach((col,i)=>{
   for(let x=-2;x<w;){
    const width=rnd(5,16)+i*4,base=rnd(68,98)+i*16+Math.max(0,30-Math.abs(x-300))/2
    rect(x,base,width,h,col)
    if(rand()<.56){rect(x+2,base-4,width-4,5,col);rect(x+5,base-11,1,8,col)}
    for(let y=base+3;y<146;y+=4)for(let j=2;j<width-1;j+=3)if(rand()<.4)rect(x+j,y,1,2,one(['#bdebe085','#e7c99799','#ffbb6e','#63e4ec99']))
    x+=width+1
   }
  })
  for(let x=0;x<w;x++){
   const y=57+39*Math.sin(Math.PI*(x-218)/153)
   rect(x,y,1,2,'#0b1624')
   pt(x,y+3,'#263746')
   if(x%10===1&&x>=218&&x<371){rect(x,y,1,118-y,'#0b1924');pt(x,y+1,'#ffda8b')}
  }
  rect(0,115,w,8,'#0e1923');rect(0,115,w,1,'#897250')
  for(let x=0;x<w;x+=5)rect(x,117,3,1,one(['#fdc374','#43515c','#a47f49']))
  for(const [x,y] of [[218,55],[371,55]]){
   const dark='#0c1523',lit='#a78452'
   for(const dx of [-8,5]){
    const X=x+dx
    rect(X,y-6,4,120,dark);rect(X,y-8,1,95,lit)
    poly(dark,X-3,y-7,X+2,y-19,X+6,y-7)
    rect(X+1,y-28,1,17,dark);pt(X+1,y-28,'#ffe6a5')
   }
   for(let i=0;i<3;i++){rect(x-13,y+i*27,27,4,dark);rect(x-13,y+i*27,27,1,lit)}
   rect(x-2,y+4,5,20,'#fff19c');halo(x,y+14,25,'#ffc85c8c')
   for(let i=0;i<4;i++)line(x-10,y+37+i*12,x+10,y+48+i*12,dark,2)
   for(let i=1;i<=3;i++)ring(x,y-20,i*6,'#93e4f4a1',i*6,3.85,5.55)
  }
  for(let x=0;x<w;x+=3){const z=rnd(121,146);rect(x,z,4,h-z,'#08111b')}
  night=g.canvas.toDataURL();return night
 }
 function relayHint(n){
  return n.relay?'公共中继可见 IP 和连接时间。':'仅使用 WebRTC 连接。'
 }
 const peerPrivacy='只与信任的好友分享邀请码。直连时双方可能看到彼此的 IP 地址。'
 function lobby(n){
  game=null;desk=null
  setPage('lan')
  const d=chooseDeck(n),p2p=n.mode==='peer'
  const cancelButton=`<div id="peerCancel" hidden>${btn('取消连接','netAbort','','close','sm')}</div>`
  app.classList.toggle('p2p',p2p)
  app.innerHTML=pageHeader('联网模式','MULTIPLAYER','netHome',btn('联机指南','netGuide','','book','sm inkBtn'))+
  `<div class="netSelector"><nav class="netModes" aria-label="联机方式">
    <button ${actAttr('netMode','peer')} aria-pressed="${p2p}">${ico('net')}异地直连</button>
    <button ${actAttr('netMode','server')} aria-pressed="${!p2p}">${ico('decks')}服务器与局域网</button>
   </nav>${p2p?`<div class="peerAssist">
    <label title="直连受限时自动使用加密中继。请双方都开启此选项。"><input type="checkbox" role="switch" id="peerRelay" aria-describedby="peerRelayHint" ${n.relay?'checked':''}>自动加密中继</label>
    <small id="peerRelayHint">${relayHint(n)}</small>
   </div>`:''}</div>${p2p?'':`<div class="lanBar">
   <label for="netAddress">服务器</label>
   <input type="url" id="netAddress" placeholder="HTTPS 邀请链接或局域网地址" spellcheck="false" value="${esc(n.url.replace(/^http:\/\//,''))}" ${hosted?'readonly':''}>
   ${btn('连接','netConnect','','','sm','id="netConnect"')}
   <span id="netStatus" class="lanStatus" role="status">未连接</span></div>`}
  <div class="lanColumns">
   <aside class="lanPlayer">
    <label for="netNick">我的昵称</label>
    <input id="netNick" autocomplete="nickname" maxlength="12" value="${esc(n.nick)}" placeholder="输入昵称">
    <div class="row"><label for="netDeck">出战卡组</label><span class="spacer"></span>${d?'<button class="textbtn" data-act="netDecks">管理卡组</button>':''}</div>
    ${d?`<select id="netDeck">${db.decks.map(x=>`<option value="${esc(x.uid)}" ${x.uid===d.uid?'selected':''}>${esc(x.name)}</option>`).join('')}</select>`:''}
    <div id="lanPreview"></div>
    ${d?btn('创建房间','netCreate','','plus','primary','id="netCreate"'):''}
   </aside>
   ${p2p?`<section class="peerRooms">
    <div class="peerImage"><img src="${skyline()}" alt=""><div><span>PRIVATE MATCH</span><h2>好友对战</h2><p>一人创建房间，另一人凭邀请码入场。</p></div></div>
    <div class="peerControl">
     <div class="row"><label for="peerCode">好友邀请码</label><span class="spacer"></span><button class="textbtn" data-act="netGuide">如何连接？</button></div>
     <div class="peerFill"><input id="peerCode" placeholder="粘贴 PM 开头的邀请码" aria-label="好友邀请码" maxlength="80" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" value="${esc(n.peerInput||'')}">${btn('加入对战','netJoin','','cross','primary')}${btn('观战','netWatch','','eye','')}</div>
     <div class="peerMeta">
      <span id="netStatus" class="lanStatus" role="status">${peerPrivacy}</span>
      ${cancelButton}
      <div id="peerRecover" hidden>${btn('重试','netTryAgain','','','sm')}<button type="button" class="textbtn" data-act="netUseServer" title="服务器需要单独的邀请链接或地址">改用服务器</button></div>
     </div>
    </div></section>`:`<section class="lanRooms">
    <div class="lanPicker">
     <div class="lanTabs"><button data-act="netTab" data-val="0">可加入 <strong id="netAvailable"></strong></button><button data-act="netTab" data-val="1">可观战 <strong id="netPlaying"></strong></button></div>
     <div class="lanQuick"><input id="netCode" aria-label="房间号" inputmode="numeric" autocomplete="off" placeholder="6 位房间号" maxlength="6" value="${esc(n.codeInput)}"><button type="button" class="btn sm" data-act="netEnter" id="netEnter">加入</button></div>
    </div>
    <div id="netList"></div>
    <div class="lanCaption">${ico('eye',17)} 观众仅能查看公开战场，双方手牌和未触发的反制保密。</div>
   </section>`}
  </div>${p2p?'':cancelButton}`
  previewDeck(n)
  $('#netNick').oninput=e=>n.nick=e.target.value
  if(d)$('#netDeck').onchange=e=>{n.uid=e.target.value;previewDeck(n)}
  if(p2p){
   const el=$('#peerCode')
   el.oninput=()=>{n.peerInput=el.value;connectStatus(n,peerPrivacy)}
   el.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)enter('join')}
   $('#peerRelay').onchange=e=>{
    n.relay=db.peerRelay=e.target.checked
    $('#peerRelayHint').textContent=relayHint(n)
    save()
   }
   return
  }
  drawList(n)
  $('#netAddress').oninput=()=>{
   if(n.lock)return
   operation(n)
   n.inviteKey=null;n.firstAddress=true
   n.connected=false;n.rooms=[];drawList(n);connectStatus(n,'未连接')
   $('#netConnect').textContent='连接'
  }
  $('#netAddress').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)connect()}
  $('#netNick').oninput=e=>n.nick=e.target.value
  $('#netCode').oninput=e=>{
   n.codeInput=e.target.value=e.target.value.replace(/\D/g,'')
   drawList(n)
  }
  $('#netCode').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)actMap.netEnter()}
 }
 function rememberInputs(n){
  const d=chooseDeck(n)
  db.nick=n.nick.trim()
  if(n.mode==='server'&&!hosted)db.address=n.url
  if(d)db.current=d.uid
  save()
 }
 function scanAddress(n){
  if(n.mode==='peer')return true
  const input=$('#netAddress')
  try{
   const {url,code,key}=endpoint(input.value)
   if(n.url!==url)n.inviteKey=null
   n.url=url
   if(code){
    n.codeInput=$('#netCode').value=code
    n.inviteKey=key
    n.firstAddress=true
   }
   input.value=n.url.replace(/^http:\/\//,'')
   return true
  }catch(e){
   connectStatus(n,e.message,'bad')
   input.focus()
   return false
  }
 }
 async function listRooms(n,manual=false){
  if(!n||n.lock||n.token||screen!=='lan')return
  const {signal,live}=operation(n)
  if(manual){connectStatus(n,'连接中…','wait');$('#netConnect').textContent='连接中'}
  try{
   const reply=await request(n,{op:'list'},signal)
   if(!live())return
   if(!Array.isArray(reply.rooms))throw Error('此地址没有有效的联机服务')
   const fresh=!n.connected
   n.connected=true;n.private=!!reply.private
   if(fresh||n.firstAddress||JSON.stringify(n.rooms)!==JSON.stringify(reply.rooms)){
    n.rooms=reply.rooms
    const match=n.rooms.find(r=>r.code===n.codeInput)
    if(match&&n.firstAddress)n.watch=match.phase!=='waiting'
    else if(n.firstAddress&&n.rooms.length)n.watch=n.rooms.every(r=>r.phase!=='waiting')
    n.firstAddress=false
    drawList(n)
   }
   if(manual)rememberInputs(n)
   connectStatus(n,'已连接','ok')
   $('#netConnect').textContent='刷新'
   schedule(n,listRooms,document.hidden?6500:2600)
  }catch(e){
   if(!live())return
   const retry=n.connected&&!e.status
   n.connected=false;n.rooms=[];drawList(n)
   connectStatus(n,e.message,'bad')
   $('#netConnect').textContent='重连'
   if(retry)schedule(n,listRooms,3000)
  }
 }
 function connect(){
  const n=net
  if(n&&!n.lock&&scanAddress(n))listRooms(n,true)
 }
 function downloadServer(){
  if(typeof localServerSource!=='string')return
  const engine=$('#rules-core').textContent.trim()
  const source="'use strict'\n"+engine+'\n'+localServerSource+'\n'
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([source],{type:'application/octet-stream'}))
  link.download='联机服务.cjs'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),4000)
 }
 function guide(){
  modal('联机指南',`<section class="lanInstructions">
    <h3>两地好友 · 直接开房</h3>
    <p>双方用新版浏览器打开相同版本的 HTML。选择「异地直连」，房主选好卡组，点「创建房间」并复制邀请码。好友填入邀请码，点「加入对战」。对战开始后，其他好友可以凭同一码观战。</p>
    <p>房主保持标签页开启，避免电脑休眠。掉线时先等自动重连，必要时在原标签页刷新。房间和座位只保存在本次会话。</p>
    <h3>直连超时怎么办？</h3>
    <p>双方都开启「自动加密中继」，直连受限时，游戏会尝试通过公共服务转发加密的对局数据。房主保持房间开启，好友可用原邀请码重试。如果房主开房时关掉了该选项，请开启后重新开房，发送新邀请码。</p>
    <p class="sub">直连由 PeerJS 公共服务协商 WebRTC 连接，参与者可能看到彼此的网络地址。开启自动加密中继后，游戏会在开房或入场时连接 Metapage 或 Mosquitto 公共服务。中继可见 IP、连接时间和数据量。仅向信任的好友发码。</p>
    <h3>异地备用 · HTTPS 服务器</h3>
    <p>有服务器时，房主将下面的程序与游戏放在同一文件夹，使用自己的域名替换示例，配置 HTTPS 反向代理到本机 7860 端口并保留原 Host。</p>
    <code>node 联机服务.cjs --public-url https://game.example.org</code>
    <p>双方直接打开该站点，或在「服务器与局域网」里填写地址。创建房间后把完整邀请链接发给好友。公网房间不会公开列出，只有房号无法入场。</p>
    <h3>同一局域网</h3>
    ${typeof localServerSource==='string'?btn('保存联机服务.cjs','netDownload','','download','sm'):''}
    <p>房主安装 Node.js，将联机服务和游戏 HTML 放在同一文件夹，在该文件夹的终端运行</p>
    <code>node 联机服务.cjs</code>
    <p>保留终端窗口。房主连接本机地址，创建房间。好友打开复制的邀请链接，或填入终端显示的局域网地址。</p>
    <p class="sub">服务停止后房间会清空。浏览器按文件和网址分别保存卡组与收藏，换地址前建议先导出卡组。</p>
    </section><div class="actionline">${btn('知道了','dismiss','','check','primary')}</div>`,'ONLINE',null,'netGuide')
 }
 function inviteRow(n){
  const peer=n.mode==='peer'
  return `<div class="lanLink ${peer?'peerInvite':''}"><input id="netInvite" aria-label="${peer?'邀请码':'邀请链接'}" readonly value="${esc(n.invite)}">${btn(peer?'复制邀请码':'复制邀请','netCopy','','copy','sm primary')}</div>`
 }
 function waiting(n,data){
  setPage('lan')
  const d=chooseDeck(n),fi=d?.fs[0]??0,p2p=n.mode==='peer'
  app.innerHTML=pageHeader('等待对手','ROOM','netCancel',btn('联机指南','netGuide','','book','sm inkBtn'))+
   `<section class="lanWait ${p2p?'peerWait':''}">
    <div class="lanBanner">${illustrationOfHQ(fi)}<div><h2>${esc(data.names[0])}</h2><p>${esc(d?.name||'已选定卡组')}</p></div></div>
    <div class="lanInvite"><small>${p2p?'异地直连 · '+(n.relay?'自动中继已开启':'自动中继已关闭'):'服务器房间'}</small>
    <div class="lanDigits" id="netRoom">${esc(n.code)}</div>
    <p>${p2p?'请把下方完整邀请码发给好友。':'请将邀请链接发给好友。'}对方加入后，双方同时选择起手牌。</p>
    ${inviteRow(n)}
    <small>${p2p?'请保持此页面开启，房间由你的浏览器主持。':n.url.startsWith('https:')?'仅持完整链接的好友能进入本房间。':'多网卡时，请以终端显示的同网段地址为准。'}</small>
    <small id="peerNotice" role="status">${esc(n.directNote||'')}</small>
    <div>${btn('关闭房间','netCancel','','close','sm')}</div>
    </div>
   </section>`
  $('#netInvite').onclick=e=>e.target.select()
 }
 function share(){
  const n=net
  if(!n?.invite||n.seat<0)return toast('暂时没有可用邀请')
  modal('邀请观战',`<div class="lanInvite inDialog"><p>将${n.mode==='peer'?'邀请码':'完整链接'}分享给信任的好友。观众能看到公开战场，双方手牌和未触发的反制不会显示。</p>${inviteRow(n)}</div>`,'SPECTATE')
  $('#netInvite').onclick=e=>e.target.select()
 }
 function browsing(overrides={}){
  stop()
  const n=net={mode:hosted?'server':'peer',relay:db.peerRelay!==false,url:hosted?location.origin:db.address||localURL,nick:db.nick||'访客'+Math.floor(1000+Math.random()*9000),
   uid:current()?.uid,codeInput:'',watch:false,firstAddress:true,connected:false,rooms:[],seq:0,lock:false,...overrides}
  if(n.token){
   setPage('lan')
   const fallback=n.mode==='peer'&&n.seat===0?'正在恢复邀请…':'等待房主回应…'
   app.innerHTML=pageHeader('恢复房间','RECONNECT','netAway')+`<div class="lanBlank"><h3>正在恢复房间 ${esc(n.code)}</h3><p id="peerNotice" role="status" data-fallback="${fallback}">${fallback}</p></div>`
   pull(n)
  }else{
   lobby(n)
   if(n.mode==='server'&&(hosted||db.address||overrides.url&&overrides.url!==localURL))connect()
  }
 }
 function roomHash(){
  const val=new URLSearchParams(location.hash.slice(1)).get('room')||''
  return codeOK(val)?val:''
 }
 function online(){
  const resume=session()
  if(resume)browsing(resume)
  else browsing({codeInput:roomHash(),inviteKey:hosted?new URLSearchParams(location.hash.slice(1)).get('invite'):null})
 }
 function clearHash(){
  if(hosted&&roomHash())try{history.replaceState(null,'',location.pathname)}catch{}
 }
 function goHome(){
  if(net?.lock&&!net.lost)return
  if(net&&!net.token&&screen==='lan'){
   const name=$('#netNick')?.value
   if(name?.trim()){db.nick=name.trim();save()}
  }
  stop();game=null;home()
 }
 function reset(n,msg=''){
  if(net!==n)return
  forget();clearHash()
  browsing({url:n.url,nick:n.nick,uid:n.uid,mode:n.mode})
  if(msg)toast(msg)
 }
 function denied(n,e){
  if(e.code==='MISSING'||e.code==='TICKET'||e.code==='EDITION'){
   reset(n,e.message);return true
  }
  return false
 }
 function notice(n,message){
  if(net!==n)return
  let box=$('#netOffline')
  if(!message){box?.remove();return}
  if(!box){box=document.createElement('div');box.id='netOffline';box.setAttribute('role','status');app.append(box)}
  box.innerHTML=`<span>${esc(message)}</span>${btn('重连','netRetry','','net','sm primary')}${btn('返回大厅','netAway','','','sm')}<button class="textbtn" data-act="netForget">放弃恢复</button>`
 }
 function disconnected(n){
  if(net!==n)return
  n.lost=true
  if(game?.online)game.busy=true
  notice(n,n.unconfirmed?'连接中断，重连后将向房主核对刚才的行动。':'与房主的连接中断，正在自动重连。')
  schedule(n,pull,n.unconfirmed?700:2500)
 }
 function stateRequest(n,op,other={}){
  const state=game?.online?game.state:null
  return {op,code:n.code,token:n.token,seq:n.seq,version:state?.version,from:state?.log.length||0,...other}
 }
 function holdSeat(n,g,next){
  // 长时间暂停时向房主报到，避免观战席过期。保活不推进已播放的记录位置。
  async function ping(){
   if(game!==g||!g.presenting)return
   const {signal,live}=operation(n)
   try{await request(n,stateRequest(n,'state',{version:next.version,from:next.log.length}),signal)}
   catch{} // 连接状态与完整增量在播放结束后统一处理。
   if(live()&&game===g&&g.presenting)schedule(n,ping,45000)
  }
  schedule(n,ping,45000)
 }
 function apply(n,data){
  if(n!==net)return
  if(data.code!==n.code||data.seat!==n.seat||!Array.isArray(data.names))throw Error('房间数据不一致')
  const s=data.state,from=data.from??0
  const old=game?.online?game.state.log:[]
  if(s){
   if(!Array.isArray(s.p)||s.p.length!==2||s.p.some(p=>!Array.isArray(p.back))||!Array.isArray(s.log))throw Error('战场数据错误')
   if(!Number.isInteger(from)||from<0||from>old.length||from+s.log.length<old.length)throw Error('战斗记录不连续')
  }
  n.synced=true
  if(data.invite)n.invite=data.invite
  const wasLost=n.lost
  pending(n,false);notice(n,'');n.lost=false
  n.seq=data.seq
  if(wasLost)toast('连接已恢复，战场已同步')
  if(data.phase==='waiting'){
   if(!$('#netInvite'))waiting(n,data)
  }else if(s){
   const history=n.seat<0?[]:data.history||[]
   if(!game?.online){
    // 入席和刷新直接还原当前战场，先前的公开记录只供查阅。
    enterBattle({online:true,state:s,room:n.code,seat:n.seat,names:data.names,deck:n.uid,history})
   }else{
    // 只播放尚未看过的公开事件。本人预付和取消反制仅更新手牌与私人记录。
    const g=game,events=s.log.slice(old.length-from)
    s.log=old.concat(events)
    g.choice=null;drag=null
    if(s.phase!=='swap'||s.p[seats()].ready)g.swaps=[]
    g.names=data.names;g.history=history
    if(events.length&&(g.state.phase!=='swap'||events.some(e=>['deploy','move','strike','order','counter'].includes(e.kind)))){
     // 播放中暂缓轮询。下一次请求从结算完成的视图开始，按顺序补齐其间的新行动。
     playResolution(events,s,()=>{
      if(net===n&&game===g)afterSync(n,data,true)
     })
     if(net===n&&game===g&&g.presenting)holdSeat(n,g,s)
     return
    }
    g.state=s
    syncBoard(events)
   }
  }else if(game?.online&&wasLost)syncBoard()
  afterSync(n,data)
 }
 function afterSync(n,data,catchUp=false){
  if(data.phase==='over')return
  if(game?.online){
   const title=$('.battlehead .deskTitle small,.battlehead .context')
   const away=data.connected?.some((ok,i)=>!ok&&i!==n.seat)
   const text=(n.seat===-1?'观战 ':'房间 ')+n.code+(away?' · 等待重连':n.seat!==-1&&data.viewers?' · 观战 '+Number(data.viewers):'')
   if(title&&title.textContent!==text)title.textContent=text
   if(away!==n.away){
    if(away)toast('玩家暂时离线，保留座位等待重连')
    else if(n.away)toast('玩家已重连')
    n.away=away
   }
  }
  schedule(n,pull,catchUp?0:document.hidden?3500:data.phase==='waiting'?950:700)
 }
 // 房主刷新时，操作可能尚未送达，也可能只是回执遗失。先核对座位序号和战场版本。
 // 仅补送同一份原始请求。房主在执行前也检查两者，旧请求不会跨回合生效。
 async function reconcile(n,state,signal){
  const job=n.unconfirmed
  if(!job||state.code!==n.code||state.seat!==n.seat)return state
  const q=job.request
  if(state.seq!==q.seq){n.unconfirmed=null;return state}
  const version=state.state?.version??game?.state?.version
  const swapping=q.move.kind==='swap'&&state.phase==='swap'
  if(state.phase==='over'||version!==q.version&&!swapping||Date.now()>job.expires||job.tries>=2){
   n.unconfirmed=null;n.syncNote='连接已恢复，上一操作未生效，请核对战场。'
   return state
  }
  job.tries++
  try{
   const reply=await request(n,q,signal,9000)
   if(!signal.aborted)n.unconfirmed=null
   return reply
  }catch(e){
   if(!e.status||signal.aborted||e.status!==409)throw e
   // 旧连接上较晚到达的请求可能刚好抢先完成。只取最新视图，不根据错误再次提交。
   const latest=await request(n,stateRequest(n,'state'),signal)
   if(!signal.aborted){
    n.unconfirmed=null
    if(latest.seq===q.seq)n.syncNote='战场已经变化，请重新选择行动。'
   }
   return latest
  }
 }
 async function pull(n){
  if(!n?.token||n!==net||n.lock||game?.online&&(game.presenting||game.state.phase==='over'))return
  const {signal,live}=operation(n)
  try{
   let response=await request(n,stateRequest(n,'state'),signal,n.lost?12000:undefined)
   if(!live())return
   if(n.unconfirmed)response=await reconcile(n,response,signal)
   if(live()){
    apply(n,response)
    if(n.syncNote){toast(n.syncNote);n.syncNote=''}
   }
  }catch(e){
   if(!live()||denied(n,e))return
   disconnected(n)
  }
 }
 async function enter(op,code){
  const n=net
  if(!n||n.lock||n.token||screen!=='lan'||!scanAddress(n))return
  const p2p=n.mode==='peer',typed=p2p?DirectTable.parse($('#peerCode').value):''
  if(p2p&&op!=='create'&&!typed){connectStatus(n,'请粘贴完整的 PM 邀请码。HTTPS 邀请链接请在服务器页使用。','bad');$('#peerCode').focus();return}
  if(!p2p&&op!=='create'&&!codeOK(code)){toast('请输入 6 位房间号');$('#netCode').focus();return}
  const d=chooseDeck(n)
  n.nick=$('#netNick').value.trim()
  if(op!=='watch'){
   if(!d){toast('先选择一套 50 张的出战卡组');return}
   if(!n.nick){$('#netNick').focus();toast('请输入昵称');return}
  }
  rememberInputs(n)
  const {live,signal}=operation(n)
  // 快捷键与重试按钮复用同一入座凭据，避免丢失首个回执时重复入座。
  const attempt=op+'|'+(p2p?typed:code)+'|'+n.uid+'|'+n.nick
  if(!n.retry||n.retry.attempt!==attempt)n.retry={attempt,ticket:randomTicket()}
  const payload={op,code,ticket:n.retry.ticket}
  if(op!=='watch'){payload.nick=n.nick;payload.deck={fs:d.fs,ids:d.ids}}
  pending(n,true)
  n.joining=op==='create'?'正在创建房间…':op==='join'?'正在加入对战…':'正在进入观战席…'
  connectStatus(n,n.joining,'wait')
  try{
   if(p2p){
    n.friendCode=op==='create'?DirectTable.generate():typed
    openDirect(n,op==='create',false)
   }
   let data
   try{data=await request(n,payload,signal)}
   catch(err){
    if(p2p||err.status||!live())throw err
    data=await request(n,payload,signal,4000)
   }
   if(!live())return
   if(!codeOK(data.code)||!/^[a-f0-9]{48}$/.test(data.token)||![-1,0,1].includes(data.seat))throw Error('房间数据错误')
   n.code=data.code;n.token=data.token;n.seat=data.seat
   n.invite=data.invite||n.friendCode;remember(n);clearHash()
   apply(n,data)
  }catch(e){
   if(!live())return
   pending(n,false)
   if(n.token){disconnected(n);return}
   if(p2p){n.direct?.destroy();n.direct=null}
   if(!e.status||e.code==='EDITION'){n.connected=false;n.rooms=[];drawList(n)}
   connectStatus(n,e.message,'bad',p2p&&(e.code==='DIRECT'||!e.status||e.status===408||e.status>=500)?op:'')
   if(e.code==='TAKEN'){n.watch=true;n.codeInput=code}
   if(n.connected)schedule(n,listRooms,1400)
  }
 }
 async function move(a){
  const n=net,g=game
  if(!n?.token||!g?.online||n.lock||g.busy||g.presenting||n.seat<0)return
  const {live,signal}=operation(n)
  const command=stateRequest(n,'move',{move:a})
  pending(n,true)
  try{
   const data=await request(n,command,signal)
   if(!live()||game!==g)return
   if(a.kind==='arm'||a.kind==='cancel')fx(a.kind==='arm'?'add':'tap')
   apply(n,data)
  }catch(e){
   if(!live()||game!==g)return
   pending(n,false)
   if(denied(n,e))return
   if(e.status){
    toast(e.message)
    syncBoard()
    pull(n)
   }else{
    n.unconfirmed={request:command,expires:Date.now()+35000,tries:0}
    disconnected(n)
   }
  }
 }
 async function cancel(){
  const n=net
  if(!n?.token||n.lock||game?.online)return
  const {live,signal}=operation(n)
  pending(n,true)
  try{
   await request(n,stateRequest(n,'leave'),signal)
   if(live())reset(n,'房间已关闭')
  }catch(e){
   if(!live())return
   pending(n,false)
   if(denied(n,e))return
   if(e.code==='PLAYING')pull(n)
   else disconnected(n)
  }
 }
 function back(g){
  const n=net
  if(!n?.token||n.code!==g.room)return goHome()
  // 已结束的对局和观战可立刻返回，无需等待网络响应。
  if(n.mode==='peer')n.grace=n.seat===0?18000:2000
  request(n,{op:'leave',code:n.code,token:n.token},null,2500).catch(()=>{})
  reset(n)
 }
 function tab(v){
  if(!net||net.lock)return
  net.watch=!!+v;net.firstAddress=false
  drawList(net)
 }
 async function copy(){
  const el=$('#netInvite')
  if(!el)return
  const message=net?.mode==='peer'?'邀请码已复制':'邀请链接已复制'
  try{await navigator.clipboard.writeText(el.value);toast(message)}
  catch{
   el.focus();el.select()
   let copied=false
   try{copied=document.execCommand('copy')}catch{}
   toast(copied?message:'已选中，请手动复制')
  }
 }
 Object.assign(actMap,{
  online,netGuide:guide,netDownload:downloadServer,netConnect:connect,netHome:goHome,netAway:goHome,
  netShare:share,
  netMode(mode){
   const n=net
   if(!n||n.lock||n.token||mode===n.mode)return
   browsing({mode,nick:n.nick,uid:n.uid,peerInput:n.peerInput,codeInput:n.codeInput,inviteKey:n.inviteKey,url:n.url})
  },
  netTryAgain(op){
   if(net?.mode==='peer'&&['create','join','watch'].includes(op))enter(op)
  },
  netUseServer(){
   if(net?.mode!=='peer'||net.lock||net.token)return
   actMap.netMode('server')
   const input=$('#netAddress')
   if(input&&!input.readOnly){input.focus();input.select()}
  },
  netAbort(){
   const n=net
   if(!n||!n.lock||n.token)return
   n.request?.abort();n.direct?.destroy();n.direct=null;pending(n,false);connectStatus(n,'已取消连接')
  },
  netStarter(){
   const n=net
   if(!n||n.lock||n.token||db.decks.length)return
   const d=starterDeck()
   if(!d)return
   n.uid=d.uid
   if(n.mode==='server'&&$('#netAddress')?.value)scanAddress(n)
   lobby(n);if(n.connected)connect()
  },
  netDecks(){if(net?.lock)return;stop();actMap.decks()},
  netTab:tab,netCopy:copy,netCancel:cancel,
  netRetry(){if(net?.token)pull(net);else connect()},
  netForget(){
   const n=net
   agree('放弃当前座位','此标签页将无法继续原对局。确定放弃恢复吗？',()=>reset(n),'放弃恢复')
  },
  async netEnter(){
   const n=net
   if(!n||n.lock||n.token||!scanAddress(n))return
   const code=$('#netCode').value.trim()
   if(!codeOK(code)){toast('请输入 6 位房间号');$('#netCode').focus();return}
   if(!n.connected)await listRooms(n,true)
   if(n!==net||!n.connected||n.lock||n.token||code!==n.codeInput)return
   const r=n.rooms.find(r=>r.code===code)
   enter((r?r.phase!=='waiting':n.watch)?'watch':'join',code)
  },
  netCreate:()=>enter('create'),netJoin:code=>enter('join',code),netWatch:code=>enter('watch',code)
 })
 function refresh(){
  if(!net||net.lock)return
  if(net.token)pull(net)
  else if(net.connected)listRooms(net)
 }
 window.addEventListener('online',refresh)
 window.addEventListener('pageshow',e=>{if(e.persisted)refresh()})
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
 setTimeout(()=>{if(screen==='home'&&(session()||hosted&&roomHash()))online()},0)
 return {move,back}
})()
function netMove(a){return lanMatch.move(a)}
function backLobby(g){return lanMatch.back(g)}
