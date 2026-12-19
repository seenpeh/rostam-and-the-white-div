// Resolve authored motions once. No asset lookup or file access during play.
const by=key=>Object.fromEntries(Object.values(clips).filter(v=>v[key]!=null).map(v=>[v[key],v]))
const strokes=Object.values(by('slot')),responses=by('reaction'),casts=by('kind'),dodges=by('evasion')
// Slot numbers are stable asset IDs. Links refer to the last *executed*
// strike. No input history is consumed by an early or unaffordable press.
const links={
 0:{j:1,k:8,at:.705},1:{j:2,k:9,at:.736},2:{j:7,at:.754},
 7:{j:0,at:.813},9:{k:10,at:.747}
}
function isLight(slot){return !!strokes[slot]?.balance}
const heavySlots=[3,4,5,6]
function linkedStrike(h,key){
 return links[h.link]?.[key]??(key==='j'?0:null)
}
// The HUD queries the minimum cost without sampling the next swing.
// Choose only at commitment, after the input buffer and link checks.
function nextStrike(h,key){
 const fixed=linkedStrike(h,key)
 if(fixed!=null)return fixed
 const pool=heavySlots.filter(i=>moves[i][2]<=h.energy)
 return pool.length?pool[Math.floor(Math.random()*pool.length)]:null
}
function unlink(h){h.pursuit=null;h.chain=0;h.link=-1;h.last=''}
function cancelPoint(h,key,defense){
 const slot=h.style
 if(!defense&&links[slot]?.[key]!=null)return links[slot].at
 // A missed finisher leaves an increasingly long recovery.
 if(slot>=8)return (defense?.85:.875)+(slot-8)*.047
 return defense?.84:.872
}
// The clip browser and tests may play an isolated branch using the very
// same input path as the fight. Starting a fight always clears the route.
function previewStrike(slot){
 const from={1:0,2:1,7:2,8:0,9:1,10:9}
 hero.link=from[slot]??-1;hero.chain=1
 action(isLight(slot)?'j':'k')
 if(queue&&heavySlots.includes(slot))queue.preview=slot
}
const attacks=strokes.map((clip,i)=>clip.keys.map((row,k)=>{
 const key=row.slice()
 key[11]=+!isLight(i)
 if(isLight(i))[key[7],key[8]]=curve(clip.balance,key[0])
 key[15]=clip.depth[k]
 return key
}))
const moves=strokes.map(({duration,contact,cost,step,power},i)=>[duration,contact,cost,step,lightPower*(power??(isLight(i)?1:3))])
const minimumHeavyCost=min(...heavySlots.map(i=>moves[i][2]))
const moveset=Object.fromEntries(Object.entries(casts).map(([k,m])=>[k,[m.wind,m.delivery,m.hit,m.recovery,m.reach,m.depth,m.damage,m.response]]))
const breathLead=Object.fromEntries(Object.values(casts).filter(m=>m.lead).map(m=>[m.kind,m.lead]))
const reverse=clips.rostam_walk_backward,steady=clips.rostam_walk_forward,sprint=clips.rostam_run_forward
const fallClips=[[clips.rostam_knockdown_backward,clips.rostam_get_up_from_back],[clips.deev_knockdown_finisher,clips.deev_get_up_from_back]]
function fallTarget(p,restPose){
 const [fall,rise]=fallClips[+(p===div)],t=p.fall.age
 return t<=fall.duration||!p.hp?fall.pose(clamp(t/fall.duration)):rise.pose(clamp((t-fall.duration)/rise.duration),restPose)
}
// Hermite interpolation with a monotonic tangent limiter. Weight passes
// through intermediate keys at speed, and eases only at an actual reversal.
function sampleStroke(keys,t){
 let j=1
 while(j<keys.length-1&&keys[j][0]<t)j++
 const a=keys[j-1],b=keys[j],lo=keys[j-2],hi=keys[j+1],d=b[0]-a[0]
 const u=clamp((t-a[0])/d),f=u*u*(3-2*u)
 const slope=(l,r)=>l*r<=0?0:2*l*r/(l+r)
 let out=[]
 for(let i=1;i<a.length;i++){
  const v=(b[i]-a[i])/d,m=lo?slope((a[i]-lo[i])/(a[0]-lo[0]),v):0,n=hi?slope(v,(hi[i]-b[i])/(hi[0]-b[0])):0
  out.push(a[i]+(b[i]-a[i])*f+d*u*(1-u)*((1-u)*m-u*n))
 }
 if(out[8]<-pi)out[8]+=tau
 if(out[9]<-pi)out[9]+=tau
 if(out[13]<-pi)out[13]+=tau
 return out
}
// Canonical registration for an individually inked contact drawing.
const contactPoses=strokes.map(({inkTick,duration},i)=>{
 let out=sampleStroke(attacks[i],0)
 for(let n=1;n<=inkTick;n++){
  const key=sampleStroke(attacks[i],n/(duration*120))
  out=out.map((v,k)=>{
   const d=key[k]-v,angular=k===8||k===9||k===13
   const q=v+(angular?atan2(sin(d),cos(d)):d)*(1-exp(-64/120))
   return angular?atan2(sin(q),cos(q)):q
  })
 }
 return out
})
// Keep the previous recovery on screen until the new stance takes
// its load. Wrapped yaw channels always take the short route.
function carriedPose(p,target,q,end){
 if(!p.entry||q>=end)return target
 const f=ease(0,end,q)
 return target.map((v,i)=>{
  const origin=p.entry[i],u=v-origin
  return origin+(i===8||i===9||i===13?atan2(sin(u),cos(u)):u)*f
 })
}
// Feet are stored in stage coordinates. Only the airborne boot moves.
// Measure the actual displacement after the world bounds and separation
// have been applied, including when Rostam runs up against the Div.
function boots(h){
 return [1,-1].map((side,i)=>({x:h.x+h.face*side*55,y:h.y,z:0,angle:0}))
}
function updateStride(h,dt){
 const moving=mode==='fight'&&h.state==='idle'
 if(!h.feet||!moving||!h.tracking){
  if(!h.feet||!h.tracking)h.feet=boots(h)
  h.lastX=h.x;h.lastY=h.y;h.groundFace=h.face
  h.backing=false;h.retreat=0;h.tracking=moving;h.stepPhase=0;h.swing=1;h.started=false;h.firstSupport=false;h.pace=0
  if(!moving){h.settle=null;h.walk=decay(h.walk,0,dt*21);h.turn=h.braking=0;return}
 }
 const dx=h.x-h.lastX,dy=h.y-h.lastY
 h.lastX=h.x;h.lastY=h.y
 if(h.groundFace!==h.face){
  h.feet.reverse();h.groundFace=h.face;h.started=false;h.stepPhase=0
  h.turn=1;h.settle=null;h.swing=h.feet[0].x*h.face<h.feet[1].x*h.face?0:1
 }
 h.turn=decay(h.turn,0,dt*12)
 const ds=hypot(dx,dy*1.98),speed=ds/dt
 const going=speed>21&&ds<9
 const backing=going&&dx*h.face<-.03
 h.retreat=decay(h.retreat,backing?1:0,dt*16)
 if(going&&h.backing!==backing){
  h.backing=backing
  if(!h.started)h.swing=backing?0:1
  h.started=false;h.stepPhase=0
 }
 h.braking=decay(h.braking,!going?h.walk:0,dt*24)
 h.pace=decay(h.pace,ease(170,410,speed),dt*17)
 h.walk=decay(h.walk,going?1:0,dt*(going?21:14))
 if(going){
  if(!h.started){
   h.started=true
   const i=h.swing,b=h.feet[i]
   h.launch={x:b.x,y:b.y,z:b.z,angle:b.angle}
   const linear=abs(dx)/ds
   h.stepLength=lerp(63,backing?(held.shift?reverse.slowStep:reverse.step):held.shift?steady.step:sprint.step,linear)
   h.heading=dx*h.face/ds;h.depth=dy/ds
  }
  h.stepPhase=min(1,h.stepPhase+ds/h.stepLength)
  const q=h.stepPhase,f=h.feet[h.swing],support=h.feet[1-h.swing]
  const t=clamp(q/.925),u=smooth(t)
  // Roll onto the toe as the trailing leg unloads. A retreat plants the
  // ball first, then lowers the heel before the opposite foot lifts.
  const drive=backing?-.16:.20+.19*h.pace
  const contact=backing?.27:-.18
  support.angle=contact*(1-ease(0,.25,q))+drive*ease(.57,1,q)
  if(!h.firstSupport){support.angle*=ease(.05,.35,q)}
  h.toeOff=drive
  const signFoot=h.swing?-1:1
  const endX=h.x+h.face*(h.heading*(.5+1-q)*h.stepLength+signFoot*43*(1-abs(h.heading)))
  const endY=h.y+h.depth*(1.38-q)*h.stepLength
  if(q<.926||f.z>0){
   f.x=lerp(h.launch.x,endX,u);f.y=lerp(h.launch.y,endY,u)
   const lift=sin(pi*t)**1.46*(1+.24*sin(t*tau))
   f.z=h.launch.z*(1-u)+lift*(backing?15:15+21*h.pace)
   f.angle=lerp(h.launch.angle,contact,u)+sin(pi*t)*(backing?-.28:.33+.47*h.pace)*(1-t)
  }
  h.gait=(h.swing?0:pi)+pi*q
  if(q>=1){
   f.angle=contact;f.z=0;h.firstSupport=true;h.swing=1-h.swing;h.stepPhase=0;h.started=false
   sound('step');dust(f.x,f.y,h.pace>.62?4:2,backing?h.face:-h.face)
  }
 }else{
  // Set down a raised foot, then gather the other if needed.
  if(h.started||!h.settle){
   h.started=false;h.stepPhase=0
   h.settle={time:0,start:h.feet.map(f=>({...f})),first:h.swing}
  }
  let a=h.settle;a.time+=dt
  for(let i=0;i<2;i++){
   const b=a.start[i],f=h.feet[i],other=i!==a.first
   let u=ease(other?.079:0,other?.218:.108,a.time)
   const X=h.x+h.face*(i?-55:55)
   f.x=lerp(b.x,X,u);f.y=lerp(b.y,h.y,u)
   f.z=b.z*(1-u)+min(18,hypot(b.x-X,b.y-h.y)*.29)*sin(pi*u)
   f.angle=b.angle*(1-u)
  }
  if(a.time>.22){h.swing=1;h.firstSupport=false}
 }
 if(going)h.settle=null
}

