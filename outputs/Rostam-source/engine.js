// Playback uses authored pose time. Defensive windows and AI use fight time.
const agility=1.3,dodgeCooldown=.793/agility
// Only the last health segment grows. Damage can carry through both gates.
const phaseHP=1400
const phaseGate=d=>d.phase===3?0:d.max-d.phase*phaseHP
let tension=0,crimson=0,night=0,previousTip='',lostAt=0
const lossAge=()=>(performance.now()-lostAt)/1000
const retryDelay=10
let weatherTime=0
let waves=[],strain=0,tip='',guide=false
let mode='title',mt=0,tm=0,elapsed=0,paused=false,muted=false,hitstop=0,slow=0,shake=0,flash=0,flashCol='',hero,div,particles=[],rings=[],trails=[],held={},queue=null,cam=800,zoom=1,attempts=0,stats,blood=0
const state=(p,a,dur=1)=>{p.state=a;p.t=0;p.dur=dur;p.hit=false;p.ink=false}
const ratio=p=>clamp(p.t/p.dur)
function reset(title=false){
 mode=title?'title':'intro';mt=0;elapsed=0;cam=800;paused=false
 tension=crimson=night=0;zoom=1;particles=[];rings=[];trails=[];queue=null;held={}
 hitstop=slow=shake=flash=blood=0
 stats={launches:0,falls:0,parries:0,hits:0,damage:0,breaks:0,interrupts:0,dodges:0,healed:0,moves:moves.map(()=>0)}
 clearPigment();waves=[];strain=0;tip='';guide=false;beat=musicTime=0
 function actor(x,hp,face,pose){return{x,y:724,face,hp,max:hp,trail:hp,state:'idle',t:0,dur:1,pose:pose.slice(),walk:0,gait:0,air:0,vx:0,lit:0}}
 hero={look:1,...actor(title?261:402,100,1,[...ready,58]),bloom:0,healStart:0,runSpeed:0,depthSpeed:0,turn:0,braking:0,tether:0,drag:0,energy:100,rest:0,last:'',inv:0,link:-1,chain:0,cd:0,parryCD:0}
 div={...actor(title?1331:1190,3*phaseHP+combatSettings.phase3ExtraHP,-1,guard),posture:0,rest:0,miss:0,blocks:0,last:'',phase:1,count:0,seq:[],cool:1.1,recoil:0,bend:0,force:0}
 if(title){hero.pose=[...heroTarget(hero,tm),58];div.pose=divTarget(div,tm)}
 if(!title){attempts++;sound('bell');state(div,'roar',1.87)}
}
function change(m){mode=m;mt=0;queue=null}
function action(key){
 if(mode==='title'&&(key==='h'||guide&&['enter','escape',' '].includes(key))){guide=!guide;return}
 if(key==='m'){muted=!muted;if(audio)master.gain.value=muted?0:.42;return}
 if(key==='f'){fullscreen();return}
 if(key==='escape'||key==='p'){
  if(['fight','intro','transition'].includes(mode)){paused=!paused;held={};queue=null;if(paused)sound('leather')}
  return
 }
 if(mode==='death'||mode==='lost'&&lossAge()<retryDelay)return
 if(key==='r'){reset();return}
 if(paused){if(key==='enter')paused=false;return}
 if(mode==='title'||mode==='lost'||mode==='won'){if(key==='enter'||key===' ')reset();return}
 if(mode==='intro'&&['enter',' ','j','k','l'].includes(key)){change('fight');state(div,'idle');div.cool=.7;return}
 if(mode==='fight'&&['j','k','l',' '].includes(key)){
  if(key==='l'&&tryParry())return
  const pursuit=hero.state==='attack'&&hero.style===9&&key==='k'
  const time=pursuit?.25:(key==='j'||key==='k')?.18:.216
  queue={key,time}
 }
}
function axes(){return [+(held.d||held.arrowright||false)-(held.a||held.arrowleft||false),+(held.s||held.arrowdown||false)-(held.w||held.arrowup||false)]}
function clampPos(p){
 const margin=(p===hero?83:154)+(p.fall?.down||0)*(p===hero?103:145)
 p.x=clamp(p.x,margin,1600-margin);p.y=clamp(p.y,673,772)
}
// Separation is suspended only during a crossing dodge or an airborne leap.
function collision(){
 const h=hero,d=div
 if(h.state==='dodge'||h.tether>0||d.air>22||mode!=='fight')return
 let gap=h.x-d.x,x=sign(gap)||d.face,space=d.state==='stun'?239+25*sin(pi*ratio(d)):239,m=max(0,space-abs(gap))
 if(m>0){h.x+=m*x;clampPos(h);d.x=h.x-x*space;clampPos(d);h.x=d.x+x*space}
}
// The pose rig, camera, collision tests and knockback all share floor-space
// coordinates. The momentum can run out against a wall before the body lands.
function trackDeev(h,d,dt){
 const next=sign(d.x-h.x)||h.face
 if(next!==h.face){
  h.face=next;h.turn=1
  if(h.state==='attack'){h.anchor=h.x;h.step=0}
 }
 h.look=decay(h.look??next,next,dt*16)
}
function topple(p,dir,delay=0){
 const large=p===div
 const [drop,rise]=fallClips[+large]
 p.fall={age:-delay,start:p.x,dir,distance:drop.distance,height:drop.height,
  landing:drop.landing,rest:drop.duration-drop.landing,length:drop.duration+rise.duration,landed:false}
 p.vx=0;p.walk=0
 if(large){
  p.launched=true;p.stagger=0;p.bind=0;p.force=p.bend=0
  stats.launches++;punch=.108;slow=.175;impact(13,.1)
 }else{
  state(p,'fallen',p.fall.length+delay)
  p.inv=p.dur+.085;stats.falls++
 }
}
function advanceFall(p,dt){
 const f=p.fall,big=p===div
 if(!f)return
 f.age+=dt
 if(f.age<0){f.start=p.x;return}
 const t=f.age,u=clamp(t/f.landing)
 const dying=big&&p.hp<=0
 const lift=f.landing+f.rest
 const rise=dying?0:ease(lift,f.length,t)
 const flight=1-(1-u)**1.53
 const hitAge=max(0,t-f.landing)
 const margin=big?299:186
 const end=clamp(f.start+f.dir*f.distance,margin,1600-margin)
 // Rebound away from the edge when there is no space for the full throw.
 const wall=clamp(1-abs(end-f.start)/f.distance)
 p.x=lerp(f.start,end,.935*flight+.065*ease(0,.172,hitAge))+f.dir*wall*47*sin(pi*u)
 p.air=(f.release||0)*(1-u)+f.height*4*u*(1-u)+(hitAge<.135?(big?11:8)*sin(pi*hitAge/.135):0)
 if(u===1&&!f.landed){
  f.landed=true;clampPos(p)
  let x=p.x+f.dir*(big?64:39)
  gust=big?1:.52;shake=max(shake,big?14:6)
  dust(x,p.y,big?32:16,f.dir);dust(x,p.y,big?21:9,-f.dir)
  sound(big?'smash':'tread');sound(big?'painDiv':'leather')
  if(big){rupture(x,p.y,.83);punch=.044}
 }
 // The shoulders touch down first. The legs and head settle afterwards.
 f.down=ease(0,1,u)*(1-rise)
 f.roll=(big?1:-1)*(1.54*ease(0,.98,u)-.126*sin(pi*clamp(hitAge/.19)))*(1-ease(lift,f.length-.08,t))
 if(dying&&u===1)f.roll=1.54
 f.knee=sin(pi*clamp((t-lift)/(f.length-lift)))
 f.kick=sin(pi*clamp((t-.08)/(f.landing+.13)))
 if(t>=f.length&&!dying){p.fall=null;p.air=0}
}
function auraStrength(d){
 if(d.hit||!['wind','strike'].includes(d.state)||moveset[d.kind][7]==='parry')return 0
 if(d.kind==='guard'&&d.state==='wind')return .65+.25*cos(12*d.t)
 const left=contact(d)
 return ease(.398,.239,left)*ease(-.012,.052,left)
}

