let ctxAudio,volumeOut,actionMix
// UI 与战斗共用已有音效。分轨只调音高、声像和层次，方便在暂停或跳过时衰减余响。
function quietAction(){
 if(!ctxAudio||!actionMix)return
 const bus=actionMix
 actionMix=null
 bus.gain.setTargetAtTime(0,ctxAudio.currentTime,.008)
 setTimeout(()=>bus.disconnect(),90)
}
function fx(name='tap',level=1,pitch=1,pan=0,combat=false){
 if(!db.volume||document.hidden)return
 try{
  if(!ctxAudio){ctxAudio=new (window.AudioContext||window.webkitAudioContext)();volumeOut=ctxAudio.createGain();volumeOut.connect(ctxAudio.destination)}
  if(ctxAudio.state==='suspended')ctxAudio.resume().catch(()=>{})
  volumeOut.gain.value=db.volume*.0019
  const t=ctxAudio.currentTime
  let out=volumeOut
  if(combat){
   if(!actionMix){actionMix=ctxAudio.createGain();actionMix.connect(volumeOut)}
   out=actionMix
   if(pan&&ctxAudio.createStereoPanner){
    const panner=ctxAudio.createStereoPanner()
    panner.pan.value=clamp(pan,-.65,.65);panner.connect(out);out=panner
   }
  }
  function tone(freq,end,len,gain,offset=0,wave='sine'){
   const osc=ctxAudio.createOscillator(),v=ctxAudio.createGain()
   osc.type=wave;osc.frequency.setValueAtTime(freq*pitch,t+offset);osc.frequency.exponentialRampToValueAtTime(end*pitch,t+len+offset)
   v.gain.setValueAtTime(.01,t+offset);v.gain.exponentialRampToValueAtTime(gain*level,t+offset+.006);v.gain.exponentialRampToValueAtTime(.0001,t+offset+len)
   osc.connect(v).connect(out);osc.start(t+offset);osc.stop(t+offset+len+.02)
  }
  function noise(len,vol,freq){
   let b=ctxAudio.createBuffer(1,Math.ceil(ctxAudio.sampleRate*len),ctxAudio.sampleRate),d=b.getChannelData(0)
   for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*vol*level*(1-i/d.length)**3
   let n=ctxAudio.createBufferSource(),f=ctxAudio.createBiquadFilter();n.buffer=b;n.playbackRate.value=pitch;f.type='lowpass';f.frequency.value=freq*pitch;n.connect(f).connect(out);n.start(t)
  }
  switch(name){
   case 'leaf':noise(.27,.91,4650);tone(152,394,.14,.18,.013,'triangle');break
   case 'paper':noise(.104,.8,1900);tone(245,117,.11,.28,.008);break
   case 'slash':noise(.29,1.3,7100);tone(2670,338,.2,.21,.02);tone(213,84,.15,.46,.09);break
   case 'tick':tone(2000,1090,.084,.34);tone(1270,846,.16,.28,.085);noise(.15,.69,3100);break
   case 'glass':tone(1160,1148,.66,.29);tone(3070,2867,.44,.17,.037);noise(.18,.55,8700);break
   case 'pulse':tone(370,785,.35,.26);tone(904,1512,.46,.18,.085);noise(.53,.21,2400);break
   case 'chain':noise(.195,1,6600);tone(650,534,.3,.43,0,'triangle');tone(1590,870,.34,.29,.08);break
   case 'fire':noise(.63,1.54,1320);tone(74,182,.26,.55,.03);tone(314,45,.46,.3,.08);break
   case 'guard':tone(142,97,.34,.78);tone(1340,1250,.43,.28,.01);noise(.17,1,1500);break
   case 'shot':noise(.185,1.85,7600);tone(149,42,.18,1.05);tone(2350,620,.12,.19,.075);break
   case 'shock':noise(.37,1.1,6300);tone(356,54,.24,.47,0,'sawtooth');tone(154,41,.33,.66,.055);break
   case 'gash':noise(.28,1.09,1680);tone(374,80,.17,.63,.019,'triangle');tone(97,49,.29,.6,.072);break
   case 'wind':noise(.62,1.26,2820);tone(527,1324,.31,.18);tone(227,490,.27,.16,.075);break
   case 'warp':tone(1020,115,.51,.26,.01,'triangle');tone(69,315,.26,.41);noise(.48,.63,2200);break
   case 'seal':noise(.25,1.4,1760);tone(195,49,.45,.99);tone(2570,1720,.58,.16,.05);break
   case 'strike':case 'hurt':noise(.26,1.85,2400);tone(157,37,.28,1.6);tone(1000,410,.09,.36);break
   case 'counter':noise(.3,.62,3000);tone(1370,610,.56,.58);tone(850,2260,.39,.35,.03);break
   case 'deploy':case 'drop':noise(.15,.73,850);tone(270,73,.18,1.1);break
   case 'turn':tone(920,647,.63,.62);tone(1725,1141,.59,.23);break
   case 'win':tone(340,680,.75,.95);tone(1430,1393,1.1,.27,.09);break
   case 'lose':tone(170,43,1,1);noise(.61,.89,1200);break
   case 'add':tone(620,940,.12,.4);noise(.09,.5,2200);break
   case 'move':noise(.36,1.1,3300);tone(224,480,.18,.22);break
   default:tone(565,234,.081,.31);noise(.053,.42,4100)
  }
 }catch{}
}
function settings(){
 modal('设置',`${Skins.chooser()}<label class="switchline">主音量 <input id="volume" aria-label="主音量" type="range" min="0" max="100" value="${db.volume}"><b id="vol">${db.volume}%</b></label>
 ${Music.settings()}
 <label class="switchline">战斗播放速度<select id="battleSpeed" aria-label="战斗播放速度">${battleSpeedChoices.map(([speed,label])=>`<option value="${speed}"${db.speed===speed?' selected':''}>${label}</option>`).join('')}</select></label>
 <label class="switchline">减少动画<input type="checkbox" id="reduce" ${db.light?'checked':''}></label>
 <div class="switchline">显示模式 ${btn('切换全屏','expand','','expand','sm')}</div>
 <p class="asktext sub">卡组、金币和收藏保存在当前浏览器。使用同一份文件和浏览器可保留进度。</p>
 ${!canStore?'<p class="red">当前浏览器拒绝本地存储。</p>':''}
 <div class="actionline">${btn('完成','dismiss','','check','primary')}</div>`,'OPTIONS',Music.stopPreview,'small pmSettings')
 Music.bindSettings()
 $('#volume').oninput=e=>{db.volume=+e.target.value;$('#vol').textContent=db.volume+'%';if(db.volume)db.last=db.volume;save();updateAudio()}
 $('#volume').onchange=()=>fx('turn')
 $('#battleSpeed').onchange=e=>changePlaySpeed(Number(e.target.value))
 $('#reduce').onchange=e=>{db.light=e.target.checked;document.body.classList.toggle('light',db.light);save()}
}
function updateAudio(){Music.sync();if(volumeOut)volumeOut.gain.value=db.volume*.0019;$$('[data-act=audio]').forEach(el=>{el.innerHTML=ico(db.volume?'audio':'mute');el.title=el.ariaLabel=db.volume?'静音':'取消静音'})}
function rules(v='0'){
 const tab=Number(v)
 const def=obj=>'<div class="rgrid">'+Object.entries(obj).map(([k,v])=>`<div class="rdef"><b>${statusArt.guide(k)}${k}</b>${v}</div>`).join('')+'</div>'
 const body=[
 `<h3>准备出战</h3><p>第一次游玩可以在「AI 对决」快速组牌。自行构筑时，先选主阵营和两个不同的联盟，自己挑牌或按流派智能补全，组满 50 张再保存。</p>
 <h3>战役和收藏</h3><p>「AI 对决」里可选择自由对决或战役模式。战役从下向上选择路线，旅途中使用眼购买物资。沿途获得的牌可在战斗外换入，落败、撤离或通关时按表现结算金币和通行证经验。战斗中点旗帜可保存离开。金币能在商店购买藏品，也能在星盘抽奖。所有外观和音乐都不会改变对战数值。</p><p>从大厅的「我的收藏」装备场地、总部和卡牌异画。不同套的卡牌异画可以同时使用。设置中可左右切换界面，或导入自己的战斗音乐。导入的音乐只在本机保存。</p>
 <h3>摧毁对方总部</h3><p>双方支援阵线中，印有阵营徽章、中央带血量盾牌的竖卡是总部。自由对决和好友对战双方各 20 血。</p><p>战役中你的总部以 80 血出发，难度 4 和 5 为 50 血。战后保留剩余血量。普通敌人 20 血，精英 25 血，首领 30 血。隐藏首领进入第二阶段会回满 30 血。</p><p>先手起手 4 张，后手 5 张，任意数量可重抽一次。每个己方回合开始时抽 1 张，最多持有 9 张。牌库空时继续抽牌会依次受到 1、2、3……点疲劳伤害。</p>
 <h3>部署与行动</h3><p>点击手牌，再点击亮起的阵线空隙或目标，也可以拖到对应位置。出牌消耗左上角的部署费用。选择场上单位，再点前线空隙或敌人，上场后左上角切换为行动费。每次移动和每次攻击各付一次。右键或 Esc 取消选择。未选中时，右键或在手机上长按卡牌可查看详情。卡牌底部正中标有等级。</p>
 <h3>战斗播放</h3><p>动作播放时点击暂停可以细看，空格暂停或继续，点跳过或 Esc 跳过当前行动，设置中可调整播放速度。未触发的反制对手不可见。</p>
 <h3>读懂费用</h3><p>手牌和构筑中的单位左上角同时标有金色「部署」与青色「行动」。上场后原位只显示当前行动费，包含震颤引爆等修正。比如部署 2、行动 1 的迅捷机动单位，当回合上场、移动、攻击共花 4 点。反制只需支付激活费用，指令只需支付使用费用。</p><h3>行动点与回合</h3><p>开局各有 1 点。此后在各自回合开始时上限增加 1 点并回满，达到 12 点后停止自然增长。效果可把上限提高到 24。增加上限不会立即补点，除非另有说明。</p>`,
 `<h3>前线与支援阵线</h3><p>双方支援阵线分别容纳 1 个总部和 4 个单位。中间的前线最多容纳 5 个单位，只能由一方占领。清空敌方前线后才能进入。单位按实际排列相邻。</p><div class="rgrid">${roles.map(ro=>`<div class="rdef roleGuide"><b>${rolePicture(ro)}${ro}</b>${roleDesc[ro]}</div>`).join('')}</div>
 <h3>移动与回击</h3><p>普通单位部署当回合不能行动。之后非机动单位只能在移动和攻击中二选一。机动单位可在攻击前后移动一次。奋战最多攻击两次。敌军占据前线时，己方支援阵线的近战和机动可以攻击这些敌军。</p>
 <p>普通攻击与回击同时结算，伏击例外。歼灭无法回击，只有远程会回击歼灭。远程拦截仅影响本阵线。总部无法回击。伤害预览使用当前可见数值，不预测隐藏反制。</p>`,
 `<h3>战场标记</h3><p>悬停或点按卡牌右上角的图标查看状态。数字表示层数。实心盾是守护者，空心盾表示正受保护。协力的两支箭头都亮起时，协力效果生效。</p>${statusArt.list([statusArt.item('guard'),statusArt.item('guarded'),statusArt.item('coop',0,false),statusArt.item('coop'),statusArt.item('tired'),statusArt.item('bypass')])}${def(keyword)}`,
 `<h3>单位、目标与相邻</h3><p>「单位」只包含场上单位，「目标」还包括总部。无阵营限定时可选双方。相邻只看同一阵线的左右紧邻位置。多目标按文字顺序分别指定，不能重复。随机和全体自动结算。</p>
 <h3>攻击、技能与消灭</h3><p>攻击力最低为 0。攻击及回击按重甲层数减伤，技能默认不减。受到攻击与受到伤害分别判定，实际失血时即触发受伤效果。随后离场仍结算已经触发的独立效果，对自身的效果要求单位仍在场。消灭直接执行死亡处理。双方总部同时归零则平局。</p>
 <h3>触发顺序</h3><p>登场给出的独立强化会保留，常驻光环会随来源离开或被抑制而消失。多名单位同时阵亡时先统一移出战场，然后按入场顺序结算亡语。返回手牌后恢复原始属性。支援阵线满时，前线撤退直接回手。</p>
 <h3>隐藏反制</h3><p>己方回合点击反制牌即可激活，留在手中。预付点数仍占据上限，补点不会填入预留位置。再次点击可取消并全额退回费用。对手和观众看不到激活记录或已扣费用。敌方回合中按激活顺序判定，满足条件自动消耗。同一次总部受击并失血时，两类反制按各自激活先后结算。未触发的牌保留至下回合并解除激活。</p>
 <h3>受击时的治疗</h3><p>治疗安瓿只治疗本次受击的友方单位。先扣除攻击伤害，再按激活顺序加血，最后判定阵亡。2 血受到 3 点伤害后，用一张治疗安瓿会剩 1 血。若治疗后血量仍不高于 0，单位阵亡。重甲完全抵消伤害仍算受到攻击。指令伤害和总部受击不会触发治疗安瓿。</p>`,
 `<h3>基础卡组限制</h3><p>任意三个不同阵营自由结盟。只可加入所选阵营的牌。每个联盟至多 10 张，不能使用 000 级。主阵营不限配额。</p>${def({'0 级':'同名最多 3 张。','00 级':'同名最多 2 张。','000 级':'仅主阵营，同名最多 1 张。','衍生牌':'只能通过牌面指定的效果获得。'})}<h3>战役内换牌</h3><p>战役开始后仍须带满 50 张并遵守同名上限。可以换入联盟 000 级卡和特定事件送出的外阵营卡，不再限制每个联盟的总张数。开战后卡册只读。</p><h3>如何查看卡牌</h3><p>在收录册中可以查看各阵营及衍生牌、已解锁的战役牌、击败过的敌人及已发现的饰品。鼠标悬停可放大，点击详情能查看来源、关键词解释和背景。手机上使用卡片的详情按钮。</p>`
 ][tab]
 modal('规则说明',`<div class="tabs">${['快速上手','阵线与兵种','16 个关键词','技能结算','构筑规则'].map((t,i)=>btn(t,'rules',i,'','sm '+(i===tab?'active':''))).join('')}</div><section class="rulepage">${body}</section>`,'FIELD GUIDE')
}
function sources(){
 const wikis=[['脑叶公司中文维基','https://lobotomycorporation.miraheze.org/wiki/首页'],['废墟图书馆中文维基','https://libraryofruina.huijiwiki.com/wiki/首页'],['边狱公司中文维基','https://limbuscompany.huijiwiki.com/wiki/首页'],['Lobotomy Corporation Wiki','https://lobotomycorporation.wiki.gg/wiki/Equipment'],['Library of Ruina Wiki','https://libraryofruina.wiki.gg/wiki/The_Library'],['Limbus Company Wiki','https://limbuscompany.wiki.gg/wiki/The_City'],['KARDS 玩法参考','https://www.kards.com/zh/how-to-play']]
 modal('资料出处',`<section class="rulepage"><h3>月亮计划 · 非官方同人卡牌游戏</h3><p>题材取自 Project Moon 的《脑叶公司》《废墟图书馆》和《边狱公司》。每张牌在详情中列出参考页面与查找词。部分名称采用意译，剧情事件按发生地点或涉及阵营收录。</p><p>像素图为本作绘制的场景、物件和无名战斗人员。数值、兵种、技能和背景短句为同人改编。规则采用本项目的 16 个关键词和 50 张构筑约定。</p>
 <h3>参考站点</h3>${wikis.map(([n,l])=>`<a href="${l}" target="_blank" rel="noopener noreferrer">${n} ↗</a>`).join('')}<p class="sub">游戏资源内嵌。仅打开外部资料或进入联机时需要网络。</p></section>`,'REFERENCES')
}
Object.assign(actMap,{home,dismiss,settings,rules,sources,
 audio(){if(db.volume){db.last=db.volume;db.volume=0}else{db.volume=db.last||38;fx('add')}save();updateAudio()},
 async expand(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('当前环境不支持全屏，可在浏览器按 F11')}}
})
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]')
 if(!b||b.disabled||b.closest('[inert]')||e.defaultPrevented)return
 const fn=actMap[b.dataset.act]
 if(!fn)return
 if(typeof clearHints==='function')clearHints()
 if(!['playHand','aim','advanceGap','cardAdd','deckPlus','pauseResolution','skipResolution','cycleRate','audio'].includes(b.dataset.act))fx()
 fn(b.dataset.val,b,e)
})
dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss()})
dialog.addEventListener('click',e=>{if(e.target===dialog){let b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dismiss()}})
document.body.classList.toggle('light',!!db.light)
function grain(){
 const g=pixels(96,96,717)
 for(let n=0;n<2200;n++){let x=g.rnd(0,95),y=g.rnd(0,95);g.rect(x,y,n%48===0?4:1,1,g.one(['#41270f0a','#5a3d2411','#fff8dc14','#f6dec724']))}
 document.documentElement.style.setProperty('--paper','url('+g.canvas.toDataURL()+')')
}
drawHall();grain();Skins.apply();home();embers()
