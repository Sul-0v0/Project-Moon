// 战役卡在基础牌全部登记后才编译。每组十个意象、两套战术、独有终招。
// 名称、规则、插画索引和解锁组都由固定编号决定，随机种子只控制局内抽取。
const WarCards=(()=>{
 const player=[
 ['深层收容','收容部 黄昏 白箱 黑潮 逆时 告解 破舱 暗室 无光 熔芯','笼钟眼锁柱翼书门灯爆','contain','sorrow','终夜熔断','gD3.dD.hH2','下班铃响过三次，最底层的门仍然亮着。'],
 ['白塔急救','无菌 镜池 翠滴 切除科 增殖 回生 绿室 移植 舱外 原液','药眼滴针瓶心镜管盾叶','medic','wall','整城灌注','fN2.hH4','急救箱上写着一个陌生人的姓名。'],
 ['黄金账本','分针 赊时 停摆 税局 锈钟 倒数 夜漏 典当 时砂 迟刻','钟沙秤轮齿锁纸石链楼','clock','tax','日落之前','gT3,E.dM,P2,D','所有欠条都在同一分钟到期。'],
 ['零号兽群','荒原 冲锋 猎场 犄角 角笛 赤砂 兔穴 兽栏 鹿群 犀阵','枪旗靶角弓弹门甲电盾','rush','chorus','整编突围','fQ,P2.cF','孵化室里，新的号码正穿上旧的制服。'],
 ['蓝线余波','零站 断轨 蓝缝 清扫组 穿梭 归位 裂口 尾厢 折跃 越界','车轨刃门闸轮镜电刀网','warp','rush','末车不停靠','pL.dD2','站台时钟还没有走完第一秒。'],
 ['深宅暗局','朱门 黑兽 玉玺 竹影 分家 墨契 花楼 鳞甲 龙庭 绣幕','门爪石刀灯卷花甲剑叶','ambush','chorus','庭前问罪','iV,F,N2.eB','后院的梅树比族谱还要年长。'],
 ['无垢教区','纯血 巡礼 白铁 熏香 戒律 审判 钉痕 殉道 圣坛 焚书','滴旗锤烛书秤钉心柱焰','nail','wall','最后的告解','gC,D2.kD2','他们把没有响应的机械也记入了罪册。'],
 ['密藏书层','尘封 残页 禁阅 索引 接待室 卷首 墨迹 余光 编目 闭馆','书纸锁笔门卷瓶灯卡钟','page','sorrow','未装订的明天','dD3,P2.rS3','有一页没有页码，也不肯被装订。'],
 ['五指夜会','拇印 指令 复仇簿 环形 黑市 缄默 弹匣 家纹 画框 血契','枪信书环街锁弹旗框滴','ammo','revenge','五席表决','eC,Z.fP','五枚封蜡，只有四种颜色。'],
 ['沿线追索','车窗 罪痕 黄枝 巴士 钟面 燃料 远征 镜廊 先遣 回程','车链树轨钟焰旗镜枪门','chorus','clock','引擎全开','dM2,P3.fM','车票背面，铅笔圈出了从未抵达的终点。'],
 ['雷雨荒丘','雾谷 墓园 风暴 管家 灰鬃 血亲 斜窗 碎镜 雷云 空棺','月棺电烛刀信框镜波锁','sorrow','hunt','山庄永不安眠','gS3,D2.dD','门已经落锁，走廊上却又传来马蹄声。'],
 ['猩红长夜','巡游 月宴 面具 血亲 玫瑰 轮舞 红帐 盛装 棘冠 终场','旗杯面滴花轮门甲刺月','blood','medic','红月返场','fN2,R2.kD2','太阳升起之前，最后一场游行必须出发。'],
 ['夜路同盟','巷尾 拾荒 雇佣 雨棚 旧街 铁皮 刀铺 夜市 霓虹 晨班','街镐信灯楼盾刃碗电钟','rush','ambush','全街熄灯','fV,Q.dD2','灯一盏接一盏地熄灭，正好为他们让路。'],
 ['高墙内外','翼下 公证 庭审 环港 金库 访客 检疫 工坊 巡塔 边界','翼纸秤车锁卡针齿楼闸','wall','tax','普遍豁免','hO,H3.fA','审批通过的那天，街道已经被整片移走。']
 ]
 // 资料页仅在玩家主动点击卡牌详情中的链接时打开。编号按 9 名精英、9 名首领和隐藏首领两阶段排列。
 const wiki={R:'libraryofruina',B:'limbuscompany',C:'lobotomycorporation'}
 const enemyRefs=[
  ["R","Dawn_Office","黎明事务所"],
  ["R","Shi_Association","四协会"],
  ["B","Tomerry","汤玛利"],
  ["B","Ahab","亚哈"],
  ["B","Lei_Heng","雷横"],
  ["B","Canto_V%3A_The_Evil_Defining/Story_Episodes/Part_II","里卡多与理发券"],
  ["R","Hana_Association","一协会"],
  ["R","Yan","阳"],
  ["R","Xiao","邵"],
  ["B","Kromer/Enemy","克罗莫"],
  ["B","Farmwatch","东朗与空穗"],
  ["B","The_Wild_Hunt","狂猎"],
  ["B","Valencina","瓦伦希娜"],
  ["B","Matthias","马蒂亚斯"],
  ["B","Callisto","卡利斯托"],
  ["C","Apocalypse_Bird","天启鸟"],
  ["C","WhiteNight/Apostles","白夜与使徒"],
  ["B","The_Priest","神父"],
  ["R","Angela","安吉拉"],
  ["R","Reverb_Ensemble","残响乐团"],
  ["R","The_Black_Silence","漆黑噤默"],
  ["R","The_Final_Reception","最终接待"],
  ["R","Angela","安吉拉"],
  ["R","The_Reverb_Ensemble_Distorted","扭曲残响乐团"],
  ["R","The_Black_Silence_%28Reception%29","漆黑噤默接待"],
  ["R","The_Final_Reception","最终接待"]
 ].map(([game,path,title])=>['https://'+wiki[game]+'.wiki.gg/wiki/'+path,title+' · Wiki'])
 // 代号 / 名称 / 总部 / 阵营 / 主色 / 战斗特性 / 两种牌系 / 插画题材 / 终招
 const enemies=[
 ['dawn','黎明与楔子事务所','双灯事务所',12,'ffae56','每回合第二次部署时，两名最先到场的单位各获得 1 攻击。','chorus','ambush','曙色 侧翼 炉火 双茶 银楔 枪阵 姐妹所 坠羽 余烬 拂晓','灯矛焰碗剑盾信羽火星','双所会猎','fP2.cA'],
 ['shi','四协会','无声钟楼',12,'ff594b','首次降至半血时抽 1 张牌，所有己方单位获得迅捷。','ambush','rush','夜幕 绝息 红线 末班 影步 假寐 薄刃 断灯 极限 暗杀','月刀滴钟爪面刃灯链剑','最后一口气','eD4,D3w.dD'],
 ['town','汤玛利','爱之镇站台',4,'e689ae','每回合首次有己方单位阵亡，另一名友军获得 1 血量。','blood','warp','重逢 齿列 紧握 婚纱 旅客 终点 缝线 合声 血肉 永昼','心牙手花车轨针环滴钟','直到下一站','fH3,R2'],
 ['ahab','亚哈','裴廓德号',13,'58d9d9','每回合第一名登场的船员获得守护，若场上已有船员，再获得 1 攻击。','chorus','hunt','白浪 舷灯 甲板 断桅 航海 捕鲸 浮标 鱼叉 罗盘 白鲸','波灯甲柱卷矛球枪针眼','全速向前','fQ,P2.mJ'],
 ['lei','拇指指挥官·雷横','鸣雷军帐',8,'ff9944','每打出两张指令，下次部署的单位获得 1 攻击和迅捷。','ammo','clock','火铳 青锋 叩首 酒盏 雷管 斩马 硝烟 赤弹 敬礼 军令','枪刀旗杯管刃焰弹甲卷','刀炮齐鸣','eD4.gX2'],
 ['ricardo','里卡多','紫灯理发店',8,'bd79ff','每回合总部第一次失血后，下次部署的单位获得 1 攻击与伏击。','revenge','rush','紫焰 兄弟 家法 刻印 拳痕 理发券 清算 恩怨 街口 血债','焰队书纸拳卡秤链街滴','加倍奉还','jD4.hH2'],
 ['hana','一协会','四方裁断厅',12,'edf0fc','每回合轮换乾、坤、坎、离。依次全军 +1 攻击、全军 +1 重甲、抽 1 张、随机对敌军造成 2 点伤害。','wall','chorus','天衡 地轴 坎水 离火 乾象 坤仪 正心 评定 四方 八卦','秤柱波焰翼盾心纸旗环','四象归一','fN,A.dD'],
 ['yan','食指·扭曲·阳','指令织机',8,'89c1fa','每个己方回合轮换指令。依次抽 1 张、随机束缚 1 名敌军、全军攻击 +1。','page','nail','缄封 左手 右手 虚纸 隐线 织机 传令 信封 代行 悖论','封手拳纸网齿卷信链书','无人署名','gB.rD3'],
 ['xiao','龙生九子·邵','逆鳞焚城',12,'ff6749','每回合第一名己方单位阵亡时，随机一名敌方单位受到 1 点伤害。','flame','wall','赤鳞 龙脊 火翼 逆鳞 天火 离恨 金甲 胡琴 长虹 焚城','甲剑翼刃火心盾琴矛焰','九重燎原','gD3.kD'],
 ['kromer','克罗莫','钉锤大教堂',6,'ef766b','每打出 2 张指令，随机抑制一名敌军。','nail','flame','尖钉 铁锤 血戒 纯净 白衣 祭台 圣焰 钟声 敬畏 完人','钉锤滴针甲柱焰钟眼翼','纯白审判','gC,D2.jD2'],
 ['dong','东朗','空穗农场',1,'b6d665','己方回合开始时，若场上至少有两名己方单位，总部恢复 1 血量。','medic','tax','青苗 麦田 空腹 水井 农场 丰收 黄牛 旱季 镀金 稻草','叶镰碗滴树镐角沙秤旗','颗粒归仓','gU2.fN2'],
 ['hunt','魔王·希斯克列夫','狂猎山庄',10,'b299f9','每有三名己方单位阵亡，抽 1 张牌，下一名登场者获得迅捷。','hunt','sorrow','风雨 荒原 无主 枯枝 墓碑 号角 棺木 倒影 狼群 狂猎','电月刃树石角棺镜爪旗','踏碎镜界','gS2.mN2.dD'],
 ['valen','拇指父辈·瓦伦希娜','绯红谒见厅',8,'fe9b61','每回合第一名进入前线的己方单位获得 1 攻击。','ammo','ambush','觐见 勋章 刃背 席位 血统 红缨 枪口 高桌 教习 礼法','门星刀柱滴矛枪杯剑书','越礼者斩','eZ.kD3'],
 ['matthias','中指父辈·马蒂亚斯','家族刑堂',8,'bb82fb','每回合第一名阵亡的己方单位记下一笔仇，下回合开始时每笔仇对敌方总部造成 1 点伤害。','revenge','blood','父辈 拳印 刻骨 家规 复仇 同胞 拷问 旧伤 铁链 血亲','书拳针卷刀队锤滴链心','世代追讨','gD2.hH3.kD2'],
 ['callisto','环指父辈·卡利斯托','未完展厅',8,'fe729e','每部署 3 名单位，随机一名敌方单位获得 1 层沉沦与 3 层震颤并引爆。','clock','page','调色 无框 雕塑 展台 颜料 评审 拓片 习作 解构 杰作','瓶框石柱滴秤纸笔刃眼','终稿落款','gT3,E,S2.dD2'],
 ['bird','天启鸟','黑森林之门',0,'f3cc5b','三枚卵各抵消 1 点总部伤害。每次有己方单位阵亡，也会破坏一枚卵。','contain','nail','长臂 大眼 小喙 审判 天平 提灯 黄昏 林冠 黑羽 终末','手眼牙锤秤灯月树羽翼','三鸟合鸣','gD3,B.kD2'],
 ['white','白夜','第十二座钟',0,'f8e4c3','每次部署推进刻度，逢 3 的倍数全军加 1 血量，逢 6 的倍数总部再恢复 1 点。','medic','contain','天环 使徒 羽翼 报时 白昼 赐福 祷文 忏悔 救赎 降临','环镰翼钟灯滴卷心剑眼','第十二声','fN2,R2.hH3'],
 ['priest','西西弗斯·神父','无尽山阶',11,'e07486','每个己方回合开始积累 1 层重负。满 3 层时对全部敌方单位造成 1 点伤害，层数归零。','blood','wall','石阶 血潮 礼拜 忏悔 长袍 祝祷 山顶 坠落 循环 苦行','石波书烛甲杯柱锤轮链','石滚千回','gD3.hH4'],
 ['librarian','图书馆司书安吉拉','万卷中庭',7,'77c7f5','每回合首次使用指令，抽 1 张牌。','page','tax','总类 层门 书架 接待 索引 书签 光种 邀请 编纂 终卷','书门楼卡纸笔树信卷灯','万卷同开','dD3.fN'],
 ['ensemble','残响乐团','蓝调剧场',12,'7caff8','每回合第二次部署时，所有友军获得 1 攻击。','chorus','sorrow','提琴 法号 木偶 齿轮 狼群 幕布 铜管 低音 指挥 残响','琴角针齿爪旗管钟棒波','十席齐奏','fN2.gS2'],
 ['silence','罗兰与安洁莉卡','双人工作室',12,'e8d5b2','每回合第二次部署时，新单位和最早的另一名友军攻击和血量各 +1。','ambush','chorus','旧巷 手套 双刃 工坊 午后 委托 指环 并肩 默契 归家','街手剑锤杯信环盾刀门','合刃归鞘','eD6.dD2'],
 ['head','首脑、眼线与爪牙','都市中枢',13,'ecc368','每回合第一名登场单位获得 1 层重甲。每三回合额外抽 1 张。','wall','nail','禁忌 公文 监视 权限 都市 审核 清除 驱逐 巡查 首脑','锁纸眼卡楼秤刀门灯环','驱逐议案','gL.dM'],
 ['librarian2','苍白司书·安吉拉·安吉罗斯','苍白书海',7,'a6fbff','每回合首张指令抽 1 张，随机一名敌方单位受到 2 点伤害。','page','sorrow','无字 光海 苍白 蝶群 泪石 残稿 断章 高塔 咏叹 归零','纸波书蝶石笔卷楼琴钟','空白的结局','gD3.dD2,P2'],
 ['ensemble2','残响乐团（扭曲）','失谐终场',12,'9e85ff','每回合第二次部署时，全军攻血各 +1，并对敌方总部造成 1 点伤害。','chorus','flame','狂弦 逆吹 悬丝 失序 兽性 幕后 破音 沸腾 舞步 返场','琴角链齿爪面管焰轮波','不协和终曲','fN2.gD3'],
 ['silence2','漆黑噤默·罗兰','无声废墟',12,'b4bfd0','每回合首位登场者获得迅捷。每次前线突破使下一名登场者获得 2 攻击。','hunt','ambush','寂巷 无声 断刃 残枪 灰烬 遗愿 缺环 独行 丧钟 空屋','街手刃枪焰信环刀钟门','一切归于寂静','eZ.kD3.dD'],
 ['head2','调律者、监视者与处刑者','三席裁决庭',13,'ffce72','每个己方回合开始轮换执行封锁、洞察、处刑，依次随机束缚一名敌军、抽 1 张牌、随机对敌军造成 3 点伤害。','tax','ammo','奇点 金锁 柱击 凝视 追迹 血清 处刑 黑墙 调律 清算','星锁柱眼靶针爪闸秤剑','禁忌即决','gC,D3.kD2']
 ].map(([id,name,hall,fi,color,rule,a,b,words,icons,last,spell],i)=>({id,name,hall,fi,color:'#'+color,rule,a,b,words,icons,last,spell,i,
  wiki:enemyRefs[i],tier:i<9?'elite':i<18?'boss':'hidden',floor:i<18?1+Math.floor((i%9)/3):4,phase:i>=22?2:1,root:i>=22?i-4:i}))
 // 每个战术包有六种单位、四种指令、三种反制；句法同基础包。组合上限与收益由费用预算约束。
 const tactics={
  contain:['收容','隔离员 守夜人 镇压组 看守 封存者 逆行者 抢修队','G DdD A.DhH2 DrD2 HsA G.DgD BqH','再封存 越限 回收 逆压','eC,B dD2.hH2 fA gD2','收网 后备 锁闭','PxB XhH3 YxS2'],
  medic:['再生','急救员 巡诊医 护士 调配师 护工 采集者 救护队','R2 EyH2 G.HsR EhH2 DfH UyH ShH','原液 疗程 输送 复苏','iN2,R2 lH4.dD fR2,H2 hH4.dD','缝合 再植 抢救','YtH3 ZfR2 XhH4'],
  clock:['震颤','催缴员 计时员 守钟人 拨针手 发条兵 送钟人 征时队','ErT3 WrT2 ErS2 BrT2 HxT3 ErT3,E','鸣响 冲摆 超频 引爆','eT3,E,D2 gT2 eB,T3 gT3,E','误点 追缴 时限','TxT3,E PxB YxT2,D2'],
  rush:['速攻','突击手 侦骑 游击兵 掠阵者 追风者 尖兵 冲锋队','Q MsP2 Q.KP LdD MsA Q.J MnP','奇袭 疾行 先发 突围','iQ,N2 mN2 iF,J fP,Q','紧逼 伏兵 连击','TxD3 YtP2,H2 XxD3'],
  chorus:['协力','旗手 联络员 领队 合奏者 援军 射手 先遣队','KP KG KA KBrD KP2.KM KMsN2 KQ.KP','会师 集结 齐步 合击','iK2,N2 cN2 fK.dD mN2.cJ','掩护 轮换 协防','YtH2,K2 PcA XrD3'],
  warp:['折跃','乘务员 领航员 切割手 清扫员 列车长 引路人 清障队','Q DdD ErS MsI ErL LsM G.DrL','错轨 切线 断层 返程','eL.dD iN2,Q wL rL.dD2','返票 断电 拦截','TxL PxS3 YxL'],
  ambush:['伏击','斥候 暗哨 密探 猎手 巡夜人 锋刃 伏兵','V ArD2 HsP J V.KP AxS2 Q.V','设伏 暗算 断尾 偷袭','iV,N2 eD3,D2w eB,U2 iF,P2','反扑 破绽 阴影','TxB,D2 YxD3 XxC,B'],
  nail:['裁决','持钉者 审讯官 净化者 执刑人 宣判者 司锤人 苦修队','ErS ErB WrD ErC MrD3 ErC,D2 A.WrB','问讯 压制 惩戒 处刑','eC,D3 rB.dD2 eD3,Zb gC,D','定罪 冷锻 审判','PxC,B YxC,D2 TxD3'],
  page:['书页','抄写员 夜读者 归档员 司书 借阅者 装订师 编纂组','DdD LdD EdD SsP MdD2 HdD BqN','借阅 续写 索引 翻页','dD2,P eS2.dD2 iN2.dD dD3','勘误 截稿 注脚','CdD2 TdD ZrS3'],
  ammo:['弹药','铳手 警卫 督战官 射手 追猎手 火炮兵 近卫队','ErX2 MrD2 WrX2 A.ErX BrX2 LrD3 ErD3','点射 弹幕 校准 清场','jX3 eD2,D2 iP3,J gX3','走火 还击 鸣枪','PxX3 YxD2,D XxD3'],
  revenge:['复仇','护卫 追债人 执行者 斗士 清算人 复仇者 铁拳帮','HsP DrD2 HxD2 V.AkD A.HsP ArD3 G.HrD','算账 通缉 记恨 索偿','eD4,D2w iP2,V eC,B.dD kD2.hH3','翻倍 反咬 还债','YxD4 XxD3,B ZkD2'],
  sorrow:['沉沦','悼念者 唤雨人 守墓人 执灯者 逐影者 溺客 送葬队','ErS2 DrS3 WrS2 ErS3 BrS EsA.ErS2 DgS2','落幕 寂静 悲歌 溺亡','eS3,D3 gS2 eD3,Zs zD3.dD','静默 低语 回望','PxS3 TxS2,B YxS3,D'],
  hunt:['亡语','引魂者 侍从 猎犬 骑士 夜行者 挽歌者 仪仗队','DrD2 DqN DdD DkD2 DrB.DhH Q.DrD2 DvP2','出猎 冲阵 号令 沸腾','iQ,F mN2.dD iN3 eD3.rD2','追猎 埋伏 招魂','ZrD3 YxB XdD2'],
  blood:['血宴','采血员 执杯人 随从 司祭 宴主 裁缝 巡演团','HsP R2 HhH HsN AkD2 HsP2.R DhH3','鲜酿 仪式 共饮 返场','jD2.hH2 fR2.dD iN3,R hH3.gD2','赴宴 血誓 饥渴','YtH2,N XhH3 ZkD2'],
  wall:['守护','卫兵 盾手 看门人 禁卫 监察官 重装兵 筑垒队','G A G.DhH A.KG G.R2 A.V G.A2','固守 结阵 增援 护城','iA,H3 fH2 mA,P2 hH3.dD','格挡 戒严 铁壁','YtH2,A TxB ZfH2'],
  tax:['储蓄','审计员 储备员 工程师 税官 评估师 监督官 执法队','DdP EdP MdM LdP2 EdM SdD1l G.EdP','拨款 周转 预支 透支','dM,D dP2,D eB.dD dM2','征税 留置 查扣','CdM TxB PxU2'],
  flame:['燎原','执火者 传薪人 司炉 燃灯者 炎骑 焚风卫 火枪队','DrD2 ErX2 HxD MrD3 WrD2 BrD2 Q.DgD','焚烧 燃尽 熔穿 赤雨','eD5 gD2 rD4.kD eD3.rD3','复燃 引火 余热','TxD3 YxD2 ZgD']
 }
 const tacticsFor=Object.fromEntries(Object.entries(tactics).map(([k,[way,...a]])=>[k,{way,parts:a.map(v=>v.split(' '))}]))
 const lineup=[],armies=[],extra=[],names=new Set(all.map(c=>c.name))
 const rarities=[7,17,27,37,39,44,48,49],fees=[1,2,2,3,4,1,3,6,4,5,2,1,3,2,5,4,2,7,3,1,1,2,3,4,3,5,6,5,2,1]
 const roleGrid='mvmrvmmbrvvmrvmrmbvrmmvrrmbvmm'
 // 精英与首领的前期爆发和单卡连续伤害降一档，避免先手直接封死低费单位。
 const softened={MrD3:'MrD2',ErD3:'ErD2',ErX2:'ErX',ErC:'ErU', 'ErC,D2':'ErC,D',
  ErB:'ErS2',DrD2:'DrD',ArD3:'ArD2',HxD2:'HxD',WrD2:'WrD',
  eD5:'eD4','eC,D3':'eC,D2','eD3,Zb':'eD2,Zb','gC,D2':'gC,D','gD2':'gD',
  XxD3:'XxD2',TxD3:'TxD2',YxD4:'YxD3',PxX3:'PxX2',PxB:'PxS2', 'TxB,D2':'TxB,D'}
 function compileSet(fi,team,enemy=null){
  const [group,wordList,icons,a,b,last,signature,flavor]=team,f=factions[fi]
  const setIndex=enemy?14+enemy.i:fi,tag=enemy?'E'+String(enemy.i+1).padStart(2,'0'):'C'+String(fi+1).padStart(2,'0')
  const words=wordList.split(' '),art=[...icons],power=!enemy?1.55:enemy.tier==='elite'?0.8:enemy.phase===2?2.7:enemy.tier==='hidden'?1.85:1.68
  if(words.length!==10||art.length!==10)throw Error('战役牌组缺少意象 '+group)
  const source=all.find(c=>c.fi===fi).refKey,distinct=new Set()
  return Array.from({length:50},(_,i)=>{
   const n=i+1,id=tag+'-'+String(n).padStart(2,'0'),row=Math.floor(i/10),col=i%10,unit=i<30,counter=i>=40&&i<=45
   const type=unit?'单位':counter?'反制':'指令',rank=rarities.includes(i)?3:(i*7+setIndex)%10<4?2:1
   const r=rng(27645+setIndex*673+i*439),pickOne=arr=>arr[Math.floor(r()*arr.length)]
   const t=tacticsFor[(counter?(i%2===0):(col+row+setIndex)%3===0)?b:a],j=unit?0:counter?4:2
   const word=words[(col+3*row)%10],slot=(setIndex+col+5*row)%t.parts[j].length
   let title=i===49?last:word+'·'+t.parts[j][slot]
   if(names.has(title))for(const suffix of t.parts[j]){
    if(!names.has(word+'·'+suffix)){title=word+'·'+suffix;break}
   }
   if(names.has(title))title=group.slice(0,2)+'·'+title.replace('·','')
   if(names.has(title))title=group+'·'+word+'·'+t.parts[j][slot]
   if(names.has(title))throw Error('重名 '+id+' '+title)
   names.add(title)
   let skill=i===49?signature:t.parts[j+1][(col+row*3+setIndex)%t.parts[j+1].length],kind=roleGrid[(i+setIndex*3)%30]
   if(unit&&i<5)kind=['m','v','m','r','v'][(i+setIndex)%5]
   let cost=unit?fees[i]:counter?1+i%3:[2,3,3,4,2,4,3,5,2,3][col]
   if(i===49)cost=6
   let list=skill.split('.')
   const add=op=>{if(op&&!list.includes(op))list.push(op)}
   if(enemy&&enemy.floor<=2)list=list.map(k=>softened[k]||k)
   if(unit){
    if(rank===3||cost>=5)add(pickOne(['Q','G','KP','V','J','A','R2','MsN','DdD','LdD','ErD2']))
    else if(cost>=2&&r()<.5)add(pickOne(['KP','G','R','MsP','DrD','ErS','EhH','KM']))
    if(enemy?.phase===2&&cost>=4)add('ErD')
   }else if(i!==49){
    const w=counter?list[0][0]:''
    if(cost>=3||rank===3)add(w+pickOne(counter?['rS2','hH2','dD','rD2','yH2']:['rS2','hH2','dD','rD2','yH2','rT2','yP2']))
    if(rank===3)add(w+(enemy&&enemy.tier!=='elite'?'rD':enemy?'hH':'hH2'))
   }
   let parsed=parseSpell(list,type)
   // 同一套牌不收录完全相同的动作。补足不同战术后再按新的技能预算计费。
   const key=()=>[type,unit?kind+cost:'',parsed.traits,parsed.effect].join('/')
   for(let attempt=0;distinct.has(key());attempt++){
    const tail=unit?['EhH','DrS2','MsP','KP','R','G','ErT2','A','DdD','J','Q']:['rT2','yH','hH','rD','yP','rS2','dD','yR2','rU','yA']
    add((counter?list[0][0]:'')+tail[(i+setIndex+attempt)%tail.length])
    if(attempt>tail.length)throw Error('动作重复 '+id)
    parsed=parseSpell(list,type)
   }
   distinct.add(key())
   if(!unit)cost=i===49?6:clip(Math.round((parsed.power-(power-1)*.84-(rank-1)*.18)/(counter?1.74:1.45)),1,counter?4:6)
   const role=unit?roleNames[kind]:''
   const budget=max(2,Math.round(1.74*cost+2.2+(rank-1)*.48+power-parsed.power*.86-({b:1.6,r:1.25,v:.45,m:0}[kind])))
   const attack=unit?clip(Math.round(budget*({b:.54,r:.44,v:.48,m:.45}[kind]+(r()-.5)*.14)-(parsed.flags.G?.75:0)-(parsed.flags.F?.6:0)),1,kind==='b'?6:8):null
   const defense=unit?max(1,budget-attack):null,opCost=unit?cost>=6||kind==='b'&&cost>3?2:1:null
   const c=register({id,fi,name:title,group,accent:enemy?.color||f.color,way:t.way,type,rarity:'0'.repeat(rank),role,cost,attack,defense,opCost,
    art:unit?pickOne(['枪','刃','矛','人','队','剑','锤','拳','刀','斧','盔','甲','爪','弓','镰']):art[(col+row*3)%10],emblem:art[(col+row*3)%10],
    refKey:source,ref:(enemy?.name||f.name)+' · '+group,flavor,expedition:enemy?.tier||'player',foe:enemy?.i??-1,
    index:i,unlock:!enemy&&i>=38?Math.floor((i-38)/3):-1,isNew:true,...parsed})
   extra.push(c)
   return c
  })
 }
 player.forEach((t,fi)=>lineup.push(compileSet(fi,t)))
 enemies.forEach(e=>armies.push(compileSet(e.fi,[e.hall,e.words,e.icons,e.a,e.b,e.last,e.spell,e.rule],e)))
 // 总部能力不挂在可抑制单位上。每个首领阶段拥有第二个独立的触发器。
 // 以己方回合、部署次数、阵亡次数或指令数计数。阶段切换后重新计数。
 const traits=['双灯会猎','极限作战','同心缝合','猎鲸号令','铳刃齐鸣','记恨','四象轮转','指令织机','逆鳞',
  '净化','丰收','狂猎','高桌礼法','血债','构图','三枚卵','报时','负石','接待','合奏','同行','禁令','重编','失谐','独奏','三席轮值']
 const secondary=[
  ['钉痕','deploy',3,'rT','每部署 3 名单位，随机一个敌军获得 1 层震颤。'],
  ['灌溉','turn',3,'yH2','每 3 个己方回合，随机一名友军恢复 2 血量。'],
  ['送葬','death',3,'rS','每有 3 名己方单位阵亡，随机一个敌军获得 1 层沉沦。'],
  ['整备','order',3,'dD','每打出 3 张指令，抽 1 张牌。'],
  ['家族印记','deploy',3,'xA','每部署 3 名单位，第三名获得 1 层重甲。'],
  ['上色','turn',3,'yP','每 3 个己方回合，随机一名友军获得 1 攻击。'],
  ['禁林灯火','turn',3,'rS','每 3 个己方回合，随机一个敌军获得 1 层沉沦。'],
  ['赦免','death',3,'yR','每有 3 名己方单位阵亡，随机一名友军获得再生 1。'],
  ['再登山','death',2,'yH2','每有 2 名己方单位阵亡，随机一名友军恢复 2 血量。'],
  ['编目','deploy',3,'xH2','每部署 3 名单位，第三名获得 2 血量。'],
  ['和声','order',2,'yN','每打出 2 张指令，随机一名友军攻血各 +1。'],
  ['戒指','death',2,'dD','每有 2 名己方单位阵亡，抽 1 张牌。'],
  ['审查','order',2,'rU','每打出 2 张指令，随机一名敌军攻击 −1。'],
  ['删节','deploy',3,'rB','每部署 3 名单位，随机束缚 1 名敌军。'],
  ['破音','death',2,'rD2','每有 2 名己方单位阵亡，随机一名敌军受到 2 点伤害。'],
  ['绝响','order',2,'yP2','每打出 2 张指令，随机一名友军攻击 +2。'],
  ['权限覆盖','deploy',3,'xG,A','每部署 3 名单位，第三名获得守护和 1 层重甲。']
 ]
 for(const e of enemies){
  e.skills=[{name:traits[e.i],text:e.rule}]
  if(e.i>=9){
   const [name,event,interval,spell,text]=secondary[e.i-9]
   e.skills.push({name,event,interval,spell,text})
  }
 }
 const panic=register({id:'STATUS-PANIC',name:'恐慌',fi:0,group:'难度 5',accent:'#ff395b',way:'负面状态',type:'指令',rarity:'衍生',role:'',
  cost:3,attack:null,defense:null,opCost:null,art:'眼',emblem:'眼',expedition:'status',foe:-1,refKey:all[0].refKey,ref:'战役 · 恐慌',flavor:'你听见背后有人一遍遍数着你的呼吸。',
  ...parseSpell(['dD','hD'],'指令'),effect:'抽 1 张牌，己方总部失去 1 点血量。'})
 panic.faction='无阵营'
 const enemyById=Object.fromEntries(enemies.map(e=>[e.id,e]))
 return {lineup,armies,extra,enemies,enemyById,panic}
})()
