const ok=require('assert')
let checks=0
function assert(x,info){ok(x,info);checks++}
for(let i=0;i<moves.length;i++){
 function setup(gap,flipped=false){
  beginFight(gap);if(flipped){hero.x=1100;div.x=1100-gap;hero.face=-1;div.face=1}
  previewStrike(i)
 }
 for(const flip of [true,false])for(const range of [239,312,620]){
  setup(range,flip);advance(.042)
  assert(hero.style===i,'move index')
  const start=hero.x;advance(moves[i][0]*.32)
  assert(!stats.hits,'early hit '+i)
  advance(1.2)
  assert(stats.hits===(range>400?0:1),'melee reach '+i+' '+range+' '+stats.hits)
  assert(hero.state==='idle'&&hero.pose.every(Number.isFinite),'return to idle')
 }
 setup(302);hero.y=773;div.y=673;advance(1.3);assert(!stats.hits,'depth '+i)
 setup(270);held.a=true;advance(1.35);assert(stats.hits===1&&hero.face===1,'direction '+i)
 setup(277);div.air=139;advance(1.35);assert(!stats.hits,'air '+i)
}
for(const k of Object.keys(moveset)){
 for(const act of ['none','late','early','dodge','depth','range']){
  beginFight(269);begin(k)
  const m=moveset[k]
  if(act==='late'||act==='early'||act==='dodge'){
   advance(contact(div)-(act==='early'?.32:.096))
   action(act==='dodge'?' ':'l')
  }
  if(act==='depth'||act==='range'){
   advance(contact(div)-.058)
   if(act==='depth'){hero.y=772;div.y=673;div.goalY=673}
   if(act==='range')hero.x=114
  }
  advance(contact(div)+.099)
  const safe=act==='dodge'||act==='late'&&m[7]==='parry'||act==='range'||act==='depth'&&!['howl','quake'].includes(k)
  assert(safe===(hero.hp===100),k+' '+act+' hp '+hero.hp)
  assert((stats.parries>0)===(act==='late'&&m[7]==='parry'),k+' parry rule')
  advance(.6)
  assert(hero.pose.every(Number.isFinite)&&div.pose.every(Number.isFinite),k+' finite')
 }
}
for(let keys of ['jjjjj','kkk','jjk','jkk','jk','jjkk']){
 beginFight();let poses=[]
 for(let k of keys){action(k);advance(.025);poses.push(heavySlots.includes(hero.style)?'K':hero.style);advance(moves[hero.style][0]/agility+.122)}
 assert(poses.join(',')===({jjjjj:'0,1,2,7,0',kkk:'K,K,K',jjk:'0,1,9',jkk:'0,8,K',jk:'0,8',jjkk:'0,1,9,10'})[keys],'combo '+keys+' '+poses)
}
beginFight();begin('howl');advance(.17);action('j');advance(.36);assert(stats.interrupts===1&&div.state==='open','howl interruption')
for(let i=0;i<moves.length;i++){
 beginFight();begin('guard');advance(.24);previewStrike(i);advance(.81)
 assert(hero.hp===100-moves[i][4]&&div.hp===div.max&&div.posture===0&&stats.hits===0,'reflect '+i)
}
beginFight();begin('jab');div.posture=87;advance(contact(div)-.04);action('l');advance(.22);assert(div.state==='stun'&&stats.breaks===1,'posture break')
advance(3.72);assert(div.posture===0,'posture recovery')
beginFight();hero.energy=0;action('k');advance(.06);assert(hero.state==='idle','stamina')
beginFight();action(' ');advance(.53);action(' ');advance(.07);assert(hero.state==='idle','roll lock')
beginFight();begin('quake');advance(contact(div)-.03);hero.x=130;advance(.995);assert(hero.hp===86,'wave travels')
beginFight();begin('quake');advance(contact(div)-.03);hero.x=130;advance(.455);action(' ');advance(.37);assert(hero.hp===100,'roll wave')
for(let style=0;style<moves.length;style++){
 const points=Array.from({length:121},(_,i)=>projection(sampleStroke(attacks[style],i/120)))
 assert(points.every(p=>Number.isFinite(p.tx+p.ty+p.z+p.angle+p.perspective)),'projection '+style)
 assert(points.every((p,i)=>!i||hypot(p.tx-points[i-1].tx,p.ty-points[i-1].ty)<382),'continuous head arc '+style)
 beginFight(283);expose('open',2.16);previewStrike(style)
 advance(.94);assert(stains.length>0||flecks.length>0,'pigment '+style)
}
beginFight(248);action('j');advance(.56);assert(!flecks.length&&!stains.length&&div.blocks===1,'clean block')
beginFight(283);begin('delay');advance(contact(div)-.037);action('l');advance(.066)
assert(div.bind>0&&hero.state==='counter'&&blooms.length>0&&!flecks.length,'clash')
beginFight(280);begin('grab');advance(contact(div)+.32);assert(hero.air>80&&hero.tether>0,'caught')
advance(.71);assert(hero.state==='fallen'&&hero.air===0&&hero.tether<=0&&abs(hero.x-div.x)>247,'thrown')
beginFight(290);begin('quake');advance(contact(div)+.08);assert(fractures.length===1&&waves.length===1,'ground')
state(div,'idle');div.cool=20;advance(10.4);assert(!flecks.length&&!stains.length&&fractures.length===1,'damage persists after debris')
div.phase++;advance(1);assert(fractures[0].fade>0,'gradual transition');advance(1.6);assert(!fractures.length,'previous phase cleared')
// Probe the projected heel or ball of the boot, including ankle roll.
// Comparing just the planted target would miss a sliding rendered sole.
for(const dir of ['d','a','w','s'])for(const slow of [true,false]){
 beginFight();hero.x=dir==='a'?956:172;div.x=1450;held[dir]=true;held.shift=slow
 let count=0
 for(let j=0;j<233;j++){
  advance(1/120)
  if(!hero.tracking||!hero.started)continue
  const r=heroRig(hero),i=1-hero.swing,leg=r.legs[i],a=leg.angle,k=scale(hero)
  const pin=a>0?116:-44,g=leg.c,f=hero.feet[i]
  const dx=hero.x+hero.face*k*(r.x+g.x+g.k*(pin*cos(a)-94*sin(a)-pin))-f.x
  const dy=hero.y+k*(r.y+g.y+g.k*(pin*sin(a)+94*cos(a))+i*13)-f.y
  assert(hypot(dx,dy)<.01,'sliding boot '+dir)
  count++
 }
 assert(count>24,'measured support '+dir)
}
for(const side of [-1,1]){
 beginFight();hero.x=800+side*226;div.x=800-side*226;div.cool=0
 let steps=0,seen=new Set()
 for(let j=0;j<66;j++){
  advance(1/120)
  if(div.state!=='pursue'||div.strideMix!==1)continue
  const r=deevRig(div),i=div.support,l=r.legs[i],f=div.feet3[i],a=-l.angle,g=l.c
  const dx=div.x-div.face*scale(div)*(r.x+g.x+g.k*(-125*cos(a)-133*sin(a)+125))-f.x
  const dy=div.y+scale(div)*(r.y+g.y+g.k*(-125*sin(a)+133*cos(a))+i*9)-f.y
  assert(hypot(dx,dy)<.01,'Deev plant '+i+' '+j+' '+dx+' '+dy)
  steps++;seen.add(i)
 }
 assert(steps>45&&seen.size===2,'Deev transfers support')
}
// Regression checks for stance, heavy arcs, and buffered recovery.
for(let style=0;style<moves.length;style++){
 const [dur,active]=moves[style]
 const heavy=!isLight(style)
 assert(dur*(active-.042)>(heavy?.61:.27),'wind-up '+style)
 beginFight(312);previewStrike(style)
 advance(dur*.365/agility);const plant=hero.x
 advance(dur*(active-.365)/agility)
 assert(abs(hero.x-plant)<2,'stance during delivery '+style)
 const load=sampleStroke(attacks[style],.36)
 const strike=sampleStroke(attacks[style],active)
 const settle=sampleStroke(attacks[style],.72)
 assert(abs(strike[0]-load[0])>94,'pelvis travel '+style)
 assert(hypot(projection(settle).tx-projection(strike).tx,projection(settle).ty-projection(strike).ty)>210,'visible follow-through '+style)
}
const sample=(i,q)=>sampleStroke(attacks[i],q)
const height=(i,q)=>{const p=sample(i,q);return (607-p[1]-projection(p).ty)*.223}
assert(height(4,.71)-height(4,.45)>338,'rising arc')
assert(sample(4,.565)[3]>350&&sample(4,.565)[10]===1,'extended reach')
assert(height(3,.36)-height(3,.7)>309,'descending arc')
assert(Math.abs(height(3,.73)-height(3,.68))<8,'settled head')
assert([.2,.31,.41,.55,.63,.71,.82].every(q=>sample(5,q)[10]>.99),'two-handed turn')
assert(sample(5,.25)[9]<-1.6&&sample(5,.49)[9]>1,'shoulder rotation')
for(const [first,next,expected] of [['j','k',8],['k','k',null],['j','j',1]]){
 beginFight(620);action(first);advance(.025)
 const h=hero;advance(h.dur*.729/agility);action(next)
 let oldClock=h.t,previous=tipAt(h)
 for(let step=0;step<26&&h.t>=oldClock;step++){previous=tipAt(h);advance(1/120)}
 const after=tipAt(h)
 assert(h.t<oldClock&&(expected===null?heavySlots.includes(h.style):h.style===expected)&&hypot(previous.x-after.x,previous.y-after.y)<11,'buffered transition '+first+next)
}
beginFight(272);expose('open',2.93)
previewStrike(4)
for(let i=0;i<120&&!hero.hit;i++)advance(1/120)
const rise=tipAt(hero)
assert(hero.hit&&hero.y-rise.y>130&&hero.y-rise.y<248,'rising contact at torso')
advance(.31/agility);assert(tipAt(hero).y<rise.y-90,'rising follow-through')
// Each attack, chained and standalone, at slow and accelerated phase tempos.
for(let phase=1;phase<=3;phase++)for(let chained of [false,true])for(let k of Object.keys(moveset)){
 beginFight(272);div.phase=phase;audible.length=0;grunts=0;begin(k,chained)
 assert(grunts===1&&div.state==='wind','grunt at wind-up '+k)
 let parryable=moveset[k][7]==='parry',peak=0
 for(let i=0;i<300&&hero.hp===100;i++){advance(1/120);peak=max(peak,cuffLight(div))}
 assert(hero.hp<100,'contact '+k)
 assert(grunts===1,'one grunt per attack '+k)
 assert(audible.length===+parryable,'distinct sound '+k)
 assert(parryable?peak>.96:peak===0,'glint '+k)
 if(parryable){
  const lead=tm-audible[0][1]
  assert(abs(lead-breathLead[k])<.018,'synchronization '+k+' '+lead)
  for(let timing of [.042,.17,.269]){
   beginFight(268);div.phase=phase;begin(k,chained)
   advance(contact(div)-timing);hero.energy=12;action('l')
   advance(contact(div)+.034)
   assert(timing<.205?hero.energy===100&&stats.parries===1:hero.energy<12&&!stats.parries,k+' stamina at '+timing)
  }
 }
}
beginFight();hero.energy=20;hero.rest=.1;action('l');advance(.38);action('l');advance(.123)
assert(hero.energy===13&&hero.state==='parry','missed parry costs stamina and cannot be spammed')
for(const ev of ['skid','roll','slide']){
 beginFight(573);hero.x=635;div.x=1410
 held.d=ev!=='skid';held.w=ev==='roll'
 action(' ');advance(.023);assert(hero.evasion===ev,ev+' choice')
 advance(.222);assert(hero.inv>0,ev+' protection')
 advance(.039);assert(hero.inv<=0,ev+' vulnerable')
 held={};advance(.19);assert(abs(abs(hero.x-635)-439)<1,ev+' distance')
}
beginFight(690);held.d=true;advance(.25);action(' ');advance(.02)
assert(hero.evasion==='roll','momentum selects roll')
beginFight();begin('quake');held.d=true;action(' ');advance(.02)
assert(hero.evasion==='roll','stomp selects roll')
for(const shift of [false,true]){
 beginFight(747);hero.x=110;div.x=1444;held.d=true;held.shift=shift;let fixed=0,steps=0
 for(let i=0;i<234;i++){
  const old=hero.feet?.map(f=>({...f}));advance(1/120)
  if(old&&hero.started){
   let plant=1-hero.swing
   if(hero.feet[plant].x===old[plant].x&&hero.feet[plant].y===old[plant].y)fixed++
   if(hero.feet[hero.swing].z>0&&old[hero.swing].z===0)steps++
  }
 }
 assert(steps>=4&&fixed>=208,'planted '+shift+' '+steps+' '+fixed)
 held={};advance(.48)
 assert(hero.feet.every(f=>f.z<.01)&&hero.walk<.02,'settled')
}
// Verify the clip clock, grips and actual contact damage from both sides.
for(let face of [-1,1])for(let i=0;i<moves.length;i++){
 const heavy=!isLight(i)
 const set=()=>{
  beginFight(285);hero.x=800-face*142;div.x=800+face*143
  hero.face=hero.look=face;div.face=-face
  previewStrike(i)
 }
 set();div.x=hero.x+face*610
 let frames=0,locked=true
 do{
  advance(1/120)
  if(hero.state==='attack'){frames++;locked&&=hero.pose[10]===+heavy}
 }while(hero.state==='attack'&&frames<200)
 assert(locked&&frames===(heavy?120:60),'exact time and grip '+i+' '+frames)
 for(const [stance,unit] of [['idle',4],['open',22],['stun',110]]){
  set();state(div,stance,3.18);div.posture=stance==='stun'?100:31;div.rest=4
  for(let n=0;n<165&&!stats.hits;n++)advance(1/120)
  assert(div.max-div.hp===unit*([1,1,1,3,3,3,3,1,3.5,4,4.5][i]),stance+' damage '+i)
  assert(div.posture===(stance==='stun'?100:31),'no posture on hit '+i)
  assert(stats.launches===+(heavy&&stance==='stun'),'finisher trigger '+i)
  if(stats.launches){
   advance(.55);assert(div.air>67&&(div.x-800)*face>270,'outward flight')
   advance(.48);assert(div.fall?.landed&&div.fall.down===1&&fractures.length,'lands on back')
   advance(1.94);assert(!div.fall&&div.state!=='stun'&&div.posture===0,'full recovery')
  }
 }
}
for(let f of [-1,1]){
 beginFight();hero.x=800;div.x=800+f*277
 held[f===1?'a':'d']=true;advance(.46)
 assert(hero.face===f&&hero.backing&&hero.retreat>.94&&(hero.x-800)*f<-70,'retreat facing')
 held={};advance(.3);hero.x=800;held[f===1?'d':'a']=true;action(' ')
 let oriented=true
 for(let i=0;i<65;i++){advance(1/120);oriented&&=hero.face===sign(div.x-hero.x)}
 assert(oriented&&hero.face===-f,'smooth crossing')
 beginFight();hero.x=800-f*710;div.x=hero.x+f*274;advance(.04);harm(21,-f,'smash')
 advance(.285);assert(hero.air>104&&hero.state==='fallen','throw')
 advance(.36);assert(hero.fall.down===1&&hero.air===0&&abs(hero.x-800)<=614,'prone at wall')
 advance(.37);assert(hero.fall.knee>.7,'rises from knee')
 advance(.34);assert(!hero.fall&&hero.state==='idle','resumes movement')
}
for(const kind of Object.keys(moveset)){
 beginFight();begin(kind)
 const red=!['grab','jab','sweep','delay'].includes(kind)
 assert((auraStrength(div)>0)===(kind==='guard'),'crossed arms cue '+kind)
 advance(contact(div)-.155);assert(auraStrength(div)===+red,'red limb cue '+kind)
 advance(.237);assert(auraStrength(div)===0,'cue clears '+kind)
}
for(const k of ['jab','sweep','delay','grab'])for(let timing of [.05,.142]){
 beginFight();hero.energy=11;hero.rest=3;begin(k);advance(contact(div)-timing);action('l');advance(timing+.04)
 assert(hero.energy===100&&div.posture===(timing<.078?42:35)&&!div.gripped,'parry reward '+k)
}
beginFight();div.posture=72;hero.energy=6;parryPosture(35)
assert(hero.energy===100&&div.state==='stun','restoration at break')
advance(3.55);assert(div.posture===0&&div.state==='idle','meter reset')
expose('open',1);action('j');advance(.5);assert(div.max-div.hp===22,'normal damage after stun')
for(let lethal of [false,true]){
 beginFight();div.phase=lethal?3:1;div.hp=lethal?300:phaseGate(div)+60;parryPosture(100);action('k')
 advance(1.1);assert(div.fall&&mode==='fight'&&div.hp===(lethal?0:phaseGate(div)-270),'threshold impact')
 advance(1);assert(div.fall.landed,'land before next scene')
 advance(2.12);assert(mode===(lethal?'won':'transition'),'resolution '+mode)
}

