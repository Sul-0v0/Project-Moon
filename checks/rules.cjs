'use strict'
const assert=require('node:assert/strict'),{pm:P}=require('../build.cjs')
const {all,origin,stats,units,find,hq,moves,act,view,preview,build,validate,deckProblem,applyOp,settle,trigger,hit}=P
let checks=0
function ok(v,m){assert.ok(v,m);checks++}
function eq(a,b,m){assert.deepEqual(a,b,m);checks++}
const key=name=>{if(!origin[name])throw Error(name);return origin[name].id}
let base=build([0,1,2],0,[],P.rng(909))
function play(s,a,p=s.active){ok(act(s,p,a),'应合法 '+JSON.stringify(a))}
function state(started=true){
 let s=P.newGame([base,base],{first:0,seed:75})
 if(started){
  for(let i of [0,1])play(s,{kind:'swap',ids:[]},i)
  for(let p of s.p){p.hand=[];p.ap=p.cap=12}
 }
 return s
}
function unit(s,p,name,front=false,custom=null){
 let u=P.soldier(s,p,key(name));u.born=-1
 if(custom){P.suppress(s,u);u.buff=custom[0]-origin[name].attack;u.hp=custom[1];Object.assign(u.flags,custom[2])}
 ;(front?s.front:s.p[p].back).push(u);return u
}
function cast(s,p,u,k,n=1,type='指令'){applyOp(s,p,{type},null,u,{k,n})}
const melee='安保部员工',range='摄影无人机',tank='惩戒部员工',bomb='时间操纵'
const advance=u=>({kind:'advance',id:u.id,at:0}),strike=(u,v)=>({kind:'strike',id:u.id,targets:[v.id]}),end={kind:'end'}
const possible=(s,a)=>moves(s,s.active).some(x=>P.sameMove(a,x))
function invalid(s,a){let old=JSON.stringify(s);ok(!act(s,s.active,a));eq(JSON.stringify(s),old)}
function add(s,p,name){return P.give(s,p,key(name))}
function order(card,...t){return {kind:'play',id:card.id,targets:t.map(u=>u.id)}}
eq(Object.keys(P.keyword).length,16)
for(const deck of [base,build([1,0,2]),build([2,0,1])]){eq(validate(deck),'');eq(deck.ids.length,50)}
ok(validate({...base,ids:base.ids.slice(1)}))
ok(deckProblem({fs:[0,1,0],ids:[]}))
ok(deckProblem({fs:[0,1,2],ids:[key('再生安瓿')]}))
ok(deckProblem({fs:[0,1,2],ids:[key('切除科精锐')]}))
for(let cnt of [1,2,3]){
 let c=all.find(c=>c.fi===0&&c.limit===cnt)
 eq(deckProblem({fs:[0,1,2],ids:Array(cnt).fill(c.id)}),'')
 ok(deckProblem({fs:[0,1,2],ids:Array(cnt+1).fill(c.id)}))
}
let cardsK=P.pool.filter(c=>c.fi===1&&c.rank===1).slice(0,11).map(c=>c.id)
ok(deckProblem({fs:[0,1,2],ids:cardsK}));eq(deckProblem({fs:[0,1,2],ids:cardsK.slice(1)}),'')
{
 let s=state(false),[a,b]=s.p
 eq([a.hand.length,b.hand.length,a.ap,b.ap],[4,5,1,1])
 let ids=a.hand.slice(1).map(x=>x.id),left=a.hand[0];play(s,{kind:'swap',ids},0)
 ok(a.hand.includes(left));ok(!a.hand.some(x=>ids.includes(x.id)));eq(a.deck.length,46);ok(!act(s,0,{kind:'swap',ids:[]}))
 play(s,{kind:'swap',ids:[]},1);eq(a.hand.length,5);eq(a.cap,1)
 for(let i=1;i<13;i++){play(s,end);play(s,end);eq(a.ap,Math.min(12,i+1))}
 eq(a.hand.length,9);a.ap=3;cast(s,0,null,'M',5);eq([a.ap,a.cap],[3,17])
 play(s,end);play(s,end);eq(a.ap,17);cast(s,0,null,'M',10);eq([a.ap,a.cap],[17,24])
 cast(s,0,null,'P',10);eq(a.ap,24);a.deck=[];P.draw(s,0,3);eq(hq(s,0).hp,14);eq(a.fatigue,3)
}
{
 let s=state(),a=unit(s,0,melee,true,[2,5,{A:3}]),b=unit(s,1,melee,false,[3,5,{A:2}])
 play(s,strike(a,b));eq([a.hp,b.hp],[5,5]);cast(s,1,a,'D',2);eq(a.hp,3);cast(s,1,a,'X',2);eq(a.hp,3)
 cast(s,1,a,'X',4);eq(a.hp,2);eq(stats(s,a).armor,3)
}
{
 let s=state(),a=unit(s,0,tank,true,[5,2,{F:1}]),b=unit(s,1,melee,false,[2,4,{V:1}])
 cast(s,0,b,'B');ok(stats(s,b).bound);ok(preview(s,a,b).killedFirst)
 play(s,strike(a,b));ok(!find(s,a.id));eq(b.hp,4);play(s,end);ok(stats(s,b).bound);play(s,end);ok(!stats(s,b).bound)
 let c=unit(s,0,tank,true,[2,3,{F:1}]);play(s,strike(c,b));eq([c.hp,b.hp],[1,2])
 play(s,strike(c,b));eq(b.hp,2)
}
{
 let s=state(),a=unit(s,0,range,false,[3,4]),b=unit(s,1,range,false,[2,3])
 play(s,strike(a,b));eq(a.hp,2);ok(!find(s,b.id))
 for(let r of [melee,tank,range,bomb])for(let q of [melee,tank,range,bomb]){
  let z=state(),u=unit(z,0,r,true,[2,5]),v=unit(z,1,q,false,[1,4])
  eq(preview(z,u,v).can,q!==bomb&&(r!==bomb||q===range))
 }
}
{
 let s=state(),a=unit(s,0,bomb),b=unit(s,1,range),c=unit(s,1,melee,true,[2,3,{G:1}]),d=unit(s,1,tank,false,[2,3,{G:1}]),x=unit(s,0,range),base=hq(s,1)
 ok(!possible(s,strike(a,base)));ok(possible(s,strike(a,c)));ok(possible(s,strike(a,b)))
 ok(!possible(s,strike(x,b)));ok(possible(s,strike(x,d)));ok(possible(s,strike(x,base)))
 cast(s,1,b,'G');ok(possible(s,strike(x,b)));ok(!possible(s,strike(x,base)))
 cast(s,0,x,'J');ok(possible(s,strike(x,base)));cast(s,1,b,'Z');settle(s)
 ok(possible(s,strike(a,base)));ok(!preview(s,a,d).can)
}
for(const role of [melee,tank,range,bomb]){
 let s=state(),u=unit(s,0,role,false,[1,5,{F:1}]),v=hq(s,1)
 eq(possible(s,strike(u,v)),[range,bomb].includes(role))
 play(s,advance(u));eq(possible(s,strike(u,v)),role===tank)
 if(role===tank){play(s,strike(u,v));play(s,strike(u,v));invalid(s,strike(u,v))}
}
{
 let s=state(),u=unit(s,0,tank,false,[2,5,{F:1}]),v=unit(s,1,range,true,[0,1])
 invalid(s,advance(u));play(s,strike(u,v));play(s,advance(u));play(s,strike(u,hq(s,1)))
 eq(s.p[0].ap,9);ok(!possible(s,advance(u)))
}
{
 let s=state(),u=unit(s,0,melee,true,[2,6,{G:1}]),v=unit(s,0,tank),w=unit(s,0,range)
 cast(s,0,u,'W');cast(s,0,v,'K',2)
 ok(stats(s,u).coop);let x=stats(s,v).atk;cast(s,0,v,'Z');settle(s)
 ok(!stats(s,u).coop);ok(stats(s,u).guard)
 cast(s,0,w,'K',2);ok(stats(s,w).coop);let y=stats(s,w).atk
 P.suppress(s,u);eq(stats(s,w).atk,y-2);ok(!stats(s,u).guard)
 cast(s,0,u,'W');ok(stats(s,u).guard);P.retreat(s,w);ok(!stats(s,u).guard)
}
{
 let s=state(),u=unit(s,0,melee),a=unit(s,0,'中央本部员工')
 u.hp=2;cast(s,0,u,'P',7);cast(s,0,u,'S',6);cast(s,0,u,'R',7);cast(s,0,u,'T',12);cast(s,0,u,'E')
 eq([u.sink,u.flags.R,u.trem,u.burst],[3,3,6,1]);eq(stats(s,u).fee,origin[melee].opCost+1)
 play(s,end);eq([u.hp,u.sink,u.flags.R,u.trem],[3,2,2,6]);P.suppress(s,u);eq(u.hp,Math.min(3,origin[melee].defense))
 eq(stats(s,u).atk,origin[melee].attack+1);eq(stats(s,u).armor,0);eq([u.sink,u.burst,u.trem],[0,0,0])
 cast(s,0,u,'P',2);cast(s,0,u,'H',8);P.suppress(s,a);eq(stats(s,u).atk,origin[melee].attack+2)
 P.suppress(s,u);eq(u.hp,origin[melee].defense);cast(s,0,u,'R',1);play(s,end);play(s,end);eq(u.hp,origin[melee].defense+1)
}