function spend(cost,rest){
 const h=hero
 if(h.energy<cost){strain=.36;return false}
 h.energy-=cost;h.rest=rest;return true
}
// A press can land between fixed updates, even during hit-stop. A forced
// fall is not a player action. Buffer L through the end of a heavy or fall.
function tryParry(){
 const h=hero
 if(h.state==='fallen'||h.state==='attack'&&!isLight(h.style)||h.parryCD>0||!spend(7,.59))return false
 unlink(h);queue=null
 h.inv=h.drag=h.runSpeed=h.depthSpeed=0
 h.face=sign(div.x-h.x)||h.face;h.entry=h.pose.slice()
 state(h,'parry',clips.rostam_parry_brace.duration);h.parryCD=.59;sound('leather')
 return true
}
function player(dt){
 const pace=dt*agility
 const h=hero,d=div,[mx,my]=axes()
 let a=h.state,q=ratio(h)
 for(let k of ['inv','cd','parryCD','chain','rest'])h[k]-=dt
 strain-=dt
 if(h.rest<=0&&a!=='parry')h.energy=min(100,h.energy+dt*(a==='idle'?29:9))
 if(h.chain<=0)unlink(h)
 if(q>=1-1e-8&&a!=='idle'&&a!=='dead'){state(h,'idle');a=h.state}
 if(queue){
  queue.time-=dt
  const key=queue.key,defense=key==='l'||key===' '
  const can=key==='l'||a==='idle'||a==='counter'&&q>.51||a==='attack'&&q>=cancelPoint(h,key,defense)
  if(can){
   const facing=sign(d.x-h.x)||h.face
   if(key===' '&&h.cd<=0){
    if(spend(27,.55)){
     let dir=mx||-facing
     if(!mx&&(h.x<345&&dir<0||h.x>1255&&dir>0))dir=facing
     const incoming=d.state==='wind'||d.state==='strike'
     const lowDanger=incoming&&['quake','leap','smash'].includes(d.kind)||waves.length>0
     h.evasion=dir!==facing?'skid':lowDanger||my!==0||h.runSpeed*dir>262?'roll':'slide'
     h.entry=h.pose.slice();h.face=facing;h.evadeDir=dir;h.rollY=my
     h.inv=.262;h.cd=dodgeCooldown;unlink(h);state(h,'dodge',dodges[h.evasion].duration)
     sound('dash');dust(h.x,h.y,h.evasion==='skid'?7:11,-dir)
    }
    queue=null
   }else if(key==='l'){
    tryParry()
   }else if(!defense){
    const idx=queue.preview??nextStrike(h,key)
    const m=moves[idx]
    if(idx==null)strain=.36
    else if(spend(m[2],m[0]*.84/agility)){
     const prior=heroRig(h)
     h.entryHand=prior.arms[1].end
     h.entryFeet=prior.legs.map(l=>({x:prior.x+l.c.x,y:prior.y+l.c.y,angle:l.angle}))
     h.carry=a==='attack'&&links[h.link]?.[key]===idx
     // Preserve the outgoing painted plant when chaining before the
     // recovery completes. This carry never moves the collision root.
     h.paintCarry=h.carry&&h.clothFace===facing?{dx:h.fabricX-facing*h.x,lean:h.fabricLean}:null
     h.face=facing;h.style=idx;h.last=key
     h.link=idx;h.chain=m[0]/agility+(idx===9?.232:isLight(idx)?.332:.449)
     h.anchor=h.x;h.step=clamp((d.x-h.x)*h.face-239,0,m[3])
     // Only the second hammer can follow the actual knockdown from Gale.
     // Lock the landing spot once, so retreat or a whiff cannot pull him.
     h.chase=idx===10&&h.pursuit===d.fall&&d.fall?.dir===facing&&d.hp>0
     if(h.chase){
      const f=d.fall,spot=clamp(f.start+f.dir*f.distance,299,1301)
      h.step=clamp((spot-h.x)*facing-262,0,317)
      h.chase=h.step>66
     }
     h.entry=h.pose.slice();h.drag=0
     state(h,'attack',m[0]);h.clock=h.prevT=0;stats.moves[idx]++;sound('leather');h.settled=false;h.swung=false;h.cried=false
    }
    queue=null
   }
   a=h.state;q=ratio(h)
  }
  if(queue&&queue.time<=0)queue=null
 }
 if(a==='idle'){
  const rate=mx?(h.runSpeed*mx<0?29:12.5):31
  h.runSpeed=decay(h.runSpeed,mx*agility*(mx*h.face<0?(held.shift?reverse.slowSpeed:reverse.speed):held.shift?steady.speed:sprint.speed)*(my?.89:1),pace*rate)
  h.depthSpeed=decay(h.depthSpeed,my*agility*(held.shift?94:182),pace*(my?18:31))
  h.x+=h.runSpeed*dt;h.y+=h.depthSpeed*dt
 }else if(a==='dodge'){
  const prev=clamp(q-pace/h.dur)
  const flight=t=>h.evasion==='skid'?ease(0,.83,t)*.77+.23*ease(.13,1,t):
      h.evasion==='roll'?ease(.014,.894,t):ease(0,.788,t)*.83+ease(.14,.99,t)*.17
  h.x+=h.evadeDir*439*(flight(q)-flight(prev));h.y+=h.rollY*pace*201
  const rolling=h.evasion==='roll'
  const plant=rolling?.673:h.evasion==='skid'?.562:.741
  if(prev<plant&&q>=plant){dust(h.x+h.evadeDir*47,h.y,rolling?14:8,-h.evadeDir);sound(rolling?'tread':'step')}
  if(!rolling&&q>.15&&q<.84&&Math.floor(prev*21)!==Math.floor(q*21))
   dust(h.x+h.evadeDir*(h.evasion==='skid'?44:-40),h.y,2,-h.evadeDir)
 }else if(a==='attack'){
  const m=moves[h.style],heavy=!isLight(h.style),k=m[1],prev=h.prevT/h.dur
  // Small stance adjustment while gathering. The strike itself
  // travels through the joint chain with both feet locked.
  const travel=t=>h.chase?ease(0,.423,t):ease(.092,.347,t)
  h.x+=h.face*h.step*(travel(q)-travel(prev))
  if(h.chase)for(const plant of [.15,.28,.423])if(prev<plant&&q>=plant){
   sound('step');dust(h.x,h.y,6,-h.face)
  }
  h.y+=my*pace*42*(1-ease(0,.25,q)+ease(.83,1,q))
  if(!h.chase&&prev<.291&&q>=.291){dust(h.x+h.face*52,h.y,heavy?4:2,-h.face);sound('step')}
  if(prev<.944&&q>=.944){dust(h.x-h.face*53,h.y,heavy?6:3,h.face);sound('step')}
  if(!h.cried&&(k-q)*m[0]<(heavy?.359:.167)){h.cried=true;sound(heavy?'heave':'exert')}
  if(!h.swung&&(k-q)*m[0]<(heavy?.223:.135)){sound(heavy?'heavy':'swish');h.swung=true}
 }
 if(a!=='idle')h.runSpeed=h.depthSpeed=0
}
// Contact follows the same projected artwork as the renderer.
function tipAt(p){
 const body=heroRig(p),m=body.mace,s=scale(p)
 return {x:p.x+p.face*(body.x+m.tx)*s,y:p.y+(body.y+m.ty)*s-p.air,z:m.z,age:0}
}
function markAt(p,tip=tipAt(p)){
 return typeof pigmentTip==='function'?pigmentTip(p,tip):tip
}
function mace(){
 const h=hero,d=div
 if(h.state!=='attack'&&mode!=='finish')return
 const q=mode==='finish'?mt:ratio(h),m=moves[h.style||0],k=mode==='finish'?.83:m[1]
 if(q<k-.229||q>k+.178)return
 const tip=tipAt(h)
 if(mode==='fight'&&h.style===3&&!h.settled&&q>=.664){
  h.settled=true
  dust(markAt(h,tip).x,h.y,13,h.face);sound('tread')
  shake=max(shake,3.3);gust=max(gust,.36)
 }
 if(mode!=='fight'||!d.hp||h.hit||h.t*120+1e-6<strokes[h.style].inkTick||q>k+.112)return
 const heavy=!isLight(h.style)
 let gap=(d.x-h.x)*h.face,reach=(tip.x-h.x)*h.face,z=d.y-tip.y-d.air
 if(abs(tip.z)>.62||gap<=0||abs(d.y-h.y)>(heavy?76:61)||d.air>92||z<8||z>(d.fall&&d.fall.down>.7?184:382-max(0,d.pose[1])*.349)||gap>reach+111||gap<reach-105)return
 h.hit=true;h.contactTime=h.t
 // A target can enter late. Keep the registered impact drawing under the ink.
 const landed=markAt(h)
 damageDiv(m,heavy,landed)
}
// Quantize once, rounding to the nearest 120 Hz combat tick. Overlapping
// feedback (posture break, launch, finisher) takes the longest hold.
function impact(power,stop,color='#ffdc81'){
 shake=max(shake,power);hitstop=max(hitstop,clamp(Math.round(stop*120),4,12)/120);flash=max(flash,power*.011);flashCol=color
}
function parryPosture(n){
 const d=div
 if(d.state==='stun')return false
 d.posture=min(100,d.posture+n);d.rest=5.5
 if(d.posture<100)return false
 hero.energy=100;hero.rest=0;strain=0;d.launched=false;state(d,'stun',clips.deev_posture_break_stunned.duration);d.seq=[];d.miss=0;d.blocks=0;d.air=0;stats.breaks++
 sound('break');slow=.22;impact(10,.1)
 burst(d.x+d.face*90,d.y-174,26,'#ffcb51',-d.face);ornament(d.x,d.y-191,178);punch=.132

 return true
}
function expose(a,duration){
 const d=div
 d.seq=[];d.air=0;state(d,a,duration);d.miss=0;d.blocks=0
}
function damageDiv(m,heavy,tip){
 const d=div,h=hero,a=d.state
 let broken=a==='stun',open=broken||a==='open'||a==='rise'||a==='recover'&&!d.seq.length
 let brace=a==='wind'&&d.kind==='guard',interrupt=a==='wind'&&d.kind==='howl'
 let guarded=!open&&!interrupt&&a!=='strike'&&(d.face*h.face<0||brace)
 if(brace){
  burst(tip.x,tip.y,24,'#ef946b',-h.face);ornament(tip.x,tip.y,105)
  sound('block');harm(m[4],-h.face,'reflect')
  return
 }
 let unit=lightPower
 if(broken)unit*=5
 else if(guarded){
  unit=4;d.blocks++
 }else if(interrupt){
  expose('open',1.604);stats.interrupts++
 }else if(!open)unit=11
 else if(a==='recover'&&d.evaded)unit=16
 const n=m[4]*unit/lightPower
 if(!guarded||heavy)d.lit=.082
 d.recoil=guarded?.24:heavy?1:.52;d.recoilStart=d.recoil
 d.force=-h.face*d.face*d.recoil
 d.bend=strokes[h.style].bend*d.recoil
 // The contact slows time along the path. Never flip the head's
 // orientation or reverse its velocity in response to a collision.
 h.drag=guarded?.097:heavy?.065:.034
 h.resistance=guarded?.73:.44
 if(guarded)h.vx=-h.face*(heavy?76:42)
 if(open&&heavy){d.stagger=responses[h.style].duration;d.reaction=h.style}
 if(open)d.vx=h.face*strokes[h.style].push
 // A single resolved collision pays once, including a launch or lethal hit.
 if(broken&&h.hp<h.max&&combatSettings.staggerHeal>0){
  h.healStart=h.hp
  h.hp=min(h.max,h.hp+combatSettings.staggerHeal)
  stats.healed+=h.hp-h.healStart
  h.bloom=.61
 }
 stats.hits++
 const x=tip.x,y=tip.y
 if(!guarded)bleed(x,y,d.y,h.face,heavy?1:.56,strokes[h.style].bend<0?-1:1)
 if((broken||open)&&heavy){ornament(x,y,111);punch=.074;gust=.62}
 burst(x,y,heavy?24:10,guarded?'#ebe2bf':'#ffcd5c',h.face)
 slashMark(x,y,heavy?88:51,h.face)
 impact(heavy?8:3,heavy?(guarded?.059:broken?.1:.082):(guarded?.033:broken?.05:.041))
 sound(guarded?'block':heavy?'crush':'hit')
 if(h.style>=8)finisherMark(h.style,x,y,h.face,guarded)
 if(!guarded&&heavy){sound('painDiv');dust(d.x,d.y,9,h.face)}
 if(!guarded&&!heavy&&stats.hits%3===0)sound('snarl')
 if(heavy)slow=broken?.168:.082
 d.hp=max(0,d.hp-n)
 if(broken&&heavy&&!d.launched){
  topple(d,h.face)
  if(h.style===9)h.pursuit=d.fall
 }
 if(d.hp>phaseGate(d)||broken&&d.hp>0)return
 if(d.fall){
  d.pending=true;d.seq=[];waves=[]
  return
 }
 resolvePhase()
}
function resolvePhase(){
 const d=div,h=hero
 d.pending=false;d.launched=false
 waves=[];d.posture=0;d.miss=d.blocks=0;d.air=0;d.recoil=0;d.lit=0
 h.entry=h.phasePose=h.pose.slice();h.inv=1;d.walk=h.walk=0;h.vx=d.vx=0;unlink(h)
 if(!d.hp&&d.fall){
  change('victoryFall');state(d,'dead',1.7);state(h,'idle')
  sound('victory');return
 }
 if(!d.hp){
  change('finish');state(d,'dead',clips.deev_defeat_fall.duration);state(h,'idle');h.face=sign(d.x-h.x);d.face=-h.face
  hitstop=.1;slow=0;h.x0=h.x;d.x0=d.x;sound('bell');sound('victory');return
 }
 d.phase++;change('transition');state(d,'roar',2.12);state(h,'idle')
 h.energy=100;h.hp=min(100,h.hp+13);h.cd=h.parryCD=0;h.face=sign(d.x-h.x);d.face=-h.face
 d.seq=[];d.count=0;d.cool=.38;gust=.83;sound('bell')
}
function lossTip(kind){
 const specific={
  reflect:['Crossed wrists turn your own blow against you. Hold the mace.','Wait for the crossed arms to open, then dodge the crush.'],
  guard:['Dodge the thrust as the Div uncrosses his wrists.','Wait out the crossed guard. Your strike will rebound.'],
  grab:['Parry the reaching hand, then brace for a short jab.','A grab can be parried. Watch the white glow on his cuff.'],
  jab:['After a grab, expect a short jab. Save your next parry.','Watch for the cuff to flash before the jab lands.'],
  howl:['Strike as the Div draws breath to stop his healing roar.','Stay close enough to interrupt the healing roar with a light blow.'],
  delay:['Wait through the feint. Parry when the cuff turns white.','Listen for the sharp breath just before the delayed strike.'],
  sweep:['Parry as the sweeping arm comes forward.','The white glow on his cuff marks the end of the wind-up.']
 }
 const choices=specific[kind]||(['quake','wave'].includes(kind)?
  ['Dodge through the wave as it reaches your feet.','Watch the raised foot. Evade the stomp instead of parrying.']:
  ['Dodge as the fists descend. A crimson limb cannot be parried.','Move clear of the landing, then punish the recovery.'])
 if(hero.state==='attack'&&!isLight(hero.style))choices.push('Heavy blows commit you. Save them for a long opening.')
 if(hero.energy<27)choices.push('Keep 27 stamina in reserve for a dodge.')
 if(!specific[kind]&&!stats.parries)choices.push('Parry with L to refill stamina and break the Div’s posture.')
 if(!specific[kind]&&stats.breaks&&!stats.healed)choices.push('Strike while the Div is staggered to recover health.')
 const pool=choices.filter(t=>t!==previousTip)
 previousTip=pool[Math.floor(Math.random()*pool.length)]
 return previousTip
}
function harm(n,dir,kind){
 if(n>=hero.hp)tip=lossTip(kind)
 const h=hero,d=div
 h.hp=max(0,h.hp-n);stats.damage+=n;h.lit=.16;h.inv=.515
 h.vx=dir*(n>=17?797:509);h.face=sign(d.x-h.x)||h.face
 h.reaction=kind==='grab'?2:n>=16?1:0
 state(h,'hurt',(h.reaction?clips.rostam_hit_heavy_recoil:clips.rostam_hit_light_recoil).duration);unlink(h);queue=null
 if(h.hp&&['smash','quake','leap','grab'].includes(kind))topple(h,dir,kind==='grab'?clips.rostam_grab_suspended.duration:0)
 impact(n>=17?11:6,clamp(.019+n*.0035,.034,.1),'#df5730');blood=.46;burst(h.x,h.y-138,13,'#df8239',dir);sound('hurt')
 if(kind!=='howl'&&kind!=='wave')bleed(h.x,h.y-(kind==='quake'?79:139),h.y,dir,n>=17?.86:.57,1)
 if(h.hp===0){state(h,'dead',clips.rostam_defeat_collapse.duration);change('death');state(d,'roar',2.55);waves=[];slow=.39}
}
function hitPlayer(){
 const d=div,h=hero,m=moveset[d.kind],k=d.kind
 let gap=(h.x-d.x)*d.face,slam=['quake','smash','leap'].includes(k)
 const {x,y}=groundContact(d)
 if(slam){
  d.air=0;d.pose=divTarget(d,tm)
  dust(x,y,28,d.face);rupture(x,y,k==='quake'?1:.73);burst(x,y-5,17,'#ff9e48',d.face);shake=11;sound('smash')
  if(k==='quake')waves.push({x,y,r:0,hit:gap>=-67&&gap<m[4]&&abs(d.y-h.y)<=m[5]})
 }else if(k==='howl'){
  d.posture=max(0,d.posture-24);d.rest=0
  d.hp=min(d.max-(d.phase-1)*phaseHP,d.hp+222);d.trail=max(d.trail,d.hp)
  ring(d.x,d.y-182,535,'#ffe2a1',.44,.57);sound('roar')
 }else if(k==='grab'){sound('snarl')}
 else sound('claw')
 d.evaded=false
 if(gap>m[4]||gap<(k==='howl'?-531:slam?-67:-11)||abs(d.y-h.y)>m[5]||h.inv>0){
  if(k!=='howl'){d.miss++;d.evaded=true}
  if(h.state==='dodge'&&h.inv>0)stats.dodges++
  return
 }
 d.miss=0
 if(m[7]==='parry'&&h.state==='parry'&&h.t<=.205&&h.face===-d.face){
  let perfect=h.t<.078
  h.catchPose=h.pose.slice();state(h,'counter',clips.rostam_parry_counter.duration);h.inv=.25;h.parryCD=0;h.energy=100;h.rest=0;strain=0;stats.parries++
  impact(perfect?10:6,perfect?.092:.066,'#ffdc81');slow=perfect?.21:.073;sound('parry')
  // Use the current grip at contact, including late interceptions.
  const s=scale(h)/.223
  const clashX=h.x+h.face*127*s
  const clashY=h.y-248*s
  burst(clashX,clashY,perfect?40:24,'#ffd35e',h.face)
  ornament(clashX,clashY,perfect?153:87)
  d.pose=divTarget(d,tm)
  // Bring the attacking wrist into the intercept, then let it slide
  // up the painted shaft for the first part of the counter.
  const j=k==='jab'?6:4
  d.pose[j]=-(clashX-d.x)*d.face/scale(d)-d.pose[0]+32
  d.pose[j+1]=509-d.pose[1]+(clashY-d.y)/scale(d)
  d.hand=j
  // The deflected jab drawing places the knuckles 160 units ahead.
  d.bindShift=clamp(161-(d.x-clashX)*h.face/(scale(d)/.375),-72,68)
  d.bind=clips.deev_parried_wrist_bind.duration;d.clash=d.pose.slice();d.force=.74;h.vx=-h.face*139;d.vx=-d.face*91
  if(perfect)punch=.096
  if(!parryPosture(perfect?42:35)){
   if(!d.seq.length||(k!=='grab'&&(k!=='jab'||perfect)))expose('open',perfect?1.56:1.343)
   else d.recoil=1
  }
  return
 }
 if(k==='grab')d.gripped=true
 harm(m[6],d.face,k)
 if(k==='grab'&&h.hp>0){h.tether=clips.rostam_grab_suspended.duration;h.vx=0;h.captureX=h.x;h.captureY=h.y}
}
function waveStep(dt){
 for(const w of waves){
  const before=w.r;w.r+=dt*785
  let dist=abs(hero.x-w.x)
  if(!w.hit&&dist<=w.r+21&&dist>=before-59){
   w.hit=true
   if(hero.inv<=0)harm(14,sign(hero.x-w.x)||div.face,'wave')
   else if(hero.state==='dodge')stats.dodges++
  }
 }
 waves=waves.filter(w=>w.r<1240)
}
function unblock(d){return moveset[d.kind]?.[7]!=='parry'}
function contact(d){
 const m=moveset[d.kind],t=m[1]*m[2]
 return d.state==='wind'?d.dur-d.t+t:t-d.t
}