// With abundant stamina, one roll per committed swing, with replacement.
for(const shift of [true,false]){
 beginFight(670);held.shift=shift
 const saved=Math.random
 try{
  for(const [sample,slot] of [[.99,6],[.02,3],[.27,4],[.31,4],[.70,5]]){
   hero.energy=100;action('k')
   Math.random=()=>sample
   advance(1/120);Math.random=saved
   assert(hero.style===slot,'heavy draw '+slot)
   advance(1.01)
  }
 }finally{Math.random=saved}
}
beginFight();hero.energy=26;action('k');advance(.009);assert(hero.style===4,'only affordable heavy')
beginFight();hero.energy=25;action('k');advance(.009);assert(hero.state==='idle','heavy stamina')
for(const face of [-1,1])for(const distance of [240,312,659]){
 beginFight();hero.x=800-distance*face*.5;div.x=800+distance*face*.5
 hero.face=hero.look=face;div.face=-face;expose('open',3)
 previewStrike(6)
 let frames=0
 do{
  advance(1/120)
  if(hero.state==='attack'){
   frames++
   assert(hero.style===6&&hero.pose[10]===1,'two-handed rotational swing')
  }
 }while(hero.state==='attack'&&frames<180)
 assert((distance<400?frames>120&&frames<144:frames===120)&&moves[6][0]===1.3&&moves[6][4]===66,'rotational duration and recovery')
 assert(div.max-div.hp===(distance>400?0:66),'rotation hitbox '+distance)
}
beginFight(669);action('j');advance(.49);held.shift=true;action('k');held.shift=false;advance(.19)
assert(hero.style===8&&hero.state==='attack','walk modifier preserves linked finisher')