{
 let s=state(),p=s.p[0],v=unit(s,1,tank),u=unit(s,0,melee),i=add(s,0,'制服目标')
 cast(s,1,v,'O');invalid(s,order(i,v));cast(s,0,v,'Z',1,'反制');ok(v.hp>0)
 cast(s,0,v,'D',7,'单位');ok(v.hp>0);cast(s,0,v,'Z',1,'单位');settle(s);ok(!find(s,v.id))
 let a=unit(s,1,tank),b=unit(s,1,melee),j=add(s,0,'强制拘束')
 invalid(s,order(j,a,a));invalid(s,order(j,a,u));play(s,order(j,a,b));ok(stats(s,a).bound&&stats(s,b).bound)
 eq(P.candidates(s,0,'l').length,2);eq(P.candidates(s,0,'i').length,1);eq(P.candidates(s,0,'u').length,3);eq(P.candidates(s,0,'a').length,5)
 eq(P.candidates(s,0,'o','单位',u).length,0)
}
{
 let s=state(),a=unit(s,0,'忏悔',true),b=unit(s,1,'忏悔')
 let x=add(s,0,'卡尔夫惨剧');a.hp=b.hp=2
 play(s,order(x));eq(units(s).length,0)
 const whens=s.log.filter(l=>['death','skill'].includes(l.kind)).map(l=>l.kind)
 eq(whens,['death','death','skill','skill']);eq([hq(s,0).hp,hq(s,1).hp],[21,21])
 hq(s,0).hp=hq(s,1).hp=0;settle(s);eq(s.winner,-1)
}
{
 let s=state(),u=unit(s,0,'忏悔',true)
 P.retreat(s,u);ok(!s.front.length&&s.p[0].back.includes(u));u.hp=20;P.retreat(s,u)
 eq(s.p[0].hand.length,1);eq(hq(s,0).hp,20)
 let item=s.p[0].hand[0];play(s,{...order(item),at:0})
 let w=s.p[0].back[0];eq(w.hp,origin['忏悔'].defense);invalid(s,advance(w))
 cast(s,0,w,'Q');play(s,advance(w))
 for(let i=0;i<4;i++)unit(s,0,melee)
 P.retreat(s,w);eq(s.p[0].hand.length,1);eq(s.front.length,0)
 P.draw(s,0,10);eq(s.p[0].hand.length,9);P.retreat(s,units(s,0)[0]);eq(s.p[0].hand.length,9)
}
{
 let s=state(),m=s.p[0],a=add(s,0,'减速弹'),b=add(s,0,'禁止通行'),v=unit(s,1,tank)
 let before=view(s,1),watch=view(s,-1)
 play(s,{kind:'arm',id:a.id});eq(view(s,1),before);eq(view(s,-1),watch);eq(m.ap,11)
 play(s,{kind:'cancel',id:a.id});eq(m.ap,12);eq(view(s,1),before)
 play(s,{kind:'arm',id:a.id});play(s,{kind:'arm',id:b.id});play(s,end)
 eq(view(s,1).p[0].ap,12);play(s,advance(v));eq(m.hand.length,0);ok(stats(s,v).bound);eq(s.front.length,0)
 eq(s.log.filter(e=>e.kind==='counter').map(e=>e.key),[a.key,b.key])
 eq(view(s,-1).p.map(o=>o.hand.length),[0,0]);ok(!('deck' in view(s,1).p[1])&&!('seed' in view(s,1)))
 play(s,end);let i=add(s,0,'减速弹');play(s,{kind:'arm',id:i.id});play(s,end);play(s,end);eq(i.armed,0);ok(m.hand.includes(i))
}
{
 let s=state(),i=add(s,0,'镜头中的灾难'),v=unit(s,1,range,false,[2,5,{F:1}]),a=hq(s,0)
 play(s,{kind:'arm',id:i.id});play(s,end);play(s,strike(v,a));eq(a.hp,18);ok(stats(s,a).imm)
 play(s,strike(v,a));eq(a.hp,18);play(s,end);ok(!stats(s,a).imm)
}
{
 let s=state(),u=unit(s,0,tank,false,[3,5,{F:1}]);hq(s,1).hp=6
 for(let j=0;j<3;j++){let move=P.think(view(s,0),0);play(s,move)}
 eq(s.winner,0)
}
{
 let s=state(),a=unit(s,0,'情报部员工'),x=unit(s,1,melee,false,[0,10,{A:3}])
 eq(origin['控制部员工'].traits[0],'协力：守护')
 ok(!stats(s,a).coop)
 play(s,end);eq(x.hp,10);play(s,end)
 let b=unit(s,0,'控制部员工',true)
 ok(stats(s,b).guard&&stats(s,a).coop)
 play(s,end);eq(x.hp,9);play(s,end);eq(x.hp,9)
 cast(s,0,b,'Z');settle(s);ok(!stats(s,a).coop);eq(x.hp,9)
 play(s,end);eq(x.hp,9);play(s,end)
 let t=unit(s,0,melee,false,[2,3,{G:1}])
 let scroll=add(s,0,'沟通工作');play(s,order(scroll,t))
 ok(stats(s,t).coop&&stats(s,t).guard);P.suppress(s,a);ok(!stats(s,t).coop&&stats(s,t).guard)
 let gift=add(s,0,'行为矫正仪');play(s,order(gift,a))
 ok(stats(s,a).coop);play(s,end);eq(x.hp,8)
 P.retreat(s,t);play(s,end);play(s,end);eq(x.hp,8)
}
{
 const s=state(),m=s.p[0]
 const first=add(s,0,'减速弹'),last=add(s,0,'镜头中的灾难')
 const visible=view(s,1),watch=view(s,-1)
 s.hiddenSequence=41
 play(s,{kind:'arm',id:last.id});play(s,{kind:'arm',id:first.id})
 eq(view(s,0).p[0].hand.map(x=>x.armed),[2,1]);eq(view(s,1),visible);eq(view(s,-1),watch)
 play(s,{kind:'cancel',id:last.id})
 eq(view(s,0).p[0].hand.map(x=>x.armed),[1,0]);eq(view(s,1),visible)
 eq(m.hand.map(x=>x.armed),[43,0])
}
{
 const s=state(),attacker=unit(s,0,'猩红创痕',true),target=hq(s,1)
 const predicted=preview(s,attacker,target)
 play(s,strike(attacker,target));eq(target.hp,20-predicted.hit,'受击单位不包括总部')
 play(s,end);play(s,end)
 let other=unit(s,1,melee,false,[0,9,{A:3}])
 const b=preview(s,attacker,other);play(s,strike(attacker,other));eq(other.hp,9-b.hit-1,'技能未注明重甲抵消')
}
console.log('通过 '+checks+' 项规则断言，全部对局仅使用正式卡牌。')