// Wind-up and delivery each finish on their own simulation tick. Count
// them separately so chained attacks get the same 500 ms lead as feints.
const dollyLead=.5,dollyReturn=.1
function advanceDolly(d,realDt){
 if(mode==='fight'&&!d.hit&&(d.state==='wind'||d.state==='strike')){
  const ticks=t=>Math.ceil(max(0,t)*120-1e-8)
  const left=d.state==='wind'
   ?ticks(d.dur-d.t)+ticks(moveset[d.kind][1]*moveset[d.kind][2])
   :ticks(contact(d))
  d.dolly=clamp(1-left/(120*dollyLead))
 }else{
  // Release immediately on impact or interruption, even through hit stop.
  d.dolly=max(0,(d.dolly||0)-realDt/dollyReturn)
  if(d.dolly<1e-8)d.dolly=0
 }
}

function begin(kind,chain=false){
 const d=div,h=hero,m=moveset[kind]
 d.kind=kind;d.intake=false;d.face=sign(h.x-d.x)||d.face
 const fast=kind==='howl'||kind==='guard'?1:(1-(d.phase-1)*.061)*(chain?.886:1)
 const dur=m[0]*fast
 state(d,'wind',dur);d.bind=0;d.evaded=false;d.gripped=false
 d.startX=d.x;d.startY=d.y;d.goal=clamp(h.x-d.face*244,155,1445);d.goalY=h.y
 if(kind==='quake')sound('stompRoar')
 else if(unblock(d)&&kind!=='howl')sound('growl')
 else if(kind==='delay'||kind==='sweep')sound('drag')
 else if(kind==='jab'||kind==='grab')sound('huff')
 if(kind==='guard')sound('block')
 if(kind==='howl')sound('inhale')
}
// A leap closes distance without consuming the next combination. After a
// dangerous attack the Div must walk in, and lead with a deflectable blow.
const patterns=[
 [['sweep'],['jab'],['grab','jab'],['delay'],['smash'],['jab','sweep']],
 [['jab'],['quake'],['sweep'],['guard'],['grab','jab'],['delay','jab'],['sweep','smash']],
 [['jab'],['howl'],['grab','jab','delay'],['guard'],['jab','sweep','quake'],['grab','jab'],['sweep','delay','smash']]
]
function choose(d,gap){
 const dangerous=d.kind&&unblock(d)
 if(!dangerous&&gap>(d.phase===1?478:396))return ['leap']
 if(gap>322||abs(hero.y-d.y)>46)return null
 const list=patterns[d.phase-1],next=list[d.count%list.length]
 if(dangerous&&moveset[next[0]][7]!=='parry')return ['jab']
 d.count++
 return next.slice()
}
// Read the same wind-up clock as the strike resolver. The delayed
// feint stays silent until the final commitment, even in chained blows.
function cuffLight(d){
 if(!d.intake||d.hit||!['wind','strike'].includes(d.state))return 0
 const t=breathLead[d.kind]-contact(d)
 return ease(0,.048,t)*(1-ease(.083,.197,t))
}
function groundContact(d){
 const reach=d.kind==='quake'?418:-(slam[0]+(slam[4]+slam[6])*.5)
 return {x:d.x+d.face*reach*scale(d),y:d.y}
}
const recoveryTime=k=>moveset[k][7]==='parry'?moveset[k][3]:max(.86,moveset[k][3])
function boss(dt){
 const d=div,h=hero,q=ratio(d),gap=abs(h.x-d.x),a=d.state
 if(d.pending){
  if(!d.fall||(!d.hp&&d.fall.age>.87))resolvePhase()
  return
 }
 if(a==='rise'){if(!d.fall){state(d,'idle');d.cool=.32}return}
 if(a==='wind'&&!d.intake&&contact(d)<=breathLead[d.kind]){
  d.intake=true;sound('catchBreath')
 }
 d.rest-=dt
 if(a!=='stun'&&d.rest<=0)d.posture=max(0,d.posture-dt*2.2)
 d.walk=decay(d.walk,a==='pursue'?1:0,dt*16)

 if(a==='idle'||a==='pursue'){
  d.cool-=dt;d.face=sign(h.x-d.x)||d.face
  if(d.cool>0)return
  let next=choose(d,gap)
  if(!next){
   d.state='pursue';d.gait+=dt*8.3
   d.x+=dt*d.face*(gap>269?244:0);d.y+=clamp(h.y-d.y,-dt*142,dt*142);return
  }
  d.seq=next;begin(d.seq.shift())
 }else if(a==='wind'){
  if(q<.48){
   d.face=sign(h.x-d.x)||d.face;d.goal=clamp(h.x-d.face*244,155,1445);d.goalY=h.y
   d.y+=clamp(h.y-d.y,-dt*81,dt*81)
  }
  if(q>=1){
   d.startX=d.x;d.startY=d.y;state(d,'strike',moveset[d.kind][1])
   if(d.kind==='leap'){sound('tread');dust(d.x,d.y,21,-d.face)}
   else if(d.kind==='quake')sound('tread')
   else if(!d.intake&&d.kind!=='howl')sound(d.kind==='grab'?'growl':'snarl')
  }
 }else if(a==='strike'){
  if(d.kind==='leap'){
   d.air=sin(pi*clamp(q/.912))*161;d.x=lerp(d.startX,d.goal,ease(0,.84,q));d.y=lerp(d.startY,d.goalY,q)
  }else if(d.kind!=='howl'&&!d.hit)d.x+=d.face*dt*(d.kind==='grab'?421:d.kind==='quake'?92:239)
  if(!d.hit&&q>=moveset[d.kind][2]){d.hit=true;hitPlayer()}
  if(q>=1&&d.state==='strike'){
   d.air=0;state(d,'recover',d.gripped?clips.deev_grab_release.duration:d.seq.length&&!unblock(d)?.182:recoveryTime(d.kind))
  }
 }else if(q>=1){
  if(a==='stun'){
   d.posture=0
   if(d.hp<=phaseGate(d)){
    if(d.fall){state(d,'rise',1);d.pending=true}else resolvePhase()
    return
   }
   if(d.fall){state(d,'rise',1);return}
  }
  if(h.state==='fallen'&&h.dur-h.t>.235)return
  if(d.seq.length)begin(d.seq.shift(),true)
  else{state(d,'idle');d.cool=[.325,.219,.116][d.phase-1]}
 }
}
// Retain one authored sample per tick around the painted impact so
// the free wrist never skips across the shaft on the first rebound.
function advanceStrike(h,dt){
 h.prevT=h.t;h.clock+=dt
 const ink=strokes[h.style].inkTick,frame=Math.round(ink/agility)
 const t=h.clock*120,end=h.dur*120
 const time=t<frame-4?t*(ink-4)/(frame-4):
  t<=frame+4?ink+(t-frame):
  lerp(ink+4,end,(t-frame-4)/(end/agility-frame-4))
 h.t=time/120
}
function tick(dt){
 if(paused)return
 if(mode==='fight')elapsed+=dt
 // Keep air, dust, ink and lighting on the display clock. Combat alone
 // observes the short stop and the slower rebound that can follow it.
 const realDt=dt
 weatherTime+=dt
 if(hitstop>0){
  advanceDolly(div,realDt)
  hitstop=hitstop<=dt+1e-8?0:hitstop-dt
  tickEffects(realDt)
  return
 }
 slow-=dt;if(slow>0)dt*=.44
 mt+=dt;tm+=dt
 // Follow the furthest health threshold reached, smoothing even a fivefold hit.
 const progress=clamp((div.max-div.hp)/(2*phaseHP))
 const target=div.hp?max(tension,smooth(progress)):0
 tension=decay(tension,target,dt*1.45)
 crimson=clamp(crimson+dt*(div.hp&&div.phase>=2?1/2:-1/2.5))
 night=clamp(night+dt*(div.hp&&div.phase===3?1/2.1:-1/2.5))
 let d=div,h=hero
 for(let p of [d,h]){
  if(p===h&&p.state==='attack')advanceStrike(h,dt)
  else p.t+=p===h&&p.state==='dodge'?dt*agility:dt
  p.lit-=dt;p.trail=max(p.hp,p.trail-dt*p.max*.26)
  p.x+=p.vx*dt;p.vx*=exp(-dt*9.7)
 }
 h.bloom=max(0,h.bloom-dt)
 d.recoil*=exp(-dt*10);d.force*=exp(-dt*8);d.bend*=exp(-dt*8)
 if(h.state==='attack'&&h.drag>0){
  // Settle the shoulders without retiming the clip.
  h.drag=max(0,h.drag-dt)
 }
 d.bind=(d.bind||0)-dt
 advanceDolly(d,realDt)
 if(mode==='fight'){
  player(dt);waveStep(dt);if(mode==='fight')boss(dt)
 }else if(mode==='intro'||mode==='transition'){
  if(mt-dt<.68&&mt>=.68){sound('roar');shake=10;ring(d.x,d.y-226,277,'#ffe3a9',.81,1)}
  if(mode==='transition'){
   h.air=sin(pi*clamp(mt/.58))*39
   if(mt>.58&&mt-dt<=.58)dust(h.x,h.y,12,-h.face)
   h.x=decay(h.x,800-h.face*370,dt*3);d.x=decay(d.x,800+h.face*370,dt*3)

   h.y=decay(h.y,724,dt*4);d.y=decay(d.y,724,dt*4)
  }
  if(mt>d.dur){change('fight');state(d,'idle');h.inv=.2}
 }else if(mode==='finish'){
  let center=clamp((h.x0+d.x0)/2,486,1114)
  h.x=lerp(h.x0,center-h.face*154,ease(0,.55,mt));d.x=lerp(d.x0,center+h.face*154,ease(0,.55,mt))
  h.y=decay(h.y,713,dt*5);d.y=decay(d.y,713,dt*5)
  if(mt-dt<.56&&mt>=.56){sound('heavy');sound('heave')}
  if(mt-dt<.853&&mt>=.853){
   const point=markAt(h)
   bleed(point.x,point.y,d.y,h.face,1.56,1);ornament(point.x,point.y,221);gust=1
   impact(16,.1);flash=.46;burst(point.x,point.y,46,'#ffd76c',h.face)
   slashMark(point.x,point.y,158,h.face);sound('crush');sound('roar')
  }
  if(mt-dt<.962&&mt>=.962){dust(markAt(h).x,h.y,28,h.face);sound('tread')}
  if(mt-dt<2.02&&mt>=2.02){shake=13;dust(d.x,d.y,47,h.face);sound('smash')}
  if(mt>3.69){change('won');sound('bell')}
 }else if(mode==='victoryFall'&&mt>1.36){change('won');sound('bell')}
 else if(mode==='death'&&mt>2.4){change('lost');lostAt=performance.now();sound('low')}
 if(mode!=='fight')for(let p of [h,d])p.walk*=exp(-dt*13)
 if(h.tether>0){
  h.tether-=dt
  const u=ease(clips.rostam_grab_suspended.duration,0,h.tether)
  h.x=lerp(h.captureX,d.x+d.face*177,u);h.y=lerp(h.captureY,d.y,u)
  h.air=160*u
  if(h.tether<=0){sound('dash');if(h.fall){h.fall.start=h.x;h.fall.release=160}}
 }else if(h.state==='hurt'&&h.air>0){
  h.air=max(0,h.air-738*dt)
  if(!h.air){dust(h.x,h.y,17,d.face);sound('tread');shake=5}
 }
 advanceFall(h,dt);advanceFall(d,dt)
 clampPos(h);clampPos(d);collision();trackDeev(h,d,dt)
 updateStride(h,dt)
 let hp=heroTarget(h,tm),dp=divTarget(d,tm)
 // Cloth and crest lag the change of the painted body's angle.
 const turnRate=atan2(sin(hp[9]-h.pose[9]),cos(hp[9]-h.pose[9]))
 h.flutter=decay(h.flutter||0,clamp((hp[2]-h.pose[2])*2.3-(turnRate||0)*1.13,-.64,.64),dt*14)
 while(hp.length<14)hp.push(0)
 if(hp.length===14)hp.push(58+sin(hp[8])*118)
 if(h.state==='attack'&&h.drag>0){
  hp[1]+=19*h.drag/.097
  hp[2]+=.045*h.drag/.097
 }
 h.pose=h.pose.map((v,i)=>{
  let delta=hp[i]-v
  if(i===8||i===9||i===13)delta=atan2(sin(delta),cos(delta))
  const goal=v+delta*(1-exp(-dt*(h.state==='attack'?64*(h.t-h.prevT)/dt:mode==='finish'?64:h.state==='dodge'?32*agility:32)))
  return i===8||i===9||i===13?atan2(sin(goal),cos(goal)):goal
 })
 if(h.state==='attack'){
  // At fractional slow-motion steps cross the drawing boundary only once.
  // Use the same grip and head for the hitbox, paint and particle origin.
  const offset=h.t*120+1e-6-strokes[h.style].inkTick
  h.ink=offset>=0&&offset<(h.t-h.prevT)*120
  if(h.ink)h.pose=contactPoses[h.style].slice()
  h.pose[10]=+!isLight(h.style)
 }
 if(d.bind>0&&d.clash)dp=clips.deev_parried_wrist_bind.pose(dp,d)
 if(h.tether>0&&d.gripped){
  let handX=(d.x-h.x)*d.face/scale(d)-dp[0],handY=509-dp[1]+(h.y-h.air-152-d.y)/scale(d)
  dp[4]=handX+42;dp[5]=handY+27;dp[6]=handX-18;dp[7]=handY-20
 }
 if(d.stagger>0){
  const hit=responses[d.reaction]
  hit.pose(dp,1-d.stagger/hit.duration)
  d.stagger-=dt
 }
 clips.deev_recoil_impact.pose(dp,d)
 d.pose=d.pose.map((v,i)=>decay(v,dp[i],dt*(d.state==='strike'?79:29)))
 updateSkeleton(h,d)
 if(mode==='fight'||mode==='finish')mace()
 if(typeof advancePainting==='function'){
  advancePainting(h,true,dt)
  advancePainting(d,false,dt)
 }
 tickEffects(realDt)
}
