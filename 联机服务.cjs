'use strict'
const PM=(()=>{
"use strict";
const packs=[[["控制部","e1af45",1,"uc",null,[["控制部文职","m1_121.DdT","卡","Control Team · Clerks",null,"PE-BOX","倒下的职员没有再回应呼叫，终端上还亮着最后一次工作记录。"],["控制部员工","m2_231.KG","人","Control Team · Agents",null,null,null]]],["情报部","c07fba",0,"ui",null,[["情报部员工","r3_231.KBrD1","眼","Information Team",null,null,null]]],["培训部","e89c63",1,"ut",null,[["培训部员工","m2!.EoP1.KG","书","Training Team",null,null,null]]],["安保部","90c258",2,"us",null,[["安保部员工","m3.G.A1.KA1","人","Safety Team",null,null,null]]],["中央本部","e0ce67",1,"uj",null,[["中央本部员工","v4!.Y1.KG","旗","Central Command Team",null,null,null]]],["惩戒部","df5139",2,"ud",null,[["惩戒部员工","v3.Q.MrX2","棒","Disciplinary Team",null,null,null]]],["福利部","67a5d9",2,"uw",null,[["福利部员工","r3.G.EnH2","药","Welfare Team",null,null,null]]],["记录部","b5beba",1,"ur",null,[["记录部员工","r4!.DdD2","纸","Record Team",null,null,null]]],["研发部","c79446",0,"ue",null,[["研发部员工","b5*.EdT.BdT","管","Extraction Team",null,"PE-BOX",null]]],["构筑部","dbdded",2,"ua",null,[["构筑部员工","m6*.G.A2.DhH3","楼","Architecture Team",null,null,null],["部门扩建","o3.dM.dT","门","Departments","lD","PE-BOX",null]]],["能源生产","88eed2",0,"lD",null,[["PE-BOX","o0~.dP","电","PE-Boxes","lE",null,null],["本能工作","o1.iH2,R","碗","本能工作","L",null,null],["洞察工作","o2.dD.iA","灯","洞察工作","L",null,null],["沟通工作","o1.iW,H1","信","沟通工作","L",null,null],["压迫工作","o2.eC,S","叉","压迫工作","L",null,null],["收容单元","m2_041.G.DdT","笼","收容单元","L","PE-BOX",null],["逆卡巴拉熔毁","o3!.bD2.dT","爆","Qliphoth Meltdown","lD","PE-BOX",null],["抑制核心","o4*.gC.dD","封","Sephirah Meltdown","lD",null,null],["能源配额","o3.dM,P.dD","电","Daily Cycle","lD",null,null]]],["主管权限","e6c87a",2,"lV",null,[["处决弹","o3!.iZ.dD2","弹","Bullet Research · Execution Bullet",null,null,null],["生命恢复弹","o1.lH3","药","Bullet Research · HP Bullet",null,null,null],["精神恢复弹","o1.iC,H2","滴","Bullet Research · SP Bullet",null,null,null],["减速弹","x1.TxB","靶","Bullet Research · Slow Bullet",null,null,null],["物理伤害护盾","x1.YtA2","盾","Bullet Research · Red Shield",null,null,null],["精神伤害护盾","x1.CyO","环","Bullet Research · White Shield",null,null,null],["侵蚀伤害护盾","o2.iA,R2","甲","Bullet Research · Black Shield",null,null,null],["灵魂伤害护盾","o2!.iO","翼","Bullet Research · Pale Shield",null,null,null],["兔子队呼叫","o4*.wX4.dS","枪","Rabbit Team","lD","镇压兔子队",null],["镇压兔子队","v2~_221.Q.KMrX1","枪","Rabbit Team","lD",null,null]]],["工具型收容物","68b6df",1,"L",null,[["特蕾西娅","o2.fH1.dD","琴","T-09-09",null,null,null],["渴望之心","o1.iP2,D1","心","T-09-77",null,null,null],["研究员的笔记","o2.iP2.dD","书","T-09-78",null,null,null],["血肉偶像","m3!.G.BvH1","柱","T-09-79",null,null,null],["巨树汁液","o1.iR3","树","T-09-80",null,null,null],["转性魔镜","o2.iL.dD","镜","O-09-81",null,null,null],["三月二十七日的避难所","o2!.lO","门","T-09-82",null,null,null],["我们可以改变一切","o2!.iZ.dM2","机","T-09-85",null,null,null],["黄泉列车","b5.MgD2","车","T-09-86",null,null,null],["人皮启示录","o2.uC.dD","书","T-09-90",null,null,null],["异世的肖像","x2.ZhH4","框","O-09-91",null,null,null],["你必须要幸福","o2.iN2,P1,D2","机","T-09-94",null,null,null],["荧光手镯","o1.iR2,H1h","环","O-09-95",null,null,null],["行为矫正仪","o2.iY,P1","盔","O-09-96",null,null,null],["古老的信念与承诺","o2.iP2,A","石","T-09-97",null,null,null],["回溯之钟","o6*.gL","钟","D-09-104",null,null,null]]],["装备提取","ef8d74",0,"lW",null,[["忏悔","m1.DhH1","棒","One Sin and Hundreds of Good Deeds · Penitence",null,null,null],["第四根火柴","v2.DrD2","焰","Scorched Girl · Fourth Match Flame",null,null,null],["噪音护甲","r2.ErS2","波","1.76 MHz · Noise","lB",null,null],["赤瞳","m3.V.DrB","眼","Spider Bud · Red Eyes",null,null,null],["悔恨","m2_221.DdD1.DrT1","锤","Forsaken Murderer · Regret",null,null,null],["此刻的神色","m2.G.DrS2","面","Today's Shy Look · Today's Expression",null,null,null],["孤独","r2.DyH2","灯","Old Lady · Solitude",null,null,null],["犄角","v2.Q.DqP1","角","Beauty and the Beast · Horn",null,null,null],["决死之心","m4!.V.F","剑","Crumbling Armor · Life for a Daredevil",null,null,null],["尖喙","v2_221.Q.AxD1","刀","Punishing Bird · Beak",null,null,null],["小小银河","r3.EiR2","星","Child of the Galaxy · A Galaxy",null,null,null],["谐律","b4.ErX2","炮","Singing Machine · Harmony",null,null,null],["碎肉锯","v3.MrX3","齿","All-Around Helper · Grinder Mk4","lE",null,null],["霜之碎片","m3.G.EeB","剑","The Snow Queen · Frost Splinter",null,null,null],["猩红创痕","r4.Q.WxD1","枪","Little Red Riding Hooded Mercenary · Crimson Scar",null,null,null],["魔弹","b5!_442.WrD2","枪","Der Freischütz · Magic Bullet",null,null,null],["庄严哀悼","r4!.F.DdD","棺","The Funeral of the Dead Butterflies · Solemn Lament",null,null,null],["明灯","r4.HrS2.BqH1","灯","Big Bird · Lamp",null,null,null],["薄暝","m7*.A2.V.Y1","剑","Apocalypse Bird · Twilight",null,null,null],["失乐园","b8*.EdD2.BfH1","翼","WhiteNight · Paradise Lost",null,null,null],["拟态","m6!.HsP1.WsH2","刃","Nothing There · Mimicry",null,null,null],["Da Capo","b7*.EgS3.WgD1","琴","The Silent Orchestra · Da Capo",null,null,null],["笑靥","m5.DrD3.A1","锤","Mountain of Smiling Bodies · Smile",null,null,null],["星之声","r5!.EgS2.BrD1","星","Blue Star · Sound of a Star",null,null,null]]],["考验警报","c2698d",2,"lH",null,[["绿色黎明","v1.DrX1","机","Green Ordeals · Dawn",null,null,null],["琥珀色黎明","v1.Q.DdT","牙","Amber Ordeals · Dawn",null,"PE-BOX",null],["绿色正午","r4.A1.WrX1","机","Green Ordeals · Noon",null,null,null],["绯红色黄昏","v5!.F.DrD3","轮","Crimson Ordeals · Dusk",null,null,null],["紫罗兰色午夜","b7*.BgT3.EgE","柱","Violet Ordeals · Midnight",null,null,null],["靛蓝色正午","m4.G.HsR1","队","Indigo Ordeals · Noon",null,null,null],["白色考验","x3*.PyA1.PxC","面","Ordeals of White",null,null,null],["琥珀色午夜","m6!.A1.DdS","牙","Amber Ordeals · Midnight",null,"琥珀色黄昏",null],["琥珀色黄昏","m3~_331.DdT.DrX1","牙","Amber Ordeals · Dusk",null,"PE-BOX",null]]],["总部·支援设施","b4c576",1,"lD",null,[["部门主厅","m3_151.G.SqH1","楼","Room Types · Main Room",null,null,null],["治疗发生器","r3_131.BnH1","机","Healing Generators",null,null,null],["电梯枢纽","v2_221.MqM","闸","Elevator Hubs",null,null,null],["集合指令","o2.fM.hH1","旗","Assembly Summons",null,null,null],["文职福利","x2.YtH1.YdT","卡","Clerk Benefit",null,"PE-BOX",null]]],["提取部·装备","ef8d74",0,"lW",null,[["翅振","m2_221.WsP1.DdT","羽","翅振",null,"PE-BOX",null],["悲鸣之楔","r3_231.WxS2.DdT","弓","悲鸣之楔",null,"PE-BOX",null],["E.G.O·黄蜂","b4!.WqP1.DrD2","刺","黄蜂",null,null,null],["青蓝创痕","v4!.MsP1.DdT","爪","青蓝创痕",null,"PE-BOX",null],["荣耀之羽","o3.iK1,A1.dT","羽","荣耀之羽","lB","PE-BOX",null]]],["主管权限","e6c87a",2,"lV",null,[["全属性抗性护盾","x2!.YtO.YhH1","盾","All-Type Damage Resistant Shield",null,null,null]]],["考验警报","c2698d",2,"lH",null,[["绿色黄昏","m5!.G.BqA1","机","绿色的黄昏 · 须到达之地",null,null,null],["终末螺旋","o6*.bX4.dT","炮","绿色的午夜 · 终末螺旋",null,"PE-BOX",null],["理解的果实","m2_121.DrS2.DdT","眼","紫罗兰的黎明 · 理解的果实",null,"PE-BOX",null],["起始的欢呼","x2.PxX2.PrD1","爆","血色的黎明 · 起始的欢呼",null,null,null]]]],[["一级安保","adce89",1,"K3",null,[["一级警备员","m1_121.KG.KAsH1","盔","K Corp. Class 1",null,null,null],["受威胁的警备员","m1_121.HsP1","人","Threatened K Corp. Class 1 Staff",null,null,null],["惊慌的警备员","v1.DqR2","盾","Unnerved K Corp. Class 1 Staff",null,null,null],["安保警棍","m2.AxS2","棒","Baton",null,null,null],["安保盾牌","m2_141.G.A1","盾","Shield",null,null,null],["复苏警卫·警棍","m3!.R2.WxT3","棒","Revived K Corp. Security (Baton)",null,null,null],["复苏警卫·盾牌","m3!.G.R2.HsA1","盾","Revived K Corp. Security (Shield)",null,null,null],["失控的安保系统","x2.PxS2.PyP1","眼","Hacked",null,null,null],["再起动","o2.iP1r,R2.dD","机","Revived",null,null,null],["安保复苏","o3!.dS.fH1","针","Revived K Corp. Staff",null,"复苏的安保人员",null],["复苏的安保人员","m2~_231.R2","盔","Revived K Corp. Staff",null,null,null]]],["二级检查站","56c3d6",1,"K3",null,[["检查站警备员","m2.G.V","盾","K Corp. Checkpoint Security",null,null,null],["冷静的警备员","r3_231.G.KAxD1","靶","Calm K Corp. Checkpoint Security",null,null,null],["沉默的警备员","m2.V.KG","面","Quiet K Corp. Checkpoint Security",null,null,null],["严厉的警备员","v3!.Q.MrB","棒","Stern K Corp. Checkpoint Security",null,null,null],["可靠的警备员","m4.G.A1.KHqR1","盾","Reliable K Corp. Checkpoint Security",null,null,null],["二级安保班","m4!.G.Y1.KP1","队","Class 2 Security",null,null,null],["检查站闸机","m2_051.G.DhH1","闸","K Corp. Checkpoint Security",null,null,null],["身份查验","o2.eB.dD","卡","Checkpoint Security",null,null,null],["禁止通行","x2.TxL","门","No Trespassing","ks",null,null],["可疑人员","o2.eS2,B","眼","Suspicious Individuals","ks",null,null],["强制拘束","o3.eB.eB","链","Restrain","ks",null,null],["检查站冲突","o3.wX3.hH1","盾","Canto III · Checkpoint","K",null,null]]],["三级切除科","e1eb87",2,"K5",null,[["三级切除人员","v4!.R2.HsP1","剑","K Corp. Class 3 Excision Staff",null,null,null],["切除科精锐","v5*.A1.R2.HsP1.WxD1","盔","K Corp. Class 3 · Elite","K3",null,null],["阻截入侵者","m3_241.G.EeB,U1w","矛","Impede the Intruder",null,null,null],["腐坏之刃","m3.V.WxD2w","刀","Decay Blade",null,null,null],["切除目标","o3!.eD3,D2w","靶","Excise Target",null,null,null],["腐坏安瓿","o2.eU1,D2","瓶","Decay Ampule",null,null,null],["安瓿注射","o1.iH1,H1r,R1","针","Ampule Injection",null,null,null],["再生安瓿启动","o2.iP2r,R2","药","Regeneration Ampule Activation",null,null,null],["三级强化人员","m5!.G.HsR2.AxD1","甲","K Corp. Class 3 Empowered Staff","ks",null,null],["过载恢复弹","r4.WqR2.HsP1","弹","Overloaded HP Bullet","ks",null,null],["治疗安瓿","x1.YtH2","滴","Healing Ampule Injection","ks",null,null],["应急投药","x2.ZhH3.ZyR1","针","Emergency Ampule Administration","ks",null,null]]],["无人机组","80ebbf",0,"K3",null,[["摄影无人机","r2_121.EdD","眼","K Corp. Filming Drone",null,null,null],["逮捕无人机","r3.EeB","网","K Corp. Arrest Drone",null,null,null],["再生无人机","r3_231.BqR1.KBqH1","机","Regen Drone",null,null,null],["遭入侵的再生机","b4.HrD2.DyH2","电","Hacked K Corp. Regen Drone",null,null,null],["展开机械臂","v2.Q.MqR1","爪","Hacked Regen Drone (arms extended)","kk",null,null],["寻找无人机","o2.dT.dD","靶","Looking for a Drone","kk","再生机体",null],["再生机体","r1~_121.EyR1","机","K Corp. Regen Drone",null,null,null],["现场摄录","x1.CdD.CyW","眼","K Corp. Filming Drones",null,null,null],["影像回传","o2.dD2","卷","Filming Drones · Singularity","K",null,null],["无人机拦截","x2.TxX2.TxB","网","K Corp. Arrest Drone",null,null,null],["恢复弹","o1.lH1w,H2","弹","HP Bullet","ks",null,null],["过载注射","o2!.iN2,D1,R1","针","Overloaded HP Bullet","ks",null,null]]],["奇点研究","8bffa1",0,"K",null,[["流泪之物·泪滴","o1~.iR1.hH1","滴","The Tearful Thing","K1",null,null],["泪水提炼","m3.G.EdT","管","Helapoiesis",null,"流泪之物·泪滴",null],["再生安瓿","o1~.iR1,R1w,H1","瓶","Regeneration Ampule Activation","K5",null,null],["安瓿生产线","r4!.EdT.BdTh","机","Helapoiesis",null,"再生安瓿",null],["生命复原","o4!.fH2.fR2","心","Singularity · Helapoiesis",null,null,null],["液化","o5*.eZ.hH2","滴","Helapoiesis · Overdose",null,null,null],["奇点的代价","o3.hD2.dD3","眼","The Tearful Thing","K1",null,null],["苦难的影像","b5!.ErS3.BdT","框","Backstory","K1","流泪之物·泪滴",null],["镜头中的灾难","x2*.XhI.XdT","眼","The Tearful Thing","K1","流泪之物·泪滴",null],["眼泪之源","m7*.G.A1.BfR1.HdT","滴","Backstory","K1","流泪之物·泪滴",null],["禁忌 K185","o3!.eC,B","封","Taboo K185",null,null,null]]],["十一巢","9fbd69",2,"K",null,[["食品资源开发部","r4!.EdD.BqH1","瓶","K Corp. Department of Food Resource Development",null,null,null],["食品部研究员","m2_221.DqR1.DdD1","书","K Corp. Department of Food Resource Development",null,null,null],["概念焚烧机","b6*.EeC.WxD2","焰","Concept Incinerator",null,null,null],["技术解放事件","o4!.gS2.dD2","机","Technology Liberation Alliance",null,null,null],["卡尔夫镇","m4_351.G.DhH2.DqR1","楼","Calw",null,null,null],["卡尔夫惨剧","o4.bD2.dD","火","Calw · Canto III",null,null,null],["K-02支部","m5!.G.EnA1.DdD","门","Location · Branch K-02","K4",null,null],["鸡肉店的委托","o2.dD.hH2","信","Eunbong’s Bar & Fryers",null,null,null],["菩萨炸鸡","m1_121.DqH1,R1","碗","Bodhisattva Chicken",null,null,null],["头鸡附身","o2.uC,S1","面","Headchicken a.k.a. Bongy",null,null,null],["眩晕的警备员","m1_131.DrS1","盔","Stunned K Corp. Checkpoint Security","K3",null,null],["困惑的警备员","r2.HqP1","人","Confused K Corp. Checkpoint Security","K3",null,null],["恍惚的警备员","v2.MrS2","棒","Hazed K Corp. Checkpoint Security","K3",null,null],["招架不住的警备员","m3.DyR3","盾","Swamped K Corp. Checkpoint Security","K3",null,null],["头鸡安保队","m4!.V.DdS","队","Chicken-headed K Corp. Checkpoint Security","K3","附身的安保",null],["附身的安保","m2~_231.G","面","Chicken-headed Security","K3",null,null]]],["警备战术","c4dbb8",1,"kd",null,[["近距离射击","o2.eX4","枪","Proximity Shooting",null,null,null],["无人机后撤","o1.iL.hH1","翼","Retreat",null,null,null],["闪光压制","o2.rB.rS2","星","Flash",null,null,null],["弱点扫描","o1.eS2.dD","靶","Scanning for Weaknesses","kf",null,null],["阻挠移动","x1.TxB.TyR1","链","Impeding Movement","kf",null,null],["制服目标","o3.eB,D2","棒","Neutralize Target","ka",null,null]]],["无人机组·应急程式","80ebbf",0,"kr",null,[["治疗弹投放","r3_231.EoR1.BhH1","药","Administering HP Ampule",null,null,null],["抗性安瓿","o1.iA1r,H1","瓶","Administering Resister Ampule",null,null,null],["腐坏弹发射","b5!.ErU1.WxS2","弹","Discharging Decay Ampule",null,null,null],["回避机动","x2.YtL.YhH2","翼","Initiating evasive maneuver",null,null,null],["持续交战","o2!.iP1,Ff.dD1","枪","Continue engaging.",null,null,null]]],["检查站·警棍组","59bda9",1,"ka",null,[["保安突袭","v2_221.MrT1,U1w","棒","Raid",null,null,null],["压倒拘捕","o2.eT2,E,B","链","Takedown",null,null,null],["恢复弹启动","x2.YtR2.YdT","针","Activate HP Bullet",null,"再生安瓿",null],["恐惧装置","r3_131.BwS1.G","机","Terror Device",null,null,null],["紧张戒备","m2_131.G.HqR1","盾","Nervous",null,null,null]]],["复苏警卫·盾阵","70b699",2,"kv",null,[["警卫庇护","m3.G.EnR1","盾","Shelter",null,null,null],["盾墙封锁","m4!.G.AxT3,E","闸","Blockade",null,null,null],["相互掩护","o2.iG.iA1","盾","Cover",null,null,null]]],["三级切除科·强化","e1eb87",2,"K5",null,[["高阶安瓿","o3!.iN1,R3.dT","针","High-grade Ampule",null,"流泪之物·泪滴",null],["切除科诱敌","m5*_352.G.HrU1.DdT","靶","Aggro",null,"再生安瓿",null]]]],[["时间征收局","dba645",1,"T",null,[["时间税征收员","m2_231.MrB.KP1","钟","T Corp. Time Collections Agency",null,null,null],["二级征收员","m2_231.G.WxT3","棒","Class 2 Collection Staff","T1",null,null],["三级征收员","v4!_441.Q.MrT3,E","盔","Class 3 Collectors","T1",null,null],["四级征收员","r5*_441.Y1.ErB","旗","Class 4 Collector",null,null,null],["征收局怀表","o0~.dP.dDm","钟","T Corp. · Issued watch",null,null,null],["追缴时间税","o2.eB.dT","沙","Time Tax",null,"征收局怀表",null],["没收未登记发明","o2.eC.dT","齿","Unregistered Inventions",null,"征收局怀表",null],["缴纳罚金","x1.CdT.CdD","卡","Time Collections Agency · Fines",null,"征收局怀表",null],["逮捕逃税者","o3.eB,D1,L","链","Tax Evaders",null,null,null],["征收局出勤","v2_221.KP1.MdT","门","T Corp. Collectors",null,"征收局怀表",null]]],["二级征收科","c69554",0,"T5",null,[["征收准备","m1_121.ErT3","棒","Prepare to Collect",null,null,null],["武力压制","m3_331.EeT3,E","拳","T Corp. Martial Suppression",null,null,null],["执行征收","o2.eD2t,Et,Bt.dT","卷","Execute Collections",null,"征收局怀表",null],["借用时间","o1.dP2.hD1","钟","Borrow Time",null,null,null],["黄金时刻·对峙","m4!_341.G.V.HrT3","沙","Golden Time - Standoff",null,null,null],["征收局格斗术","v3_231.F.WxT2","拳","T Corp. Martial Arts",null,null,null],["暂缓时间","o2!.eB,T3","钟","Time Moratorium",null,null,null],["时间债务","x2.TxT3,E,D1","链","Time Moratorium · Tremor Burst",null,null,null],["锁定时刻","x1.PxB","锁","Lock",null,null,null],["借来的时速","o1.iQ,M","翼","Borrowed Time · Haste",null,null,null]]],["三级征收科","f7d884",1,"T4",null,[["加速切断器","v4.Q.WxB","斧","T Corp. Accelerated Amputator",null,null,null],["勒令停止","o3.wB.wT3.wD2","手","I Command Thee Halt",null,null,null],["召来时间","m3.G.HdT","钟","I Shall Summon the Time",null,"征收局怀表",null],["黄金时刻·提取","r4!_341.BrT3.EdT","滴","Golden Time - Extracting",null,"征收局怀表",null],["物理扭曲场","m5*.G.A1.BrB","环","T Corp. Physics Distortion Field",null,null,null],["振幅转换","o2.eT3,E,D1.dD","波","Amplitude Conversion",null,null,null],["链式震颤","o3!.gD1.gT3.gE","链","Tremor - Chain",null,null,null],["征收前夜","r2_221.ErT3.KG","灯","Let Us Prepare to Collect",null,null,null],["三级·无力化","m4_341.G.EeB,T3","棒","Class 3 Collector - Neutralize","T1",null,null],["三级·镇压","v4_431.MrT3,E","盔","Class 3 Collector - Suppress","T1",null,null]]],["暴力征收科","d28142",0,"T3",null,[["暴力征收人员","v4!_441.MrT3.WxE,D2t","人","T Corp. Class 3 VDCU Staff",null,null,null],["微腔模块","r3_331.ErT4.KBrD1","齿","T Corp. Microcavity Module",null,null,null],["T-3征收锤","m4_341.A1.WxT3,E","锤","T-3 Collector Mace",null,null,null],["征收锤·全功率","o4!.eT6,E,D3","锤","T-3 Collector Mace Max Activation",null,null,null],["暴力征收","o3.eD3,D3t.dT","拳","Violent Collections",null,"征收局怀表",null],["微腔借时","m3.V.AxT3","沙","Borrowed Time - Microcavity",null,null,null],["黄金时刻·微腔","b5*_442.EgT3.WgD1t.WgE","波","Golden Time - Microcavity",null,null,null],["从速执行公务","o2.iQ,P1.iM","羽","Expeditious Execution of Official Duties",null,null,null],["振幅纠缠","o2.eT4.eT4","环","Amplitude Entanglement",null,null,null],["振幅爆发","o2.gD2t.gE.dD","爆","Tremor Burst",null,null,null]]],["时间轨道","ffe289",2,"T",null,[["时轨公司钟楼","m6*_562.G.BdM.BdDm","钟","District 20 · TimeTrack",null,null,null],["时间存储装置","m2_141.DdT","盒","Singularity · Time Storage",null,"征收局怀表",null],["时间工资","o2.dM","电","Workers · Time Salary",null,null,null],["时间交易","o2!.dM,P.dT","秤","Singularity · Time",null,"征收局怀表",null],["延长一天","o4*.dM2.dD","钟","Singularity · Hours",null,null,null],["压缩工时","o1.dT2","沙","Time Compression",null,"征收局怀表",null],["抽取时间","b4_341.ErB.LdT","管","Singularity · Collection",null,"征收局怀表",null],["TT2协议","o4*.iL.iL.dD2","环","TT2 Protocol · Lobotomy Corporation","T",null,null],["时间加速","o2.iF,M","翼","TimeTrack · Time Acceleration",null,null,null],["时间流速差","x3.TxB.TxT3,E","钟","Singularity · Flow of Time",null,null,null]]],["二十区","9f997f",2,"T",null,[["二十区工人","m1_121.DdT.DrT1","人","District 20 · Workers",null,"征收局怀表",null],["二十区发明家","r2_121.DdD1,P1m","齿","District 20 · Inventions",null,null,null],["蒸汽机","v3_331.A1.KMqM","机","District 20 · Steam Technology",null,null,null],["蒸汽运输机","b6!_552.A1.WrT3,E","车","Steam Transport Machine",null,null,null],["褪色街巷","m3.G.ErS2","街","District 20 · Colour",null,null,null],["色彩征收","o2.gS1.dT","滴","Singularity · Colour",null,"征收局怀表",null],["街头的时钟","m2.V.AxB","钟","District 20 · Time",null,null,null],["工厂烟囱","r3.DwS2","楼","District 20 · Factories",null,null,null],["发明审查","x2.PxC","纸","Unregistered Inventions",null,null,null],["蒸汽都市","o4!.dD2.dMm","楼","TimeTrack · District 20",null,null,null]]],["技术合作","80bbc6",2,"T",null,[["时间采集器","r3_331.EdT.R1","管","W Corp. · Time Collection",null,"征收局怀表",null],["列车时空封存","m4.G.A1.DdT","车","W Corp. · WARP",null,"征收局怀表",null],["克隆舱加速","v5!.Q.KP1.MdS","盒","R Corp. · Singularity",null,"短时克隆体",null],["短时克隆体","v2~_221.Q","人","R Corp. · Cloning",null,null,null],["脑叶时间循环","o3.iL.dM","钟","Lobotomy Corporation",null,null,null],["九人会的镜子","m4!_341.DdD1.DrT3,E","镜","League of Nine Littérateurs · Mirror",null,null,null],["镜中征收员","v2~_321.MrT3","人","Imagined T Corp. Class 3 Collector","T1",null,null],["九人会旧忆","o3!.dS.dD","书","Reminisced League of Nine","T1","镜中征收员",null],["折射的征收队","v5_451.EgT3.WxE,D2t","队","Refracted","T1",null,null],["技术回收局","m5*.G.EeC.EdT","门","Technology Recollection Agency","T1","征收局怀表",null]]],["时间杀人事件","9e7da6",1,"T2",null,[["被夺走的时间","o2.eD2b,B.dT","钟","Time Manipulation",null,"征收局怀表",null],["失时现场","m2.G.DrB","街","TimeKilling",null,null,null],["杀时事件","o4!.gB.gD2t.gS1","刀","Intervallo IV · Timekilling Time",null,null,null],["收集怀表","r3_331.EdT.DdT","钟","Pocket Watches","timetoll","征收局怀表",null],["时间操纵","b5!_451.ErB.WxT3","波","Time Manipulation",null,null,null],["时间谋杀案卷","o2.dD1,D1m.rT2","卷","Intervallo IV · Observation Logs",null,null,null],["时间杀人现场调查","r4_341.EdD.KG","靶","Intervallo IV · LCB",null,null,null],["时间连环案","x3*.XhI.XxB","沙","TimeKilling",null,null,null],["调查过期税款","v3_331.MdD.KP1","纸","Time Collections Agency · Time Tax","T",null,null],["时间终止","o6*.gB.gT3.gE.gD2","钟","Time Manipulation",null,null,null]]],["时间征收局·查验","c69855",0,"TE",null,[["征收临检","m2_221.EeT2.WxT1,E","纸","Collection Stop-and-search",null,null,null],["时刻咬合","v3_331.ErT2.WxT1,E","齿","Interlocking Moment","TR",null,null],["黄金时刻Ⅰ","m3_241.G.HrT2.DgE","钟","Golden Time I",null,null,null],["时序互锁","o2.eT2.eT2.gE","链","Interlocking Time",null,null,null],["时间反冲Ⅰ","x2.YxT3,E.YtH1","沙","Time Recoil I",null,null,null]]],["时间征收局·镇压","f7d884",1,"TT",null,[["时间捕网","r3_231.ErB.BrT1","网","T Corp. Time Snare",null,null,null],["交出怀表","o2.eU2,B.dT","钟","Your Timepiece If You Will","TN","征收局怀表",null],["原地不动","x2.TxB,U2.TxT2","手","Stand Still",null,null,null],["时间迟滞","m4!_341.V.AxBt,T3","沙","Time Delay",null,null,null],["黄金时刻Ⅱ","b5!_442.ErB.WxD2b","钟","Golden Time II",null,null,null]]],["回忆中的征收局","82b6bd",2,"TR",null,[["借时预备","m1_111.DdT.KG","钟","Ready to Borrow Time","TE","征收局怀表",null],["时间虹吸","r4!_331.WxU1.WdT","管","Siphon Time",null,"征收局怀表",null],["瞬时加速","v3_321.Q.MdP.DrB","齿","Accelerating Moment",null,null,null],["时间逆转反作用","o3!.iL.dS.dP","镜","Time Reversion Retroaction",null,"镜中征收员",null],["时间反冲Ⅱ","x3*.TxL.TdT","钟","Time Recoil II","TT","征收局怀表",null]]]],[["兔子队","ee7944",0,"R1",null,[["第四集团军·兔子","v2_221.Q.KP1","盔","R Corp. 4th Pack Rabbit",null,null,null],["放牧","v1_121.MdT","枪","Graze the Grass",null,"兔子队弹药",null],["兔子队弹药","o0~.iP1","弹","Ammo",null,null,null],["集中射击","o2.eX3,X2f","枪","Concentrated Fire",null,null,null],["迅速压制","v4!.Q.ErB","机","Quick Suppression",null,null,null],["跃跃欲试","v2_121.Q.F","牙","Raring to Graze",null,null,null],["兔子队闪避","x1.YtO","翼","R Corp. 4th Pack Rabbit · Evade",null,null,null],["锲而不舍","m3.HsP1.KG","刀","Doggedness",null,null,null],["高速突袭","o2.iQ,P1,M","翼","Haste",null,null,null],["兔子充能","r2.EiK1","电","Charge",null,null,null]]],["兔子队长","efbe67",1,"RR",null,[["针点射击","r3!.J.KBrD1","靶","Pinpoint Shot",null,null,null],["饥饿兔子","v2_321.MsD1","牙","Starved Rabbit",null,null,null],["灵巧野兔","v3!.Q.MsP1","盔","Nimble Hare",null,null,null],["野性模式","o4*.iF,Q,P2","刀","Savage Mode","rr2",null,null],["连绵斩击","m4!.F.WxD1","刃","Rapid Gashes",null,null,null],["兔子队长","v6*.Q.KP2.Y1","旗","Rabbit Team Captain","rrabbit",null,null],["兔子小队","r4.KBrD1.EdT","队","Rabbit ×3",null,"兔子队弹药",null],["兔子队之书","o2.dD2,P1f","书","Book of the Rabbit Team","rr2",null,null],["满腹而归","x2.YxX3","靶","Stuffed Bun",null,null,null],["队长的狩猎","o3!.eD3,D2f","角","Myo's Prowess","rrabbit",null,null]]],["驯鹿队","73d3cc",1,"R2",null,[["第四集团军·驯鹿","r3.KBrS1.WxS1","角","R Corp. 4th Pack Reindeer",null,null,null],["精神冲击","o1.eS2,D1","波","Mind Strike",null,null,null],["剥离浪潮","r4_331.EgS1.WxD1s","电","Flaying Surge",null,null,null],["精神鞭笞","b5!.ErS2.WxD2s","波","Mind Whip",null,null,null],["脑波聚焦","o2.iP2,K1","角","Brainwave Focus",null,null,null],["韧性","m2_141.G.HsR1,H1f","盾","Tenacity",null,null,null],["驯鹿队规避","x1.PxS3","角","R Corp. 4th Pack Reindeer · Evade",null,null,null],["精神粉碎","o5*.gS2,D2","爆","Mind Crush","rr2",null,null],["神经紧绷的驯鹿","r2.V.AxS1","人","Nervous Caribou","RR",null,null],["疲惫驯鹿","m2_231.DrX1s,S2","角","Tired Reindeer","RR",null,null]]],["驯鹿队·蓄能","86afed",1,"R3",null,[["能量打击","r3.ErD1.KP1","电","Energy Strike",null,null,null],["散乱齐射","o2.rD2.rD1","弹","Unfocused Volley",null,null,null],["专注","m2_131.G.KBrD1","眼","Concentration",null,null,null],["能量凝聚","o2.iA.dT","球","Energy Condensation",null,"蓄积电荷",null],["蓄积电荷","o0~.dP1,P1c","电","Charge",null,null,null],["脑波聚能角","b4.KP1.EdT","角","Brainwave Charge-focusing Antlers",null,"蓄积电荷",null],["充能粉碎支援","x2.YxD2.YdT","波","Charged Pulverization Support",null,"蓄积电荷",null],["驯鹿队长","r6*.EgS2.KBrD2","盔","Reindeer Team Captain","rdeer",null,null],["濒危驯鹿","v3.DqP2.KG","角","Endangered Rangifer","RR",null,null],["驯鹿队之书","o3!.dD2.rS2","书","Book of the Reindeer Team","rr2",null,null]]],["节日勤务","f1a7a5",1,"R4",null,[["节日班驯鹿","r3.KG.HrS1","角","R Corp. 4th Pack Reindeer · Holiday Shifts",null,null,null],["节日加班","v2.Q.HsP1","钟","Energy Strike · Holiday Shifts",null,null,null],["圣诞彩光","o2.rD1.rS2.dT","星","Concentration · Christmas Colors",null,"蓄积电荷",null],["驯鹿烟火","b5!.WgD1","星","Mind Whip · Fireworks",null,null,null],["闪耀的能量","o2.fR1.dT","电","Energy Condensation · Sparkling",null,"蓄积电荷",null],["欢乐鹿角","m3.G.KA1","角","Jolly Antlers",null,null,null],["战友的颂歌","m4.DfP1.DdT","琴","Carol of Dying Comrades",null,"蓄积电荷",null],["驯鹿小队","m2.KV.KP1","队","Reindeer ×4","RR",null,null]]],["犀牛队","c7a075",2,"R5",null,[["第四集团军·犀牛","m3_141.G.A1.MsP2","甲","R Corp. 4th Pack Rhino",null,null,null],["沉重挥击","m3.WxT3","锤","Weighty Bash",null,null,null],["拆毁","o3.eX4,X2a","靶","Demolish",null,null,null],["犀牛冲撞","v5!.A1.MrX3","角","Rhino Ram",null,null,null],["生物电感应","x2.YtA1.YdT","电","Bioelectricity Induction",null,"蓄积电荷",null],["四型装甲增压","o3!.iA2,M","甲","Activate rrR-#4 Suit Pressurization",null,null,null],["机动训练","o1.iQ,P1f","旗","Maneuver Training",null,null,null],["犀牛队长","m7*.G.A2.MgX2","盔","Rhino Team Captain","rrhino",null,null],["沉重冲击","o3.wX3.wT3","锤","Bulky Impact","RR",null,null],["震地","o5*.gX3.gT3.gE","爆","Ground Crash","rr2",null,null],["沉重的有蹄类","m4_141.G.A2.MrT2","盾","Bulky Ungulate","RR",null,null],["莽撞犀牛","v3.Q.MsD1,A1","角","Brash Rhinoceros","RR",null,null],["无畏犀牛","m5!.V.A1.HsP1","盾","Bold Rhino","RR",null,null],["犀牛队之书","o2.iP1a,A1","书","Book of the Rhino Team","rr2",null,null]]],["第四集团军指挥部","c14d36",2,"rorg",null,[["第四集团军指挥官","r6*.Y1.EeB","旗","Fourth Pack · Commander","rn",null,null],["战斗指挥","o3!.fP1.cH1","旗","Battle Command","RR",null,null],["处决令","o4*.eZ","纸","Disposal","rr2",null,null],["老练经验","x2.YtP1,A1","盔","Finely Aged Experience","RR",null,null],["集团军集结","m4.KG.EdS","队","Fourth Pack",null,"第四集团军克隆体",null],["克隆","o2.dS","盒","Clone","rr2","第四集团军克隆体",null],["第四集团军克隆体","m2~_221.KP1","人","Singularity · Clones",null,null,"面罩与装甲上的磨痕完全一样。"],["孵化场","m5!.G.BdS","管","Singularity · Hatchery",null,"第四集团军克隆体",null],["克隆淘汰","o2.iZ.dD1,D1c","刃","Singularity · Selection",null,null,null],["时轨加速","o2.dM.dT","钟","Relationships · R Corp.","T","蓄积电荷",null]]],["设施镇压协议","eb9654",0,"rb",null,[["协议启动","o3!.dS.dT","纸","Protocol Start",null,"封锁区兔子",null],["封锁区兔子","v2~_221.Q.MrX1b","盔","Rabbits Info & Behavior",null,null,null],["部门隔离","x2.TxB.TxX1,X1c","闸","Facility Map",null,null,null],["能源支付","o1.dT2","电","Cost",null,"蓄积电荷",null],["半数损失","x2.YdD.YyP1","队","50% of the Rabbit Units eliminated",null,null,null],["八成损失","m3.Q.DrD2","枪","80% of Rabbit Units eliminated",null,null,null],["全队覆灭","o3.gD1.dD2","盔","All Rabbit Units eliminated",null,null,null],["清扫完成","o2!.wX2.dD","封","Completion",null,null,null]]],["第二集团军","b48662",0,"R",null,[["第二集团军·鼠","v2_221.J.MdP","盔","Second Pack · Rats",null,null,null],["第二集团军·公羊","v4!_441.MpX1.MsA1","角","Second Pack · Rams",null,null,null],["第二集团军·驯鹿","r3_231.KP1.EoQ","角","Second Pack · Reindeer",null,null,null]]],["兔子队","ee7944",0,"R",null,[["兔子队短刃","o2.iJ,P1.dT","刀","Fourth Pack · Rabbits · Daggers",null,"兔子队弹药",null],["无差别扫射","x3.TbX2.TdS","枪","Rabbits · Indiscriminate Fire",null,"封锁区兔子",null]]],["驯鹿队","73d3cc",1,"R",null,[["驯鹿队电杖","r2_121.KBrS1.WdT","电","Reindeer · Staves",null,"蓄积电荷",null],["偏头痛","x1.YxS2.YtP1","波","Reindeer · Migraines",null,null,null],["精神崩溃","o3.bX1.gD2s.dT","角","Reindeer · Nervous Breakdown",null,"蓄积电荷",null]]],["集团军司令部","c14d36",1,"R",null,[["最高指挥官","r6*_451.KBrD1.EvK1","旗","Supreme Commander",null,null,null],["渡鸦处置队","b5!_441.WxD2w","羽","Ravens · Disposal Unit",null,null,null]]],["犀牛队","d6b873",2,"R",null,[["犀牛外骨骼","m3_231.G.HsA1.DdT","甲","Rhinos · Exoskeletal Suits",null,"蓄积电荷",null],["犀牛队巨锤","m4_341.A1.MrT3.WxE,X1","锤","Rhinos · Massive Hammers",null,null,null],["能量爪","o2!.iP2,M.dT","爪","Rhinos · Energy-based Claws",null,"蓄积电荷",null],["长期疲劳","x2.YtA1.YxB,U1","甲","Rhinos · Chronic Fatigue",null,null,null],["失控暴走","v5!_551.MbX2.A1","角","Rhinos · Rampages",null,null,null]]]],[["WARP列车","4b93df",0,"wtrain",null,[["WARP列车","v6*_452.Q.ErL","车","WARP Train",null,null,"对站台上的钟来说，一次旅程只过去了短短几秒。"],["头等舱","m3_141.G.EnH1.MqM","门","First Class",null,null,null],["休眠舱","x2.YtL","棺","First Class · stasis",null,null,null],["跃迁技术","o2.uL.dD1","环","Singularity · Warp",null,null,null],["原状复原","o1.iL.dP1","机","Restoration",null,null,null],["车厢清扫","o4!.wL","车","WARP Cleanup Crew","r103",null,null],["WARP清扫人员","m2_231.EdT","盔","WARP Cleanup Agent","WW","列车清扫手册",null],["列车清扫手册","o0~.iH1","书","Train Cleanup Manual","W8",null,null],["清扫人员之书","o2!.dD2.dT","书","Book of a WARP Cleanup Agent","WW","列车清扫手册",null],["次元裂缝","b4!.ErL","环","Dimensional Rift","WW",null,null]]],["清扫队","84c5ed",0,"WW",null,[["空间切割","o3!.eD3,L","刃","Rip Space",null,null,null],["空间涟漪","r2_121.ErS1,T1","波","Ripple",null,null,null],["回溯","x2!.TxL.ThH1","钟","Rewind",null,null,null],["过度充能","o2.iP3,B","电","Overcharge",null,null,null],["能量循环","m2_221.EdP1.DqM","电","Energy Cycle",null,null,null],["跃击","v3!.Q.MrD1","刀","Leap",null,null,null],["清扫队·第一幕","m4.KG.EvH1","队","Act 1 · WARP Cleanup Agent ×4",null,null,null],["清扫队·第二幕","r5!.KBrD1.EdT","旗","Act 2 · WARP Cleanup Agent",null,"列车清扫手册",null],["超载充能","b5_532.WsD1","电","Overloaded Charge",null,null,null],["空间撕裂者","b7*_542.ErD3,Lw","刺","Space Ripper",null,null,null]]],["二级清扫人员","69a1c1",1,"W6",null,[["二级清扫人员","v2_221.Q.MsM","人","W Corp. L2 Cleanup Agent",null,null,null],["自我充能","m2.LdP1","电","Self-charging",null,null,null],["无线电通讯","o1.dD1l.dT","网","Radio Comms",null,"列车清扫手册",null],["能量电流","r3.ErD1.WxT2","电","Energy Current","W7",null,null],["坚韧精神","m3_141.G.A1.HsH1f","盾","Enduring Spirit","W7",null,null],["沉默寡言","x2.YxS3","面","Taciturn","W7",null,null],["清扫支援","r2.KG.EoH2","队","Cleanup Support","W8",null,null],["展开充能屏障","o2.iA1,G","盾","Deploy Charge Barrier","W8",null,null],["充能屏障","x2!.YtA1,H2","盾","Charge Barrier","W8",null,null],["熟练清扫","v3.Q.LdD1","刃","Cleanup Mastery","W8",null,null]]],["三级清扫人员","3eaef5",2,"W3",null,[["三级清扫人员","v3_331.MdP1","盔","W Corp. L3 Cleanup Agent",null,null,null],["次元切口","r3.ErB","刺","Dimensional Slit",null,null,null],["中空次元","x3!.XxL","环","Hollow Dimension",null,null,null],["放空思绪","o1.iC,M","面","Emptied Thought",null,null,null],["清扫示范","v4!.UxM","刀","Cleanup Demonstration",null,null,null],["撕裂","m1_211.WxX1w","刃","Rip","W4",null,null],["空间撕裂","v5!.Q.J.WsD1","刃","Rip Space","W4",null,null],["快速充电","o1!.iM.dP1","电","Quick Recharge","W4",null,null],["破碎意志","o2.eBs,S3","镜","Broken Spirit","W4",null,null],["三级清扫队长","r5*_341.Y1.KUxM","旗","W Corp. L3 Cleanup Captain","W2",null,null]]],["次元折射刃","a9bafa",2,"W5",null,[["E.C.","v2.EdP1","电","E.C.",null,null,null],["跳跃斩","v3_321.Q.MsJ","刀","Leap",null,null,null],["次元魔刃","m4!.F.MsP1","剑","Dimensional Demon Edge",null,null,null],["充能闪避","x1.YtL.YxS1","翼","Charged Evade",null,null,null],["次元折射刃·七型","o4*.iQ,F,M","刃","Dimensional Refraction Edge - Type: Blade Mk7",null,null,null],["D.D.E.D.R.","b6!_552.ErX4,Lb","爆","D.D.E.D.R.",null,null,null],["斩击脆弱","o1.eU1w,X2","刺","Slash Fragility",null,null,null],["次元撕裂","o3!.eL.dT","环","Dimensional Rift","W3","次元切隙",null],["次元切隙","o1~.eD1,Lt","环","Dimensional Slit","W3",null,null],["折射刃充能","m3.HsP1.BsH1","电","Charge",null,null,null]]],["拥堵清扫装甲","62d9ef",2,"W1",null,[["四级清扫人员","m6*_362.A2.G.EnM","甲","W Corp. L4 Cleanup Agent - CCA",null,null,null],["拥堵清扫","v4_441.MsA1","轨","Congestion Cleanup",null,null,null],["推进肘刃","v3.Q.WxX1","刃","Boost Elbow Blade",null,null,null],["CCA超负荷","o2.iN1,A1","甲","CCA Overcharge",null,null,null],["撕裂空间·超速","b7*.ErD4.EgT2","爆","Rip Space - CCA Overdrive",null,null,null],["防御性充能","o2.iG,A1.dP1","盾","Defence-Oriented Charge",null,null,null],["拥堵清扫装甲","m4!.A2","甲","Congestion Cleaning Armour",null,null,null],["停运列车装甲","m5!.G.V.A1","车","Armour for Cancelled Trains",null,null,null],["停滞","x1.PxB,T1","锁","Immobilized",null,null,null],["超载锁定","o2.eBt,T2","靶","Overcharge · Immobilized",null,null,null]]],["列车事件·乘客","dc6a75",0,"wpr",null,[["饥渴的血袋乘客","m1_111.DdT","人","Craving Bloodbag Passenger",null,"凝血手臂",null],["凝血手臂","m1~_221.HsR1","手","Coagulated Arm",null,null,null],["硬血锯刃","o2.eD2.eD1","刃","Hardblood Jag",null,null,null],["采血","o1.eD1.hH1","滴","Collecting Blood",null,null,null],["暴力的血袋乘客","m2_321.MsD1.WsH2","爪","Violent Bloodbag Passenger","wpv",null,null],["硬血切片","o2!.eX4,D1w","刀","Hardblood Slice","wpv",null,null],["好斗的血袋乘客","v2_221.MsP1","拳","Aggressive Bloodbag Passenger","wpa",null,null],["硬血打击","m3.ErX2.WsH1","拳","Hardblood Strike","wpa",null,null],["爆裂血袋","x2.ZdS","爆","Burst Bloodbag",null,"凝血手臂",null],["血袋义体收尾人","r4!.A1.WxB","机","Bloodbag Prosthetic Fixer","wpx",null,null]]],["列车事件·清扫人员","c24858",1,"wn",null,[["无情的血袋清扫员","v3!.Q.WsH1","盔","Merciless Bloodbag Cleanup Agent",null,null,null],["向下刺击","o2.eD3","刺","Stab Down",null,null,null],["硬血武器","o1.iP1,P1f","刀","Hardblood Weapon",null,null,null],["电力泄露","x1.PxT3,E","电","Power Leakage",null,null,null],["狂暴的血袋清扫员","m3_331.F.WsD1","斧","Feral Bloodbag Cleanup Agent","wf",null,null],["血袋劈砍","m2_321.MsH1","刃","Cleave","wf",null,null],["饥饿的血袋清扫员","r3.ErT2.HsP1","矛","Hungering Bloodbag Cleanup Agent","wa",null,null],["扯开伤口","o2!.eD2w,D1,S1","爪","Tear Up Wound","wa",null,null],["硬血鱼叉","b5!.ErB.WxD1","矛","Hardblood Harpoon","wpx",null,null],["鱼叉标记","o1.eB,U1w","靶","Harpoon Mark","wpx",null,null]]],["WARP车站","4b93df",0,"W",null,[["WARP终点站","m4!_241.G.ErL.DdT","轨","Singularity · Terminal",null,"列车清扫手册",null],["经济舱","m2_141.G.DqL","车","Economy Class Carriages",null,null,null],["分子结构扫描","o2.iL.dD.dP","网","Singularity · Molecular Structure Scan",null,null,null],["复原装置","r4_331.EdT.AxL","机","Singularity · Restoration Machine",null,"列车清扫手册",null],["次元之门","x3!.PxL.PdT","门","Singularity · Gates Between Dimensions",null,"次元切隙",null]]],["WARP特快列车事件","69a1c1",1,"we",null,[["十秒抵达","o2.iQ,M.dT","钟","WARP Train · 10 Seconds","W","列车清扫手册",null],["平民回收包","m1_111.EnH1.DdT","盒","Civilian Recov. Pack",null,"列车清扫手册",null],["收尾人回收包","v3_231.Q.DdT","盒","Fixer Recov. Pack",null,"次元切隙",null]]],["列车事件·血袋","dc6a75",1,"wpx",null,[["义体启动","v3_321.Q.MsA1.WsD1","机","Activate Prosthesis",null,null,null],["血液回流","x2.YtP1,R2.YxU1","滴","Blood to Brain",null,null,null]]],["三级清扫队长","3eaef5",2,"W2",null,[["展开等离子","m3_231.G.AnH1.DdT","盾","Deploy Plasma",null,"次元切隙",null],["清扫队长·裂维","o3!.eD2.dT.dP","刃","Rip Dimension",null,"次元切隙",null],["载荷","r3_221.EnP1.LdT","电","Load",null,"次元切隙",null],["折射","x2.CdT.CrS2","镜","Refraction",null,"次元切隙",null],["超负荷·清扫指令","b6*_442.ErD2.WdT","刃","Overcharge / Cleanup Order",null,"次元切隙",null]]]],[["大观园","e9a8b6",0,"hs",null,[["忙碌的侍从","m1_121.KUnH1","人","Busy-looking Servant",null,null,null],["沉默的侍从","r2_221.KBrS1","眼","Reticent Servant",null,null,null],["大观园宴厅","o2.dD1.cH1","碗","Daguanyuan Banquet Hall",null,null,null],["怡红院","o2.iW,H2.dDc","楼","Yihongyuan (Day)",null,null,null]]],["史家","c48362",0,"e97",null,[["史家疾行佣兵","v2_221.KQ","队","Swift Shi Family Mercenary",null,null,null],["史家老练佣兵","r3_231.KV.EnK1","人","Veteran Shi Family Mercenary",null,null,null],["史家重装佣兵","m4_261.G.KA1.MnP1","甲","Heavy Shi Family Mercenary",null,null,null]]],["薛家","7184a2",2,"e97",null,[["隐匿的朴刀客","m2_221.V","刀","Furtive Podao Assailant",null,null,null],["迅疾的朴刀客","v3_321.Q.KMnP1","刃","Swift Podao Assailant",null,null,null],["魁梧的朴刀客","m4!_341.V.AxT3,X1","刀","Large Podao Assailant",null,null,null]]],["王家","95907d",2,"e97",null,[["邪恶的丧仪僧","r3.G.AxS2","烛","Wicked Deathrite Monk",null,null,null],["恶灵附身的丧仪僧","b4!_432.DrD2,S2","面","Evil-possessed Deathrite Monk",null,null,null]]],["大观园","e9a8b6",0,"hs",null,[["铁槛寺山门","x2.TcP1.TxB","门","Gate of Tiekan Temple",null,null,null],["缸中长老","m2_131.DdD1.DqH1c","瓶","Elder in a Jar",null,null,null],["机中长老","r4!.KBrD1.EdT","机","Elder in a Machine",null,"龙纹牌",null],["龙纹牌","o0~.iK1","卡","Dragon-Motif Playing Tiles Gift","H1",null,null]]],["黑兽·卯支","e0b752",1,"hn",null,[["卯支·羽击手","v2_221.Q.MqH1","盔","Heishou Pack - Mao: Featherstriker",null,null,null],["惊袭","x1.PxX2","刀","Startling Strike",null,null,null],["制缚","o2.eB.rX1c","锁","Restraint",null,null,null],["羽击","v3!_341.Q.MrD1,S1","羽","Feather Strike",null,null,null],["卯支·影击手","v3_321.V.KQ","人","Heishou Pack - Mao: Umbrastriker","hm",null,null],["追击","o1.eX2c,D1","靶","Pursuit","hm",null,null],["压倒","m3_331.MsP1.V","刃","Overwhelm","hm",null,null],["影击","v4!.Q.J.WsL","刃","Umbra Strike","hm",null,null]]],["黑兽·卯支","e0b752",1,"H2",null,[["瞬步","o1.iQ,J","翼","瞬步",null,null,null],["云解显现","r4!.Q.ErS2","刀","雲解顯現",null,null,null],["超速护卫","x2.YtH2,G.YdD1","盾","超速護衛",null,null,null],["天究星之刃","v6*_442.Q.KF","刃","Tianjiu Star's Blade",null,null,null],["快刀","v1_111.Q.KJ","刀","快刀",null,null,null],["刻咒杀剑","o3!.eD4.dDf","剑","刻呪殺劍","H4",null,null],["卯支黑兽丸","o1~.iN1,Q","药","Heishou Bolus - Mao Gift","H1",null,null],["黑兽化训练","o2.dT.dD1","卷","Partial Heishou Mutation Training","H3","卯支黑兽丸",null]]],["黑兽·巳支","a488d4",2,"hd",null,[["巳支·潜击手","r3_231.V.AxD1s","矛","Heishou Pack - Si : Depthstriker",null,null,null],["异变伸长腕","m2_231.AxS1,X1c","手","Mutated Elongating Arm",null,null,null],["蛇之锐枪","o2.eX3,S1","矛","Serpent's Keenlance",null,null,null],["静待时机","x1.YtV,Y","眼","Wait for a Chance",null,null,null],["巳支·帷击手","r4_341.KV.HsP1","矛","Heishou Pack - Si : Veilstriker","hv",null,null],["暗藏蛇刺","x2.TxD2,S2","刺","Serpent's Concealed Puncture","hv",null,null],["巳支·阴击手","r2_121.KP1.AxS1","矛","Heishou Pack - Si : Shadestriker","hsd",null,null],["阴击贯蛇","b4_332.ErS2.KWxX1","刺","陰擊貫蛇","hsd",null,null]]],["黑兽·巳支","a488d4",2,"H5",null,[["蛇臂","m1~_211.KV","手","Serpent Arm",null,null,null],["巳募","o2.dS.dD1","旗","巳募",null,"蛇臂",null],["绝巳绞杀","o4!.eS1,Zw,Zb","链","絶巳絞殺",null,null,null],["伯巳暗夜","r5*_351.V.KBrD1","月","伯巳暗夜",null,null,null],["伯巳绝命巳乱","b6!.EgD2","矛","伯巳絕命巳亂",null,null,null],["反蹴","x1.YxX2,X1c","拳","反蹴",null,null,null],["暗林出牙","m3.V.DdS","牙","暗林出牙",null,"蛇臂",null],["巳闪","v3.KV.ErB","矛","巳閃","H7",null,null]]],["黑兽·午支","788796",1,"H8",null,[["午支先锋","v3_331.MrT2.KMsA1","甲","筆頭先鋒",null,null,null],["月刀击","o2.eT3,E,D1f","刀","月刀擊",null,null,null],["先锋走破","v4!_441.Q.MrB,U1c","旗","先鋒走破",null,null,null],["黑风马脚月斩","v6*_542.Q.MpX2","刃","黑風馬脚月斬",null,null,null],["犬马之心","m2_141.KG.KEhH2","盾","狗馬之心",null,null,null],["黑铁马铠","o2.iA1,G,Mf","甲","Blackiron Barding Gift","H1",null,null],["黑风马脚","v4_341.A1.MsM","甲","黑風馬脚",null,null,null],["冲锋准备","o2.mP1.dD1","旗","Preparation Afore the Charge.",null,null,null],["号令","o3!.fQ.cP1","旗","Commanding Cry",null,null,null],["破阵","v3.J.MsP1","刀","Linebreaker",null,null,null]]],["黑兽·未支","b69165",0,"H11",null,[["未支黑兽","m4_451.KG.MrS2","角","Heishou Pack - Wei Branch",null,null,null],["破竹之势","o2.iJ,P2","角","破竹之勢",null,null,null],["发角","m2.HsP1.KA1","角","發角",null,null,null],["破碎角","x2.XxD2,S2","晶","破碎角",null,null,null],["亡羊之叹","r3!.DrS3.KG","角","亡羊之嘆",null,null,null],["发破角碎","b5!_542.ErX2,T3","爆","發破角碎",null,null,null]]],["黑兽·酉支","c24c45",1,"H9",null,[["酉支黑兽","v3_331.MsP1.WsD1","羽","Heishou Pack - You Branch",null,null,null],["血炎刀","m3_321.F.WsD1.WxX1","刃","血炎刀","hs2",null,null],["血炎乱舞","o3!.eD3.eX2","火","血炎亂舞",null,null,null],["血天下鸡舞乱刀","b7*_542.EgD1.WrD2","焰","血天下雞舞亂刀",null,null,null],["斗鸡","v2_221.HsP1.MsP1w","爪","鬪鷄",null,null,null],["炎鸟不死战","x2!.YtO,P2","焰","炎鳥不死戦",null,null,null],["背水一战","o2.iF,P2w","旗","Backed Against a River",null,null,null],["鸡穷则杀","v4!.Q.HsF","刀","鷄窮則殺","hs2",null,null],["战血本能","o1.iD1,P1,P1c","滴","Battleblood Instinct",null,null,null],["刃之血雨","r4.Q.DrX2","刃","Bloody Storm of Blades",null,null,null]]],["鸿园生物工程","d291bf",0,"H",null,[["人寿保险","x1.YdD1.YhH2","纸","Life Insurance",null,null,null],["忆虫","o1~.dD1,D1c.rS1","环","Anamnaworm",null,null,null],["仙皇虫","o4*.dT.cN1","星","Xianhuang Worm","hs","忆虫",null],["黑兽丸染","o2.iK1,Q.dD1","药","黑獸丸染","H8",null,null],["黑兽仙人","m6*_362.Y1.KV","面","Heishou-Xianren","H1",null,null],["药丸","o2.dT.dP1","药","Bolus",null,"卯支黑兽丸",null]]],["大观园","e9a8b6",0,"hs",null,[["大观园正门","m2_131.KG.EdT","门","Daguanyuan Entrance",null,"龙纹牌",null],["凸碧堂","r4!_241.KBrD1.EnW","楼","Tubitang",null,null,null],["僧袍长老","m3_231.KV.DdT","烛","Elder in Monk Robes",null,"忆虫",null],["冷静的族人","r2_121.KP1.EoW","人","Cool-headed Clan Member",null,null,null],["家主选拔·二轮评议","o3!.cN1.dT","秤","Round 2 Evaluations Assembly",null,"龙纹牌",null]]],["黑兽·卯支","e0b752",1,"H1",null,[["影笠","v3_221.KQ.MrS2","盔","Shadow Bamboo Hat Gift",null,null,null],["兔跃","o2.iQ,J.dT","羽","Harestride event",null,"龙纹牌",null],["卯支·蓄势","m2_221.MsP1.DdT","剑","The Windup","hn","卯支黑兽丸",null],["奉命出击","x2.TdT.TxS2","旗","Received Mission","hn","卯支黑兽丸",null]]],["黑兽·午支","788796",1,"H1",null,[["黑面甲","v4!_341.Q.KA1.MnP1","面","Black Faceguard Gift",null,null,null]]],["黑兽·巳支","a488d4",2,"H1",null,[["蛇皮围巾","o2.iV,K1.dT","链","Snakeskin Scarf Gift",null,"龙纹牌",null],["噬咬蛇臂","m3_221.V.AsH1.AdS","牙","Gnawing Serpent Arm","hsd","蛇臂",null],["蛇尾横扫","x3!.TwS2.TxX3","矛","Serpentine Sweep","hsd",null,null],["绝巳捥彻","r4!_331.V.WxD2s.AxS1","刺","絶巳捥徹","H6",null,null],["擒贼擒王","o4*.eZs,B.dS","旗","擒賊擒王","H5","蛇臂",null]]]],[["异端审判庭·小锤","9ca3ae",1,"K2",null,[["卑躬的审判官","m1_111.DdT","钉","Servile N Corp. Inquisitor",null,"审判庭之钉",null],["顺从的审判官","m2_231.KG.WxT1","盔","Compliant N Corp. Inquisitor",null,null,null],["崇拜的审判官","r2_121.KBrX1,X1b","烛","Worshipping N Corp. Inquisitor",null,null,null],["笨拙的钉击","o1.eX1,Bw","钉","Gawky Nailing","N6",null,null],["钉牢","x1!.TxB,D1","钉","Nail Pin","eastnv",null,null],["审判庭之钉","o0~.eB","钉","Nails","eastnv",null,null]]],["异端审判庭·中锤","c0917b",2,"K2",null,[["鞭笞的审判官","v3_321.MrT2,X1b","锤","Scourging N Corp. Inquisitor",null,null,null],["盘问的审判官","r3_231.ErB,D1w","眼","Interrogative N Corp. Inquisitor",null,null,null],["施虐的审判官","m3_331.HsP1.WxD1b","锤","Sadistic N Corp. Inquisitor",null,null,null],["执着的审判官","m4!.G.A1.DdT","甲","Obsessive N Corp. Inquisitor",null,"审判庭之钉",null],["喜悦的审判官","v4!.KP1.MrT3,E","人","Joyous N Corp. Inquisitor",null,null,null],["无畏的审判官","m4_441.V.AxX1b","盔","Fearless N Corp. Inquisitor",null,null,null],["裁决之锤","o2.eT3,B,Ew","锤","Ruling Hammer","eastnf",null,null],["强硬审讯","x2.PxT3,E.PdD1","卷","Assertive Inquisition","eastni",null,null]]],["异端审判庭·大锤","877560",0,"N3",null,[["大锤","m6*_362.G.A2.ErC","钉","N Corp. Großhammer",null,null,null],["歼灭异端","o3!.eD3,Zd","刺","Annihilate Heretics",null,null,null]]],["异端审判庭·执钉者","a34f47",0,"e70",null,[["握紧之手","m3.ErC","手","The Gripping",null,null,null],["狂笑","r2.KP1.ErS1","面","Cackle",null,null,null],["凝视","x1.TxC","眼","Gaze",null,null,null],["处决","o4!.eZw,Zd,D2","钉","Execution",null,null,null],["污秽之物","o1.eC","滴","Such Filth",null,null,null],["口哨","o2!.cP1.dD1","波","Whistles",null,null,null],["耳语","r3!.KBrD1.ErC","眼","Whispers",null,null,null],["狂热","o1~.iK1,P1c","焰","Fanatic",null,null,null]]],["异端审判庭·继承者","c46447",0,"eastnk",null,[["被迫的审判","m3_231.EeC,B","钉","Coerced Judgement",null,null,null],["不道德的执行","v4!.Q.MrC","刀","Amoral Enactment",null,null,null],["自毁式净化","b6*_532.EgX3.EsD2","焰","Self-destructive Purge",null,null,null],["狂焰","r3.HrD1.DdT","焰","Mad Flame",null,"狂热",null],["逼入绝境","o2.eB,D2d.dD1","笼","Cornering",null,null,null]]],["异端审判庭·大锤","877560",1,"N3",null,[["洗净罪孽","o2.eB,S2.dT","钉","You Are Cleansed of Sin",null,"狂热",null],["愚不可及","x2.YxB.YtA1","盾","Foolishness...!",null,null,null],["至高荣誉","m5!.G.A1.HsP1","旗","Highest Honor",null,null,null]]],["异端审判庭·中锤","c0917b",2,"N4",null,[["正当清洗","m2_221.ErT2,Cw","锤","Rightful Purge",null,null,null],["执行教令","o2.eE,D3t","卷","Enactment!",null,null,null],["狂信的判决","r4!.ErT3,E","眼","Fanatical Judgement",null,null,null],["狂热之锤","m3_331.KF","锤","Hammer of Zealotry",null,null,null],["虔诚锤击","o2.eX3,T2","锤","Devoted Hammering","N5",null,null],["热诚净化","v3!.Q.MrD2t","焰","Zealous Purge","N5",null,null],["铁甲报应","x2.YxT3,E,D1","甲","Ironclad Retribution","N5",null,null],["信仰高涨","o2.iA1,K1.dT","烛","Rising Faith","N5","狂热",null]]],["异端审判庭·教义","aab3be",1,"eastno",null,[["坚固信仰","m2_141.KA1","盾","Hardy Faith",null,null,null],["集会","o2.fP1w,H1","旗","Congregate",null,null,null],["沉重的异端裁判","b5!.ErB.EgD2b","钉","Ponderous Inquisition",null,null,null],["高尚的牺牲","o2.iZ.dD2,T","烛","Noble be Thy Sacrifice",null,"审判庭之钉",null],["行刑之悦","m3.KP1.WdT","钉","Joy of Execution",null,"审判庭之钉",null],["强硬布道","r3.WxB","书","Oppressive Preaching","eastni",null,null],["岂敢","x1.YxD2b.YdD1","拳","You Dare!","eastni",null,null],["齐声赞咏","m4!.KBrB.EdD1","卷","Cantillation","N6",null,null]]],["K-02·侵蚀审判官","94735e",1,"eastnq",null,[["爬行的审判官","v2_221.MsP1,H1w","爪","Crawling Inquisitor",null,null,null],["盲目冲锋","v3_421.Q.WsD2","爪","Blind Charge","eastnl",null,null],["警戒","x1.PyV.PdD1","眼","Lookout","eastnl",null,null],["暴烈抓挠","o2.eX3,D2b","爪","Violent Scratch","eastnl",null,null],["前行的审判官","m3_231.R2.HsP1r","甲","Proceeding Inquisitor",null,null,null],["再生外壳","o2.iR2,A1w,H1","甲","Regenerating Shell","eastnp",null,null],["骨爆","b4_332.ErD2","爆","Bone Blast","eastne",null,null],["审判官的一切","m5!.A1.R2.WsH1","甲","Everything There of an Inquisitor",null,null,null],["蠕动的审判官","r4_231.V.AxB,T2","手","Slithering Inquisitor",null,null,null],["盘绕双臂","o2.eB.eB,T1","链","Coiling Arms","eastns",null,null],["蜕皮","x2!.YtC,H3","面","Molt","eastns",null,null],["终结仪式","o4*.gD1,D2b.dD1","烛","Rite of Conclusion",null,null,null]]],["钉务局·定格组","c9c5b9",2,"N2",null,[["冷峻的二级职员","r3_231.ErT2.DdD1","盒","Icy N Corp. Class 2 Staff",null,null,null],["寡言的二级职员","m3_241.KG.ErT2,U1b","盒","Reticent N Corp. Class 2 Staff",null,null,null],["定格钉","o1~.eT3,E","钉","Pinning Nail",null,null,null],["情报收集","o2.dD1,T","纸","Intelligence Gathering",null,"定格钉",null]]],["钉务局·定格组","c9c5b9",2,"eastna",null,[["快照","x2.CrT3,E.CdD1","盒","Snapshot",null,null,null],["取景框定","r4!.EdT.WxT2","框","Enframe Subject",null,"定格钉",null],["调查指令","o2.eT3.dD1","卷","Investigation Order",null,null,null],["坚实钉击","m4.A1.MrB","钉","Firm Nailing",null,null,null],["记忆散落","o3!.gT3,E","纸","Scattering Memories",null,null,null],["记忆迁移","o2.uL.dT","镜","Memory Transition",null,"定格钉",null]]],["新九人会·E.G.O","8c92a5",0,"nsev",null,[["凶弹","b6*_442.EeC,D2","枪","Fell Bullet",null,null,null],["看破防御","o2.eC,D2","眼","See Through Defenses",null,null,null],["贯穿","r3_321.J","弹","Punch Through",null,null,null],["调整目标射击","b5!.ErD2.WrD1","枪","Target Readjustment Fire",null,null,null],["前线支援","r4.KBrD1.EmH1","旗","Front Line Support",null,null,null],["指定目标","x2!.PxC.PdT","靶","Designate Target",null,"审判庭之钉",null]]],["新九人会·E.G.O","a07d54",2,"N8",null,[["蔑视，敬畏","b6*.EgT3,E","眼","Contempt, Awe",null,null,null],["轻蔑的凝视","r3_231.KBrT3","眼","Gaze of Contempt",null,null,null],["心生敬畏","o2.gE.dD1","手","Be Awed",null,null,null],["绝不容坠落的紧握","m4!.G.AxB.DdD1","手","Grasp that Forbids Falling",null,null,null]]],["西西弗百货","9c8261",0,"N1",null,[["西西弗百货","m4!_341.G.ErC.DdD","楼","Grand Magasin Sisyphe",null,null,null],["西西弗之塔","b5!_342.ErC.WxD2d","柱","Sisyphe Tower",null,null,null],["西西弗惩罚","o3!.eD3d,C,B","秤","Sisyphe Penalty",null,null,null],["西西弗染坊","r3_231.ErU1.BrD1d","瓶","Dyehouse",null,null,null],["地下二层·绞纱巢","x2.PxC.PxS2","网","B2F Skein Nest",null,null,null]]],["异端审判庭·教义","aab3be",1,"eastnh",null,[["女巫之锤","o3*.gD2b.dT.dD","书","The Malleus Maleficarum",null,"审判庭之钉",null],["贯钉突刺","v3_331.MrB.WxX1b","钉","Thrusting Nail","eastnf",null,null]]],["K-02·侵蚀审判官","94735e",1,"eastns",null,[["屏息潜伏","x2.TxB,U1,X2d","眼","Held Breath",null,null,null],["狂乱挥臂","m3_231.AxB.WxD2b","手","Thrashing Arms",null,null,null],["诡谲之眼","r3_221.ErB.DdT","眼","Eerie Eyes","eastne","审判庭之钉",null]]],["钉务局·定格组","c9c5b9",2,"eastna",null,[["公文箱角击","v2_221.MrT3.WxT1","盒","Briefcase Corner Point",null,null,null],["加重锤击","o2.eX2,E,D2t","锤","Weighted Bash",null,null,null],["钢板猛击","m4_341.A1.AxT3,E","甲","Steel Plate Slam","eastnb",null,null],["钉头敲击","r4!_331.WxX1t,E.EdT","钉","Nailhead Strike","eastnb","定格钉",null],["重新对焦","x2.CgE.CdT","框","Focus Recompose","eastnb","定格钉",null]]]],[["总类层","dcdde0",0,"lgen",null,[["总类层助理司书","m2_231.DdD1l.DhH1","书","Available Librarians",null,null,null],["苍白的手","m2_131.G.AxBs,S1","手","Pale Hands",null,null,null],["悸动","o2.iP2,H1.dD1","心","Pulsation",null,null,null],["炽热的心跳","m4!.F.HsP1","心","Fervent Beats",null,null,null],["学习","o2.dD2.dPl","书","Learning",null,null,null],["好奇心","o3!.dD2,Dl","纸","Curiosity",null,null,null],["霜之剑","r4_341.ErBs,S1","剑","Sword of Frost",null,null,null],["暴风雪","x3!.TwB","月","Blizzard",null,null,null]]],["历史层","e6c654",0,"lhist",null,[["历史层助理司书","v2_221.MdD1","书","Available Librarians",null,null,null],["火柴光","o2.jD2.hD1.dD1","焰","Matchlight",null,null,null],["灰烬","x2.YxD2.YdD1","火","Ashes",null,null,null],["幸福的回忆","o2.iM.dD1","书","Happy Memories",null,null,null],["孢子","r3.HrD1","花","Spores",null,null,null],["工蜂","v1~_211.Q.DqH1","刺","Worker Bee",null,null,null],["忠诚","o3!.dS.cN1","旗","Loyalty",null,"工蜂",null],["黄蜂","b5!.EdS.WrD1","翼","Hornet",null,"工蜂",null]]],["科技层","9b77c5",0,"ltech",null,[["科技层助理司书","r3_231.EdD1l.ErT3","书","Available Librarians",null,null,null],["锁链之怒","m3_341.WsB","链","Chained Wrath",null,null,null],["金属回响","r3.ErT3.WxE","波","Metallic Ringing",null,null,null],["充电","o1.dD1,P1","电","Recharge",null,null,null],["棺木","x2.PxB,S1","棺","Coffin",null,null,null],["委托","o2.eD2.dDl","信","Request",null,null,null],["第七颗子弹","b6*_442.EjD3","弹","The Seventh Bullet",null,null,null],["暗焰","m4!.J.MgX1","焰","Dark Flame",null,null,null]]],["文学层","e69a59",2,"llit",null,[["文学层助理司书","m2_221.AxS1,Bw","书","Available Librarians",null,null,null],["保持距离","x2.TxL.TpS1","门","Social Distancing",null,null,null],["斧头","m3_431.AxX1","斧","Axe",null,null,null],["茧","o1.eB,S1w","网","Cocoon",null,null,null],["警觉","r3_231.V.KP1","眼","Alertness",null,null,null],["惊喜礼物","o2!.dT.dD1","盒","Surprise Gift",null,"朋友",null],["朋友","m1~_221.DrD1,Bs","面","Friend",null,null,null],["破旧的阳伞","m4!_351.G.AxS1,Lw","盾","Well-worn Parasol",null,null,null]]],["艺术层","6aad7f",1,"lart",null,[["艺术层助理司书","r2_121.ErS1.EnH1","书","Available Librarians",null,null,null],["彼岸的回声","x2.CgS1.CdD1","波","Echoes from the Beyond",null,null,null],["触手","m3.AxS2.KG","爪","Tentacles",null,null,null],["泪滴","o2.eS2.iH2","滴","Teardrop",null,null,null],["小石子","o1~.iIw,H1","石","Pebble",null,null,null],["友情的信物","m3_241.EdT","星","A Token of Friendship",null,"小石子",null],["春之创世","r4!.BsR1.DdT","花","Spring’s Genesis",null,"小石子",null],["终曲","b7*_442.EgS2.BgD1","琴","The Finale",null,null,null]]],["自然科学层","eab72b",1,"lnat",null,[["自然科学层助理司书","m2_131.G.DrS1.UxH1l","书","Available Librarians",null,null,null],["祝福","o2.iA1,H1","星","Blessing",null,null,null],["泪水磨砺的剑","m4!.V.WxS1","剑","Blades Whetted by Teardrops",null,null,null],["绝望","x2.YxS3.YtH2","滴","Despair",null,null,null],["通往幸福之路","v3.Q.MsH1","轨","Road to Happiness",null,null,null],["酸性淤泥","o2.eD1s,S1,X2","滴","Acidic Sludge",null,null,null],["虚无","o4*.gC.hD2","环","Nihil",null,null,null],["黄金冲锋","v5!_551.Q.MrX2.MsP1l","拳","Gold Rush",null,null,null]]],["语言层","d9554c",2,"llan",null,[["语言层助理司书","v3_331.KWsH1.KJ","书","Available Librarians",null,null,null],["猎物","o1.eD1,S1w","靶","Prey",null,null,null],["复仇","x2.YxD3","弹","Vengeance",null,null,null],["野性之爪","v3!.Q.WsP1","爪","Claws of Savagery",null,null,null],["本能","m2_221.HsP1,R1","牙","Instincts",null,null,null],["尸山","m6*.DdD2.HsP1","面","Mountain of Corpses",null,null,null],["葡萄酒","o1.iP1,R2","杯","Wine",null,null,null],["吸血鬼症","r4!.WsH2.DhH1","滴","Vampirism",null,null,null]]],["社会科学层","528acd",0,"lsoc",null,[["社会科学层助理司书","m2_231.KBdD1","书","Available Librarians",null,null,null],["撕碎的智慧","o2.dD1.dP2c","卷","Torn Off Wisdom",null,null,null],["耙子","m3.G.AdD1","叉","Rake",null,null,null],["温暖的心","m3.R1.EnH1","心","A Warm Heart",null,null,null],["携手同行","o2.iK1.iW.dDc","轨","A Road Walked Together",null,null,null],["遗忘","x2!.PxC.PdD1","沙","Oblivion",null,null,null],["生命粉末","o1~.iN1","晶","Powder of Life",null,null,null],["虚假王座","r5*.Y1.EdT","秤","False Throne",null,"生命粉末",null]]],["哲学层","b49344",2,"lphi",null,[["哲学层助理司书","r3_231.AxB","书","Available Librarians",null,null,null],["监视之眼","x2.CrB.CdD1","眼","Watchful Eyes",null,null,null],["长明灯","r4_251.G.KBpS1","灯","Eternally Lit Lamp",null,null,null],["惩罚","o2.eD2,D2b","牙","Punishment",null,null,null],["罪孽的重量","o2.eT3,E.dD1","秤","The Weight of Sin",null,null,null],["倾斜的天秤","m4!.V.AqH2","秤","Tilted Scale",null,null,null],["审判","b5!_542.ErX2,D2s","秤","Judgement",null,null,null],["森林的守护者","m6*_462.G.A1.V.DnH1","树","Guardians of the Forest",null,null,null]]],["宗教层","96999d",1,"lrel",null,[["宗教层助理司书","m2_231.DnR1.DhH1","书","Available Librarians",null,null,null],["他人的视线","r3.KBrS2.ErS1","眼","Gaze of Others",null,null,null],["第十三声钟响","b6!.EgD1.EgD2s","钟","The Thirteenth Toll",null,null,null],["缄默","x2!.XxC,S2","面","Silence",null,null,null],["殉教者","m1_111.DqR1,H1w","烛","Martyr",null,null,null],["怀念的声音","o2.gS1.dD1,D1l","波","A Nostalgic Sound",null,null,null],["洗礼","o2.iR2,W.dDc","滴","Baptism",null,null,null],["降临","r6*_352.Y1.EgS1","翼","Advent",null,null,null]]],["总类层","dcdde0",0,"lgen",null,[["谎言","o2.iM1.dD1,P1l","面","Lies",null,null,null]]],["历史层","e6c654",0,"lhist",null,[["妖精的照顾","o2.iR2,P1w.dD1","羽","The Fairies’ Care",null,null,null]]],["科技层","9b77c5",0,"ltech",null,[["重复模式识别","r4!_241.UdP1m.LdD1","齿","Repetitive Pattern-Recognition",null,null,null],["哀悼","b5!_342.DrS2.DdD1","蝶","Lament",null,null,null]]],["社会科学层","528acd",0,"lsoc",null,[["魔术戏法","o3!.dD2,Tl","卡","Magic Trick",null,"生命粉末",null]]],["文学层","e69a59",1,"llit",null,[["羞怯","m2_141.AsL.DrS1","面","Shyness",null,null,null]]],["艺术层","6aad7f",1,"lart",null,[["秋之凋零","r3_231.HrS1.DqH2","叶","Autumn’s Passing",null,null,null],["欢笑粉末","o2.gS1.hH1","晶","Laughing Powder",null,null,null]]],["自然科学层","eab72b",1,"lnat",null,[["贪婪","v4_341.WxS1.WsP1","拳","Greed",null,null,null]]],["语言层","d9554c",1,"llan",null,[["吸收","v3_321.WsR1.WxS1","滴","Absorption",null,null,null]]],["历史层","e6c654",2,"lhist",null,[["荆棘屏障","x2.YxD2.YtG","树","Barrier of Thorns",null,null,null]]],["科技层","9b77c5",2,"ltech",null,[["永恒安息","x2.XxL.XdD1","棺","Eternal Rest",null,null,null]]],["文学层","e69a59",2,"llit",null,[["恶作剧","x2!.PxL.PhD1","盒","Funny Prank",null,null,null]]],["哲学层","b49344",2,"lphi",null,[["轻轻振翅","v2_211.V.AxU1","羽","Small Flutters",null,null,null]]],["宗教层","96999d",2,"lrel",null,[["哨兵","m5*_351.G.AxL.AhH1","盾","Sentinel",null,null,null]]]],[["拇指","b7473f",1,"thru",null,[["拇指士兵","r2_221.DdT","枪","Thumb Soldato",null,"拇指穿甲弹",null],["装填","o1.dT.dD1","盒","Reload",null,"拇指火焰弹",null],["刺刀格斗","m2_231.AxT2","刺","Bayonet Combat",null,null,null],["拇指压制射击","o2.eX3,B","枪","Suppressing Shot",null,null,null],["冲击弹","x2.TxT2,E,X2","弹","Shock Round",null,null,null],["集火","b4!_432.ErX1,X1,X2","靶","Focus Fire",null,null,null],["阶级与尊重","o2.iK1,H2.dT","旗","Class and Respect",null,"拇指寒冰弹",null],["拇指穿甲弹","o1~.jD2","弹","Armor-piercing Ammunition",null,null,null],["拇指火焰弹","o1~.eD1.eX1,S1","火","Flame Ammunition",null,null,null],["拇指寒冰弹","o1~.eS1b,B","晶","Frost Ammunition",null,null,null]]],["东部拇指","d48456",1,"kZ",null,[["东部拇指二等兵","r3_231.EdT","枪","The Thumb East Soldato II",null,"拇指穿甲弹",null],["推进器压缩","v4!_441.Q.MdP1.WxT2","锤","Thruster Compression",null,null,null],["铁壁防御","x2.YtA1.YdT","盾","Ferrous Guard",null,"拇指寒冰弹",null],["弹药上缴","m2_221.KG.EdT","盒","Ammunition Tribute",null,"拇指火焰弹",null],["装填手","r3!.KWdT","卡","Reloader",null,"拇指穿甲弹",null]]],["拇指","b7473f",0,"thumb",null,[["拇指副头目","r6*_452.Y1.EdT","旗","Sottocapo",null,"拇指穿甲弹",null]]],["食指","d7d7c5",0,"inde",null,[["食指苦行者","m1_121.KMrS2","剑","Proselyte",null,null,null],["食指代理人","v4!.KV.MdT","剑","Proxy",null,"纸条指令",null],["食指传令员","r2_121.EdT","信","Messenger",null,"纸条指令",null],["食指织造者","r4!.KBdT","网","Weaver",null,"纸条指令",null],["赫尔墨斯","m5*_261.KG.UxK1","机","Hermes",null,null,null],["被遗弃的神谕","o2.eS1.dD1,D1c","卷","The Abandoned Oracle Gift",null,null,null],["某人的终端","m3.G.DdT","盒","Someone's Device Gift",null,"纸条指令",null]]],["食指","d7d7c5",1,"eastvw",null,[["纸条指令","o1~.eS1.dP1c","纸","Prescript Delivered on Paper Slips",null,null,null],["指令的印记","o2.eS2.dT","封","Mark of the Prescript",null,"纸条指令",null],["苦行者之剑","v2_221.KJ.LrS1","剑","Proselyte's Blade",null,null,null],["因果报应","x2.YxS2,D1","秤","Karmic Consequence",null,null,null],["指令的目标","b4_332.ErD2s","靶","The Prescript's Target",null,null,null]]],["食指","d7d7c5",1,"kI",null,[["碎颅","m3_331.WxS2","锤","Skull Crushing",null,null,null],["噤声","o2.eC,S1.dDf","锁","B-be Thee Silent",null,null,null],["代理·刻印","r5!.ErS2.KBrD1","刃","Procuration: Engrave","kI",null,null],["解锁·三阶","o3!.iF,Jc,M1c","锁","Unlock - III",null,null,null]]],["中指","b27bcf",2,"bb1",null,[["中指·强壮的小弟","m2_231.G.KHsP1","拳","Sturdy Little Brother of the Middle",null,null,null],["中指·严厉的小弟","m3_331.V.AxU1w","拳","Stern Little Brother of the Middle",null,null,null],["中指小妹","v3!.Q.KG","队","The Middle Little Sister","eastvm",null,null],["中指大哥","m6*_552.V.AxD2","拳","The Middle Big Brother","kU",null,null],["复仇之书","o2.dD1.iV","书","The Book of Vengeance Gift",null,null,null],["复仇之书·附录","x1.XdD1.XxS1","卷","The Book of Vengeance - Annex Gift",null,null,null],["中指的规矩","x2.PxB.PdD1","书","Rules of the Middle Gift",null,null,null]]],["中指","b27bcf",0,"eastvn",null,[["忠诚锁链","m3_241.KG.EnK1","链","Chains of Loyalty",null,null,null],["一家人","o3.cH2.dDc","队","One Family",null,null,null],["记录","r3_231.KAdD1","纸","Recording",null,null,null]]],["中指","b27bcf",2,"kU",null,[["复仇纹身","m3_231.HsP1.KHqP1","手","Vengeance Tattoo",null,null,null],["复仇标记","o2.eD1,D3c","靶","Vengeance Mark",null,null,null],["小心背后","x2.YxD2w,B","眼","Watch Your Back!",null,null,null],["多重报复","m4!_441.V.AxD1,D1w","拳","Multifold Retribution","eastvm",null,null],["应有的复仇","v4!.Q.MrD3w","链","A Just Vengeance","eastvm",null,null],["彻底歼灭","o5*.gX2,D2w","爆","COMPLETE AND TOTAL EXTERMINATION!!",null,null,null]]],["环指·点彩派","ed857e",1,"eastvr",null,[["点彩派学徒","r2_121.ErT2,S1w","笔","The Ring Pointillist Student",null,null,null],["覆盖作画","o2.eC,T3","笔","Paint Over",null,null,null],["血色点彩","b4!.ErS1,T3.WrD1","滴","Sanguine Pointillism",null,null,null],["作业评价","o2.eD1,D2t,D1s","纸","Assignment Evaluation",null,null,null],["点染","x1.PxS2,T1","笔","Dotting","eastvs",null,null],["密集色点","r3_231.KBrT2.DrD1t","网","Multitude of Dots","eastvs",null,null]]],["环指·野兽派","739dd2",0,"eastvf",null,[["野兽派学徒","m2_221.KG.DrS1,T1","面","The Ring Fauvist Student",null,null,null],["粗犷描绘","o1.eS2.dDc","笔","Rough Portrayal",null,null,null],["涌现的灵感","r3!_231.KBdD1l.KBrS1","灯","Welling Inspiration",null,null,null],["犬面具","m4!.V.DrS2","面","Le Fauvisme - Masque de Chien",null,null,null]]],["环指·肉体派","c092aa",0,"bb2",null,[["肉体派自动人偶·战斗员","v3_331.Q.DqK1","刃","The Ring Corporist Automanikin - Combatant","e97",null,null],["肉体派自动人偶·研究员","m3_241.DdT","机","The Ring Corporist Automanikin - Researcher","e97","平凡的艺术品",null]]],["环指","e4d4c3",0,"bb2",null,[["平凡的艺术品","o0~.iK1,H1w","框","Average Artwork Gift",null,null,null],["精妙的艺术品","o2.iN1.dT","框","Exquisite Artwork Gift",null,"平凡的艺术品",null],["大师之戒","r5*.Y1.DdD1","环","A Maestro's Ring-Turned-Artwork Gift",null,null,null],["天性标本","b5!.EpX2","牙","Artwork- Taxidermied Ferity Gift",null,null,null]]],["小指","79adc6",0,"bb3",null,[["小指持席者","m4_341.V.KAqP1","剑","Seat Holders",null,null,null],["星铸之刃","o3!.iK2,J","剑","Star-forged blade",null,null,null],["承继星位","x2.YdD1.YyP1,P1c","星","Seat Holders",null,null,null],["仁","o2.cH1.iW.dD1","心","Virtue of Humanity",null,null,null],["郊区之战","b5.EgX2","楼","Outskirts · The Ring",null,null,null],["小指走廊","m3.G.KV","门","The Pinky Corridor","cte",null,null]]],["蜘蛛之家·小指","97cde0",2,"kP",null,[["小指学徒","v2_221.KM.KWxX1","刃","The House of Spiders: The Pinky Apprentice",null,null,null],["连击","m3_231.F","刀","連擊",null,null,null],["无名斩","v4!.Q.J.AxD1","剑","無名斬",null,null,null],["落星一杀","b7*_552.EeD4","星","落星一殺",null,null,null],["守","x1.YtG,H2","盾","守",null,null,null],["回","x2!.YtL.YdD1","环","回",null,null,null],["整剑","m3.MsV.KG","剑","整劍",null,null,null],["静念","o1.iV.dDf","月","靜念",null,null,null],["月光苍刃","r4!.V.ErS1","月","Moonlit Azure Blade",null,null,null],["一心","o2.iP2,Vc","眼","Singular Focus of the Mind",null,null,null]]],["食指","d7d7c5",0,"inde",null,[["神谕代理人","r4!_241.KG.KLdT","剑","The Oracle's Proxy",null,"纸条指令",null],["终端指令","o2.dT.iK1,M1","盒","Prescript Delivered on a Device","kI","纸条指令",null]]],["环指","e4d4c3",0,"bb2",null,[["环指讲师","m3_241.KV.UxK1","笔","Docent",null,null,null]]],["中指","b27bcf",0,"bb1",null,[["中指·青年手足","m4!_331.KA1.AqN1","链","Young Sibling",null,null,null],["忠诚的证明","o2.iW,P1.hH2c","旗","Proof of Loyalty","eastvm",null,null]]],["拇指","b7473f",1,"thumb",null,[["拇指·严厉的士兵","r3_221.LdT.WxT2","枪","Stern Soldato of the Thumb",null,"拇指火焰弹",null],["拇指·古板的士兵","m3_231.G.AdT","盔","Rigid Soldato of the Thumb",null,"拇指寒冰弹",null]]],["东部拇指","d48456",1,"eastvt",null,[["虎标弹","o2.eD2,T3.dTf","弹","Tigermark Round",null,"拇指穿甲弹",null],["快刀乱麻","v4!_331.Q.WxE.DdT","刀","快刀亂麻",null,"拇指火焰弹",null],["天退星刀","b6*_442.EwD2.LdT","剑","天退星刀",null,"拇指穿甲弹",null]]],["中指","b27bcf",2,"eastvm",null,[["查阅复仇之书","x1.YxS1.YyP1","书","Checking the Book",null,null,null],["偏爱","o2.iA1,Vw","链","Favoritism",null,null,null]]],["环指·野兽派","739dd2",2,"eastvf",null,[["厚涂伤痕","m3_331.HrS1.AxT2","笔","Impastoed Scar",null,null,null]]],["蜘蛛之家·环指","e4d4c3",2,"eastvx",null,[["禁止毁坏展品","x2!.YxB.YdT","框","No Acts of Vandalism Allowed.",null,"平凡的艺术品",null]]],["蜘蛛之家·小指","97cde0",2,"kP",null,[["蜘蛛之家","o3.eB.mV.dDc","楼","The House of Spiders",null,null,null]]]],[["LCB·巴士部","c94638",0,"lbus",null,[["梅菲斯托费勒斯","v6*_452.R2.KG.MdD1","车","Mephistopheles",null,null,null],["脑啡肽提取","o1.dT.dD1","管","Enkephalin Extraction",null,"脑啡肽",null],["脑啡肽","o0~.dP1.yR1w","瓶","Enkephalin",null,null,null],["巴士后门","m2_131.EqM1.DdD1c","门","Backdoor",null,null,null],["耐久模式","x2.XhH2.XyA1","甲","Endure Mode",null,null,null],["备用供电系统","o2!.dM1,P1.dT","电","Backup Power System",null,"脑啡肽",null],["小艇形态","v3_321.Q.KM","车","Skiff",null,null,null],["巴士再生","o2.iR2,H2.dT","轮","Regeneration",null,"脑啡肽",null]]],["LCB·罪人","c2483b",0,"lcs",null,[["罪人小队","m3.KG.KBnP1","队","LCB · Sinners",null,null,null],["入职契约","o1.iK1,H1","纸","Contracts",null,null,null],["契约承诺","x2!.YdD1.YyW","信","Contractual Promise",null,null,null],["罪人招募","o2.yK1.dD1,D1c","纸","Recruitment",null,null,null],["军人思维","r3_231.KWxT2.KMrX1","靶","Military Mindset","westOU",null,null],["回身斩","m2_211.V.KHxX1","刃","Backslash","westOU",null,null],["连续斧击","m4!.F.KP1","斧","Axe Combo","westRO",null,null],["劈恶","m3.KJ.MrD1","斧","Split Evil","westRO",null,null]]],["LCB·罪人","c2483b",1,"westMA",null,[["一二连拳","m2_221.WxX1t,T1","拳","Un, Deux",null,null,null],["钉桩拳","m3!_341.MrT1.WxT3,E","拳","Nailing Fist",null,null,null],["接连重击","o2.eD2t,T2,E","拳","Des Coups",null,null,null],["坚忍不拔","m2_131.G.KHsR2","盾","Staunchness",null,null,null]]],["LCCB·先遣组","629396",1,"lcs",null,[["先遣组","v2_221.Q.KMrT3","队","LCCB · Before Team",null,null,null],["初步观察","o1.eT2.dD1l","眼","Preliminary Observation",null,null,null],["先遣组代理","r3_231.KG.ErT1.WxT1","枪","LCCB Assistant Manager","westIS",null,null],["推撞","v2_231.MrT2,S1","盾","Shove","westIS",null,null],["震颤弹","o1~.eT2,E,S1","弹","Quake Rounds","westIS",null,null],["薄弱点洞察","r3.EdT.KBrT2","靶","Eye for Weakness","westIS","震颤弹",null],["按章行事","x1.PxT2.PdT","书","By the Manual","westIS","震颤弹",null],["压制射击","b4!_432.ErT3,E.WxD1t","枪","Suppress · Tremor Burst","westIS",null,null],["突破防线","o2.eCa,T3,E","盾","Breach Defense","lp",null,null],["棍棒重击","m3_341.ErX1,S1","棒","Bludgeon","lp",null,null],["T.N.","v3_331.MdT","刀","T.N.","westRY","震颤弹",null],["O.O.F.","b5*.ErT3,E.DgD1t","枪","O.O.F.","westRY",null,null]]],["LCA·乌加特","6ea4d2",1,"la",null,[["乌加特先锋","m3.G.KP1.MrT2","盾","The Udjat -Vanguard-",null,null,null],["先锋三队队长","r6*_352.KBrD1.EgT3","旗","LCA Udjat Vanguard Team 3 Leader",null,null,null],["镰形剑术","v3.KV.WxS2","镰","Khopesh Swordplay",null,null,null],["蜃景切割","o2!.eT3,E.eS2","刃","Mirage Incision",null,null,null],["裂解弹","o1~.eD2,D1t","弹","LCA Fracture Round",null,null,null],["装填裂解弹","r4.EdT.LdT","枪","Reload · LCA Fracture Round",null,"裂解弹",null],["蓝砂","x2.TxT3,E,S2","沙","Blue Sand",null,null,null],["荷鲁斯权杖·仿制","b5!_442.ErS2.BgE","棒","The Scepter of Horus - Replica",null,null,null],["鹰眼","r2_211.KJ","靶","Eagle Eye",null,null,null],["影之破裂","o4!.gE,D2t","镜","Sheut Fracture",null,null,null]]],["LCCA·善后组","788381",0,"lcs",null,[["善后组","m3.KG.DhH2","队","LCCA · After Team",null,null,null],["常规作业","o2.cN1","纸","Normal Operations",null,null,null],["安瓿救护","x2.YtH3.YhH1","药","HP Ampules",null,null,null]]],["LCA·特殊作战","566371",0,"lcs",null,[["特殊作战部队","v4!.Q.KM.MrB","盔","The LCA · Special Operations",null,null,null],["破墙突入","o3.wX3.mP1","爆","The LCA · Leviathan",null,null,null],["先锋收尾","r3.EvW","枪","The Vanguard will See it Down","la",null,null]]],["LCD·扭曲部","956ab8",2,"lcs",null,[["现场调查推理组","r3_221.KG.EdD1l.ErCw","眼","On-site Investigative Reasoning Team",null,null,null],["扭曲调查","o2.eC.dD1","书","Limbus Company Distortion Department",null,null,null]]],["LCB·金枝","d5a949",2,"relic",null,[["金枝","o2*.dM1,P1.dS","树","Golden Bough",null,"光之树苗",null],["光之树苗","m2~_041.BqH1","叶","Sapling of Light",null,null,null],["自我之境","b4_332.ErT3.KBrS1","镜","Fathoms of the Ego",null,null,null],["心象地牢","m3_241.G.DrT3,E","门","Dungeon of the Fathoms",null,null,null],["逆卡巴拉威慑","x2!.PxC,B","锁","Qliphoth Deterrence",null,null,null],["抵抗苍白化","o1.iC,R2","羽","Counteracting Pallidification",null,null,null]]],["LCB·管理记录","c48f42",2,"lclock",null,[["金枝共鸣","r4!.EdD1.KBhH1","树","Golden Bough Resonance",null,null,null],["心灵感应","o2.iY1.dD1","环","Telepathy",null,null,null],["逆转时钟","o4*.fH2.hH3","钟","Turning back the clock",null,null,null],["远程视野","r2.KM.ErS1","眼","Remote Sight",null,null,null],["光之树苗·怠惰","x2.CpT3,E.CdD1l","钟","Sapling of Light Ability · Pigritia",null,null,null],["掌上终端","m1_111.EdD1l.DqM1","卡","PDA Device","ldn",null,null],["镜像地牢","v3!.KQ.MdD1","镜","Mirror Dungeons","ldn",null,null],["折射轨道","b4_432.MpT2.WxX2t","轨","Refraction Railways","ldn",null,null]]],["LCE·脑啡肽部","709992",2,"lcs",null,[["脑啡肽部研究员","m2_121.EdT.KG","管","LCE · Researchers",null,"脑啡肽",null],["脑啡肽部文职","m1_121.DdT","纸","LCE · Clerks",null,"脑啡肽",null],["E.G.O提取","o3.dD2.dTm","机","The LCE · E.G.O extraction",null,"脑啡肽",null],["单石","m4_441.ErC,S1","石","The LCE · Monolith",null,null,null]]],["LCE·提灯","9ab37a",0,"westLA",null,[["提灯","r3.KG.ErB","灯","LCE E.G.O::Lantern",null,null,null],["妖精诱饵","x1.TxS2","花","Fairy Lure",null,null,null]]],["LCE·高压电流","8db6e3",1,"lg",null,[["AEDD","m4!.A1.HrT3","电","LCE E.G.O::AEDD",null,null,null],["直流逆转","o2.uL","电","DC Inversion",null,null,null],["高压外骨骼","m5!.A1.G.KBrT3","甲","High-voltage Exoskeleton",null,null,null],["最大功率放电","o4.gD2,E","电","Maximum Output - Ultra High-voltage Current Discharge",null,null,null]]],["LCE·炽热之星","e88555",2,"lf",null,[["炽热之星","b6!.ErD2.DgD1","焰","LCE E.G.O::Ardor Blossom Star",null,null,null],["引燃","o1.jD1,D1f","火","Ignition",null,null,null],["余热","x2.XxD2.XdT","焰","Residual Heat",null,"脑啡肽",null]]],["LCE·次元切割","917fc7",0,"lg1",null,[["次元切割者","v5!.Q.KJ.WxL","刀","LCE E.G.O::Dimension Shredder",null,null,null],["连续次元斩","m4.F.KM","刃","Consecutive Dimensional Slice",null,null,null],["四维折射时序斩","o5*.eL.eL.dD1","镜","Four-dimensional Refraction Time Series Severance",null,null,null]]],["LCB·巴士部","c94638",0,"lcs",null,[["巴士乘务员","m3_241.KUxM1","车","Bus Staff",null,null,null],["遗失的员工证","o1.iK1.dD1c","卡","Someone's Dropped Employee Card Gift",null,null,null]]],["LCC·清场部","788381",0,"lcs",null,[["常规作业装备","o2.iN1,W","甲","Regular Operational Gear Gift",null,null,null],["清场部","r4_241.KG.KMrB","队","Limbus Company Clearance Department",null,null,null]]],["LCE·广播区","85acaf",0,"lcs",null,[["广播一区","o2.cP1.mH1","波","LCE Research Team Broadcast Sector 1",null,null,null]]],["LCA·侦察组","566371",1,"lcs",null,[["侦察组特工","v3_221.Q.MrT3.KM","眼","LCA Reconnaissance Team Agent",null,null,null],["高危作业装备","o3!.iA1,P1.dT","盔","High-risk Operational Gear Gift",null,"震颤弹",null]]],["LCE·高压电流","8db6e3",1,"lg",null,[["蓄能螫针","m2_221.V.AxD1t,T2","针","Charged Sting",null,null,null],["高压电流释放","o3.gT2,E.hD1","电","High-voltage Current Discharge",null,null,null],["交替放电支援","r4!_241.KBrT3,E","波","Alternating Discharge Support",null,null,null]]],["LCE·研究设施","709992",2,"lcs",null,[["研究组安保一队","m3_241.G.AhH1","盾","LCE Research Team Security Unit 1",null,null,null],["零件储藏室","m3_141.EdT.DdD1m","盒","LCE Research Team Components Storage",null,"脑啡肽",null],["研究区电梯","x2!.TxL.TdT","闸","LCE Research Team Elevator",null,"脑啡肽",null],["研究组隔离区","x2.PxC,Bf","门","LCE Research Team Quarantine Zone",null,null,null],["恢复室","m5*_261.G.BqR2.DhH2","药","LCE Recovery Room",null,null,null]]]],[["恩肖庄园","715e93",0,"WH",null,[["山庄主厅","m3_151.G.HrS1","楼","Overview · Main hall",null,null,null],["荒原石楠","o0~.eS1","花","Overview · Flowering heath",null,null,null],["紫色荒原","r3_231.EdT.DdT","花","Overview · Moorland",null,"荒原石楠",null],["庄园铁栅","m2_041.G.HxS1","门","Overview · Tall metal fences",null,null,null],["螺旋阶梯","x1.TxBs,S1","轮","Overview · Spiral staircase",null,null,null],["山庄高塔","r4!.BrS2","灯","Overview · Tower",null,null,null],["地下室入口","m3.G.DdD1","门","Overview · Basement",null,null,null],["复色灯笼","o2.iC,H2.dD1","灯","Overview · Lanterns",null,null,null]]],["山庄管家","98684a",2,"WH1",null,[["怀有敌意的管家","m2_211.V.DrD1s","人","Hostile Wuthering Heights Butler",null,null,null],["开始打扫","m1_121.MrS1.MsH1w","手","Housekeeping Start",null,null,null],["接待闯入者","x2!.TxS2,B","门","Interloper Reception",null,null,null],["接待术二式·缚","o2.eB,S2,D1","链","Reception Arts 2: Bind",null,null,null],["训练有素的管家","m3_241.G.AxS1.AqV","人","Trained Wuthering Heights Butler","WH2",null,null],["应对闯入者","x2.YxS1.YtV","手","Interloper Response","WH2",null,null],["接待术二式·摔","m3_331.WxB,D1s","叉","Reception Arts 2: Topple","WH2",null,null],["尽我所能","o1.iV","盾","I Will... Do My Best",null,null,null]]],["山庄管家","98684a",0,"WH4",null,[["山庄管家长","m5!.V.EgS1","旗","Wuthering Heights Chief Butler",null,null,null],["叩门","m2_231.EpS1.MrS1","门","Knocking",null,null,null],["掸尘","o1.eU1s,S1","羽","Dusting",null,null,null],["谨遵夫人之命","o3!.gS2.mP1","信","As Mistress Commands",null,null,null],["庄园回响","r4_231.BrS1.WxD2s","波","Echoes of the Manor",null,null,null],["夫人的声音","x2.CgS1.CyV","波","The Mistress's Voice",null,null,null],["管家训练","o1.iH2,Vf","书","Butler Training",null,null,null],["无礼之徒","x2.YxX2,D2s","拳","Insolent Fool",null,null,null]]],["山庄管家","98684a",2,"WH5",null,[["没收","m3.EeC","手","Confiscation",null,null,null],["接待术四式·封心","r4!.ErS2,B","锁","Reception Arts 4: Heartseal",null,null,null],["狩猎计划","o2.iV,P1","靶","Hunting Plans",null,null,null],["管家式应对","m2.G.AsP1","拳","Butler Style Response",null,null,null],["预判训练","r3_221.V.EdT","眼","Anticipatory Training",null,"荒原石楠",null],["清扫时间","o2.eD2,D2s","手","Time to Clean","g3",null,null],["一尘不染","o4*.gD1,D2s","羽","Not Even a Speck of Dust!","g3",null,null],["狡猾的老鼠","x1.XxS2,B","牙","Slippery Rat!","g3",null,null]]],["埃德加家·管家","7191ab",2,"e67",null,[["埃德加资深男管家","m4!_431.V.A1","刀","Veteran Edgar Family Butler (Male)",null,null,null],["埃德加资深女管家","r4!_341.V.WxB","刺","Veteran Edgar Family Butler (Female)",null,null,null],["迅捷的埃德加管家","v2_221.Q.WxS1","人","Swift Edgar Family Butler",null,null,null],["狡黠的埃德加管家","v3.V.J","刃","Shifty Edgar Family Butler",null,null,null],["受训的埃德加管家","m2.V.DqH1","人","Trained Edgar Family Butler",null,null,null],["次元手提箱","o2.dT.dD1","盒","Fighting Style · Dimensional attache case",null,"战斗餐具",null],["战斗餐具","o0~.iJ,P1f","叉","Fighting Style · Combat cutlery",null,null,null],["埃德加管家长","m5*.V.EdT.UxP1","旗","Edgar Family Chief Butler","westBY","战斗餐具",null],["管家标记","o1.eB.dT","靶","Butler's Mark","g2","战斗餐具",null],["接待术一式·猎","v3.Q.MrS1","刀","Receiving Arts 1: The Hunt","g2",null,null],["接待术七式·擒","x2!.TxB,Ls","链","Receiving Arts 7: Capture","g2",null,null],["不速之客","o2!.eD2s,S2.dD1","门","The Uninvited","g2",null,null]]],["埃德加家","506999",0,"g1",null,[["军刀斩","m3_341.MrS1.WxD1s","刀","Sabre Slash",null,null,null],["再刺","v3_131.F.WxS1.WsM1w","刺","Remise",null,null,null],["梦魇狩猎","b5!.ErS2.WrD2s","眼","Nightmare Hunt",null,null,null],["无尽梦魇","r5*.BgS1","月","Endless Nightmares",null,null,null]]],["死兔帮·山庄事件","99505f",1,"g6",null,[["死兔帮旧部","m2_231.DqP1","棒","Dead Rabbits · Original members",null,null,null],["兔耳围巾","o1.iW,P1","卷","Scarf",null,null,null],["长金属棍","o1.iP1.eX1","棒","Metal bats",null,null,null],["死兔帮重组","o3.dD2.dT","面","The Ring · Revival",null,"红兔面具",null],["红兔面具","m1~_111.DqV","面","Red rabbit masks",null,null,null],["沉重的死兔帮众","m3.G.DdS","棒","Hefty Dead Rabbits Henchman","e97","红兔面具",null],["凶悍的死兔帮众","v2_221.MsP1w.WxS1","棒","Fierce Dead Rabbits Henchman","e97",null,null],["敏锐的死兔帮众","r3.V.DdT","靶","Sharp Dead Rabbits Henchman","e97","红兔面具",null],["诡异的死兔帮众","m2.DrB","面","Bizarre Dead Rabbits Henchman","e97",null,null],["蒙面的死兔帮众","v3.Q.DqV","面","Veiled Dead Rabbits Henchman","e97",null,null]]],["狂猎","7454a4",1,"WH3",null,[["棺柩","m1~_021.G.DnH1","棺","Coffin",null,null,null],["追悼行列","m4!.G.DdS","棺","Memorial Procession",null,"棺柩",null],["安魂曲","o3.fH1.dS.dD1","琴","Requiem",null,"棺柩",null],["无头坐骑","v4!.Q.DdT","角","Dullahan",null,"棺柩",null],["魔王的呼唤","o4*.dS2.dD1","旗","Call of the Erlking",null,"棺柩",null],["斩首","o3.eZw.eD2","斧","Beheading",null,null,null]]],["狂猎","7454a4",1,"g5",null,[["破碎镜界的熔合刃","m6*_552.V.DdT","刃","Fused Blade of Ruined Mirror Worlds",null,"恸哭的玻璃碎片",null],["恸哭的玻璃碎片","o1~.eD1s,S2,Bw","镜","Glass Shard of Wailing Sorrow",null,null,null],["了却积怨","x2.ZrD2.ZdT","火","Resolving Grudges",null,"恸哭的玻璃碎片",null],["归来的梦魇复仇","v5!_551.Q.DgD1s","镜","The Nightmarish Vengeance, Returned",null,null,null],["奔赴死亡","v4_441.MsP1.DrS2","角","Ride for Death, Dullahan",null,null,null],["荒芜狂猎","b7*.EgS2.DdS","旗","Wild Hunt of Desolation",null,"棺柩",null],["抵御","m2.G.DdT","盾","Withstand",null,"恸哭的玻璃碎片",null],["哀恸交加","o3!.gS1.dT.dD1","月","Deep Bereavement",null,"恸哭的玻璃碎片",null],["积怨凝结","r4.HsP1.DrD2","晶","Amalgamated Resentment",null,null,null],["复仇之心","o2.iF,P1h","心","Heart of Vengeance",null,null,null]]],["镜世界","7f80b0",0,"g4",null,[["沉重一击","m3_341.ErX1,Bs","拳","Smackdown",null,null,null],["破碎之心","m2.DgS1","心","Broken Heart",null,null,null],["遥远的人格","r3.ErS1.DdT","镜","A Distant Identity",null,"恸哭的玻璃碎片",null],["悲恸之泪","o1.eD2s,S1","滴","Tears of Sorrow",null,null,null],["悲剧之握","o3.eB,D3s","爪","Clutch of Tragedy",null,null,null],["一切皆无意义","o5*.gL.dT","镜","It's All Pointless",null,"恸哭的玻璃碎片",null]]],["恩肖庄园","715e93",0,"WH",null,[["山庄林地","m3_141.G.AsH1.ArS1","树","Forest",null,null,null],["独立谷仓","x2.PxS1.PdT","楼","Barn",null,"荒原石楠",null],["庄园厨房","o2.fH1.eS2","碗","Kitchens",null,null,null],["壁炉间","r3_131.BqR1.DrS1","焰","Fireplace area",null,null,null]]],["狂猎","7454a4",0,"g5",null,[["忧郁爆发","o3!.gD2s.gS1.hH1","波","Explosive Gloom",null,null,null]]],["死兔帮·山庄事件","99505f",1,"g6",null,[["迟缓的死兔帮众","m3_232.A1.DdS","棒","Slow Dead Rabbits Henchman",null,"红兔面具",null],["伪装的死兔帮","x2.TxT2.TdS","面","False Dead Rabbits",null,"红兔面具",null]]],["狂猎","7454a4",1,"g4",null,[["空棺重锤","m4!_431.WxS1.DdS","锤","Hollow Coffin Mace",null,"棺柩",null],["情绪蔓延","r4!_231.HrS1.DrT3","波","Spreading Emotions","g5",null,null],["苦痛雷光","b6*_432.EdT.DgD2s","电","Lightning of Suffering",null,"恸哭的玻璃碎片",null]]],["山庄管家","98684a",2,"WH",null,[["缠臂餐巾","o2.iV,H2.dTf","手","Serviette",null,"荒原石楠",null]]],["埃德加家·管家","7191ab",2,"westSW",null,[["掌握弱点","v3_321.V.MrU1","眼","Grasping Vulnerabilities",null,null,null],["护甲破裂","o2.eCa,D1,D1d","甲","Armor Fracture",null,null,null]]],["埃德加家·管家","7191ab",2,"westVW",null,[["驱鼠","x2!.TxL.TgS1","门","Rat Herding",null,null,null],["授箱礼","r4!_241.V.AdT","盒","Box Conferment",null,"战斗餐具",null]]]],[["一区·裁缝房","cf3544",0,"LM",null,[["美丽与奇妙","m3_241.G.HdT","门","Pretty and Wonderful",null,"硬血剪刃",null],["幻想血战","b4!.ErX2.HrD1","靶","Fantasy Blood-shooting",null,null,null],["巨型剪刀","m3.ErX1.HsP1","刃","Area 1 · Giant scissors",null,null,null],["硬血剪刃","o0~.iP1,P1w","刀","Blood-tinged Scissorblades","LM1",null,null],["鸟喙面具","x1.YtV","面","Area 1 · Beaked masks",null,null,null],["衣着考究的血袋","m2_231.HsA1w","人","Well-dressed Bloodbag","lmw",null,null],["华饰血袋","m2_221.DdT","人","Embellished Bloodbag","lme","硬血剪刃",null],["痴狂的时尚血魔","v3_231.Q.HqP1","刃","Insane Fashionista Bloodfiend","lmi",null,null],["硬血突刺","o2.eD2,D1w.hH1","刺","Hardblood Stab","lmw",null,null],["硬血重劈","m3_331.HrX2","斧","Hardblood Powerchop","lme",null,null],["勿催促","x1.TxX2","棒","Don't Rush Me","lmi",null,null],["盛装打扮","o1.iH2.dT","面","Let's Dress Up","lmi","硬血剪刃",null],["缝纫","m2_121.HsR1.EdT","针","Sewing","LM1","硬血剪刃",null],["剪裁","v4!_341.F.MsD1,P1","刃","Scission","LM1",null,null],["新裙裁制","o3!.iA1,N1.dT","卷","I'll Make You a New Dress!","LM1","硬血剪刃",null],["错装","x2.YxD2w.YtP1","面","WRONG COSTUME!!!","LM1",null,null]]],["二区·忏悔室","688ca8",0,"LM",null,[["为了心灵健康","r4!.G.HqH1","心","For Your Mental Health",null,null,null],["鬼屋·血腥玛丽","m4.V.HrS2","楼","Area 2 · The Haunted: Bloody Mary",null,null,null],["园区医务室","o2.fH2w.dD1","药","Area 2 · Infirmary",null,null,null],["告解室","m2_141.G.HsS1","门","Area 2 · Confessional",null,null,null],["山羊骷髅面具","x2.YxS2.YtR2","面","Area 2 · Goat skulls",null,null,null],["忏悔失败的幽灵","v2_221.MsD1.MrS2","棒","\"Ghost\" Bloodfiend of Failed Penitence",null,null,null],["祈祷的幽灵","r3_231.HhH1","棒","\"Ghost\" Bloodfiend of Prayers",null,null,null],["怪异血袋","m1_121.DrS1.DqR1w","人","Eerie Bloodbag",null,null,null],["阴森血袋","v2_221.DqR1,P1w","人","Sinister Bloodbag",null,null,null],["染血之手","m3_331.HsP1,H1r","手","Bloodied Hand","LM2",null,null],["难以宽恕的罪","o3!.eD3.iD1,P2","链","The Unforgivable Sin","LM2",null,null],["苦痛之心","o1.iD1,H1,R2","心","Ailing Heart","LM2",null,null],["窒息的负罪感","o2.eBw,D2","锁","Suffocating Guilt","LM2",null,null],["为家人牺牲","m3!.G.HqN1","盾","Sacrifice for the Family","lmp",null,null],["临终敷油","x2.ZhH2.ZfH1w","滴","Unctio Extrema","lmp",null,null],["自毁的奉献","m4!.G.HrD1.DvH1","盾","Self-destructive Dedication","LM2",null,null]]],["三区·永恒庆典","9464b9",2,"LM",null,[["永恒嘉年华","r4!.DdS","旗","Eternal Carnival",null,"后列游行血袋",null],["过山车","v4_441.Q.MsD1.MrD2","轨","Area 3 · Roller coaster",null,null,null],["游行焰火","o3.gX2.dT","爆","Area 3 · Fireworks",null,"绽放之棘",null],["蝶形面具","o2.iL.fR1w.dD1l","蝶","Area 3 · Butterfly masks",null,null,null],["痛苦游行血袋","m2_221.DdT","人","Bloodbag of the Painful Parade","lmpr","绽放之棘",null],["后列游行血袋","r2~_211.DqH1","人","Bloodbag of the Rear Parade","lmr",null,null],["蒙羞血袋","m1_111.DdD1l.DqR1","面","Disgraced Bloodbag",null,null,null],["绝望血袋","m2_231.DrD1.DqH1","面","Despairing Bloodbag",null,null,null],["幸福游行血魔","v3!.Q.DdS","人","Bloodfiend of the Happy Parade","lmh","后列游行血袋",null],["欢乐游行血魔","r3_231.DqN1","人","Bloodfiend of the Joyful Parade","lmj",null,null],["硬血下斩","o1.eX2.hH1","刀","Hardblood Downward Cut","lmpr",null,null],["硬血鞭挞","r3_231.WxX1.WsR1w","链","Hardblood Lash","lmr",null,null],["齐步共舞","o3.mN1.dD1","旗","Let's All Match Our Steps, Dance!","lmj",null,null],["沉醉歌声","x2.CdS","琴","Lose Yourself in the Singing","lmj","后列游行血袋",null],["欢乐的笑容","o1.iR2.dT","面","Blossom your Smiles of Joy!","lmh","绽放之棘",null],["庆典之声","r4_331.DvP1","琴","Festive Sounds","lmr",null,null]]],["三区·花车","b371ca",2,"lmd",null,[["奇迹巡游","v4.DdS.MqP1","旗","Parade of Wonders",null,"后列游行血袋",null],["未完的巡游","x2!.XdS","轮","Imperfect Parade",null,"后列游行血袋",null],["招徕观众","o3.dS.dD1","手","Beckon the Audience Hither",null,"后列游行血袋",null],["优雅步伐","v3.Q.DqM","羽","Walk With Grace",null,null,null],["永续的幸福巡游","b6*.DdS.DvH2","轮","Eternal Parade of Happiness",null,"后列游行血袋",null],["庆典终幕","o4!.gD2.dT","花","The Finale",null,"绽放之棘",null]]],["三区·硬血术","be73a5",1,"LM3",null,[["绽放之棘","o0~.iR1,P1w","花","Blooming Thorn",null,null,null],["硬血荆棘","m2_121.R1.HrD1","刺","Hardblood Thorn",null,null,null],["血织荆棘","r3_231.R1.DdT","刺","Bloodwoven Thorn",null,"绽放之棘",null],["硬血术十五式·阳伞","m5!.G.A1.R2","盾","Don Quixote Hardblood Arts 15: Parasol",null,null,null],["细雨如雾","o2.fR1.dD1","滴","In Finely Ground Mistfall",null,null,null],["祭典终有落幕","o3!.iZ.gD2.dT","花","The Festival Will End",null,"绽放之棘",null]]],["镜世界·重建","d48f4a",1,"LM5",null,[["进行曲指挥","r4!.BqR1","旗","March Conductor",null,null,null],["序曲","x1.PyR2","琴","Ouvertüre",null,null,null],["重建之责","m3.G.DqR2","楼","Responsibility to Rebuild",null,null,null],["凝结的血衣","o2.iA1,H2w","甲","Let us wear the coagulated mantle of blood.",null,null,null]]],["镜世界·家族","b12e53",1,"LM4",null,[["血之铠甲","m4!.A1.HsR1","甲","Armadura de Sangre",null,null,null],["任万物绽放","o4*.fR2,N1","花","Let All Blossom Free",null,null,null],["异式硬血术六式·鞭","r4!.HsR1.WxD1","链","Variant Sancho Hardblood Arts 6 - Whip",null,null,null],["异式硬血术八式·裂","v4_441.Q.WxD1w.WsR1","刃","Variant Sancho Hardblood Arts 8 - Split Apart",null,null,null]]],["四区·拉曼却之眼","e3bb5c",1,"LM",null,[["拉曼却之眼","b7*_452.BqR2.DdS","轮","La Mancha Eye",null,"后列游行血袋",null],["园区机关","x1.TxX1.TyR2","齿","Area 4 · Device",null,null,null]]],["血魔家族","d85b68",1,"lmf",null,[["血宴","o1~.iH2,R1w","杯","Bloodfeast","lml",null,null],["嗜血渴求","m2_231.WsH1","牙","Thirst for Blood",null,null,null],["血液凝固","o1.iA1,D1","滴","Blood Coagulation","lmw",null,null],["血魔眷族","m3.R1.DdT","牙","Kindreds",null,"血宴",null]]],["四区·永恒之轮","e3bb5c",1,"lml",null,[["血宴时刻","o2!.eD2.dT","杯","Moment of Bloodfeast",null,"血宴",null],["硬血术二式·桩","m4.ErX2.R1","柱","Don Quixote Hardblood Arts 2 - Stake",null,null,null],["硬血术四式·裂解","b5!.ErD2.DdT","刃","Don Quixote Hardblood Arts 4 - Sundering",null,"血宴",null],["硬血术十四式·披风","m6*.G.A1.BsR1","甲","Don Quixote Hardblood Arts 14 Mantle",null,null,null],["无尽之轮","o3*.dD2.dT","轮","The Endless Wheel",null,"血宴",null],["金枝的强制仲裁","o3!.eC,B.dD1","树","The Golden Bough's Forced Arbitration",null,null,null]]],["一区·裁缝房","cf3544",0,"LM",null,[["恶血魔扮演者","m2_131.HsP1.DdT","面","evil Bloodfiends",null,"硬血剪刃",null],["木制道具","x1.YtH1.YxU1","棒","wooden or foam props",null,null,null],["缝纫标记","o2.iD1,V,P1","针","Sewing Target","LM1",null,null]]],["二区·忏悔室","688ca8",0,"LM",null,[["执杖血魔","m3_141.G.HxD1","棒","canes",null,null,null],["耗尽的耐心","o2!.fD1.gD2","钟","Faded Patience","LM2",null,null]]],["四区·永恒之轮","e3bb5c",1,"lml",null,[["硬血楔","v3_321.MsR1.WsP1r","刺","Hardblood Wedge",null,null,null],["陌生的宴席","o2.fH1r.dT","杯","An Unfamiliar Banquet",null,"血宴",null],["重燃的血欲","x2.YtR2.YdT","滴","Returning Bloodlust",null,"血宴",null]]],["镜世界·重建","d48f4a",1,"LM5",null,[["斟满圣杯","r4!_231.BqR1.LdT","杯","Flood the Chalice",null,"血宴",null],["专注演奏","m3_231.R1.AnP1r","琴","Focused Performance",null,null,null]]],["三区·永恒庆典","9464b9",2,"LM",null,[["游行饰杆","m2_121.DnP1.DdT","柱","decorative poles",null,"绽放之棘",null],["硬血雕切","v4!_421.Q.DqR2","刃","Hardblood Carve","lmpr",null,null],["节庆狂热","o2!.iZ.dS,T","焰","Festive Fever","lmh","后列游行血袋",null]]],["四区·永恒之轮","e3bb5c",2,"lml",null,[["染血旋转木马","b6*_342.DdS.DgD1","轮","Bloody-Merry-Go-Round",null,"后列游行血袋",null],["再转一圈","o2.iL.dT","轮","Here we go... another lap.",null,"后列游行血袋",null]]]],[["老鼠","9d8265",0,"westRA",null,[["后巷老鼠","m1_121.MsJ.LsH1","人","Rats",null,null,null],["脏招","o1.eCa,D1","拳","Dirty Blow",null,null,null],["啃咬","m2_221.WxD1.WsH1w","牙","Bite Off",null,null,null],["后巷疾行","v2_211.Q.LdT","街","Backstreets Dash",null,"摘取脏器",null],["溜之大吉","o1.iL.rS1","手","Skitter Away",null,null,null],["摘取脏器","o0~.eD1w.dD1","刀","Gut-harvesting",null,null,null]]],["丧家犬","e68a58",0,"westSD",null,[["丧家犬打手","m2_321.MnP1","拳","Stray Dog",null,null,null],["热身","o1.iP1.dP1f","拳","Loosen Up",null,null,null],["先来点轻的","v2_221.MrX1,T1","手","Startin’ Out Lightly",null,null,null],["震撼一击","m3_331.WxT2,E","拳","Shocking Blow",null,null,null],["打断","x1.TxS1,X1","手","Cut In",null,null,null],["街头斗殴","o2.bX2","街","Brawl",null,null,null],["破坏性冲击","m4!_451.MrX3,E","锤","Destructive Impact",null,null,null],["粉碎","v4!_441.Q.WxD1a","拳","Crush",null,null,null],["了结你","o3!.eZw.eX2","靶","I’ll End You",null,null,null],["撤回前言","m3_231.F.WsS1","拳","Scratch That!",null,null,null]]],["钩子事务所","c6554c",0,"westHO",null,[["钩子收尾人","m2_221.Q.DdT","刃","Hook Fixer",null,"生锈的钩子",null],["生锈的钩子","o0~.eX1,T1w","刃","Rusty Hook",null,null,null],["抢先出手","v3!_331.Q.MdP1","刀","Goin’ First",null,null,null],["横冲直撞","v4_431.MrD2","爆","Rampage",null,null,null],["压制对手","m3_331.WxU1","拳","Overpower",null,null,null],["追踪行迹","x2.PxD1.PdD1","靶","Track",null,null,null]]],["街灯事务所","e9bb6a",1,"westSO",null,[["街灯收尾人","m2_231.KG.KAnH1","灯","Streetlight Office",null,null,null],["偏斜","x1.YtA1.YxU1","剑","Deflect",null,null,null],["心有准备","m3_241.G.KAxB","盾","Prepared Mind",null,null,null],["连续强攻","v4!.KF.WqP1","剑","Nonstop Assault",null,null,null],["轻快步伐","v2_221.KQ.KMdP1","羽","Fleet Footsteps",null,null,null],["搜集情报","o2.dD1.dD1c","纸","Gather Intel",null,null,null]]],["楔子事务所","89aecc",1,"westWO",null,[["楔子枪兵","m3.KP1.AxD1","矛","Wedge Office",null,null,null],["贯穿之枪","o3.eX4,D2f","矛","Transpierce",null,null,null],["火花枪","r4!_441.KWxX1","矛","Sparking Spear",null,null,null],["高速刺击","v3_331.Q.KMsP1","矛","High-speed Stabbing",null,null,null],["长枪横扫","o3.gX2","矛","Speared Sweep",null,null,null],["迎面冲撞","x2.TxD2.TyK1","盾","Collision",null,null,null]]],["句点事务所","91a5ae",2,"westFO",null,[["句点枪手","r3_231.ErX1,X1c","枪","Full-Stop Office",null,null,null],["直击靶心","o2.eX3,X2b","靶","Going for Bullseye",null,null,null],["还击射击","x1.YxX1,X1f","弹","Return Fire",null,null,null],["无差别射击","b4!.ErX2.ErX1","枪","Indiscriminate Shots",null,null,null],["厌恶近战","r3.V.AxL","枪","I Hate CQC",null,null,null],["到此为止","x2.TxX2,Bw","靶","Not Another Step",null,null,null],["扣下扳机","o1.jX2","枪","Take the Shot",null,null,null],["爆头","o4!.eX4,D2d","靶","Headshot",null,null,null],["发现目标","r2_121.EeS1.WxX1s","眼","Target Spotted",null,null,null]]],["后巷工坊","c89356",1,"work",null,[["工坊大师","m4!.KG.EdT","齿","Meister",null,"烙印工坊热刃",null],["烙印工坊热刃","o1~.iP1.eD1w","刃","Stigma Workshop · Heating technology",null,null,null],["联合工坊仿生武装","m3_331.KMsA1","手","Union Co. Workshop · Bionic weapons",null,null,null],["逻辑工坊枪械","b5!_542.KEpX1","枪","Atelier Logic · Firearms",null,null,null],["工坊协会评鉴","o2.iK1.dD1","秤","Tres Association · Registration",null,null,null]]],["死协会","a54851",2,"westSH",null,[["死协会收尾人","v4_341.J.HsVw","刀","Shi Association",null,null,null],["死之边界","o5*.eD4,Zw","刃","Boundary of Death",null,null,null],["极限之刃","m4!.V.HsP1","刀","Extreme Edge",null,null,null],["闪击","x2!.TxX2.TxX1w","剑","Flashing Strike",null,null,null],["飞剑","r4!_331.V.ErD2w","剑","Flying Sword",null,null,null],["无休之战","m4!_341.F.HsM1w.WsP1w","刃","Endless Battle",null,null,null],["拼死抵抗","x2.YtP1.YxD2","盾","Desperate Struggle",null,null,null],["克服危机","o2.iH2,P2w.dD1","剑","To Overcome Crisis",null,null,null]]],["哈娜协会","cfc8b7",1,"westHA",null,[["哈娜协会收尾人","m5!_461.G.KBnH1","旗","Hana Association",null,null,null],["真·四卦阵","o4*.cN1.dD2c","旗","True Trigram Formation",null,null,null],["卜卦重击","b5!.KMrD3","石","Divinatory Impact",null,null,null],["占断之踢","v4.KP1.MrL","人","Augury Kick",null,null,null],["天枪","b6*_652.KBrD2.KLrX1","矛","Celestial Spear",null,null,null],["神速","v4!_341.Q.KMdP1.KJ","刃","Godspeed",null,null,null],["不屈一击","m3.KG.HqP1","拳","Unyielding Strike",null,null,null],["齐步前进","o2.fK1.dP1c","旗","Forward March",null,null,null]]],["后巷·收尾人","bca980",1,"bs1",null,[["八阶收尾人","m1_121.KHqP1","剑","Grade 8 Fixers",null,null,null],["七阶收尾人","v2_221.KM1","刀","Grade 7 Fixers",null,null,null],["收尾人保险","x2.ZhH2.ZdD1","纸","Fixer Insurance",null,null,null]]],["后巷之夜","535a81",2,"BS",null,[["后巷居民","m1_121.DnH1w.DhH1","人","Backstreets · Residents",null,null,null],["闭门避难","o2.iO.dD1l","门","The Night in the Backstreets · Indoors",null,null,null],["后巷之夜","o4!.gX2.dS","月","Night in the Backstreets",null,"清道夫",null],["三轮清扫","b7*.EdS.DdS","街","Sweepers · Three waves",null,"清道夫",null],["清道夫","m2~_221.R1.WsH1w","面","Sweepers",null,null,null],["金属躯壳","m3_231.A1.HsG","甲","Sweepers · Metal body",null,null,null],["流体之躯","v3_231.R1.HsR1w","滴","Sweepers · Red liquid",null,null,null]]],["清道夫","b24c55",2,"westSU",null,[["深夜清道夫","m4.V.R1","面","Late Night Sweeper",null,null,null],["垃圾处理","o3.eD3.dT","盒","Trash Disposal",null,"提取燃料",null],["扫荡后巷","v5!_551.Q.MpX1.WsR1w","街","Sweep the Backstreets",null,null,null],["为了家人","m3.G.DdS","盾","For the Family",null,"清道夫",null],["提取燃料","o0~.iR1,M1w","滴","Extract Fuel",null,null,null],["顽强生命力","o1.iH2r,R1","心","Persistent Vitality",null,null,null]]],["后巷帮派","b6653d",0,"bs2",null,[["斧头帮","v2_211.MsP1.LsH1","斧","Axe Gang",null,null,null],["锈链帮","m3_321.Q.MrU1","链","Rusted Chains",null,null,null],["黑云会剑客","v4!_341.MsJ.WxD1w","刀","Kurokumo Clan",null,null,null]]],["火拳事务所","cf654b",0,"ofr",null,[["火拳收尾人","m3_321.Q.MrX1,D1w","拳","Firefist Office",null,null,null]]],["钩子事务所","c6554c",0,"westHO",null,[["肢解","o2.eX2,U1.dTf","刃","Mutilate",null,"生锈的钩子",null]]],["后巷事务所","cf9d69",1,"ofr",null,[["多裂事务所","m3_241.KG.KAsP1","手","MultiCrack Office",null,null,null],["三斧事务所","v4!_431.KM1.KWqP1","斧","Tri-axe Office",null,null,null]]],["玫瑰扳手工坊","d68765",1,"e91",null,[["自信的工坊收尾人","r4!_331.KErT2,E","锤","Confident Rosespanner Workshop Fixer",null,null,null]]],["哈娜协会","cfc8b7",1,"westHA",null,[["残影","x2.YtH2.YtK1","人","Afterimage",null,null,null],["重整架势","o2.iW,H2.dP1c","盾","Brace Up",null,null,null]]],["后巷帮派","835194",2,"bs2",null,[["夜锥刺客","v3_231.V.AxD1w","矛","Night Awls",null,null,null]]],["猎牙事务所","b24c55",2,"ofr",null,[["猎牙收尾人","r4!_321.V.EeCr","靶","Fanghunt Office",null,null,null]]],["哈娜协会","cfc8b7",2,"westHA",null,[["正面对峙","x2.TxU1.TyV","盾","Confrontation",null,null,null]]],["清道夫","b24c55",2,"westSU",null,[["珍贵的家人","o4*.dS2.fH1r","心","Precious Family",null,"清道夫",null]]],["后巷工坊","c89356",2,"work",null,[["墨工坊","o2.iV,J.dTl","刀","Mook Workshop",null,"烙印工坊热刃",null]]]],[["都市·巢","87a8c4",1,"Nest",null,[["巢内居民","m1_121.EhH1m.DqH1","人","Nest citizens",null,null,null],["羽毛","m2_231.EdP1m.DdD1","羽","Wings · Feathers",null,null,null],["巢区通行证","o1.iQ.dP1","卡","Nest access · Visas","city",null,null],["翼间技术合作","o3.dM1,D1m","卷","Singularities · Partnership","nest1",null,null],["奇点专利","r4!_331.EdM1,D1m","纸","Singularities · Patents","nest1",null,null],["专利战争","x2.CdD2","旗","Patent Wars","nest1",null,null]]],["A公司·首脑","d8b54f",2,"nhead",null,[["调律者","b9*_652.EgC,D1.DdT","面","Arbiters",null,"瞬间传送",null],["禁忌裁决","o5!.eCw,Z","斧","Taboos of the Head",null,null,null],["瞬间传送","o0~.iL","门","Arbiters · Teleportation",null,null,null]]],["B公司·眼","6ba9c5",2,"nhead",null,[["凝视者","r5!.G.EeC","眼","Beholders",null,null,null],["全城监视网","x2.PxC.PdD1m","网","B Corp. · Surveillance network","e87",null,null]]],["C公司·爪","98999e",2,"nhead",null,[["处刑者","v7*_552.Q.EdT","爪","Claws · Executioners",null,"瞬间传送",null],["逃税追责","x2!.TxD3","秤","C Corp. · Tax evasion","e87",null,null],["K型血清","o1.iH2w,R2","针","Serum K",null,null,null],["R型血清","o2.iP2,J,Mm","针","Serum R",null,null,null],["W型血清","o3!.eL","针","Serum W",null,null,null]]],["F公司·妖灵","9cb4d8",2,"nest8",null,[["万能开锁妖灵","m2_221.EnJ.MsJ","锁","All-purpose Unlocker Fairy",null,null,null],["妖灵充能","o2.iJ,M1.dD1","电","Fairies · Recharging",null,null,null]]],["G公司·重力球","76ad8e",0,"nest5",null,[["重力控制球","r3.EoM","球","Gravity Spheres",null,null,null],["纳米尔工坊拳套","m4!.A1.WxX2","拳","Namir Workshop · Sphere",null,null,null],["重力下坠","o3.eX3,T3,E","锤","Namir Workshop · Crush down",null,null,null]]],["M公司·月光石","e0c46f",0,"nest7",null,[["月光石","o2.iC,A1","晶","Moonlight Stones",null,null,null],["深渊创伤矫正所","m4_162.G.BqR1","楼","Abyss Trauma Correctional Facility",null,null,null],["月貌骑士团","m5!.G.A1.AqH1","剑","Order of the Lunar Visage",null,null,null],["骑士团远征","v4.A1.MsP1","旗","Order of the Lunar Visage · Expeditions",null,null,null]]],["P公司·空间技术","a891cb",0,"nest3",null,[["档案部调查员","r3_231.EdD1m.DdD1l","书","Archival Department · Investigation",null,null,null],["武力部职员","m3_141.G.EnA1","盾","Martial Department",null,null,null],["压缩部职员","r3_231.ErU1,Bm","机","Compression Department",null,null,null],["伸缩建筑","m4_161.A1.HsH1","楼","Singularity · Elastic buildings",null,null,null],["空间扩张","o2.dM1,P1l","门","Singularity · Space expansion",null,null,null],["签约收尾人","v3_331.Q.MdD1m","信","Contracted Fixers",null,null,null],["第一眷属回收","x2!.CdD1.ChH3","棺","Archival Department · First Kindred",null,null,null]]],["J公司·赌博之巢","c59554",1,"nest2",null,[["命运转轮","o2.dD1.zD2","轮","Fortune Wheels",null,null,null],["赌局监察员","r3!.EdT","眼","Observers",null,"牌面追踪器",null],["十一协会下属事务所","m4!_351.G.HdD1l","秤","Öufi Association · Affiliated Offices",null,null,null],["监控值班员","m2_131.DdT","机","Camera monitoring",null,"牌面追踪器",null],["蓝钻赌客","v3_331.LdD1","晶","Blue Diamond",null,null,null],["牌面追踪器","o0~.eS1,T1b","眼","Trackers on cards",null,null,null]]],["J公司·锁","cc996a",2,"nest2",null,[["概念封锁","o2.eB,U1","锁","Singularity · Locks",null,null,null],["半透明帷幕","o2!.iJ,I","卷","Veil","nest1",null,null],["揭穿出千","x2.TxC,B","手","Observers · Cheating",null,null,null]]],["十区·赌场","9e804e",2,"nest2",null,[["赌场安保队长","m4!.G.ErB","旗","Casino Security Chief",null,null,null],["古板的赌场安保","m2_131.G.AxU1","棒","Rigid Casino Security",null,null,null],["自信的赌场安保","v3_331.MrB","棒","Confident Casino Security","e97",null,null],["沉着的赌场安保","m3_231.V.AxC","棒","Collected Casino Security","e97",null,null],["入侵警报","x1.PxT3.PyG","灯","Rigid Casino Security · Intruder Alert!",null,null,null],["赌场地下矿场","m3_141.DdM1","镐","Casino Mine B1",null,null,null],["赌场升降梯","o2.iL.dD1m","闸","Casino Elevator",null,null,null]]],["S公司·王庭","e3b565",1,"nest6",null,[["王庭","m6*_262.G.SdD1","楼","Royal Court",null,null,null],["敕令官","v4!.EdM1","剑","Ordinants",null,null,null],["肉派稻谷","m3_141.G.DdT","盒","Sal Circle · Grain",null,"稻米",null],["稻米","o0~.hH1.yH1","碗","Sal Circle · Rice",null,null,null],["血派工程师","r3_231.EoA1","齿","Pi Circle · Engineers",null,null,null],["血派科学家","r4_241.EdM1.ErD2m","手","Pi Circle · Scientists",null,null,null],["骨派牲畜","m3_141.BhH1","角","Ppyeo Circle · Livestock",null,null,null],["三派制衡","o3!.dD2.dP1m","秤","Three Circles",null,null,null]]],["S公司·禁忌猎人","87b7b1",2,"nest6",null,[["暗行御史","v5!.V.EeC","剑","Royal Censors",null,null,null],["奴婢烙印","o2.eCb,U2,D1","封","Brand of Nobi",null,null,null],["推奴人·束缚","m2_221.EeB,S1m","链","Ch'unokkun - Bind","e97",null,null],["推奴人·制伏","v3_231.EeD1,D2b","刀","Ch'unokkun - Incapacitate","e97",null,null],["搜猎眼带","o2.iJ.eB","眼","Scouring Hunterband",null,null,null],["锯齿砍刀","m3_331.AxD1","刀","Ch'unokkun · Serrated cleavers",null,null,null],["赤绳","x2.YxB,S2","链","Ohra · Scarlet Bonds",null,null,null],["禁忌追捕","x3!.PxS2,D3","靶","Ch'unokkun · Taboo hunting",null,null,null]]],["U公司·保鲜技术","76b4cd",1,"nest4",null,[["静滞保鲜包装","o2.iO,R1","盒","Stasis Preservation Packaging",null,null,null],["保鲜箱","m2_131.DdT","盒","Stasis Preservation Packaging · Boxes",null,"密封罐头",null],["密封罐头","o0~.iH1,A1m","瓶","Stasis Preservation Packaging · Canned food",null,null,null]]],["U公司·共振技术","6b9eaf",0,"nest4",null,[["共振音叉","r4!.EoA1,H1","叉","Resonance Tuning Fork",null,null,null],["船坞接合","o3!.iA1.iA1","轨","Resonance Tuning Fork · Docking",null,null,null]]],["二十一区·大湖","69a2bf",1,"nest4",null,[["五大港口","b6!.EdD1.DdT","旗","Five Great Ports",null,"密封罐头",null],["马林港船","m5_262.G.A1.EnH1","车","Marlin Portship",null,null,null],["港口会所贵客","m2_221.EdP1m.EnH1","杯","Marlin Port Club Guest",null,null,null],["巨型魟鱼港船","b7*_452.A1.BdD1","翼","Giant Stingray Portship",null,null,null]]],["臼齿船厂","a1b981",0,"nest4",null,[["臼齿船厂收尾人","v3_331.MnA1","锤","Molar Boatworks Fixer","e98",null,null],["滩涂废料场","r3_231.DqA1","齿","Mudflats Scrapyard",null,null,null],["垃圾蟹","m2_131.A1.AxT1","爪","Trash Crabs",null,null,null],["巴士船体改装","o3.iA1,M.dD1","机","Molar Boatworks · Mephistopheles",null,null,null]]],["二十一区·捕鲸船","5484a6",0,"e98",null,[["裴廓德号大副","r4!.G.EnP1","旗","The Pequod First Mate",null,null,null],["裴廓德号鱼叉手","m5!.A1.HsP1","矛","The Pequod Harpooneer",null,null,null],["裴廓德号船长","b7*.Y1.EfH1","旗","The Pequod Captain",null,null,null]]],["旧G公司·烟霾战争","8f9967",0,"westGO",null,[["旧G公司管理下士","m3_241.A1.MsG","盾","G Corp. Manager Corporal","e98",null,null],["旧G公司总经理","r5!_341.G.AnA1","旗","Old G Corp. Head Manager",null,null,null],["强化躯体","o2.iA1,H2w.dP1m","甲","Augmented Body",null,null,null],["强攻指令","o3!.fP2a.dD1","旗","Onslaught Command",null,null,null],["硬化","x2.YtA1,H1.YxT1","甲","Harden",null,null,null]]],["都市·巢","87a8c4",1,"Nest",null,[["奇点之卵","m3_141.G.AnH1.DdD1l","盒","eggs",null,null,null],["白夜黑昼","o4*.dM1,D2.hD2","月","White Nights and Dark Days",null,null,null],["失陷的巢","m4_251.DdM1,D1m","楼","fallen Nest",null,null,null]]],["十区·赌场","c59554",1,"nest2",null,[["赌场奴工","m2_131.EdP1m.DdD1l","镐","Casino Slaves",null,null,null],["铁球帮","v3_321.MdP1.MsA1m","球","Tieqiu Crew",null,null,null]]],["十区·赌场","9e804e",2,"westC",null,[["发现闯入者","x2.PxU1,B.PyA1m","眼","Interloper Spotted",null,null,null],["谨慎行动","v3_231.V.AxB.AsH1m","手","Wary Move",null,null,null],["大范围逮捕","o4!.gU1b.gB","网","Wide Arrest",null,null,null],["原地别动","x2!.TxB,D1.TdD1m","棒","Freeze!","westCR",null,null],["休想得逞","o2.eCb,U2","手","Not a Chance",null,null,null]]]]],refs={"uc":["https://lobotomycorporation.wiki.gg/wiki/Control_Team","Control Team"],"ui":["https://lobotomycorporation.wiki.gg/wiki/Information_Team","Information Team"],"ut":["https://lobotomycorporation.wiki.gg/wiki/Training_Team","Training Team"],"us":["https://lobotomycorporation.wiki.gg/wiki/Safety_Team","Safety Team"],"uj":["https://lobotomycorporation.wiki.gg/wiki/Central_Command_Team","Central Command Team"],"ud":["https://lobotomycorporation.wiki.gg/wiki/Disciplinary_Team","Disciplinary Team"],"uw":["https://lobotomycorporation.wiki.gg/wiki/Welfare_Team","Welfare Team"],"ur":["https://lobotomycorporation.wiki.gg/wiki/Record_Team","Record Team"],"ue":["https://lobotomycorporation.wiki.gg/wiki/Extraction_Team","Extraction Team"],"ua":["https://lobotomycorporation.wiki.gg/wiki/Architecture_Team","Architecture Team"],"lD":["https://lobotomycorporation.wiki.gg/wiki/Departments","Departments"],"lE":["https://lobotomycorporation.wiki.gg/wiki/Equipment","Equipment"],"L":["https://lobotomycorporation.miraheze.org/wiki/%E9%A6%96%E9%A1%B5","脑叶公司中文维基"],"lV":["https://lobotomycorporation.wiki.gg/wiki/Bullet_Research","Bullet Research"],"lW":["https://lobotomycorporation.miraheze.org/wiki/E.G.O%E6%AD%A6%E5%99%A8","E.G.O武器 - 脑叶公司中文维基"],"lB":["https://lobotomycorporation.miraheze.org/wiki/E.G.O%E6%8A%A4%E7%94%B2","E.G.O护甲 - 脑叶公司中文维基"],"lH":["https://lobotomycorporation.miraheze.org/wiki/%E8%80%83%E9%AA%8C","考验 - 脑叶公司中文维基"],"K3":["https://limbuscompany.wiki.gg/wiki/K_Corp._Security","K Corp. Security"],"ks":["https://limbuscompany.wiki.gg/wiki/K_Corp._Class_3_Excision_Staff","K Corp. Class 3 Empowered Staff"],"K":["https://limbuscompany.wiki.gg/wiki/K_Corp.","District 11 (K Corp.)"],"K5":["https://limbuscompany.wiki.gg/wiki/K_Corp._Class_3_Excision_Staff_Hong_Lu","K Corp. Class 3 Excision Staff Hong Lu"],"kk":["https://limbuscompany.wiki.gg/wiki/K_Corp._Class_1_Staff","K Corp. Security"],"K1":["https://limbuscompany.wiki.gg/wiki/The_Tearful_Thing","The Tearful Thing"],"K4":["https://limbuscompany.wiki.gg/wiki/Branch_K-02","Branch K-02"],"kd":["https://limbuscompany.wiki.gg/wiki/K_Corp._Arrest_Drone","K Corp. Arrest Drone"],"kf":["https://limbuscompany.wiki.gg/wiki/K_Corp._Filming_Drone","K Corp. Filming Drone"],"ka":["https://limbuscompany.wiki.gg/wiki/Calm_K_Corp._Checkpoint_Security","Calm K Corp. Checkpoint Security"],"kr":["https://limbuscompany.wiki.gg/wiki/Hacked_K_Corp._Regen_Drone","Hacked K Corp. Regen Drone"],"kv":["https://limbuscompany.wiki.gg/wiki/Revived_K_Corp._Security_(Shield)","Revived K Corp. Security (Shield)"],"T":["https://limbuscompany.wiki.gg/wiki/T_Corp.","District 20 (TimeTrack)"],"T1":["https://limbuscompany.wiki.gg/wiki/T_Corp._Collectors","T Corp. Collectors"],"T5":["https://limbuscompany.wiki.gg/wiki/T_Corp._Class_2_Collection_Staff_Rodion","T Corp. Class 2 Collection Staff Rodion"],"T4":["https://limbuscompany.wiki.gg/wiki/T_Corp._Class_3_Collection_Staff_Don_Quixote","T Corp. Class 3 Collection Staff Don Quixote"],"T3":["https://limbuscompany.wiki.gg/wiki/T_Corp._Class_3_VDCU_Staff_Outis","T Corp. Class 3 VDCU Staff Outis"],"T2":["https://limbuscompany.wiki.gg/wiki/The_Time_Ripper","The Time Ripper"],"timetoll":["https://limbuscompany.wiki.gg/wiki/Timekilling_Time","Timekilling Time"],"TE":["https://limbuscompany.wiki.gg/wiki/T_Corp._Class_2_Collection_Staff","T Corp. Class 2 Collection Staff"],"TR":["https://limbuscompany.wiki.gg/wiki/Imagined_T_Corp._Class_3_Collector","Imagined T Corp. Class 3 Collector"],"TT":["https://limbuscompany.wiki.gg/wiki/T_Corp._Class_3_Collector_-_Suppress","T Corp. Class 3 Collector - Suppress"],"TN":["https://limbuscompany.wiki.gg/wiki/T_Corp._Class_3_Collector_-_Neutralize","T Corp. Class 3 Collector - Neutralize"],"R1":["https://limbuscompany.wiki.gg/wiki/R_Corp._4th_Pack_Rabbit_Heathcliff","R Corp. 4th Pack Rabbit Heathcliff"],"RR":["https://libraryofruina.wiki.gg/wiki/R_Corp._(reception)","R Corp."],"rr2":["https://libraryofruina.wiki.gg/wiki/R_Corp._%E2%85%A1","R Corp. Ⅱ"],"rrabbit":["https://libraryofruina.wiki.gg/wiki/Myo","Myo"],"R2":["https://limbuscompany.wiki.gg/wiki/R_Corp._4th_Pack_Reindeer_Ishmael","R Corp. 4th Pack Reindeer Ishmael"],"R3":["https://limbuscompany.wiki.gg/wiki/R_Corp._4th_Pack_Reindeer_Hong_Lu","R Corp. 4th Pack Reindeer Hong Lu"],"rdeer":["https://libraryofruina.wiki.gg/wiki/Rudolph","Rudolph"],"R4":["https://limbuscompany.wiki.gg/wiki/R_Corp._4th_Pack_Reindeer_Rodion","R Corp. 4th Pack Reindeer Rodion"],"R5":["https://limbuscompany.wiki.gg/wiki/R_Corp._4th_Pack_Rhino_Meursault","R Corp. 4th Pack Rhino Meursault"],"rrhino":["https://libraryofruina.wiki.gg/wiki/Maxim","Maxim"],"rorg":["https://libraryofruina.wiki.gg/wiki/R_Corp.","R Corp."],"rn":["https://libraryofruina.wiki.gg/wiki/Nikolai","Nikolai"],"rb":["https://lobotomycorporation.wiki.gg/wiki/Rabbit_Team","Rabbit Team"],"R":["https://limbuscompany.wiki.gg/wiki/R_Corp.","District 18 (R Corp.)"],"wtrain":["https://libraryofruina.wiki.gg/wiki/WARP_Corp.","WARP Corp."],"r103":["https://libraryofruina.wiki.gg/wiki/WARP_Cleanup_Crew","WARP Cleanup Crew"],"WW":["https://libraryofruina.wiki.gg/wiki/WARP_Cleanup_Crew_(reception)","WARP Cleanup Crew"],"W8":["https://limbuscompany.wiki.gg/wiki/W_Corp._L2_Cleanup_Agent_Hong_Lu","W Corp. L2 Cleanup Agent Hong Lu"],"W6":["https://limbuscompany.wiki.gg/wiki/W_Corp._L2_Cleanup_Agent_Faust","W Corp. L2 Cleanup Agent Faust"],"W7":["https://limbuscompany.wiki.gg/wiki/W_Corp._L2_Cleanup_Agent_Meursault","W Corp. L2 Cleanup Agent Meursault"],"W3":["https://limbuscompany.wiki.gg/wiki/W_Corp._L3_Cleanup_Agent_Yi_Sang","W Corp. L3 Cleanup Agent Yi Sang"],"W4":["https://limbuscompany.wiki.gg/wiki/W_Corp._L3_Cleanup_Agent_Don_Quixote","W Corp. L3 Cleanup Agent Don Quixote"],"W2":["https://limbuscompany.wiki.gg/wiki/W_Corp._L3_Cleanup_Captain_Outis","W Corp. L3 Cleanup Captain Outis"],"W5":["https://limbuscompany.wiki.gg/wiki/W_Corp._L3_Cleanup_Agent_Ry%C5%8Dsh%C5%AB","W Corp. L3 Cleanup Agent Ryōshū"],"W1":["https://limbuscompany.wiki.gg/wiki/W_Corp._L4_Cleanup_Agent_-_CCA_Heathcliff","W Corp. L4 Cleanup Agent - CCA Heathcliff"],"wpr":["https://limbuscompany.wiki.gg/wiki/Craving_Bloodbag_Passenger","Craving Bloodbag Passenger"],"wpv":["https://limbuscompany.wiki.gg/wiki/Violent_Bloodbag_Passenger","Violent Bloodbag Passenger"],"wpa":["https://limbuscompany.wiki.gg/wiki/Aggressive_Bloodbag_Passenger","Aggressive Bloodbag Passenger"],"wpx":["https://limbuscompany.wiki.gg/wiki/Bloodbag_Prosthetic_Fixer","Bloodbag Prosthetic Fixer"],"wn":["https://limbuscompany.wiki.gg/wiki/Merciless_Bloodbag_Cleanup_Agent","Merciless Bloodbag Cleanup Agent"],"wf":["https://limbuscompany.wiki.gg/wiki/Feral_Bloodbag_Cleanup_Agent","Feral Bloodbag Cleanup Agent"],"wa":["https://limbuscompany.wiki.gg/wiki/Hungering_Bloodbag_Cleanup_Agent","Hungering Bloodbag Cleanup Agent"],"W":["https://limbuscompany.wiki.gg/wiki/W_Corp.","District 23 (WARP Corp.)"],"we":["https://limbuscompany.wiki.gg/wiki/Murder_on_the_WARP_Express","Murder on the WARP Express"],"hs":["https://limbuscompany.wiki.gg/wiki/Daguanyuan","Daguanyuan"],"e97":["https://limbuscompany.wiki.gg/wiki/List_of_Enemies","List of Enemies"],"H1":["https://limbuscompany.wiki.gg/wiki/Heishou_Pack","Heishou Packs"],"hn":["https://limbuscompany.wiki.gg/wiki/Heishou_Pack_-_Mao:_Featherstriker","Heishou Pack - Mao: Featherstriker"],"hm":["https://limbuscompany.wiki.gg/wiki/Heishou_Pack_-_Mao:_Umbrastriker","Heishou Pack - Mao: Umbrastriker"],"H2":["https://limbuscompany.wiki.gg/wiki/Heishou_Pack_-_Mao_Branch_Adept_Faust","Heishou Pack - Mao Branch Adept Faust"],"H4":["https://limbuscompany.wiki.gg/wiki/Heishou_Pack_-_Mao_Branch_Outis","Heishou Pack - Mao Branch Outis"],"H3":["https://limbuscompany.wiki.gg/wiki/Heishou_Pack_-_Mao_Branch_Ry%C5%8Dsh%C5%AB","Heishou Pack - Mao Branch Ryōshū"],"hd":["https://limbuscompany.wiki.gg/wiki/Heishou_Pack_-_Si_:_Depthstriker","Heishou Pack - Si : Depthstriker"],"hv":["https://limbuscompany.wiki.gg/wiki/Heishou_Pack_-_Si_:_Veilstriker","Heishou Pack - Si : Veilstriker"],"hsd":["https://limbuscompany.wiki.gg/wiki/Heishou_Pack_-_Si_:_Shadestriker","Heishou Pack - Si : Shadestriker"],"H5":["https://limbuscompany.wiki.gg/wiki/Heishou_Pack_-_Si_Branch_Adept_Meursault","Heishou Pack - Si Branch Adept Meursault"],"H7":["https://limbuscompany.wiki.gg/wiki/Heishou_Pack_-_Si_Branch_Rodion","Heishou Pack - Si Branch Rodion"],"H8":["https://limbuscompany.wiki.gg/wiki/Heishou_Pack_-_Wu_Branch_Adept_Yi_Sang","Heishou Pack - Wu Branch Adept Yi Sang"],"H11":["https://limbuscompany.wiki.gg/wiki/Heishou_Pack_-_Wei_Branch_Don_Quixote","Heishou Pack - Wei Branch Don Quixote"],"H9":["https://limbuscompany.wiki.gg/wiki/Heishou_Pack_-_You_Branch_Adept_Heathcliff","Heishou Pack - You Branch Adept Heathcliff"],"hs2":["https://limbuscompany.wiki.gg/wiki/Heishou_Pack_-_You_Branch_Sinclair","Heishou Pack - You Branch Sinclair"],"H":["https://limbuscompany.wiki.gg/wiki/H_Corp.","District 8 (Hongyuan Bioengineering Group)"],"H6":["https://limbuscompany.wiki.gg/wiki/Heishou_Pack_-_Si_Branch_Gregor","Heishou Pack - Si Branch Gregor"],"K2":["https://limbuscompany.wiki.gg/wiki/N_Corp._Inquisition","N Corp. Inquisition"],"N6":["https://limbuscompany.wiki.gg/wiki/N_Corp._Kleinhammer_Heathcliff","N Corp. Kleinhammer Heathcliff"],"eastnv":["https://limbuscompany.wiki.gg/wiki/Servile_N_Corp._Inquisitor","Servile N Corp. Inquisitor"],"eastnf":["https://limbuscompany.wiki.gg/wiki/Fearless_N_Corp._Inquisitor","Fearless N Corp. Inquisitor"],"eastni":["https://limbuscompany.wiki.gg/wiki/Interrogative_N_Corp._Inquisitor","Interrogative N Corp. Inquisitor"],"N3":["https://limbuscompany.wiki.gg/wiki/N_Corp._Gro%C3%9Fhammer_Meursault","N Corp. Großhammer Meursault"],"e70":["https://limbuscompany.wiki.gg/wiki/The_One_Who_Grips_Faust","The One Who Grips Faust"],"eastnk":["https://limbuscompany.wiki.gg/wiki/The_One_Who_Shall_Grip_Sinclair","The One Who Shall Grip Sinclair"],"N4":["https://limbuscompany.wiki.gg/wiki/N_Corp._Mittelhammer_Don_Quixote","N Corp. Mittelhammer Don Quixote"],"N5":["https://limbuscompany.wiki.gg/wiki/N_Corp._Mittelhammer_Rodion","N Corp. Mittelhammer Rodion"],"eastno":["https://limbuscompany.wiki.gg/wiki/Obsessive_N_Corp._Inquisitor","Obsessive N Corp. Inquisitor"],"eastnq":["https://limbuscompany.wiki.gg/wiki/Corroded_Inquisitors","Corroded Inquisitors"],"eastnl":["https://limbuscompany.wiki.gg/wiki/Crawling_Inquisitor","Crawling Inquisitor"],"eastnp":["https://limbuscompany.wiki.gg/wiki/Proceeding_Inquisitor","Proceeding Inquisitor"],"eastne":["https://limbuscompany.wiki.gg/wiki/Everything_There_of_an_Inquisitor","Everything There of an Inquisitor"],"eastns":["https://limbuscompany.wiki.gg/wiki/Slithering_Inquisitor","Slithering Inquisitor"],"N2":["https://limbuscompany.wiki.gg/wiki/N_Corp._Service_des_Clous","N Corp. Service des Clous"],"eastna":["https://limbuscompany.wiki.gg/wiki/Icy_N_Corp._Class_2_Staff","Icy N Corp. Class 2 Staff"],"nsev":["https://limbuscompany.wiki.gg/wiki/N_Corp._E.G.O::Fell_Bullet_Yi_Sang","N Corp. E.G.O::Fell Bullet Yi Sang"],"N8":["https://limbuscompany.wiki.gg/wiki/N_Corp._E.G.O::Contempt,_Awe_Ry%C5%8Dsh%C5%AB","N Corp. E.G.O::Contempt, Awe Ryōshū"],"N1":["https://limbuscompany.wiki.gg/wiki/Grand_Magasin_Sisyphe","Grand Magasin Sisyphe"],"eastnh":["https://limbuscompany.wiki.gg/wiki/N_Corp._Inquisition","N Corp. Inquisition"],"eastnb":["https://limbuscompany.wiki.gg/wiki/Reticent_N_Corp._Class_2_Staff","Reticent N Corp. Class 2 Staff"],"lgen":["https://libraryofruina.wiki.gg/wiki/Floor_of_General_Works","Floor of General Works"],"lhist":["https://libraryofruina.wiki.gg/wiki/Floor_of_History","Floor of History"],"ltech":["https://libraryofruina.wiki.gg/wiki/Floor_of_Technological_Sciences","Floor of Technological Sciences"],"llit":["https://libraryofruina.wiki.gg/wiki/Floor_of_Literature","Floor of Literature"],"lart":["https://libraryofruina.wiki.gg/wiki/Floor_of_Art","Floor of Art"],"lnat":["https://libraryofruina.wiki.gg/wiki/Floor_of_Natural_Sciences","Floor of Natural Sciences"],"llan":["https://libraryofruina.wiki.gg/wiki/Floor_of_Language","Floor of Language"],"lsoc":["https://libraryofruina.wiki.gg/wiki/Floor_of_Social_Sciences","Floor of Social Sciences"],"lphi":["https://libraryofruina.wiki.gg/wiki/Floor_of_Philosophy","Floor of Philosophy"],"lrel":["https://libraryofruina.wiki.gg/wiki/Floor_of_Religion","Floor of Religion"],"thru":["https://libraryofruina.wiki.gg/wiki/The_Thumb_(reception)","The Thumb"],"kZ":["https://limbuscompany.wiki.gg/wiki/The_Thumb_East_Soldato_II_Sinclair","The Thumb East Soldato II Sinclair"],"thumb":["https://limbuscompany.wiki.gg/wiki/The_Thumb","The Thumb"],"inde":["https://limbuscompany.wiki.gg/wiki/The_Index","The Index"],"eastvw":["https://limbuscompany.wiki.gg/wiki/The_Index_Proselyte:%E3%80%90Paper_Slip%E3%80%91Faust","The Index Proselyte:【Paper Slip】Faust"],"kI":["https://limbuscompany.wiki.gg/wiki/The_Index_Proxy_-_Effloresced_E.G.O::Procuration_Don_Quixote","The Index Proxy - Effloresced E.G.O::Procuration Don Quixote"],"bb1":["https://limbuscompany.wiki.gg/wiki/The_Middle","The Middle"],"eastvm":["https://limbuscompany.wiki.gg/wiki/The_Middle_Little_Sister_Don_Quixote","The Middle Little Sister Don Quixote"],"kU":["https://limbuscompany.wiki.gg/wiki/The_Middle_Big_Brother_Heathcliff","The Middle Big Brother Heathcliff"],"eastvn":["https://limbuscompany.wiki.gg/wiki/The_Middle_Little_Brother_Meursault","The Middle Little Brother Meursault"],"eastvr":["https://limbuscompany.wiki.gg/wiki/The_Ring_Pointillist_Student_Yi_Sang","The Ring Pointillist Student Yi Sang"],"eastvs":["https://limbuscompany.wiki.gg/wiki/The_Ring_Pointillist_Student_Outis","The Ring Pointillist Student Outis"],"eastvf":["https://limbuscompany.wiki.gg/wiki/The_Ring_Fauvist_Student_Meursault","The Ring Fauvist Student Meursault"],"bb2":["https://limbuscompany.wiki.gg/wiki/The_Ring","The Ring"],"bb3":["https://limbuscompany.wiki.gg/wiki/The_Pinky","The Pinky"],"cte":["https://limbuscompany.wiki.gg/wiki/The_House_of_Spiders","The House of Spiders"],"kP":["https://limbuscompany.wiki.gg/wiki/The_House_of_Spiders:_The_Pinky_Apprentice_Sinclair","The House of Spiders: The Pinky Apprentice Sinclair"],"eastvt":["https://limbuscompany.wiki.gg/wiki/The_Thumb_East_Capo_IIII_Meursault","The Thumb East Capo IIII Meursault"],"eastvx":["https://limbuscompany.wiki.gg/wiki/The_House_of_Spiders:_The_Ring_Apprentice_Faust","The House of Spiders: The Ring Apprentice Faust"],"lbus":["https://limbuscompany.wiki.gg/wiki/Mephistopheles","Mephistopheles"],"lcs":["https://limbuscompany.wiki.gg/wiki/Sinners","Limbus Company"],"westOU":["https://limbuscompany.wiki.gg/wiki/LCB_Sinner_Outis","LCB Sinner Outis"],"westRO":["https://limbuscompany.wiki.gg/wiki/LCB_Sinner_Rodion","LCB Sinner Rodion"],"westMA":["https://limbuscompany.wiki.gg/wiki/LCB_Sinner_Meursault","LCB Sinner Meursault"],"westIS":["https://limbuscompany.wiki.gg/wiki/LCCB_Assistant_Manager_Ishmael","LCCB Assistant Manager Ishmael"],"lp":["https://limbuscompany.wiki.gg/wiki/LCCB_Assistant_Manager_Rodion","LCCB Assistant Manager Rodion"],"westRY":["https://limbuscompany.wiki.gg/wiki/LCCB_Assistant_Manager_Ry%C5%8Dsh%C5%AB","LCCB Assistant Manager Ryōshū"],"la":["https://limbuscompany.wiki.gg/wiki/LCA_Udjat_Vanguard_Team_3_Leader_Outis","LCA Udjat Vanguard Team 3 Leader Outis"],"relic":["https://limbuscompany.wiki.gg/wiki/Golden_Boughs","Golden Bough"],"lclock":["https://limbuscompany.wiki.gg/wiki/Dante","Dante"],"ldn":["https://limbuscompany.wiki.gg/wiki/Dante's_Notes","Dante's Notes"],"westLA":["https://limbuscompany.wiki.gg/wiki/LCE_E.G.O::Lantern_Yi_Sang","LCE E.G.O::Lantern Yi Sang"],"lg":["https://limbuscompany.wiki.gg/wiki/LCE_E.G.O::AEDD_Gregor","LCE E.G.O::AEDD Gregor"],"lf":["https://limbuscompany.wiki.gg/wiki/LCE_E.G.O::Ardor_Blossom_Star_Faust","LCE E.G.O::Ardor Blossom Star Faust"],"lg1":["https://limbuscompany.wiki.gg/wiki/LCE_E.G.O::Dimension_Shredder_Yi_Sang","LCE E.G.O::Dimension Shredder Yi Sang"],"WH":["https://limbuscompany.wiki.gg/wiki/Wuthering_Heights","Wuthering Heights"],"WH1":["https://limbuscompany.wiki.gg/wiki/Hostile_Wuthering_Heights_Butler","Hostile Wuthering Heights Butler"],"WH2":["https://limbuscompany.wiki.gg/wiki/Trained_Wuthering_Heights_Butler","Trained Wuthering Heights Butler"],"WH4":["https://limbuscompany.wiki.gg/wiki/Wuthering_Heights_Chief_Butler_Outis","Wuthering Heights Chief Butler Outis"],"WH5":["https://limbuscompany.wiki.gg/wiki/Wuthering_Heights_Butler_Faust","Wuthering Heights Butler Faust"],"g3":["https://limbuscompany.wiki.gg/wiki/Josephine/Enemy","Josephine/Enemy"],"e67":["https://limbuscompany.wiki.gg/wiki/Edgar_Family","Edgar Family"],"westBY":["https://limbuscompany.wiki.gg/wiki/Edgar_Family_Chief_Butler_Ry%C5%8Dsh%C5%AB","Edgar Family Chief Butler Ryōshū"],"g2":["https://limbuscompany.wiki.gg/wiki/Nelly/Enemy","Nelly/Enemy"],"g1":["https://limbuscompany.wiki.gg/wiki/Edgar_Family_Heir_Gregor","Edgar Family Heir Gregor"],"g6":["https://limbuscompany.wiki.gg/wiki/Dead_Rabbits","Dead Rabbits"],"WH3":["https://limbuscompany.wiki.gg/wiki/Wild_Hunt_Heathcliff","Wild Hunt Heathcliff"],"g5":["https://limbuscompany.wiki.gg/wiki/Erlking_Heathcliff/Enemy","Erlking Heathcliff/Enemy"],"g4":["https://limbuscompany.wiki.gg/wiki/Every_Catherine/Enemy","Every World (6-48)"],"westSW":["https://limbuscompany.wiki.gg/wiki/Swift_Edgar_Family_Butler","Swift Edgar Family Butler"],"westVW":["https://limbuscompany.wiki.gg/wiki/Veteran_Edgar_Family_Butler_(Male)","Veteran Edgar Family Butler (Male)"],"LM":["https://limbuscompany.wiki.gg/wiki/La_Manchaland","La Manchaland"],"LM1":["https://limbuscompany.wiki.gg/wiki/The_Barber_of_La_Manchaland_Outis","The Barber of La Manchaland Outis"],"lmw":["https://limbuscompany.wiki.gg/wiki/Well-dressed_Bloodbag","Well-dressed Bloodbag"],"lme":["https://limbuscompany.wiki.gg/wiki/Embellished_Bloodbag","Embellished Bloodbag"],"lmi":["https://limbuscompany.wiki.gg/wiki/Insane_Fashionista_Bloodfiend","Insane Fashionista Bloodfiend"],"LM2":["https://limbuscompany.wiki.gg/wiki/The_Priest_of_La_Manchaland_Gregor","The Priest of La Manchaland Gregor"],"lmp":["https://limbuscompany.wiki.gg/wiki/The_Priest/Enemy","The Priest/Enemy"],"lmpr":["https://limbuscompany.wiki.gg/wiki/Bloodbag_of_the_Painful_Parade","Bloodbag of the Painful Parade"],"lmr":["https://limbuscompany.wiki.gg/wiki/Bloodbag_of_the_Rear_Parade","Bloodbag of the Rear Parade"],"lmh":["https://limbuscompany.wiki.gg/wiki/Bloodfiend_of_the_Happy_Parade","Bloodfiend of the Happy Parade"],"lmj":["https://limbuscompany.wiki.gg/wiki/Bloodfiend_of_the_Joyful_Parade","Bloodfiend of the Joyful Parade"],"lmd":["https://limbuscompany.wiki.gg/wiki/Dulcinea/Enemy","Dulcinea/Enemy"],"LM3":["https://limbuscompany.wiki.gg/wiki/The_Princess_of_La_Manchaland_Rodion","The Princess of La Manchaland Rodion"],"LM5":["https://limbuscompany.wiki.gg/wiki/The_Prince_of_La_Manchaland_Meursault","The Prince of La Manchaland Meursault"],"LM4":["https://limbuscompany.wiki.gg/wiki/The_Manager_of_La_Manchaland_Don_Quixote","The Manager of La Manchaland Don Quixote"],"lmf":["https://limbuscompany.wiki.gg/wiki/Bloodfiends","Bloodfiends"],"lml":["https://limbuscompany.wiki.gg/wiki/La_Manchaland's_Don_Quixote/Enemy","La Manchaland's Don Quixote/Enemy"],"westRA":["https://libraryofruina.wiki.gg/wiki/Rats_(reception)","Rats"],"westSD":["https://libraryofruina.wiki.gg/wiki/Stray_Dogs_(reception)","Stray Dogs"],"westHO":["https://libraryofruina.wiki.gg/wiki/Hook_Office_(reception)","Hook Office"],"westSO":["https://libraryofruina.wiki.gg/wiki/Streetlight_Office_(reception)","Streetlight Office"],"westWO":["https://libraryofruina.wiki.gg/wiki/Wedge_Office_(reception)","Wedge Office"],"westFO":["https://libraryofruina.wiki.gg/wiki/Full-Stop_Office_(reception)","Full-Stop Office"],"work":["https://limbuscompany.wiki.gg/wiki/Workshop","Workshops"],"westSH":["https://libraryofruina.wiki.gg/wiki/Shi_Association_(reception)","Shi Association"],"westHA":["https://libraryofruina.wiki.gg/wiki/Hana_Association_(reception)","Hana Association (reception)"],"bs1":["https://libraryofruina.wiki.gg/wiki/Fixers","Fixers"],"BS":["https://limbuscompany.wiki.gg/wiki/Backstreets","Backstreets"],"westSU":["https://libraryofruina.wiki.gg/wiki/Sweepers_(reception)","Sweepers"],"bs2":["https://libraryofruina.wiki.gg/wiki/Syndicates","Syndicates"],"ofr":["https://limbuscompany.wiki.gg/wiki/Offices","Offices"],"e91":["https://limbuscompany.wiki.gg/wiki/Rosespanner_Workshop","Rosespanner Workshop"],"Nest":["https://limbuscompany.wiki.gg/wiki/Nests","Nests"],"city":["https://limbuscompany.wiki.gg/wiki/The_City","The City"],"nest1":["https://limbuscompany.wiki.gg/wiki/Singularities","Singularities"],"nhead":["https://limbuscompany.wiki.gg/wiki/The_Head,_the_Eye,_the_Claw","The Head, the Eye, the Claw"],"e87":["https://limbuscompany.wiki.gg/wiki/Wings","Wings"],"nest8":["https://limbuscompany.wiki.gg/wiki/District_6_(F_Corp.)","District 6 (F Corp.)"],"nest5":["https://limbuscompany.wiki.gg/wiki/District_7_(G_Corp.)","District 7 (G Corp.)"],"nest7":["https://limbuscompany.wiki.gg/wiki/District_13_(MDM_Entreprise)","District 13 (MDM Entreprise)"],"nest3":["https://limbuscompany.wiki.gg/wiki/District_16_(P_Corp.)","District 16 (P Corp.)"],"nest2":["https://limbuscompany.wiki.gg/wiki/District_10_(J_Corp.)","District 10 (J Corp.)"],"nest6":["https://limbuscompany.wiki.gg/wiki/District_19_(Salpippyeo_Agroindustries)","District 19 (Salpippyeo Agroindustries)"],"nest4":["https://limbuscompany.wiki.gg/wiki/District_21_(U_Corp.)","District 21 (U Corp.)"],"e98":["https://limbuscompany.wiki.gg/wiki/List_of_Identities","List of Identities"],"westGO":["https://limbuscompany.wiki.gg/wiki/Old_G_Corp._Head_Manager/Enemy","Old G Corp. Head Manager/Enemy"],"westC":["https://limbuscompany.wiki.gg/wiki/Casino_Security_Chief","Casino Security Chief"],"westCR":["https://limbuscompany.wiki.gg/wiki/Rigid_Casino_Security","Rigid Casino Security"]};
// 同一组动作描述驱动卡面文字、合法目标和结算。费用、兵种和数值为同人玩法设计。
const factions=[
 ['L公司','20c6b2','L','收容管理','能源提取','亡语回收','重甲防线','收容设施和 E.G.O 形成防线，善用亡语从损失中补牌。'],
 ['K公司','4fd45f','K','应急救治','安瓿再生','安保反击','恢复强化','让再生单位守住总部，用安瓿补给和受伤反击拖入后期。'],
 ['T公司','ffcf3a','T','时间征收','震颤引爆','时限束缚','时间储蓄','为关键回合积累行动点，用震颤和束缚推迟敌方攻势。'],
 ['R公司','ff5a35','R','第四集团军','机动突击','协力火网','重甲推进','先夺取前线，再让多个协力单位组成突击队。'],
 ['W公司','4fc3ff','W','跃迁清扫','折跃撤退','快速部署','充能连击','反复部署登场单位，把敌方的关键单位送回手牌。'],
 ['H公司','f2a7c3','H','鸿园世家','家族协力','迅捷突进','伏击反打','各支黑兽擅长不同攻势，利用协力和伏击接管前线。'],
 ['N公司','c3ced4','N','钉与锤','抑制裁决','束缚追击','重锤震颤','移除关键能力，集中攻击被束缚或已经受伤的单位。'],
 ['图书馆','a78bfa','LIB','楼层接待','书页循环','沉沦控制','反制接待','让书页在手中流转，通过反制扭转接待的节奏。'],
 ['五指','b8862f','V','五指并立','家族协力','弹药压制','复仇还击','让不同组织搭配，消耗敌方资源，用伏击或反制扳回交换。'],
 ['边狱公司','8f1a24','LCB','金枝回收','巴士协力','震颤连锁','后援补给','先遣与事后处理相互支援，通过震颤提高敌方行动费用。'],
 ['呼啸山庄','2f4fa8','WH','山庄旧事','沉沦侵蚀','狂猎亡语','管家伏击','沉沦削弱回击，管家保护要员，狂猎以亡语延续攻势。'],
 ['拉曼却领','d84a6a','LM','永恒庆典','损血反击','血宴再生','游行亡语','把损血换成攻势，在游行中用再生和亡语补偿代价。'],
 ['后巷众生','9a8f7a','B','后巷生计','速攻抢线','事务所配合','伏击拆解','用低费收尾人争取前线，靠事务所的配合补齐短板。'],
 ['巢中百态','7f9bb5','NEST','都市万象','防卫重甲','资源运营','制衡反制','借各翼的技术扩充上限、守护要地，逐步建立后期优势。']
].map(([name,color,mark,subtitle,...a],idx)=>({name,color:'#'+color,mark,subtitle,idx,ways:a.slice(0,3),intro:a[3]}))
const keyword={
 迅捷:'部署当回合就能正常移动或攻击。仍须支付行动费用。',
 束缚:'不能主动移动或攻击。可以回击。持续至所属方下一个回合结束。',
 登场:'从手牌部署时触发一次。独立产生的效果在来源离场后保留。',
 守护:'敌方不能直接攻击同阵线相邻的非守护友军和总部。歼灭和明确无视守护的单位除外。',
 亡语:'阵亡后触发。撤退、返回手牌都不会触发。多人阵亡时先统一离场。',
 重甲:'每层抵消 1 点攻击或回击伤害，最低为 0。仅注明可被重甲抵消的技能适用。上限 3 层，不消耗。',
 抑制:'清除已有技能、强化和状态。血量仅去除超出印刷值的部分。可重新强化，其他来源的持续效果仍有效。',
 伏击:'每次可以回击时先结算回击。若击杀攻击者，取消该次攻击伤害。',
 奋战:'每回合最多攻击两次。非机动单位移动之后不能攻击。',
 再生:'己方回合结束时，血量增加 1 并减少 1 层。可超出原始血量，最多 3 层。',
 沉沦:'每层使攻击力降低 1，最低为 0。己方回合结束时减少 1 层，最多 3 层。',
 震颤:'上限 9 层。持续存在，只有明确的效果才能引爆。',
 震颤引爆:'每次消耗 3 层震颤，增加 1 层引爆。每层引爆使行动费用增加 1，最多 3 层。',
 撤退:'前线退至支援阵线，支援阵线或后排已满时回到手牌。回手重置属性，满手牌则弃置。',
 免疫:'免受伤害、敌方指令和反制的影响。其他来源的消灭效果依然生效。',
 协力:'只有单位能持有。场上有其他友方协力单位时，冒号后的能力才生效。持续效果随条件变化，触发技能在指定时点检查条件，已经结算的伤害等不会回退。'
}
const keys=Object.keys(keyword).sort((a,b)=>b.length-a.length)
const roleNames={m:'近战',v:'机动',r:'远程',b:'歼灭'}, gameName='月亮计划 · 卡牌对战'
const roleDesc={近战:'移动或攻击。需要进入前线才能攻击敌方支援阵线。',机动:'移动和攻击相互独立，顺序自由。',远程:'可跨阵线攻击，拦截本线的歼灭攻击。',歼灭:'可跨阵线攻击，无视守护，优先攻击目标阵线的远程单位。无法回击。'}
const attr={G:'守护',A:'重甲',Q:'迅捷',R:'再生',V:'伏击',F:'奋战',J:'无视守护',P:'攻击力',M:'行动费用',I:'免疫'}
const timing={E:'登场',D:'亡语',M:'进入前线时',H:'受到伤害后',W:'主动攻击后存活时',S:'己方回合开始时',B:'己方回合结束时',U:'其他友方单位部署后',A:'可回击的防守结束且存活时',L:'攻击使敌方总部失血后',C:'敌方使用指令时',T:'敌方单位进入前线时',P:'敌方部署单位后',X:'友方总部受到攻击后',Z:'友方总部受到伤害后',Y:'友方单位受到攻击后',O:''}
const targetNames={e:'一个敌方单位',i:'一个友方单位',u:'一个单位',j:'一个敌方目标',l:'一个友方目标',a:'一个目标',o:'另一个友方单位',g:'所有敌方单位',f:'所有友方单位',b:'所有单位',n:'相邻友方单位',v:'其他友方单位',h:'友方总部',k:'敌方总部',s:'自身',r:'随机一个敌方单位',y:'随机一个友方单位',z:'随机一个敌方目标',w:'敌方前线单位',m:'友方前线单位',d:'',x:'触发者',t:'受击方',q:'随机另一个友方单位',p:'敌方支援阵线的单位',c:'所有友方协力单位',j2:'敌方目标'}
const pick='eiujlao',counterWhen='CTPXZY'
const onHitHeal=a=>a.when==='Y'&&a.mode==='t'&&a.steps.some(o=>o.k==='H'&&!o.cond)
const conditions={f:'己方占据前线',c:'已有两名友方协力单位',a:'其有重甲',b:'其被束缚',t:'其有震颤或引爆',r:'其有再生',s:'其有沉沦',w:'其血量低于原始值',h:'友方总部血量不高于 10',m:'己方行动点上限至少为 7',l:'己方手牌不超过 3 张',d:'其已被抑制'}
function statText(k,n=1){return k==='P'?'攻击力 +'+n:k==='M'?'行动费用 −'+n:attr[k]+('AR'.includes(k)?' '+n:'')}
const coopShot=n=>({when:'B',mode:'r',steps:[{k:'D',n,cond:''}],text:'随机一个敌方单位受到 '+n+' 点伤害'})
function coopText(a){
 if(!a.when)return '协力：'+statText(a.k,a.n)
 let words=a.text
 if(a.mode==='r'&&a.steps.length===1&&a.steps[0].k==='D'&&!a.steps[0].cond)words='随机对一个敌方单位造成 '+a.steps[0].n+' 点伤害'
 return '协力：'+timing[a.when]+'，'+words+'。'
}
function coopLines(effects){
 const lines=[]
 for(const [i,a] of effects.entries()){
  const line=coopText(a)
  if(a.when&&a.when===effects[i-1]?.when)lines[lines.length-1]+=line.slice(('协力：'+timing[a.when]+'，').length)
  else lines.push(line)
 }
 return lines
}
function opText({k,n,cond},mode,token){
 const word=mode==='d'?{D:'抽 '+n+' 张牌',M:'行动点上限 +'+n,P:'获得 '+n+' 点行动点',T:'将'+(n>1?' '+n+' 张':'')+'「'+token+'」加入手牌',S:'在友方支援阵线末端召唤'+(n>1?' '+n+' 个':'')+'「'+token+'」'}[k]:
 {D:'受到 '+n+' 点伤害',X:'受到 '+n+' 点可被重甲抵消的伤害',P:'攻击力 +'+n,H:'血量 +'+n,N:'攻击和血量各 +'+n,C:'被抑制',Z:'被消灭',B:'被束缚',S:'获得 '+n+' 层沉沦',T:'获得 '+n+' 层震颤',E:'震颤引爆',L:'撤退',I:'本回合获得免疫',O:'获得免疫至己方下回合开始',R:'获得 '+n+' 层再生',A:'获得 '+n+' 层重甲',Q:'获得迅捷',G:'获得守护',V:'获得伏击',F:'获得奋战',K:'获得「协力：攻击力 +'+n+'」',W:'获得「协力：守护」',Y:'获得「'+coopText(coopShot(n)).slice(0,-1)+'」',M:'行动费用 −'+n,J:'无视守护',U:'失去 '+n+' 点攻击力'}[k]
 if(!word||(cond&&!conditions[cond]))throw Error('未知动作 '+mode+' '+k+' '+cond)
 return (cond?'若'+conditions[cond]+'，则':'')+word
}
// 只折叠指向同一对象的连续语句。指定和随机目标每次都可能不同，必须分别保留。
function sameRecipient(a,b){
 return a&&a.when===b.when&&a.mode===b.mode&&!(pick+'ryzq').includes(b.mode)
}
function abilityText(when,mode,steps,token){
 const who=mode==='x'?({T:'该单位',P:'该单位',X:'攻击者',Y:'攻击者',A:'攻击者',W:'受击单位',U:'新部署的单位',H:'伤害来源'}[when]||'触发者'):targetNames[mode]
 const series=mode!=='d'&&steps.length>1&&steps.every(op=>!op.cond&&op.k===steps[0].k&&'XD'.includes(op.k))
 if(series)return who+'依次受到 '+steps.map(op=>op.n).join('、')+' 点伤害'+(steps[0].k==='X'?'（重甲逐次抵消）':'')
 const repeat='eiouryq'.includes(mode)?'该单位':'ajlz'.includes(mode)?'该目标':who
 let text=''
 for(let i=0;i<steps.length;i++){
  const op=steps[i],prev=steps[i-1],next=steps[i+1],cond=op.cond
  const words=opText({...op,cond:''},mode,token)
  if(!cond){
   if(!prev)text+=who
   else if(prev.k==='Z'&&prev.cond)text+='，否则'
   else if(prev.cond)text+='。随后'+repeat
   else text+='，'
   text+=words
   continue
  }
  let test=conditions[cond]
  if(!test)throw Error('无效条件 '+cond)
  // 同一对象满足任一条件即可被消灭，不能误读为两次消灭。
  if(op.k==='Z'&&next?.k==='Z'&&next.cond){
   test+='或'+conditions[next.cond].replace(/^其/,'');i++
  }
  if(prev&&prev.cond===cond&&(cond==='c'&&prev.k==='J'||cond==='t'&&'DE'.includes(prev.k))){
   text+='，'+words
  }else if('fg'.includes(mode)&&test.startsWith('其')){
   text+=(prev?'。':'')+test.slice(1)+'的'+who.slice(2)+(prev&&'XD'.includes(prev.k)&&'XD'.includes(op.k)?'再':'')+words
  }else if(!prev&&test.startsWith('其')){
   text+=who+'若'+test.slice(1)+'，则'+words
  }else{
   text+=(prev?'，':'')+'若'+test+'，'+(prev?'则':who)+words
  }
 }
 return text
}
function parseSpell(data,type,token){
 const parsed={flags:{},coop:[],abilities:[],aura:0,traits:[],power:0}
 const opsScore={D:.73,X:.58,P:1,H:.48,N:1.47,C:1.6,Z:5,B:1.55,S:.63,T:.3,E:.95,L:2.6,I:1.8,O:2.6,R:.45,A:2,Q:.63,G:.65,V:1.65,F:2.1,K:.7,W:.52,Y:1.55,M:.8,J:.66,U:.71}
 for(let part of data){
  if(/^K[EMHWSBUAL][a-z]/.test(part)){
   if(type!=='单位')throw Error('只有单位能持有协力')
   const sub=parseSpell([part.slice(1)],type,token)
   const a=sub.abilities[0]
   if(!a||pick.includes(a.mode))throw Error('协力触发需要自动结算 '+part)
   parsed.coop.push(a);parsed.power+=sub.power*.68
   continue
  }
  let a=part.match(/^(K?)([GAVFQJRMPI])(\d*)$/)
  if(a){
   let [,co,k,v]=a,n=+v||1
   if(co){
    if(type!=='单位')throw Error('只有单位能持有协力')
    parsed.coop.push({k,n})
   }
   else {parsed.flags[k]=n;parsed.traits.push(statText(k,n))}
   parsed.power+=(opsScore[k]||1)*n*(co?.62:1)
   continue
  }
  if(/^Y[12]$/.test(part)){parsed.aura=+part[1];parsed.power+=3*parsed.aura;continue}
  let when=part[0].toUpperCase()===part[0]?part[0]:type==='指令'?'O':'E'
  if(part[0]===when)part=part.slice(1)
  let mode=part[0],steps=part.slice(1).split(',').map(op=>{
   const m=op.match(/^([A-Z])(\d*)([a-z]?)$/)
   if(!m)throw Error('动作语法 '+op+' '+data)
   let [,k,v,cond]=m,n=+v||1
   let score=mode==='d'?({D:2.1,M:2.3,P:1.3,T:1.8,S:2.4}[k]*n):(opsScore[k]||1)*n
   parsed.power+=score*(cond?.5:1)*('gfbv'.includes(mode)?2.1:'ryzq'.includes(mode)?.78:1)*('HBSU'.includes(when)?1.42:when==='D'?.74:when==='M'?.68:1)
   return {k,n,cond}
  })
  if(type==='单位'&&when==='E'&&mode==='i')mode='o'
  if(!(mode in targetNames)||!(when in timing)||pick.includes(mode)&&!'EO'.includes(when)||type==='反制'&&!counterWhen.includes(when))throw Error('非法时机或目标 '+data)
  parsed.abilities.push({when,mode,steps,text:abilityText(when,mode,steps,token)})
 }
 parsed.traits.push(...coopLines(parsed.coop))
 let parts=parsed.aura?['在场时，所有友方单位攻击力 +'+parsed.aura]:[]
 for(const w of new Set(parsed.abilities.map(a=>a.when))){
  const sub=[]
  for(const a of parsed.abilities.filter(a=>a.when===w)){
   const last=sub.at(-1)
   if(!sameRecipient(last,a)){sub.push({...a});continue}
   last.steps=last.steps.concat(a.steps)
   last.text=abilityText(w,a.mode,last.steps,token)
  }
  const chosen=new Set()
  const phrases=[]
  for(let i=0;i<sub.length;i++){
   const a=sub[i],select=pick.includes(a.mode)
   if(select&&sub[i+1]?.mode===a.mode&&sub[i+1].text===a.text&&a.text.startsWith('一个')){
    phrases.push(a.text.replace(/^一个/,'两个不同的'))
    chosen.add(a.mode);i++;continue
   }
   const line=(select&&chosen.has(a.mode)?'另':'')+a.text
   if(i&&sub[i-1].steps.at(-1).cond)phrases[phrases.length-1]+='。'+line
   else phrases.push(line)
   chosen.add(a.mode)
  }
  let t=phrases.join('，')
  if(sub.some(onHitHeal)){
   const direct=sub.length===1&&sub[0].steps.length===1
   parts.push('友方单位受到攻击后，'+(direct?'在判定阵亡前为该单位增加 '+sub[0].steps[0].n+' 点血量':'判定阵亡前，'+t))
  }else parts.push((timing[w]?timing[w]+('ED'.includes(w)?' · ':'，'):'')+t)
 }
 parsed.effect=parts.map(x=>x+'。').join('')
 return parsed
}
const cards=Object.create(null),all=[],origin=Object.create(null)
function register(c){
 if(cards[c.id])throw Error('卡片重复 '+c.id)
 c.unit=c.type==='单位'
 c.rank=c.rarity==='衍生'?0:c.rarity.length
 c.limit=c.rank?4-c.rank:0
 c.faction=factions[c.fi].name
 c.desc=c.traits.join('　')+' '+c.effect
 c.keywords=keys.filter(k=>c.desc.replaceAll('震颤引爆','引爆').includes(k)||k==='震颤引爆'&&c.desc.includes(k))
 c.search=[c.name,c.faction,c.type,c.role,c.group,c.way,c.desc,c.ref].join(' ').toLowerCase()
 c.play=c.abilities.filter(a=>a.when==='E'||a.when==='O')
 c.picks=c.play.filter(a=>pick.includes(a.mode)).map(a=>a.mode)
 cards[c.id]=c;all.push(c)
 origin[c.name]=c
}


function readPacks(){
 for(const [fi,groups] of packs.entries()){
  let idx=0
  for(const [group,accent,way,source,flavor,rows] of groups){
   for(const [name,rule,art,anchor,link,token,note] of rows){
    const [spec,...data]=rule.split('.'), m=spec.match(/^([mvbrox])(\d+)([!*~]?)(?:_(\d)(\d)(\d))?$/)
    if(!m)throw Error(name+' '+rule)
    const [,kind,pr,grade,atk,hp,move]=m, cost=Number(pr),role=roleNames[kind]||''
    const type=kind==='x'?'反制':kind==='o'?'指令':'单位',rarity=({'!':'00','*':'000','~':'衍生','':'0'})[grade]
    const a=parseSpell(data,type,token)
    let attack=null,defense=null,opCost=null
    if(role){
     let budget=Math.max(2,Math.round(1.74*cost+2.2+(grade==='!'?.45:grade==='*'?1:0)-a.power*.86-({b:1.5,r:1.2,v:.45,m:0}[kind])))
     const op=cost>=6||kind==='b'&&cost>3?2:1
     attack=atk?+atk:Math.min(kind==='b'?6:8,Math.max(1,Math.round(budget*({b:.54,r:.44,m:.45,v:.48}[kind])-(a.flags.G?.85:0)-(a.flags.F?.62:0))))
     defense=hp?+hp:Math.max(1,budget-attack)
     opCost=move?+move:op
    }
    const refKey=link||source
    if(!refs[refKey])throw Error('无出处 '+refKey+' '+name)
    const id=factions[fi].mark+'-'+String(++idx).padStart(3,'0')
    register({id,fi,name,group,accent:'#'+accent,way:factions[fi].ways[way],type,rarity,role,cost,attack,defense,opCost,art,refKey,ref:anchor||name,flavor:note||flavor,token,isNew:idx>=81&&idx<=95,...a})
   }
  }
 }
 for(const c of all)if(c.token){
  const dest=origin[c.token]
  if(!dest||dest.rank||dest.fi!==c.fi)throw Error(c.name+' 找不到同一阵营衍生牌 '+c.token)
  c.tokenId=dest.id;(dest.bornFrom??=[]).push(c.id)
 }
}
readPacks()
const pool=all.filter(c=>c.rank)
const roles=Object.values(roleNames)
const max=(a,b)=>Math.max(a,b),min=(a,b)=>Math.min(a,b),clip=(a,b,c)=>max(a,min(b,c))
function rng(seed){let t=seed|0;return ()=>{t=t+0x6D2B79F5|0;let r=Math.imul(t^t>>>15,1|t);r=r+Math.imul(r^r>>>7,61|r)^r;return ((r^r>>>14)>>>0)/4294967296}}
function shuffle(a,r=Math.random){let b=[...a];for(let n=b.length-1;n>0;n--){const k=Math.floor((n+1)*r());[b[n],b[k]]=[b[k],b[n]]}return b}
function deckProblem(deck,strict=false){
 if(!deck||!Array.isArray(deck.fs)||new Set(deck.fs).size!==3||deck.fs.length!==3||!deck.fs.every(f=>Number.isInteger(f)&&factions[f]))return '请选择三个不同的阵营'
 if(!Array.isArray(deck.ids)||deck.ids.length>50)return '卡组不能超过 50 张'
 const counts=Object.create(null),n=Array(14).fill(0)
 for(const key of deck.ids){
  const c=typeof key==='string'&&cards[key]
  if(!c)return '含有未知卡牌'
  if(!c.limit)return '衍生牌只能由效果获得'
  if(!deck.fs.includes(c.fi))return c.name+' 不属于所选阵营'
  if(c.fi!==deck.fs[0]){
   if(c.rank===3)return '联盟不能携带 000 级卡牌'
   if(++n[c.fi]>10)return c.faction+' 作为联盟最多 10 张'
  }
  if((counts[c.name]=(counts[c.name]||0)+1)>c.limit)return c.name+' 最多携带 '+c.limit+' 张'
 }
 return ''
}
function validate(deck,strict=false){return deckProblem(deck,strict)||(deck.ids.length===50?'':'必须恰好 50 张才能保存')}
function addProblem(d,key){return deckProblem({...d,ids:[...d.ids,key]})}
function countBy(vals){let obj=Object.create(null);for(let v of vals)obj[v]=(obj[v]||0)+1;return obj}
function compareCards(a,b){return a.cost-b.cost||b.rank-a.rank||a.fi-b.fi||a.id.localeCompare(b.id)}
// 规则引擎。所有客户端只提交意图，由当前状态重新生成的合法动作决定能否执行。
const nextId=s=>++s.serial
const who=p=>p===0?'甲方':'乙方'
const units=(s,p)=>p===undefined?[...s.p[0].back,...s.front,...s.p[1].back].filter(u=>!u.hq):[...s.p[p].back.filter(u=>!u.hq),...s.front.filter(u=>u.p===p)]
const entities=s=>[...s.p[0].back,...s.front,...s.p[1].back]
const find=(s,id)=>s.front.find(x=>x.id===id)||s.p[0].back.find(x=>x.id===id)||s.p[1].back.find(x=>x.id===id)
const hq=(s,p)=>s.p[p].back.find(u=>u.hq)
const row=(s,u)=>s.front.includes(u)?s.front:s.p[u.p].back
const occupied=(s,p)=>s.front[0]?.p===p
const near=(s,u)=>{let r=row(s,u),i=r.indexOf(u);return i<0?[]:[r[i-1],r[i+1]].filter(Boolean)}
const label=u=>u?.hq?'总部':u?cards[u.key]?.name||'单位':''
function say(s,p,msg,kind='note',id=0,n=0,key='',other=0,detail=null){
 if(s.mock)return
 s.log.push({no:s.log.length+1,turn:s.turn,p,msg,kind,id,n,key,other,...detail})
}
function random(s){s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0;return s.seed/4294967296}
// 回放只记录此时场上已公开的状态，避免之后的强化、撤回或阵亡改变先前的画面。
const fieldRecord=u=>({...u,flags:{...u.flags},coop:[...u.coop]})
function soldier(s,p,key){
 const c=cards[key],{I,...flags}=c.flags
 return {id:nextId(s),p,key,hp:c.defense,buff:0,flags,coop:c.coop.slice(),moves:0,hits:0,born:s.p[p].round,immune:I?s.turn+1:0,until:0,sink:0,trem:0,burst:0,cheap:0,muted:false}
}
function headquarters(s,p){return {p,id:nextId(s),key:'HQ',hp:20,hq:true,immune:0,flags:{},coop:[]}}
function stats(s,u){
 if(!u)return null
 const imm=u.immune>0&&u.immune>=s.turn
 if(u.hq)return {atk:0,baseHp:20,fee:0,guard:false,armor:0,imm,hq:true,role:'总部',flags:{}}
 const friends=units(s,u.p),c=cards[u.key],aura=friends.reduce((t,o)=>t+(o.muted?0:cards[o.key].aura),0)
 const coop=u.coop.length>0&&friends.some(o=>o!==u&&o.coop.length)
 let f={...u.flags}
 if(coop)for(let {k,n} of u.coop)if(k)f[k]=(f[k]||0)+n
 const armor=min(3,f.A||0),bound=u.until>0&&u.until>=s.p[u.p].round
 const atk=max(0,c.attack+u.buff+aura+(f.P||0)-u.sink),fee=max(0,c.opCost+u.burst-u.cheap-(f.M||0))
 const tired=u.born===s.p[u.p].round&&!f.Q, mobile=c.role==='机动',ready=!(bound||tired)
 return {atk,fee,role:c.role,guard:!!f.G,armor,bound,imm,aura,coop,ambush:!!f.V,bypass:c.role==='歼灭'||!!f.J,
  baseHp:c.defense,mobile,tired,flags:f,
  mayHit:ready&&u.hits<(f.F?2:1)&&(mobile||!u.moves),
  mayMove:ready&&!u.moves&&(mobile||!u.hits)}
}
function guards(s,u){return stats(s,u).guard?[]:near(s,u).filter(x=>x.p===u.p&&stats(s,x).guard)}
function attackTargets(s,u){
 const a=stats(s,u)
 let targets=entities(s).filter(x=>x.p!==u.p)
 if(a.role==='歼灭')return targets.filter(v=>stats(s,v).role==='远程'||!row(s,v).some(t=>!t.hq&&cards[t.key].role==='远程'))
 if(a.role!=='远程'&&!s.front.includes(u))targets=targets.filter(t=>s.front.includes(t))
 return a.bypass?targets:targets.filter(t=>!guards(s,t).length)
}
function preview(s,u,v){
 const a=stats(s,u),b=stats(s,v)
 const can=!v.hq&&b.role!=='歼灭'&&(a.role!=='歼灭'||b.role==='远程')
 const back=can&&!a.imm?max(0,b.atk-a.armor):0,ambush=can&&b.ambush
 const killedFirst=ambush&&back>=u.hp,hit=b.imm||killedFirst?0:max(0,a.atk-b.armor)
 return {hit,back,can,ambush,killedFirst,kill:hit>=v.hp,die:back>=u.hp,fee:a.fee}
}
function legalRecipient(s,u,p,type){
 return u&&u.hp>0&&(p===u.p||type==='单位'||!stats(s,u).imm)
}
function candidates(s,p,mode,type='单位',source=null,ctx={}){
 let me=units(s,p),enemy=units(s,1-p),other=me.filter(x=>x!==source),us=hq(s,p),them=hq(s,1-p)
 let list={e:enemy,i:me,u:[...me,...enemy],j:[...enemy,them],l:[...me,us],a:entities(s),o:other,
  g:enemy,f:me,b:[...me,...enemy],n:source?(ctx.near||near(s,source)).filter(x=>!x.hq):[],v:other,h:[us],k:[them],
  s:[source],r:enemy,y:me,z:[...enemy,them],w:s.front.filter(x=>x.p!==p),m:s.front.filter(x=>x.p===p),x:[ctx.x],t:[ctx.t],
  q:other,p:s.p[1-p].back.filter(x=>!x.hq),c:me.filter(x=>x.coop.length),d:[]}[mode]
 return list.filter(t=>t&&find(s,t.id)===t&&legalRecipient(s,t,p,type))
}
function assignments(s,p,c){
 let choices=[[]]
 for(const mode of c.picks){
  const opt=candidates(s,p,mode,c.type)
  choices=choices.flatMap(prev=>opt.filter(u=>!prev.includes(u.id)).map(u=>[...prev,u.id]))
 }
 return choices
}
function moves(s,p=s.active){
 if(s.phase!=='play'||p!==s.active)return []
 const me=s.p[p],out=[]
 for(const item of me.hand){
  const c=cards[item.key]
  if(!c)continue
  if(item.armed){out.push({kind:'cancel',id:item.id});continue}
  if(c.cost>me.ap)continue
  if(c.type==='反制'){out.push({kind:'arm',id:item.id});continue}
  if(c.unit&&me.back.length>=5)continue
  for(const targets of assignments(s,p,c)){
   if(c.unit)for(let at=0;at<=me.back.length;at++)out.push({kind:'play',id:item.id,at,targets})
   else out.push({kind:'play',id:item.id,targets})
  }
 }
 for(const u of units(s,p)){
  const a=stats(s,u)
  if(a.fee>me.ap)continue
  if(a.mayMove&&!s.front.includes(u)&&!occupied(s,1-p)&&s.front.length<5)
   for(let at=0;at<=s.front.length;at++)out.push({kind:'advance',id:u.id,at})
  if(a.mayHit)for(const t of attackTargets(s,u))out.push({kind:'strike',id:u.id,targets:[t.id]})
 }
 out.push({kind:'end'})
 return out
}
function blocked(s,p,id){
 if(s.phase!=='play'||s.active!==p)return '请等待己方回合'
 let me=s.p[p],item=me.hand.find(i=>i.id===id),u=find(s,id)
 if(item){
  let c=cards[item.key]
  if(!item.armed&&c.cost>me.ap)return '行动点不足，还差 '+(c.cost-me.ap)+' 点'
  if(c.unit&&me.back.length>=5)return '支援阵线已满。先将单位移至前线'
  if(c.picks.length&&!assignments(s,p,c).length)return '场上缺少合法目标 · '+c.picks.map(k=>targetNames[k]).join('、')
 }else if(u&&!u.hq){
  let a=stats(s,u)
  if(a.bound)return '处于束缚，仍可回击'
  if(a.tired)return '本回合刚部署，需要迅捷才能行动'
  if(!a.mayMove&&!a.mayHit)return '本回合行动已用完'
  if(a.fee>me.ap)return '行动点不足，行动需 '+a.fee+' 点'
  if(!s.front.includes(u)&&a.mayHit&&!attackTargets(s,u).length)return '需要先占领前线或解除守护'
 }
 return '当前没有合法行动'
}
function finish(s,winner,reason){
 s.winner=winner;s.phase='over';s.reason=reason
 say(s,winner,(winner<0?'平局':who(winner)+'获胜')+' · '+reason,'result')
}
function check(s){
 if(s.phase==='over')return true
 const a=hq(s,0).hp<=0,b=hq(s,1).hp<=0
 if(a||b){finish(s,a&&b?-1:a?1:0,a&&b?'双方总部同时陷落':'总部陷落');return true}
 return false
}
function give(s,p,key,visible=false){
 const me=s.p[p]
 if(me.hand.length>=9){say(s,p,'手牌已满，弃置「'+(cards[key]?.name||'未知')+'」','burn',0,0,key,0,{fromDeck:!visible});return}
 const item={id:nextId(s),key,armed:0}
 me.hand.push(item)
 say(s,p,visible?'获得「'+cards[key].name+'」':'抽取 1 张牌','draw',0,1,visible?key:'')
 return item
}
function draw(s,p,n=1){
 const me=s.p[p]
 while(n-->0){
  if(me.deck.length){give(s,p,me.deck.pop());continue}
  const fatigue=++me.fatigue
  say(s,p,'牌库耗尽，疲劳 '+fatigue,'fatigue')
  hit(s,hq(s,p),fatigue,false,null)
 }
}
function newGame(ds,opt={}){
 const seed=opt.seed??Math.floor(Math.random()*4294967296)
 const s={phase:'swap',winner:null,reason:'',turn:0,serial:0,hiddenSequence:0,seed,log:[],front:[],p:[],version:0,queue:[]}
 s.first=s.active=opt.first??(random(s)<.5?0:1)
 ds.forEach((d,p)=>{
  const err=validate(d)
  if(err)throw Error(err)
  s.p[p]={fs:[...d.fs],back:[headquarters(s,p)],hand:[],deck:shuffle(d.ids,()=>random(s)),fatigue:0,round:0,ready:false,ap:1,cap:1,reserved:0}
 })
 draw(s,0,s.first===0?4:5);draw(s,1,s.first===1?4:5);s.log=[]
 say(s,-1,who(s.first)+'先手 · 每方可换牌一次','start')
 return s
}
function replace(s,p,ids){
 const me=s.p[p]
 if(s.phase!=='swap'||me.ready||!Array.isArray(ids)||new Set(ids).size!==ids.length||ids.length>me.hand.length||!ids.every(id=>me.hand.some(i=>i.id===id)))return false
 const tossed=me.hand.filter(i=>ids.includes(i.id))
 me.hand=me.hand.filter(i=>!ids.includes(i.id))
 for(let j=0;j<tossed.length;j++)me.hand.push({id:nextId(s),key:me.deck.pop(),armed:0})
 if(tossed.length)me.deck=shuffle(me.deck.concat(tossed.map(i=>i.key)),()=>random(s))
 me.ready=true
 say(s,p,'完成起手换牌 · '+tossed.length+' 张','swap')
 if(s.p.every(pl=>pl.ready)){
  s.phase='play'
  begin(s,s.first)
 }
 return true
}


function captureWhen(s,u,when,pairedActive=stats(s,u).coop){
 const normal=u.muted?[]:cards[u.key].abilities.filter(a=>a.when===when)
 const paired=pairedActive?u.coop.filter(a=>a.when===when):[]
 return normal.length||paired.length?{normal,paired}:null
}
function hit(s,u,amount,useArmor,source,headquartersAttack=false){
 const a=stats(s,u),n=a.imm?0:max(0,amount-(useArmor?a.armor:0))
 if(n){
  u.hp-=n
  say(s,u.p,label(u)+' −'+n+' 血量'+(useArmor&&a.armor?'（重甲抵消 '+min(a.armor,amount)+'）':''),'hurt',u.id,n,u.key,source?.id,{hp:u.hp,armor:useArmor?min(a.armor,amount):0})
  if(!u.hq){
   // 以实际失血为触发点。后续离场不取消已经取得的独立效果，指向自身时仍需在场。
   const capture=captureWhen(s,u,'H',a.coop)
   if(capture)s.queue.push({type:'H',u,x:source?.id,capture,near:near(s,u)})
  }else if(u.p!==s.active)s.queue.push({type:headquartersAttack?'XZ':'Z',p:u.p,x:source?.id})
 }else say(s,u.p,label(u)+(a.imm?' · 免疫':' · 抵消伤害'),'block',u.id,0,u.key,source?.id,{immune:a.imm,armor:useArmor&&!a.imm?min(a.armor,amount):0})
 return n
}
function health(s,u,n,via=''){
 const before=u.hp
 u.hp+=n
 say(s,u.p,label(u)+' +'+n+' 血量（'+before+' → '+u.hp+'）','heal',u.id,n,u.key,0,{hp:u.hp,via})
}
function retreat(s,u){
 const pl=s.p[u.p],line=row(s,u),index=line.indexOf(u)
 if(index<0||u.hq)return
 line.splice(index,1)
 if(line===s.front&&pl.back.length<5){pl.back.push(u);say(s,u.p,label(u)+' 撤至支援阵线','move',u.id,0,u.key,0,{line:'back',at:pl.back.length-1})}
 else{say(s,u.p,label(u)+' 返回手牌','retreat',u.id,0,u.key);give(s,u.p,u.key,true)}
}
function suppress(s,u){
 const c=cards[u.key]
 u.buff=u.immune=u.until=u.sink=u.trem=u.burst=u.cheap=0
 u.muted=true;u.flags={};u.coop=[];u.hp=min(u.hp,c.defense)
}
function passes(s,p,t,cond){
 if(!cond)return true
 switch(cond){
  case 'f':return occupied(s,p)
  case 'c':return units(s,p).filter(x=>x.coop.length).length>=2
  case 'a':return stats(s,t).armor
  case 'b':return stats(s,t).bound
  case 't':return t.trem||t.burst
  case 'r':return t.flags.R
  case 's':return t.sink
  case 'w':return t.hp<stats(s,t).baseHp
  case 'h':return hq(s,p).hp<=10
  case 'm':return s.p[p].cap>=7
  case 'l':return s.p[p].hand.length<=3
  case 'd':return t.muted
 }
 return false
}
function applyOp(s,p,c,source,u,op,aid=null){
 const {k,n,cond}=op,me=s.p[p]
 if(!passes(s,p,u,cond))return
 if(!u){
  switch(k){
   case 'D':draw(s,p,n);break
   case 'M':me.cap=min(24,me.cap+n);say(s,p,'行动点上限变为 '+me.cap,'resource');break
   case 'P':{const before=me.ap;me.ap=min(me.cap-(me.reserved||0),me.ap+n);say(s,p,'获得 '+(me.ap-before)+' 行动点','resource');break}
   case 'T':for(let i=0;i<n;i++)give(s,p,c.tokenId,true);break
   case 'S':for(let i=0;i<n;i++)if(me.back.length<5){
     let fresh=soldier(s,p,c.tokenId);me.back.push(fresh)
     say(s,p,'召唤「'+label(fresh)+'」','deploy',fresh.id,0,c.tokenId,0,{spawn:true,at:me.back.length-1,actor:fieldRecord(fresh)})
    }else say(s,p,'支援阵线已满，召唤失败')
    break
  }
  return
 }
 if(find(s,u.id)!==u||u!==aid&&!legalRecipient(s,u,p,c.type))return
 if(u.hq&&!'DXHIO'.includes(k))return
 const f=u.flags
 switch(k){
  case 'D':case 'X':hit(s,u,n,k==='X',source);return
  case 'P':u.buff+=n;break
  case 'U':u.buff-=n;break
  case 'H':health(s,u,n,c.type==='反制'?c.id:'');return
  case 'N':u.buff+=n;health(s,u,n);break
  case 'C':suppress(s,u);break
  case 'Z':u.hp=0;break
  case 'B':u.until=s.p[u.p].round+1;break
  case 'S':u.sink=min(3,u.sink+n);break
  case 'T':u.trem=min(9,u.trem+n);break
  case 'E':
   if(u.trem>=3&&u.burst<3){u.trem-=3;u.burst++}
   else{say(s,p,label(u)+' · '+(u.burst>=3?'引爆已满':'震颤不足 3 层'));return}
   break
  case 'L':retreat(s,u);return
  case 'I':u.immune=max(s.turn,u.immune);break
  case 'O':u.immune=max(s.turn+(s.active===u.p?1:0),u.immune);break
  case 'R':case 'A':f[k]=min(3,(f[k]||0)+n);break
  case 'K':u.coop.push({k:'P',n});break
  case 'W':u.coop.push({k:'G',n:1});break
  case 'Y':u.coop.push(coopShot(n));break
  case 'M':u.cheap+=n;break
  case 'Q':case 'J':case 'G':case 'V':case 'F':f[k]=1;break
 }
 say(s,u.p,label(u)+' · '+opText({...op,cond:''},'u',c.token),'buff',u.id,n,u.key,0,{actor:fieldRecord(u),...(k==='Z'?{destroyed:true}:{})})
}
// 仅限本次攻击的受击者，在扣血与移出战场之间接受明确指向自身的救护。
// 不放开普通选取规则，其他死亡单位、已回手单位和总部不能借此成为治疗目标。
function aidTarget(s,p,a,ctx){
 const t=ctx.pending
 return t&&t===ctx.t&&!t.hq&&t.p===p&&find(s,t.id)===t&&onHitHeal(a)?t:null
}
function resolve(s,p,c,when,source=null,ctx={}){
 const normal=ctx.capture?.normal??(source?.muted?[]:c.abilities.filter(a=>a.when===when))
 const paired=ctx.capture?.paired??(source&&source.coop.length&&stats(s,source).coop?source.coop.filter(a=>a.when===when):[])
 const effects=normal.concat(paired)
 if(!effects.length)return
 if(source&&!ctx.capture&&when!=='D'&&find(s,source.id)!==source)return
 if(c.unit)say(s,p,'「'+c.name+'」'+timing[when],'skill',source?.id,0,c.id)
 let pos=0
 for(const a of effects){
  if(paired.includes(a)){
   if(!ctx.capture&&(find(s,source.id)!==source||!stats(s,source).coop))continue
   say(s,p,'「'+c.name+'」'+coopText(a),'coop',source.id,0,c.id)
  }
  if(a.mode==='d'){
   for(const op of a.steps)applyOp(s,p,c,source,null,op)
   continue
  }
  // 牌面写的是「受击单位」。攻击总部时不会把总部作为单位附加伤害、撤退或状态。
  if(when==='W'&&a.mode==='x'&&ctx.x?.hq)continue
  const aid=aidTarget(s,p,a,ctx)
  let list=aid?[aid]:candidates(s,p,a.mode,c.type,source,ctx)
  if(pick.includes(a.mode)){
   const id=ctx.targets?.[pos++]
   list=list.filter(t=>t.id===id)
  }else if('ryzq'.includes(a.mode)&&list.length)list=[list[Math.floor(random(s)*list.length)]]
  for(const op of a.steps)for(const u of list)applyOp(s,p,c,source,u,op,aid)
 }
}
function trigger(s,u,when,ctx={}){
 if(u&&!u.hq&&(when==='D'||u.hp>0&&find(s,u.id)===u))
  resolve(s,u.p,cards[u.key],when,u,ctx)
}
function counters(s,p,when,ctx){
 if(s.active===p||s.phase!=='play')return
 const me=s.p[p],items=me.hand.filter(i=>i.armed).sort((a,b)=>a.armed-b.armed)
 for(let item of items){
  if(!me.hand.includes(item))continue
  const c=cards[item.key],matched=c.abilities.filter(a=>when.includes(a.when))
  if(!matched.length||matched.every(a=>a.mode!=='d'&&!aidTarget(s,p,a,ctx)&&!candidates(s,p,a.mode,c.type,null,ctx).length))continue
  me.hand.splice(me.hand.indexOf(item),1)
  const recipient=matched.some(a=>a.mode==='t')?ctx.t:null
  say(s,p,'反制触发 · '+c.name+(recipient?' → '+label(recipient):''),'counter',recipient?.id??ctx.x?.id,0,item.key,recipient?ctx.x?.id:0)
  resolve(s,p,c,matched[0].when,null,ctx)
  // 同一击可有多张安瓿，按激活顺序一次结完，再统一判定阵亡和亡语。
  if(!ctx.pending)settle(s)
  if(s.phase==='over')break
 }
}
function settle(s){
 // 群体伤害及同时交战先统一离场，后按部署次序排入亡语队列。
 function prune(){
  const gone=units(s).filter(u=>u.hp<=0).sort((a,b)=>a.id-b.id)
  const batch=gone.map(u=>({type:'D',u,near:near(s,u)}))
  for(const u of gone){const line=row(s,u);line.splice(line.indexOf(u),1);say(s,u.p,label(u)+' 阵亡','death',u.id,0,u.key)}
  s.queue.push(...batch)
 }
 prune()
 if(s.resolving)return
 s.resolving=true
 let guard=0
 while(s.queue.length&&guard++<500){
  const item=s.queue.shift(),x=item.x?find(s,item.x):null
  if(item.type==='D')trigger(s,item.u,'D',{near:item.near})
  else if(item.type==='H')resolve(s,item.u.p,cards[item.u.key],'H',item.u,{x,near:item.near,capture:item.capture})
  else if(item.type==='Z'||item.type==='XZ')counters(s,item.p,item.type,{x,t:hq(s,item.p)})
  else trigger(s,find(s,item.id),item.type,{x})
  prune()
 }
 s.resolving=false
 check(s)
}
function begin(s,p){
 const me=s.p[p]
 s.active=p;s.turn++;me.round++
 if(me.round>1&&me.cap<12)me.cap++
 me.ap=me.cap;me.reserved=0
 for(const u of units(s,p)){u.moves=u.hits=0}
 say(s,p,'第 '+me.round+' 回合 · 行动点 '+me.ap+'/'+me.cap,'turn',0,0,'',0,{round:me.round,cap:me.cap})
 draw(s,p);settle(s)
 for(const u of units(s,p)){if(s.phase==='over')break;trigger(s,u,'S');settle(s)}
}
// 回合末状态消退也在演出副本上同步执行。回血有独立的公开记录，只在真实结算时产生。
function expireTurn(s,p){
 for(const u of units(s,p)){
  if(u.flags.R>0)u.flags.R--
  if(u.sink)u.sink--
  if(u.until&&u.until<=s.p[p].round)u.until=0
 }
 for(const u of entities(s))if(u.immune&&u.immune<=s.turn)u.immune=0
 for(const i of s.p[1-p].hand)i.armed=0
}
function end(s,p){
 for(const u of units(s,p)){
  if(s.phase==='over')return
  trigger(s,u,'B');settle(s)
 }
 for(const u of units(s,p))if(u.flags.R>0)health(s,u,1)
 expireTurn(s,p)
 settle(s)
 if(s.phase!=='over')begin(s,1-p)
}
function fight(s,u,v){
 const a=stats(s,u),b=stats(s,v),fc=preview(s,u,v)
 s.p[u.p].ap-=fc.fee;u.hits++
 say(s,u.p,label(u)+' 攻击 '+label(v)+(fc.ambush?' · 伏击先制':''),'strike',u.id,fc.fee,u.key,v.id,{ambush:fc.ambush})
 // 两侧先锁定战斗数值。伏击击杀时攻击者不再造成伤害。
 if(fc.ambush)hit(s,u,b.atk,true,v)
 let dealt=0
 if(!fc.killedFirst)dealt=hit(s,v,a.atk,true,u,!!v.hq)
 const reward=v.hq&&dealt?captureWhen(s,u,'L',a.coop):null
 if(fc.can&&!fc.ambush)hit(s,u,b.atk,true,v)
 const emergency=!v.hq&&dealt>0&&v.hp<=0&&s.p[v.p].hand.some(i=>i.armed&&cards[i.key].abilities.some(onHitHeal))
 if(emergency)counters(s,v.p,'Y',{x:u,t:v,pending:v})
 settle(s)
 if(s.phase==='over')return
 // 同次总部受击、失血的反制已合并按激活顺序结算。免疫时只有受击条件。
 if(!emergency&&(!v.hq||!dealt))counters(s,v.p,v.hq?'X':'Y',{x:u,t:v})
 if(s.phase==='over')return
 if(fc.can)trigger(s,v,'A',{x:u,t:v})
 trigger(s,u,'W',{x:v,t:u})
 if(reward)resolve(s,u.p,cards[u.key],'L',u,{x:v,t:u,capture:reward})
 settle(s)
}
function play(s,p,a){
 const me=s.p[p],index=me.hand.findIndex(h=>h.id===a.id),item=me.hand[index],c=cards[item.key]
 if(a.kind==='arm'){
  me.ap-=c.cost;me.reserved+=c.cost;item.armed=++s.hiddenSequence
  return
 }
 if(a.kind==='cancel'){
  me.ap=min(me.cap,me.ap+c.cost);me.reserved-=c.cost;item.armed=0
  return
 }
 me.ap-=c.cost;me.hand.splice(index,1)
 if(c.unit){
  const u=soldier(s,p,c.id)
  me.back.splice(a.at,0,u)
  say(s,p,'部署「'+c.name+'」','deploy',u.id,c.cost,c.id,0,{at:a.at,actor:fieldRecord(u),targets:[...a.targets]})
  trigger(s,u,'E',a);settle(s)
  if(s.phase==='over')return
  for(let other of units(s,p)){
   if(s.phase==='over')return
   if(other!==u&&find(s,u.id)){trigger(s,other,'U',{x:u});settle(s)}
  }
  if(s.phase!=='over')counters(s,1-p,'P',{x:u})
 }else{
  say(s,p,'使用「'+c.name+'」','order',a.targets?.[0],c.cost,c.id,0,{targets:[...a.targets]})
  counters(s,1-p,'C',{})
  if(s.phase!=='over')resolve(s,p,c,'O',null,a)
 }
 settle(s)
}
function execute(s,p,a){
 if(a.kind==='end')end(s,p)
 else if(a.kind==='strike')fight(s,find(s,a.id),find(s,a.targets[0]))
 else if(a.kind==='advance'){
  let u=find(s,a.id),me=s.p[p],fee=stats(s,u).fee
  me.ap-=fee;u.moves++;me.back.splice(me.back.indexOf(u),1);s.front.splice(a.at,0,u)
  say(s,p,label(u)+' 进入前线','move',u.id,fee,u.key,0,{line:'front',at:a.at})
  trigger(s,u,'M');settle(s)
  if(s.phase!=='over')counters(s,1-p,'T',{x:u})
 }else play(s,p,a)
}
function sameMove(a,b){
 const t=a.targets||[],v=b.targets||[]
 return a.kind===b.kind&&a.id===b.id&&a.at===b.at&&Array.isArray(v)&&t.length===v.length&&t.every((x,i)=>x===v[i])
}
function act(s,p,a){
 if(!Number.isInteger(p)||!s.p[p]||!a||s.phase==='over')return false
 if(a.kind==='concede')finish(s,1-p,who(p)+'认输')
 else if(a.kind==='swap'){if(!replace(s,p,a.ids))return false}
 else{
  const move=moves(s,p).find(m=>sameMove(m,a))
  if(!move)return false
  execute(s,p,move)
 }
 if(a.kind!=='arm'&&a.kind!=='cancel')s.version++
 return true
}
// 视图是白名单投影，不含种子、牌序、抽牌内容、对手激活序号或冻结的费用。
function view(s,seat,from=0){
 const copy=x=>JSON.parse(JSON.stringify(x))
 return {phase:s.phase,winner:s.winner,reason:s.reason,turn:s.turn,first:s.first,active:s.active,version:s.version,
  front:copy(s.front),log:copy(s.log.slice(from)),p:s.p.map((m,p)=>{
   const own=p===seat,hand=own?copy(m.hand):[]
   // 在自己的视图中仅保留手中反制的激活顺序，隔离对局内部的序号。
   hand.filter(i=>i.armed).sort((a,b)=>a.armed-b.armed).forEach((i,n)=>i.armed=n+1)
   return {fs:[...m.fs],back:copy(m.back),hand,nhand:m.hand.length,remain:m.deck.length,fatigue:m.fatigue,
    round:m.round,ready:m.ready,cap:m.cap,ap:own?m.ap:min(m.cap,m.ap+m.reserved),reserved:own?m.reserved:0}
  })}
}
// 按流派、曲线、阵营配额和功能缺口共同选择。支持填完玩家已有的部分卡组。
function features(c){
 if(c.traitsAI)return c.traitsAI
 let ops=c.abilities.flatMap(a=>a.steps.map(o=>a.mode+o.k)),s=c.desc
 const clear=ops.some(t=>/^[uejrzwpgx][DXZCBLS]$/.test(t)),draw=ops.includes('dD')
 const synergy=['重甲','守护','束缚','沉沦','震颤','协力','再生','迅捷','亡语','伏击','撤退','抑制','奋战','反制','登场','行动点','受到伤害','前线','血量','抽 '].filter(t=>s.includes(t)||c.type===t)
 const removal=ops.some(t=>/^[ejrgzpwxt][DXZL]$/.test(t))
 const starter=c.unit&&c.cost<=2&&!c.picks.length
 const ramp=ops.includes('dM')||ops.includes('dP')
 return c.traitsAI={clear,draw,removal,starter,ramp,synergy,bin:max(1,min(6,c.cost))}
}
function build(fs=null,style=-1,existing=[],random=Math.random){
 fs=fs||shuffle(factions.filter(f=>pool.some(c=>c.fi===f.idx)).map(f=>f.idx),random).slice(0,3)
 const ids=existing.slice(),d={fs:[...fs],ids}
 if(deckProblem(d))throw Error(deckProblem(d))
 const choices=pool.filter(c=>fs.includes(c.fi)&&(c.fi===fs[0]||c.rank<3)),mine=choices.filter(c=>c.fi===fs[0])
 if(style<0||style>2)style=Math.floor(3*random())
 const way=factions[fs[0]].ways[style],links=Object.create(null)
 for(const c of mine.filter(c=>c.way===way))for(const tag of features(c).synergy)links[tag]=(links[tag]||0)+1
 const tags=Object.keys(links).sort((a,b)=>links[b]-links[a]).slice(0,4)
 const synergy=new Map(choices.map(c=>[c,features(c).synergy.reduce((t,k)=>t+(tags.includes(k)?1:0),0)]))
 const fast=['速攻','迅捷','突击','快速'].some(k=>way.includes(k))
 const plan=fast?[0,12,13,10,7,5,3]:[0,8,11,11,9,6,5]
 const share=fs.map((_,i)=>i?7+Math.floor(random()*4):0);share[0]=50-share[1]-share[2]
 const byName={},byFi={},count={单位:0,反制:0,指令:0,clear:0,draw:0,range:0,removal:0,starter:0,ramp:0},costs=Array(7).fill(0)
 function note(c){
  const f=features(c)
  byName[c.name]=(byName[c.name]||0)+1;byFi[c.fi]=(byFi[c.fi]||0)+1;count[c.type]++
  if(f.clear)count.clear++
  if(f.removal)count.removal++
  if(f.draw)count.draw++
  if(f.ramp)count.ramp++
  if(f.starter)count.starter++
  if(c.role==='歼灭'||c.role==='远程')count.range++
  costs[f.bin]++
 }
 for(const id of ids)note(cards[id])
 const goals={单位:fast?34:31,反制:4,指令:fast?12:15}
 while(ids.length<50){
  let best=-1e9,chosen
  for(const c of choices){
   const copies=byName[c.name]||0,ind=fs.indexOf(c.fi),ns=byFi[c.fi]||0
   if(copies>=c.limit||ind&&ns>=10)continue
   const f=features(c),slot=f.bin,target=goals[c.type],n=count[c.type]
   let score=4.5*(1-n/target)+3.4*(1-costs[slot]/plan[slot])+2.1*(1-ns/share[ind])
   if(n>=target)score-=7
   if(costs[slot]>=plan[slot])score-=3.8
   if(ns>=share[ind])score-=3.2
   score+=c.way===way?2.9:ind?1.05:0
   score+=synergy.get(c)*1.14+(c.rank-1)*.48+(copies===1?.18:0)
   if(f.clear&&count.clear<10)score+=1.25
   if(f.draw&&count.draw<6)score+=2.3
   // 不能用需要已在场单位的登场牌代替开局单位。资源牌再多，也要保留能独立部署的单位。
   if(f.starter&&count.starter<(fast?7:6))score+=count.starter<4?5.7:2.9
   if(f.draw&&count.draw>=12)score-=min(4.5,2.2+.45*(count.draw-12))
   if(f.ramp&&count.ramp>=6)score-=min(4.1,1.8+.42*(count.ramp-6))
   if(f.removal&&count.removal<8)score+=2.1
   if(c.token&&ids.filter(k=>cards[k].token===c.token).length>=6)score-=3.1
   if((c.role==='歼灭'||c.role==='远程')&&count.range<8)score+=1.15
   score+=random()*3.6
   if(score>best){best=score;chosen=c}
  }
  if(!chosen)throw Error('缺少可加入的卡牌')
  note(chosen);ids.push(chosen.id)
 }
 return {...d,way,style}
}
function swapAI(s,p){
 let chosen=s.p[p].hand.slice().sort((a,b)=>cards[a.key].cost-cards[b.key].cost)
 let keep=0,ids=[],have=new Set()
 for(let item of chosen){
  const c=cards[item.key]
  if(c.cost>3||(!c.unit&&!features(c).clear&&keep<=1)||have.has(c.id)&&c.cost>1||c.picks.some(m=>'io'.includes(m))&&keep===0)ids.push(item.id)
  else {if(c.unit)keep++;have.add(c.id)}
 }
 return {kind:'swap',ids}
}
// 从经白名单裁剪的视图重建搜索节点，未知的抽牌仅作为一张手牌估值。
function searchState(v){
 let s={...v,mock:true,queue:[],seed:9177,serial:100000,hiddenSequence:5000,log:[],resolving:false}
 s.p=v.p.map(pl=>({...pl,deck:Array(pl.remain).fill('')}))
 return s
}
function copyForSearch(s){
 const clone=u=>({...u,coop:[...u.coop],flags:{...u.flags}})
 return {...s,queue:[],front:s.front.map(clone),p:s.p.map(m=>({...m,deck:m.deck.slice(),back:m.back.map(clone),hand:m.hand.map(i=>({...i}))}))}
}
function estimate(s,p){
 if(s.phase==='over')return s.winner===p?100000:s.winner<0?0:-100000
 function side(k){
  const pl=s.p[k],us=hq(s,k),guard=guards(s,us).length,front=occupied(s,k)
  let total=us.hp*1.56+min(9,us.hp)*.75+guard*(us.hp<9?3.6:1.9)+(front?2.8:0)
  total+=pl.cap*1.45+(stats(s,us).imm?2:0)
  for(let u of units(s,k)){
   const a=stats(s,u),f=cards[u.key],on=s.front.includes(u),canShoot=(on||a.role==='远程'||a.role==='歼灭')
   let val=1.12+min(u.hp,10)*.83+min(10,a.atk)*1.21+a.armor*1.9+min(3,u.flags.R||0)*.53
   val+=(a.ambush?a.atk*.49:0)+(a.flags.F?a.atk*.6:0)+(a.guard?.74:0)+(a.imm?1.1:0)
   val+=on?.86:a.role==='远程'||a.role==='歼灭'?.9:a.mobile?.43:0
   if(a.bound)val-=min(3,val*.26)
   val-=u.burst*.87+u.trem*.114+max(0,a.fee-1)*.34
   if(!u.muted){
    if(f.aura)val+=1
    if(f.abilities.some(x=>'BSHU'.includes(x.when)))val+=1.4
    else if(f.abilities.some(x=>x.when==='D'))val+=.84
   }
   if(k!==p&&canShoot&&!a.bound&&(a.bypass||!guards(s,hq(s,p)).length))val+=a.atk*(hq(s,p).hp<=a.atk?4.2:.38)
   if(k===p&&a.mayHit&&a.fee<=pl.ap&&canShoot)val+=.36*a.atk
   total+=val
  }
  if(k===p){
   total+=pl.hand.reduce((t,i)=>t+(i.key&&cards[i.key]?.rank===0?.71:1.48),0)+pl.ap*.16
   for(const item of pl.hand.filter(i=>i.armed)){
    const code=cards[item.key].abilities[0].when
    let useful=code==='T'?!front:code==='X'||code==='Z'?units(s,1-p).length>0:code==='Y'?units(s,p).length>0:true
    total+=useful?1.4+.64*cards[item.key].cost:.27
   }
  }
  return total
 }
 return side(p)-side(1-p)
}
function concise(s,p,available){
 const out=[],seen=new Set(),me=s.p[p]
 for(const m of available){
  if(['cancel','end'].includes(m.kind))continue
  let item=me.hand.find(i=>i.id===m.id),c=item?cards[item.key]:null
  if(c){
   const k=c.id+'.'+m.at+'.'+m.targets
   if(seen.has(k))continue
   seen.add(k)
   if(m.at!==undefined&&me.back.length>1){
    let hi=me.back.findIndex(t=>t.hq)
    if(!(c.flags.G||c.coop.length||c.desc.includes('相邻'))&&m.at!==0&&m.at!==me.back.length)continue
    if(c.flags.G&&m.at!==hi&&m.at!==hi+1&&m.at!==0)continue
   }
  }
  if(m.kind==='advance'&&m.at!==0&&m.at!==s.front.length)continue
  out.push(m)
 }
 return out
}
function forward(s,p,m){const child=copyForSearch(s);execute(child,p,m);return child}
function lethal(s,p,allowed){
 const enemy=1-p
 let nodes=0
 function go(v,ms,depth){
  if(depth>8||++nodes>68)return
  if(v.phase==='over')return
  const base=hq(v,enemy),protect=guards(v,base),me=v.p[p]
  let cand=[]
  for(let m of ms){
   let t=m.targets?.length&&find(v,m.targets[0]),pr=0
   if(m.kind==='strike'){
    let u=find(v,m.id),a=stats(v,u),h=preview(v,u,t)
    if(t===base&&h.hit>0)pr=120+h.hit-h.fee
    else if(h.hit>0&&(protect.includes(t)||cards[t.key]?.role==='远程'||v.front.includes(t)))pr=50+(h.kill?5:0)
   }else if(m.kind==='advance'){
    let u=find(v,m.id),a=stats(v,u)
    if(a.mobile&&a.mayHit&&me.ap>=2*a.fee)pr=66
   }else if(m.kind==='play'){
    const c=cards[me.hand.find(i=>i.id===m.id).key]
    if(c.abilities.some(a=>'EO'.includes(a.when)&&a.steps.some(o=>'DX'.includes(o.k)&&(a.mode==='k'||t===base))))pr=93
    else if(c.unit&&c.flags.Q&&c.role!=='近战')pr=52
    else if(t&&protect.includes(t)&&features(c).clear)pr=59
    else if((c.aura||c.desc.includes('奋战')||c.desc.includes('攻击力')||c.desc.includes('获得迅捷')||c.desc.includes('无视守护'))&&(!t||t.p===p))pr=46
   }
   if(pr)cand.push({m,pr})
  }
  cand.sort((a,b)=>b.pr-a.pr)
  for(const {m} of cand.slice(0,7)){
   const child=forward(v,p,m)
   if(child.phase==='over'&&child.winner===p)return m
   if(nodes>68)break
   if(child.phase==='play'&&go(child,concise(child,p,moves(child,p)),depth+1))return m
  }
 }
 return go(s,allowed,0)
}
function think(v,p,depth=1){
 if(v.phase==='swap')return swapAI(v,p)
 const s=searchState(v),list=concise(s,p,moves(s,p)),done={kind:'end'}
 if(!list.length)return done
 const hp=hq(s,1-p).hp
 if(hp<13||units(s,p).reduce((a,u)=>a+stats(s,u).atk,0)>=hp-4){
  const win=lethal(s,p,list);if(win)return win
 }
 const score=estimate(s,p)
 const choices=list.map(action=>{
  const next=forward(s,p,action)
  let value=estimate(next,p)-score
  if(action.kind==='strike'&&find(s,action.targets[0])?.hq)value+=.4
  if(action.kind==='play'){
   const c=cards[s.p[p].hand.find(i=>i.id===action.id).key]
   // 搜索中没有牌库顺序。等量换牌在手少且费用充裕时有价值，临近疲劳时除外。
   if(!c.unit&&features(c).draw&&next.p[p].deck.length>2&&next.p[p].deck.length<s.p[p].deck.length&&next.p[p].hand.length>=s.p[p].hand.length)value+=.32
   if(c.unit&&c.cost<=2&&s.p[p].round<3)value+=.65
   if(c.picks.length&&c.picks.every(k=>k==='o'||k==='i')&&!c.unit&&c.desc.includes('协力')&&!units(s,p).some(u=>u.coop.length))value-=.65
  }
  if(action.kind==='advance'&&s.front.length===0)value+=.85
  return {action,next,value}
 }).sort((a,b)=>b.value-a.value)
 if(choices[0].value>50000)return choices[0].action
 let best=0,bestA=done
 for(let i=0;i<choices.length;i++){
  let {action,next,value}=choices[i]
  if(depth&&i<6&&next.phase==='play'){
   let extra=0,base=estimate(next,p)
   for(const m of concise(next,p,moves(next,p)).slice(0,82)){
    let result=forward(next,p,m)
    extra=max(extra,estimate(result,p)-base)
    if(extra>50000)break
   }
   value+=extra*.71
  }
  if(value>best){best=value;bestA=action}
 }
 return bestA
}
return {factions,keyword,keys,roleNames,roleDesc,gameName,attr,timing,targetNames,statText,coopText,coopLines,cards,all,origin,pool,roles,refs,rng,shuffle,deckProblem,validate,addProblem,countBy,compareCards,who,units,entities,find,hq,row,occupied,near,label,stats,guards,attackTargets,preview,candidates,assignments,moves,blocked,newGame,act,view,expireTurn,features,build,think,swapAI}
})();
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
