// 桌面地图上的总部标识是专为本作绘制的 48 像素单色版画。
// 五指、后巷、巢在本作中是联合阵营，只取其共通意象。
const registry=[
 ['LOBOTOMY CORP.','脑叶公司本部','通过收容和管理异想体，提取能源。','Lobotomy_Corporation'],
 ['K CORP.','K公司总部','以恢复技术闻名，安保部队驻守检查站。','District_11_(K_Corp.)'],
 ['TIMETRACK','T公司总部','通过征收和分配时间，管理第二十区。','District_20_(TimeTrack)'],
 ['R CORP.','R公司总部','以克隆技术为军事部队补充兵力。','District_18_(R_Corp.)'],
 ['WARP CORP.','W公司总部','运营穿梭于都市各地的 WARP 列车。','District_23_(WARP_Corp.)'],
 ['HONGYUAN','鸿园','大观园是鸿园各大世家争夺权力之地。','District_8_(Hongyuan_Bioengineering_Group)'],
 ['NAGEL UND HAMMER','N公司总部','第十四区的翼，旗下设有审判庭。','District_14_(Nagel_und_Hammer)'],
 ['THE LIBRARY','图书馆','以邀请函迎来宾客，在各楼层进行接待。','https://libraryofruina.wiki.gg/wiki/The_Library'],
 ['THE FIVE FINGERS','五指','由五个各自独立的大型帮派组成的阵营。','The_Fingers'],
 ['LIMBUS COMPANY','边狱公司总部','派遣巴士队伍前往脑叶公司的旧支部回收金枝。','Limbus_Company'],
 ['WUTHERING HEIGHTS','呼啸山庄','坐落在荒原上的宅邸，由山庄的管家们打理。','Wuthering_Heights'],
 ['LA MANCHALAND','拉曼却领','以人类和血魔共存为理想建立的游乐园。','La_Manchaland'],
 ['THE BACKSTREETS','后巷','巢外的街区，事务所、帮派和工坊在此谋生。','Backstreets'],
 ['THE NESTS','巢','由各翼管理和保护的都市居住区。','Nests']
]
const factionIndex='https://limbuscompany.wiki.gg/wiki/Template%3AFactions'
function factionURL(i){let slug=registry[i][3];return slug.startsWith('https')?slug:'https://limbuscompany.wiki.gg/wiki/'+slug}
const orgMarks=['L_Corp._Logo','KCorpLogo','T_Corp._Logo','R_Corp._Logo','W_Corp._Logo','H_Corp._Logo','N_Corp._Logo','','','Limbus_Company_Logo','Wuthering_Heights_Logo','La_Manchaland_Logo','','']
const markCaptions=['脑叶与字母 L','字母 K','沙漏与时轨','三支 R 部队','W 与跃迁方向','鸿园印章','钉与锤','高塔和树枝','拇指、食指、中指、环指、小指','列车与时钟','山庄纹章','游乐园招牌','后巷街区','巢与高楼']
const markURL=i=>orgMarks[i]?'https://limbuscompany.wiki.gg/wiki/File:'+orgMarks[i]+'.png':i===7?'https://limbuscompany.wiki.gg/wiki/The_Library':factionURL(i)
function orgLinks(fi){
 let links=[[factions[fi].name+' · Wiki',factionURL(fi)]]
 if(orgMarks[fi]||fi===7)links.push([fi===7?'图书馆外观':'Wiki 标志原图',markURL(fi)])
 if(fi===8)for(let [i,slug] of ['Thumb','Index','Middle','Ring','Pinky'].entries())links.push([['拇指','食指','中指','环指','小指'][i]+' · 组织图样','https://limbuscompany.wiki.gg/wiki/The_'+slug])
 return links.map(([caption,url])=>`<a href="${url}" rel="noreferrer noopener" target="_blank">${caption} ↗</a>`).join('')
}
function stampArt(fi){
 const key='sigil'+fi;if(artMemo.has(key))return artMemo.get(key)
 const g=pixels(48,48,107),{c,rect,line,path,poly,oval,ring,pt,diamond,cog}=g
 const ink='#151410',L=(...a)=>path(ink,...a),r=(...a)=>rect(...a,ink),p=(...a)=>poly(ink,...a),o=(...a)=>oval(...a,ink),circle=(x,y,w,n=1)=>{for(let i=0;i<n;i++)ring(x,y,w-i,ink)}
 function cut(fn){c.save();c.globalCompositeOperation='destination-out';fn();c.restore()}
 function both(fn){c.save();fn();c.translate(48,0);c.scale(-1,1);fn();c.restore()}
 function spokes(n,t,fn){for(let i=0;i<n;i++){c.save();c.translate(24,24);c.rotate(t+TAU*i/n);fn(i);c.restore()}}
 const inkLine=(a,b,x,y,w=3)=>line(a,b,x,y,ink,w)
 const letter=(text,x,y,size,span)=>{c.fillStyle=ink;c.textBaseline='middle';c.textAlign='center';c.font='900 '+size+'px Arial, Microsoft YaHei, sans-serif';c.fillText(text,x,y,span)}
 switch(fi){
  case 0:{
   // 侧面脑叶和档案字母 L
   for(let a of [[12,18,9,8],[19,12,8,7],[29,12,8,7],[36,19,9,8],[34,26,8,6],[25,22,12,10]])o(...a)
   cut(()=>{inkLine(13,8,18,16,2);inkLine(29,7,27,13,2);inkLine(4,20,11,22,2);inkLine(38,14,34,18,2);inkLine(35,23,42,25,2);r(11,16,12,20);r(16,30,24,8)})
   r(14,19,6,23);r(20,34,16,8);p(36,34,40,39,36,42);break}
  case 1:
   r(7,5,7,38);p(16,20,32,4,42,4,24,23,43,43,32,43,16,27)
   cut(()=>{r(8,20,6,3);r(10,18,2,7)});p(31,22,37,16,43,22,37,28);break
  case 2:
   circle(24,24,20,2);r(10,5,29,4);r(10,39,29,4)
   both(()=>{p(12,11,17,11,24,23,24,26,17,37,12,37,21,24);r(3,23,6,2)})
   p(18,13,30,13,24,21);p(15,37,24,30,33,37)
   break
  case 3:
   // 三个独立的制式字母，以横杠代表编组
   for(let i=0;i<3;i++){
    let x=2+i*15;r(x,12,4,25);r(x+4,12,7,4);r(x+9,15,4,8);r(x+4,22,7,4)
    p(x+4,25,x+9,25,x+14,37,x+9,37);r(x,39,13,2);p(x,9,x+6,4,x+13,9)
   }break
  case 4:
   p(1,9,8,9,14,30,21,12,27,12,33,30,38,13,32,13,43,3,47,16,43,15,36,40,30,40,24,22,17,40,11,40)
   r(0,24,8,2);r(41,24,6,2);r(19,42,10,2);break
  case 5:
   r(1,8,46,32);cut(()=>{r(4,11,40,26)});letter('鸿园',24,24,22,38);r(9,42,29,2);break
  case 6:
   c.save();c.translate(24,24);c.rotate(-.76);r(-3,-14,6,34);p(-12,-19,10,-19,14,-16,14,-10,-12,-10);r(-14,-20,4,12);c.restore()
   cut(()=>inkLine(33,9,7,35,9))
   p(33,10,38,15,10,42,4,44,6,37);inkLine(28,4,42,18,4);break
  case 7:
   both(()=>{p(2,35,14,36,22,40,22,45,11,41,2,41);r(15,24,4,11);inkLine(20,25,7,18,3);inkLine(7,18,4,10,2);inkLine(11,19,14,12,2);inkLine(20,17,16,9,3)})
   r(20,10,8,30);diamond(24,9,5,7,ink)
   cut(()=>{r(23,26,2,14);r(23,16,2,5)});break
  case 8:
   ;[12,6,3,7,14].forEach((v,i)=>{let x=4+i*8;r(x,v,6,27-v);p(x,28,x+6,28,x+6,35,x+3,40,x,35)})
   p(4,28,42,28,34,40,24,46,13,41);cut(()=>diamond(24,31,5,8,ink));break
  case 9:
   // 机车的正面、车轮与时针
   circle(24,20,14,4);r(22,12,3,10);inkLine(23,20,30,24,2);r(16,3,16,3)
   both(()=>{p(6,15,9,15,9,28,16,32,15,36,6,31);r(5,36,19,3);p(9,40,14,40,12,46,4,46);p(18,40,23,40,23,46,16,46)})
   break
  case 10:
   p(6,9,13,13,23,7,35,13,42,9,39,34,24,46,9,34)
   cut(()=>{p(10,15,15,17,24,12,33,17,38,15,35,32,24,41,13,32)})
   letter('WH',24,26,15,24);p(13,9,10,2,18,5,24,1,30,5,38,2,35,9,24,4);break
  case 11:
   // 以花体缩写和游乐场票券的拱形框代替实际招牌
   circle(24,24,20,3);cut(()=>r(1,16,46,17));letter('LM',24,26,23,43);diamond(24,10,4,6,ink);both(()=>{r(1,21,3,10);diamond(12,37,2,3,ink)})
   break
  case 12:
   both(()=>{p(2,8,17,14,17,35,2,44);r(3,3,4,12);p(19,18,22,19,22,34,19,35)})
   cut(()=>both(()=>{for(let y of [15,22,29])r(6,y,7,3)}))
   p(20,44,23,35,25,35,28,44);break
  case 13:
   p(24,1,44,12,44,34,24,46,4,34,4,12)
   cut(()=>p(24,7,39,15,39,31,24,40,9,31,9,15))
   p(24,12,35,19,35,29,24,35,13,29,13,19);cut(()=>r(22,19,4,16));break
 }
 const url=g.canvas.toDataURL();artMemo.set(key,url);return url
}
function sigil(fi){
 return `<span class="sigil" style="--light:${lightFi(fi)};--seal:url('${stampArt(fi)}')" title="${esc(factions[fi].name)}" aria-label="${esc(factions[fi].name)}"></span>`
}
function districtMap(fi){
 let k='paperMap'+fi
 if(artMemo.has(k))return artMemo.get(k)
 const {c,rnd,rect,line,poly,canvas,one,ring}=pixels(238,228,7649+fi*305)
 c.save();c.translate(119,114);c.rotate(-.32+.045*fi);c.translate(-110,-109)
 for(let x=-90;x<365;x+=28){
  for(let y=-100;y<338;y+=36){
   let col=one(['#85735128','#59482938','#83745240','#786a4e2b'])
   rect(x,y,26,34,col)
   for(let m=0;m<14;m++)rect(x+rnd(2,20),y+rnd(2,28),rnd(1,6),rnd(1,6),one(['#54412333','#93694642','#36301a44']))
   for(let j=0;j<3;j++)rect(x+1,y+8+j*10,25,1,'#f7eabd7c')
  }
 }
 for(let d of [28,69,90,101,152]){ring(113,86,d,'#453b2790');ring(113,86,d+1,'#f3e4bbcc');ring(113,86,d+2,'#826440ad')}
 for(let t=0;t<13;t++){
  let a=rnd(0,628)*.01,dx=189*cs(a),dy=189*sn(a)
  line(113,86,113+dx,86+dy,'#846435ab',3);line(114,87,114+dx,87+dy,'#f2e2bbdc')
 }
 let shore=[]
 for(let x=-60;x<340;x+=5)shore.push(x,151+sn(x*.031+fi)*25+sn(x*.081)*6+rnd(-1,1))
 for(let j=2;j<shore.length;j+=2){
  let a=shore[j-2],b=shore[j-1],e=shore[j],f=shore[j+1]
  line(a,b,e,f,'#65573dc4',12);line(a+1,b+2,e+1,f+2,'#cfbe9cdf',9)
 }
 c.restore()
 for(let j=0;j<600;j++)rect(rnd(0,238),rnd(0,228),rnd(1,3),1,one(['#5f462b55','#faf2cebb']))
 let url=canvas.toDataURL();artMemo.set(k,url);return url
}
function headquartersCard(fi,hp=20,mini=false,owner=''){
 const [title,name,desc]=registry[fi],f=factions[fi]
 return `<div class="fileHQ ${mini?'onTable':''}" data-hq="${fi}" style="--carto:url('${Skins.hqArt(fi)||districtMap(fi)}');${factionTone(fi)}">
 <div class="mapBlock"><div class="unitSeal"></div><div class="englishHQ ${title.length>14?'wide':''}">${title}</div>${sigil(fi)}</div>
 <div class="hpBadge ${hp<10?'critical':hp>20?'reinforced':''}"><b>${hp}</b></div>
 <div class="hqName">${mini?(owner||'')+'总部':name}</div>
 ${mini?`<div class="hqStatuses">${f.name}</div>`:`<p>${desc}</p>`}
 </div>`
}
function hqModal(fi,p=null){
 let s=game?.state,f=factions[fi],base=s&&p!=null?hq(s,p):null,a=base?marker(s,base):[]
 if(p===1&&s?.journey?.enemy>=0)return CityArt.inspectFoe(WarCards.enemies[s.journey.enemy],s)
 let tag=base?(game.seat<0?who(p):p===game.seat?'我方':'敌方'):'主阵营'
 modal(tag+'总部',`<div class="detailgrid"><div>${headquartersCard(fi,base?base.hp:20)}</div>
 <div class="details mapNotes"><div class="row">${badge(fi)} <span>支援阵线</span></div>
 <h3>${registry[fi][1]}</h3>
 <p class="statstrip">${base?'当前血量 '+base.hp+'　':''}${base?.baseHp?'基础上限 '+base.baseHp:'对战初始 20 血 · 战役初始 80 或 50 血'}</p>
 ${statusArt.list(a,true)}
 <p>总部由主阵营决定，不占 50 张卡组名额。双方各有一座总部。</p><p>总部不会回击，能受到相邻守护单位的保护。血量归零时对局结束。</p>
 <div class="reference"><h3>阵营资料</h3><p>${[8,12,13].includes(fi)?'本作构筑分组，使用组合标记。':'同人版画 · '+markCaptions[fi]}</p><div class="orgLinks">${orgLinks(fi)}</div></div>
 </div></div>`,'HEADQUARTERS',null,'cardDetail')
}
actMap.hqInfo=n=>hqModal(+n)
