function take(p){
 const copy={...p,paintTime:weatherTime,seq:p.seq?.slice(),fall:p.fall?{...p.fall}:null}
 rigCache.set(copy,p===hero?heroRig(p):deevRig(p));frames.push({p:copy,t:tm,scene:mode,time:mt})
}
// Drive the same input buffer as a player. Keep the Div outside reach so
// the sheet displays the whole link without pauses, interruption or travel.
function captureRoute(keys){
 reset();action('enter');tm=weatherTime=0
 hero.x=511;div.x=1373;div.cool=30
 frames=[];let at=1
 action(keys[0])
 for(let n=0;n<608;n++){
  tick(1/rate)
  if(hero.state!=='attack')break
  take(hero)
  if(hero.ink&&at<keys.length)action(keys[at++])
 }
 if(frames.filter(f=>f.p.ink).length!==keys.length)throw Error('Broken preview chain '+keys)
}
function capture(v){
 reset();action('enter');tm=weatherTime=0
 const h=hero,d=div,id=v.id,isR=id.startsWith('rostam')
 actor=isR?h:d;held={};h.x=600;d.x=1396;d.cool=40
 const pose=()=>{h.pose=[...heroTarget(h,0),58].slice(0,15);d.pose=divTarget(d,0);updateSkeleton(h,d)}
 pose()
 let sec=typeof v.duration==='number'?v.duration:parseFloat(v.duration)
 const run=n=>{for(let i=0;i<Math.round(n*rate);i++){hitstop=slow=0;tick(1/rate)}}

 if(v.slot!=null){
  sec/=agility;previewStrike(v.slot)
 }else if(v.kind){
  h.x=605;d.x=916;h.inv=20;begin(v.kind);d.dur=v.wind
  sec=v.wind+v.delivery+recoveryTime(v.kind)
 }else if(v.evasion){
  sec/=agility;held.d=v.evasion!=='skid';held.w=v.evasion==='roll';action(' ')
 }else if(v.reaction!=null){
  expose('open',2)
  d.pose=divTarget(d,0);d.stagger=sec;d.reaction=v.reaction
 }else if(id.endsWith('_title_guard')){
  mode='title';pose()
 }else if(id.includes('knockdown')||id.includes('get_up')){
  if(!isR){state(d,'stun',3.18);d.t=1.3;d.pose=down.slice()}
  topple(actor,isR?-1:1)
  if(id.includes('get_up'))run(fallClips[+!isR][0].duration)
 }else switch(id){
  case 'rostam_walk_forward':case 'rostam_run_forward':case 'rostam_walk_backward':
   held.shift=id==='rostam_walk_forward'
   held.a=id==='rostam_walk_backward';held.d=!held.a
   run(.35);break
  case 'rostam_turn_and_stop':
   held.d=true;run(.48);held={};h.turn=1;break
  case 'rostam_parry_brace':action('l');break
  case 'rostam_parry_counter':
   action('l');run(.114);h.catchPose=h.pose.slice();state(h,'counter',sec);break
  case 'rostam_hit_light_recoil':case 'rostam_hit_heavy_recoil':
   h.reaction=+(id==='rostam_hit_heavy_recoil');state(h,'hurt',sec);break
  case 'rostam_defeat_collapse':mode='death';state(h,'dead',sec);break
  case 'rostam_grab_suspended':h.captureX=h.x;h.captureY=h.y;h.tether=sec;topple(h,-1,sec);break
  case 'rostam_finishing_slam':h.entry=h.pose.slice();h.x0=h.x;d.x0=d.x;mode='finish';break
  case 'rostam_phase_brace':h.phasePose=h.pose.slice();mode='transition';state(d,'roar',2.12);break
  case 'deev_pursuit_stride':state(d,'pursue');d.cool=0;d.walk=1;d.x=1204;break
  case 'deev_challenge_roar':state(d,'roar',sec);break
  case 'deev_guard_open':state(d,'open',sec);break
  case 'deev_posture_break_stunned':parryPosture(100);break
  case 'deev_defeat_fall':state(d,'dead',sec);mode='finish';h.entry=h.pose.slice();h.x0=h.x;d.x0=d.x;break
  case 'deev_grab_release':case 'deev_attack_recovery':
   if(id==='deev_attack_recovery')sec=casts.smash.recovery
   d.kind=id==='deev_grab_release'?'grab':'smash';d.gripped=d.kind==='grab'
   d.pose=casts[d.kind].contactPose.slice();state(d,'recover',sec);break
  case 'deev_recoil_impact':sec=.46;d.force=.92;d.bend=.63;d.recoil=1;break
  case 'deev_parried_wrist_bind':
   d.x=909;begin('sweep');run(contact(d)-.069);action('l')
   for(let i=0;i<25&&!(d.bind>0);i++)run(1/rate)
   break
 }
 frames=[]
 for(let n=0;n<Math.round(sec*rate);n++){
  // Keep the off-camera target at walking range for one complete gait cycle.
  if(id==='deev_pursuit_stride')h.x=d.x-457
  run(1/rate)
  take(actor)
 }
}