function travelPose(p,A){
 const g=p.gait,stride=cos(g),weight=cos(2*g+.37)
 const walk=steady.pose(g,stride,weight),run=sprint.pose(g,stride,weight),back=reverse.pose(g,stride,weight)
 const out=A.map((v,j)=>lerp(v,lerp(lerp(walk[j],run[j],p.pace||0),back[j],p.retreat||0),p.walk))
 return clips.rostam_turn_and_stop.pose(out,p.turn||0,p.braking||0)
}
function heroTarget(p,t){
 const q=ratio(p),A=clips.rostam_idle_guard.pose(t)
 if(p.state==='attack')return carriedPose(p,sampleStroke(attacks[p.style],q),q,p.carry?.256:isLight(p.style)?.232:.176)
 if(p.state==='parry')return carriedPose(p,clips.rostam_parry_brace.pose(q,A),q,.2)
 if(p.state==='counter')return clips.rostam_parry_counter.pose(q,A,p)
 if(p.tether>0)return clips.rostam_grab_suspended.pose()
 if(p.fall?.age>=0)return fallTarget(p,A)
 if(p.state==='hurt')return (p.reaction?clips.rostam_hit_heavy_recoil:clips.rostam_hit_light_recoil).pose(q)
 if(p.state==='dodge')return carriedPose(p,sampleStroke(dodges[p.evasion].keys,q),q,.149)
 if(p.state==='dead')return clips.rostam_defeat_collapse.pose(q,A)
 if(mode==='transition'&&mt<clips.rostam_phase_brace.duration)return clips.rostam_phase_brace.pose(mt/clips.rostam_phase_brace.duration,A,p)
 if(mode==='finish')return clips.rostam_finishing_slam.pose(p,mt)
 if(mode==='title')return clips.rostam_title_guard.pose(t)
 return travelPose(p,A)
}
function divTarget(d,t){
 const a=d.state,q=ratio(d),z=sin(t*2.47),A=clips.deev_idle_guard.pose(t,z)
 if(mode==='title')return clips.deev_title_guard.pose(z)
 if(d.fall)return fallTarget(d,a==='stun'&&q<.84?down:A)
 if(a==='dead')return clips.deev_defeat_fall.pose(q,A)
 if(a==='roar')return clips.deev_challenge_roar.pose(q,A,z,t)
 if(a==='stun')return clips.deev_posture_break_stunned.pose(q,A)
 if(a==='open')return clips.deev_guard_open.pose(q,A)
 const attack=casts[d.kind]
 if(a==='wind')return attack.prepare(q,A)
 if(a==='strike')return attack.strike(q,A)
 if(a==='recover'){
  if(d.gripped)return clips.deev_grab_release.pose(q,A,attack.contactPose)
  return clips.deev_attack_recovery.pose(q,A,attack.contactPose,unblock(d))
 }
 const walk=clips.deev_pursuit_stride.pose(d.gait)
 return A.map((v,j)=>lerp(v,walk[j],d.walk))
}
