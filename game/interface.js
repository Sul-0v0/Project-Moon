const $=(q,base=document)=>base.querySelector(q),$$=(q,base=document)=>[...base.querySelectorAll(q)]
const app=$('#app'),dialog=$('#dialog'),toastEl=$('#toast'),KEY='ProjectMoon.cards.v11'
const esc=s=>String(s??'').replace(/[&<>"']/g,t=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[t]))
const num=v=>String(v).padStart(2,'0')
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
const icons={
 back:'M20 12H4m7-7-7 7 7 7',go:'M3 12h18m-8-8 8 8-8 8',down:'M5 9l7 7 7-7',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',
 close:'M5 5l14 14M19 5 5 19',plus:'M4 12h16M12 4v16',minus:'M4 12h16',check:'M4 12l5 5L20 6',
 audio:'M3 9h4l5-4v14l-5-4H3zM16 8q3 4 0 8M19 4q6 8 0 16',mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6M22 9l-6 6',
 expand:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
 settings:'M4 5h16M4 12h16M4 19h16M9 2v6M15 9v6M7 16v6',
 decks:'M3 5l5-2 5 16-5 2zM10 4l4-1 4 16-3 1M17 3h4v16h-1',
 cards:'M5 17H3V3h12v2M9 21H7V7h14v14H9m5-11 3 4-3 4-3-4z',
 log:'M6 4h12v17H6zM9 2h6v4H9zM9 10h6M9 14h6M9 18h3',
 flag:'M5 22V3m0 1h9l1 2h6l-2 4 2 4h-7l-1-2H5',
 cross:'M4 20 20 4v4L7 21m-4-5 5 5M4 4l6 6m4 4 6 6m-4 1 5-5M4 4v4l4 4',
 book:'M2 5q5-2 10 1 5-3 10-1v14q-5-2-10 1-5-3-10-1zm10 1v14M5 9l4 1m6 0 4-1',
 save:'M4 4h13l3 3v13H4zM8 4v6h8V4M8 20v-6h8v6',
 edit:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',trash:'M3 6h18m-16 0 2 15h10l2-15M8 6V3h8v3m-6 4v7m4-7v7',
 copy:'M8 7h13v14H8zM5 17H3V3h13v2',search:'M17 17l5 5M11 3a8 8 0 1 1-.01 16A8 8 0 0 1 11 3',
 eye:'M1 12q11-16 22 0-11 16-22 0zM12 8a4 4 0 1 0 .01 8A4 4 0 0 0 12 8',
 spark:'M12 2l2 8 8 2-8 2-2 8-2-8-8-2 8-2zM19 2v5m-2-3h5',target:'M12 1v5m0 12v5M1 12h5m12 0h5M12 3a9 9 0 1 0 .1 18A9 9 0 0 0 12 3m-3 9h6m-3-3v6',
 info:'M12 2a10 10 0 1 0 .01 20A10 10 0 0 0 12 2M12 11v6m0-11v2',
 upload:'M3 15v6h18v-6M12 3v14m-6-8 6-6 6 6',download:'M3 15v6h18v-6M12 3v14m-6-6 6 6 6-6',
 net:'M3 17q9-11 18 0M1 10q11-12 22 0m-16 9q5-6 10 0m-5 1v2',
 shield:'M12 2 21 6v4q0 8-9 12-9-4-9-12V6zM12 5v14',
 heart:'M12 21C-8 9 5-2 12 6 19-2 32 9 12 21Z',sword:'M4 20l5-5m-4-3 7 7m-5-5 9-10 5-1-1 5-10 9',
 cost:'M13 2l-9 12h7l-1 8 10-13h-8z',action:'M4 8l5 4-5 4M11 6l8 6-8 6',
 star:'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z'
}
const ico=(k,size=19)=>`<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true"><path d="${icons[k]||icons.spark}"/></svg>`
const actAttr=(act,code='')=>`data-act="${esc(act)}" data-val="${esc(code)}"`
function btn(text,act,code='',icon='',style='',attrs=''){
 return `<button type="button" class="btn ${style}" ${actAttr(act,code)} ${attrs}>${icon?ico(icon,17):''}${text}</button>`
}
function glyph(icon,act,title,code='',cls=''){return `<button type="button" class="glyph ${cls}" title="${esc(title)}" aria-label="${esc(title)}" ${actAttr(act,code)}>${ico(icon)}</button>`}
const crest=`<svg class="crest" viewBox="0 0 90 78" stroke-width="1.4" aria-hidden="true"><g stroke="currentColor"><path d="M45 3l5 18 16-9-8 17 21-3-16 13 24 1-17 9M45 3l-5 18-16-9 8 17-21-3 16 13-24 1 17 9"/><circle cx="45" cy="37" r="22" fill="#1c1610"/><circle cx="45" cy="37" r="19"/><path d="M45 9v54M18 37h54M32 24l26 26m-26 0 26-26" opacity=".6"/><path fill="#e5b965" d="M45 15l5 17 12 5-12 4-5 15-5-15-12-4 12-5z"/><path fill="#241a12" d="M45 25l4 12-4 10-4-10z"/><path fill="#14110d" d="M6 42q22 2 39 16 17-14 39-16l-8 18q-18 1-31 10-13-9-31-10z"/><path d="M10 48q18 2 35 14 17-12 35-14M13 53q16 2 32 13 16-11 32-13M18 64q17 2 27 10 10-8 27-10"/><path fill="currentColor" d="M45 50l5 10-5 13-5-13z"/></g></svg>`
const divider='<div class="gilt"><b></b><b></b><b></b></div>'
const battleSpeedChoices=[[0.65,'慢放 0.65×'],[1,'标准 1×'],[1.6,'加速 1.6×'],[2.5,'快速 2.5×'],[0,'即时']]
// 即时模式直接跳过演出，只在设置中提供。
const playbackRates=battleSpeedChoices.map(([rate])=>rate).filter(rate=>rate>0)
let db={coins:0,bgmVolume:36,decks:[],current:'',volume:38,last:38,light:false,speed:1,nick:'',address:''},canStore=true
try{const x=JSON.parse(localStorage.getItem(KEY)||'{}');if(x&&typeof x==='object'&&Array.isArray(x.decks)){Object.assign(db,x);db.decks=db.decks.filter(d=>!validate(d)&&typeof d.name==='string')}}catch{canStore=false}
if(!battleSpeedChoices.some(([speed])=>speed===db.speed))db.speed=1
function save(){
 try{localStorage.setItem(KEY,JSON.stringify(db));return true}catch{canStore=false;toast('无法写入浏览器存储，请先导出卡组');return false}
}
if(!Number.isSafeInteger(db.coins)||db.coins<0)db.coins=0
// 新浏览器可以就地生成第一套合法卡组，避免在进入房间时丢失邀请码。
function starterDeck(){
 const {fs,ids,style,way}=build(),d={uid:uid(),fs,ids,style,name:factions[fs[0]].name+' · '+way}
 if(validate(d)){toast('生成失败，请重试');return null}
 db.decks.unshift(d);db.current=d.uid;save();fx('add')
 return d
}
function current(){return db.decks.find(d=>d.uid===db.current)||db.decks[0]}
const uid=()=>Math.random().toString(36).slice(2)+Date.now().toString(36)
let screen='home',actMap={},hallArt,dlgClose=null,toastTimer,desk,game=null
function toast(text){
 toastEl.textContent=text;toastEl.classList.add('show');clearTimeout(toastTimer)
 toastTimer=setTimeout(()=>toastEl.classList.remove('show'),2600)
}
function setPage(key){
 if(screen==='battle')for(const el of $$('body > .floatHit.deltas'))el.remove()
 screen=key;document.body.dataset.screen=key;app.className=key
 Music.screen(key)
 document.documentElement.scrollTop=0;dismiss()
}
function dismiss(){
 if(dialog.open){dialog.close();let fn=dlgClose;dlgClose=null;if(fn)fn()}
 if(!dialog.open)document.body.classList.remove('modal')
}
function modal(title,body,tag='',cb=null,cls=''){
 dlgClose=cb;dialog.className=cls
 dialog.innerHTML=`<div class="dhead row"><h2>${title}</h2><span class="mono">${tag}</span><span class="spacer"></span>${glyph('close','dismiss','关闭')}</div><div class="dbody">${body}</div>`
 document.body.classList.add('modal')
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
function agree(title,msg,go,text='确定'){
 modal(title,`<p class="asktext">${msg}</p><div class="actionline">${btn('取消','dismiss')}${btn(text,'agree','','check','primary')}</div>`,'','', 'small')
 actMap.agree=()=>{dismiss();go()}
}
function toolsMenu(){return `<div class="tools">${glyph(db.volume?'audio':'mute','audio',db.volume?'静音':'取消静音')}${glyph('expand','expand','切换全屏')}${glyph('settings','settings','设置')}</div>`}
function pageHeader(title,tag,back='home',extra=''){
 return `<header class="head">${glyph('back',back,'返回')}<h2>${title}</h2><span class="context">${tag}</span><span class="spacer"></span>${extra}${glyph('settings','settings','设置')}</header>`
}
function home(){
 setPage('home');game=null
 const deck=current()
 if(!hallArt)hallArt={build:bookArt('decks'),rules:bookArt('rules'),duel:drawDuel(),online:linkArt()}
 const tile=(id,n,act,name,sub)=>`<button type="button" class="tile tile-${id}" ${actAttr(act)}><span class="artbox"><img src="${hallArt[id]}" alt="" draggable="false"></span><span class="code">${n}</span><span class="caption"><strong>${name}</strong><small>${sub}</small>${ico('go')}</span></button>`
 app.innerHTML=`<header class="mast">${crest}<div class="masttitle"><div class="kicker">PROJECT MOON　 /　 FAN CARD GAME</div><h1>月亮计划 <i>·</i> 卡牌对战</h1></div><button class="chosen-deck" ${actAttr('decks')}>${ico('decks',29)}<span><small>当前卡组</small><b>${esc(deck?.name||'尚未选择')}</b></span>${ico('right',15)}</button>${toolsMenu()}</header>${divider}
 <section class="home">
 ${tile('build','01','decks','卡牌构筑','管理卡组，编排出战阵容')}
 ${tile('rules','02','rules','规则说明','战场、兵种与关键词')}
 ${tile('duel','03','duel','AI 对决','战役模式 · 自由对决')}
 ${tile('online','04','online','联网模式','异地对战 · 观战')}
 </section>${divider}
 <footer class="foot row">${Vault.door()}<button ${actAttr('album')}>${ico('book',19)} 卡牌收录册<span class="mono">${all.length+WarCards.extra.length}</span></button><button ${actAttr('sources')}>资料出处</button><span class="spacer"></span><span>非官方同人作品</span><i></i><b class="mono">DEMO　2.0</b></footer>`
}
function embers(){
 const canvas=$('.embers'),c=canvas.getContext('2d'),list=Array.from({length:58},()=>[Math.random()*512,Math.random()*288,Math.random()*50,Math.random()*.18+.09])
 let last=0
 function frame(t){
  requestAnimationFrame(frame)
  if(t-last<54)return;last=t
  c.clearRect(0,0,512,288)
  if(db.light||screen!=='home'||dialog.open||document.hidden)return
  for(const m of list){
   m[1]-=m[3];if(m[1]<0)m[1]=288
   c.fillStyle='rgba(255,197,94,'+(.39+.36*Math.sin(t/1000+m[2]))+')'
   c.fillRect(Math.floor(m[0]+7*Math.sin(m[2]+t/3700)),Math.floor(m[1]),1,1)
  }
 }
 requestAnimationFrame(frame)
}