// Sample all attacks, both mirrored views, including every simulation tick
// in a strike. Verify bones in space and hands on the actual projected handle.
let samples=0
function checkRig(r){
 for(const arm of r.arms){
  const cosine=dot3(unit3(minus(arm.mid,arm.base)),unit3(minus(arm.end,arm.mid)))
  assert(cosine>=cos(144*pi/180)&&cosine<=cos(14*pi/180),'elbow inside safe bend range')
 }
 for(const j of [...r.arms,...r.legs]){
  const d1=length3(minus(j.base,j.mid)),d2=length3(minus(j.mid,j.end))
  assert(abs(d1-j.l1)<.001&&abs(d2-j.l2)<.001,'invariant bone lengths')
  assert([j.a,j.b,j.c].every(v=>Number.isFinite(v.x+v.y+v.z)),'finite projected joints')
 }
 samples++
}
function equip(i){
 previewStrike(i)
}
for(let i=0;i<moves.length;i++)for(let side of [-1,1]){
 beginFight(610);hero.x=800-side*300;div.x=800+side*300
 hero.face=hero.look=side;div.face=-side
 equip(i)
 let prev=null,zLo=0,zHi=0,maxJump=0
 for(let n=0;n<Math.round(moves[i][0]*120/agility);n++){
  advance(1/120)
  const r=heroRig(hero),m=r.mace
  checkRig(r)
  if(prev)for(let j=0;j<2;j++)maxJump=max(maxJump,length3(minus(prev.arms[j].mid,r.arms[j].mid)))
  prev=r;zLo=min(zLo,m.head.z);zHi=max(zHi,m.head.z)
  assert(abs(length3(minus(m.head,m.grip))-746)<.001,'rigid mace')
  assert(length3(minus(r.arms[0].end,m.grip))<.001,'rear grip throughout')
  if(isLight(i))assert(!r.grasp,'single hand')
  else{
   const hand=r.arms[1].end,aim=plus(m.grip,times(m.axis,r.spacing))
   const p=screen(hand)
   assert(length3(minus(hand,aim))<.001,'second grip locked '+i+' '+n)
   assert(abs((p.x-m.x)*sin(m.angle)-(p.y-m.y)*cos(m.angle))<.001,'hand on painted shaft')
  }
 }
 assert(maxJump<133,'continuous elbow plane '+i+' '+maxJump)
 if(i===6)assert(zLo<-400&&zHi>700,'front and back sweep')
}
for(const k of Object.keys(moveset)){
 beginFight();begin(k)
 for(let n=0;n<480;n++){
  advance(1/120)
  checkRig(deevRig(div));checkRig(heroRig(hero))
  if(div.state==='idle'&&!hero.fall)break
 }
}
for(const keys of ['d','a','d shift','a shift','w','s','w d','s a']){
 beginFight(762);hero.x=690;div.x=1400
 for(let key of keys.split(' '))held[key]=true
 for(let i=0;i<146;i++){
  if(i===89)held={}
  advance(1/120);checkRig(heroRig(hero))
 }
}
for(const ev of ['slide','skid','roll','parry']){
 beginFight(661);held.d=ev!=='skid';held.w=ev==='roll'
 action(ev==='parry'?'l':' ')
 for(let i=0;i<80;i++){advance(1/120);checkRig(heroRig(hero))}
}
// Restore HP only on a resolved hit, at that exact step. Include every
// stagger attack, misses, full HP, lethal impacts and the configurable amount.
for(let i=0;i<moves.length;i++)for(const [hp,range,broken,amount] of [
 [42,285,true,5],[98,273,true,5],[100,267,true,5],[49,278,true,9],
 [42,273,true,0],[74,682,true,5],[67,281,false,5]
]){
 beginFight(range);hero.hp=hp;combatSettings.staggerHeal=amount
 if(broken){hero.energy=13;parryPosture(100)}else expose('open',3)
 assert(hero.energy===100,'stamina at break')
 equip(i)
 let timer=0
 while(!stats.hits&&timer++<212){
  assert(hero.hp===hp,'no preemptive restore')
  advance(1/120)
 }
 const hit=range<400,healed=broken&&hit?min(amount,100-hp):0
 assert(stats.hits===+hit&&hero.hp===hp+healed&&stats.healed===healed,'instant recovery '+i+' '+hp+' '+range)
 assert((hero.bloom>0)===(healed>0),'health flourish on actual gain')
 assert(div.max-div.hp===(hit?moves[i][4]*(broken?5:1):0),'damage intact')
 advance(.29);assert(hero.hp===hp+healed,'one award per strike')
}
combatSettings.staggerHeal=5
beginFight();hero.hp=41;parryPosture(100)
for(let n=0;n<3;n++){action('j');advance(.735)}
assert(hero.hp===56&&stats.healed===15,'multiple confirmed hits')
beginFight();hero.hp=41;div.hp=150;div.phase=3;parryPosture(100);equip(6);advance(1.28)
assert(hero.hp===46&&div.hp===0&&stats.launches===1,'healing on lethal finish')
// Exercise complete routes through the input buffer at real contacts.
// Include the launch, airborne chase, a late link, both facings and whiffs.
for(const [keys,order,damage] of [
 ['jjjjj',[0,1,2,7,0],[22,22,22,22,22]],
 ['jk',[0,8],[22,77]],
 ['jjk',[0,1,9],[22,22,88]],
 ['jjkk',[0,1,9,10],[22,22,88,99]]
])for(let side of [1,-1])for(let target of ['open','stun','miss'])for(let delay of [0,.058]){
 const hit=target!=='miss',stunned=target==='stun',range=hit?284:716
 beginFight(range);hero.x=800-side*range/2;div.x=800+side*range/2
 hero.face=hero.look=side;div.face=-side;hero.hp=39
 if(stunned)parryPosture(100);else expose('open',12)
 const actual=[],seenHits=[],marks=[]
 let prior=-1,at=1,previous=null,peak=0,pursued=false
 action(keys[0])
 for(let n=0;n<760;n++){
  const h=hero
  if(at<keys.length&&actual.length===at&&h.state==='attack'&&h.t*120+1e-6>=strokes[h.style].inkTick+delay*120)action(keys[at++])
  const before=div.hp,point=tipAt(h)
  advance(1/120)
  if(h.state!=='attack'){
   if(actual.length)break
   continue
  }
  const rig=heroRig(h)
  checkRig(rig)
  if(h.style!==prior){
   const tip=tipAt(h)
   if(prior!==-1)assert(hypot(tip.x-point.x,tip.y-point.y)<1,'no head snap '+keys)
   prior=h.style;actual.push(prior)
  }
  if(previous)for(let index of [0,1]){
   const a=rig.arms[index],b=previous.arms[index]
   peak=max(peak,length3(minus(a.mid,b.mid)),length3(minus(a.end,b.end)))
  }
  previous=rig
  if(h.chase&&h.style===10)pursued=true
  assert(rig.y+rig.mace.ty+170*rig.mace.perspective<12,'head clear of ground '+keys+' / '+h.style+' @ '+h.t)
  if(div.hp<before){
   assert(h.ink,'cel, damage and stop aligned '+keys)
   assert(hitstop>=.03&&hitstop<=.1&&h.strokes?.length>=1,'contact feedback '+keys)
   if(h.style>=8)assert(trails.some(v=>v.finish===h.style-7),'unique ornament '+keys)
   seenHits.push(before-div.hp)
  }
  if(h.ink&&marks.at(-1)!==h.style)marks.push(h.style)
 }
 assert(actual.join()===order.join()&&marks.join()===order.join(),'route '+keys+' '+actual)
 assert(seenHits.join()===(hit?damage.map(v=>v*(stunned?5:1)):[]).join(),'exact hit values '+keys)
 assert(peak<142,'no arm discontinuity '+keys+' '+peak)
 assert(pursued===(stunned&&keys==='jjkk'),'chase only after launch')
 assert(stats.healed===(stunned?order.length*5:0),'per-hit health '+keys)
 assert(stats.launches===+(stunned&&keys.includes('k')),'single launch '+keys)
 assert(hero.energy>=0,'affordable from full stamina')
}
beginFight(622);action('j');advance(.081);action('j');advance(.72)
assert(stats.moves[0]===1&&stats.moves[1]===0,'premature input expires')
beginFight(620);action('j');advance(1.1);action('k');advance(.042)
assert(heavySlots.includes(hero.style),'late K starts ordinary heavy')
beginFight(620);action('j');advance(.407);action('k');action('j');advance(.222)
assert(hero.style===1,'last buffered command wins')
beginFight(606);action('j');advance(.39);action('k');harm(8,-1,'jab');advance(.9)
action('k');advance(.025);assert(heavySlots.includes(hero.style)&&!stats.moves[8],'hurt clears queued route')
beginFight(606);action('j');advance(.422);action('l');advance(.85)
action('k');advance(.025);assert(heavySlots.includes(hero.style),'defense clears route')
beginFight(606);hero.energy=31;action('j');advance(.442);action('k');advance(.244)
assert(hero.state==='idle'&&!stats.moves[8]&&hero.energy>0,'cannot overspend on finisher')
for(const slot of [3,4,5,6,8,9,10]){
 beginFight(633);previewStrike(slot);advance(.93);action('l');advance(.05)
 assert(hero.state==='attack','committed recovery '+slot)
 advance(.059);assert(hero.state==='parry','buffer after commitment '+slot)
}
// Instant cancellation includes a buffered command and frozen contact.
for(const key of ['j',' ','d']){
 beginFight(618)
 if(key==='d')held.d=true;else action(key)
 advance(.08);action('k');hitstop=.05;action('l')
 assert(hero.state==='parry'&&hero.t===0&&!queue&&!hero.inv,'instant L over '+key)
}
beginFight();begin('sweep');advance(contact(div)-.12);action('j');advance(.07);action('l');advance(.09)
assert(stats.parries===1&&hero.energy===100&&!stats.hits,'intercept during light')
for(let phase=1;phase<=3;phase++){
 beginFight();div.phase=phase
 const seen=new Set(),order=[]
 for(let i=0;i<patterns[phase-1].length*2;i++){
  const list=choose(div,260)
  for(const k of list){
   if(div.kind==='grab')assert(k==='jab','grab then jab')
   if(div.kind&&unblock(div))assert(moveset[k][7]==='parry','spaced unblockables')
   begin(k);order.push(k);seen.add(k)
   if(unblock(div))assert(recoveryTime(k)>=.86,'danger recovery')
  }
 }
 assert(order.slice(0,order.length/2).join()===order.slice(order.length/2).join(),'repeating sequence')
 assert(seen.has('guard')===(phase>=2)&&seen.has('quake')===(phase>=2)&&seen.has('howl')===(phase===3),'phase '+phase+' unlocks')
 begin('leap');assert(!choose(div,550),'walk after leap')
}
beginFight();div.seq=['jab'];begin('grab');advance(contact(div)-.05);action('l');advance(1)
assert(stats.parries===1&&div.kind==='jab','deflected grab continues')
beginFight()
assert(div.max-phaseGate(div)===1400,'first health segment')
const gate1=phaseGate(div)
div.phase=2
assert(gate1-phaseGate(div)===1400,'second health segment')
assert(phaseGate(div)===1400+combatSettings.phase3ExtraHP,'final health segment')
advance(2.25);assert(crimson===1&&night===0,'crimson')
div.phase=3;advance(2.25);assert(night===1,'ash valley')
div.hp=0;resolvePhase();advance(3.2);assert(!night&&!crimson,'return of daylight')
let priorTip=''
for(let i=0;i<36;i++){
 beginFight();harm(100,-1,'reflect')
 assert(mode==='death'&&tip&&tip!==priorTip,'fresh defeat advice');priorTip=tip
 for(const k of ['r','enter',' '])action(k)
 assert(mode==='death','cannot skip death')
 advance(3.5);assert(mode==='lost','loss')
 for(const k of ['r','enter',' '])action(k)
 assert(mode==='lost','restart locked')
 lostAt-=10001;action('r');assert(mode==='intro','retry')
}
// A confirmed hit stops combat on whole ticks. Paint and scenery keep
// advancing, but an explicit pause must freeze both clocks.
for(const [slot,ticks] of [[0,5],[3,10],[10,12]]){
 beginFight(289);expose('open',3);previewStrike(slot)
 for(let i=0;i<220&&!hitstop;i++)tick(1/120)
 assert(hero.hit&&hero.ink&&Math.round(hitstop*120)===ticks,'hold length '+slot)
 const stamp=tm,ink=weatherTime,pose=paintedPose(hero,true).key
 const fleck=particles[0],age=fleck.t
 action('escape');advance(.2)
 assert(weatherTime===ink&&tm===stamp&&fleck.t===age,'pause stops both clocks')
 action('escape');advance(ticks/120)
 assert(tm===stamp&&paintedPose(hero,true).key===pose,'pose held '+slot)
 assert(abs(weatherTime-ink-ticks/120)<1e-7&&fleck.t>age,'effects kept moving '+slot)
 assert(hitstop===0,'no extra hold tick '+slot)
 advance(1/120);assert(tm>stamp,'combat resumes '+slot)
}
beginFight(600);action('k');advance(.95)
assert(!hero.hit&&hitstop===0,'miss never freezes combat')
console.log(samples+' skeleton frames verified')
console.log(checks+' assertions passed')
