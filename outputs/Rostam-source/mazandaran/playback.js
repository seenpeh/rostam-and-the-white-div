// Full-figure exposure sheets. Coordinates are stage pixels at the middle
// depth. Every change of silhouette is a drawing, never a limb transform.
function celKey(id,t,after=false){
 const strip=exposureC[id][+after]
 for(const [until,name] of strip)if(t<until)return name
 return strip[strip.length-1][1]
}
function exposurePose(id,t,after=false,dx=0,dy=0){
 const key=celKey(id,clamp(t),after)
 return {id,key,cell:paintingsC[key],dx,dy}
}
function strikeDrawing(p,finish=false,time=mt){
 const clip=finish?clips.rostam_finishing_slam:strokes[p.style]
 const hit=finish?.853:clip.inkTick/120
 const age=finish?time:p.hit&&p.t-p.contactTime<.024?hit:p.t
 const after=age+1e-8>=hit
 const u=after?(age-hit)/(clip.duration-hit):age/hit
 // Match the silhouette's plant to the forward step. Do not change the
 // simulation root or acquire a target during the swing.
 const reach=finish?90:[49,-17,85,66,98,81,24,61,101,69,42][p.style]
 const offset=after?1-ease(.17,.96,u):ease(.54,1,u)
 const leap=!finish&&p.style===10?-52*ease(.29,.81,u)*(1-ease(.81,1,u)):0
 return exposurePose(clip.id,u,after,reach*offset,after?0:leap)
}
function divStrikeDrawing(d){
 const clip=casts[d.kind],hit=clip.delivery*clip.hit
 const wind=d.state==='wind',release=d.state==='recover'
 const after=release||!wind&&d.hit
 // The final part of the anticipation plays during delivery, including
 // phase acceleration. End the high hold before the fists descend.
 const travel=({smash:.30,leap:.54,quake:.20,guard:.13,grab:.17})[d.kind]??.21
 const exit=clip.delivery-hit
 const recover=release?(d.t+exit)/(d.dur+exit):(d.t-hit)/(recoveryTime(d.kind)+exit)
 const t=after?recover:wind?ratio(d)*(1-travel):1-travel+travel*clamp(d.t/hit)
 const lunge=({jab:39,delay:37,grab:15,guard:37,smash:23,leap:24,sweep:10})[d.kind]||0
 return exposurePose(clip.id,t,after,-lunge*(after?1-ease(.11,.64,t):ease(.65,1,t)))
}
function paintedPose(p,isR,scene=mode,time=mt,clock=tm){
 const q=ratio(p),a=p.state
 if(scene==='title')return exposurePose(isR?'rostam_title_guard':'deev_title_guard',(clock/(isR?2.205:2.544))%1)
 if(isR&&p.tether>0)return exposurePose('rostam_grab_suspended',1-p.tether/clips.rostam_grab_suspended.duration)
 if(p.fall){
  const f=p.fall,[drop,rise]=fallClips[+!isR]
  if(f.age<drop.duration||!p.hp){
   // Reach the grounded back pose on the same tick as the dust burst.
   const u=f.age<f.landing?.68*f.age/f.landing:.71+.29*(f.age-f.landing)/f.rest
   return exposurePose(drop.id,u)
  }
  return exposurePose(rise.id,(f.age-drop.duration)/rise.duration)
 }
 if(isR){
  if(scene==='finish')return strikeDrawing(p,true,time)
  if(scene==='transition'&&time<.88)return exposurePose('rostam_phase_brace',time/.88)
  if(a==='attack')return strikeDrawing(p)
  if(a==='dodge')return exposurePose(dodges[p.evasion].id,q)
  if(a==='parry')return exposurePose('rostam_parry_brace',q)
  if(a==='counter')return exposurePose('rostam_parry_counter',q,false,-15*(1-ease(.13,.4,q)))
  if(a==='hurt')return exposurePose(p.reaction?'rostam_hit_heavy_recoil':'rostam_hit_light_recoil',q)
  if(a==='dead')return exposurePose('rostam_defeat_collapse',q)
  const stop=max(p.turn||0,p.braking||0)
  if(stop>.12)return exposurePose('rostam_turn_and_stop',1-stop)
  if(p.walk>.19){
   const name=p.retreat>.42?'rostam_walk_backward':p.pace>.45?'rostam_run_forward':'rostam_walk_forward'
   return exposurePose(name,(p.gait/tau)%1)
  }
  return exposurePose('rostam_idle_guard',(clock/2.205)%1)
 }
 if(a==='dead')return exposurePose('deev_defeat_fall',q)
 if(p.bind>0){
  const u=1-p.bind/clips.deev_parried_wrist_bind.duration
  return exposurePose('deev_parried_wrist_bind',u,false,(p.bindShift||0)*(1-ease(.48,.96,u)))
 }
 if(p.stagger>0&&responses[p.reaction]){
  const reaction=responses[p.reaction]
  return exposurePose(reaction.id,1-p.stagger/reaction.duration)
 }
 if(a==='roar')return exposurePose('deev_challenge_roar',q)
 if(a==='wind'||a==='strike')return divStrikeDrawing(p)
 if(p.recoil>.08&&a!=='stun'){
  const strength=p.recoilStart||1
  const u=clamp(Math.log(p.recoil/strength)/Math.log(.08/strength))
  return exposurePose('deev_recoil_impact',u,false,15*(p.force||0),4*(p.bend||0))
 }
 if(a==='stun')return exposurePose('deev_posture_break_stunned',q)
 if(a==='open')return exposurePose('deev_guard_open',q)
 if(a==='recover'){
  if(p.gripped)return exposurePose('deev_grab_release',q,false,26*(1-ease(0,.19,q)))
  if(p.kind==='smash')return exposurePose('deev_attack_recovery',q)
  return divStrikeDrawing(p)
 }
 if(a==='pursue')return exposurePose('deev_pursuit_stride',p.gait/tau%1)
 return exposurePose('deev_idle_guard',clock/2.544%1)
}
// Positions of the illuminated joints in the painted Div drawings.
const inkCuffs={
 B3:[-137,-219],B4:[-13,-345],B5:[-200,-201],B6:[-166,-21],B7:[-145,-22],
 U3:[-90,-419],U4:[-11,-476],U5:[-207,-410],U6:[-204,-77],
 P1:[-73,-172],P2:[-78,-146],P4:[-91,-159],P5:[34,-233],P6:[21,-240],
 P9:[74,-205],P10:[102,-203],P13:[-74,-177],P14:[-135,-192]
}
function paintFighter(p,isR,pose){
 const {key,cell,dx,dy}=pose
 const [index,x,y,w,h,ox,oy,s,hx,hy]=cell
 const depthUnit=isR?.223:.375
 move(dx/depthUnit,dy/depthUnit,0,s/depthUnit)
 c.drawImage(art[index],x,y,w,h,-ox,-oy,w,h)
 if(!isR&&(p.state==='wind'||p.state==='strike')){
  const [u,v]=inkCuffs[key]||[hx,hy]
  if(u!=null){
   const heat=auraStrength(p),spark=cuffLight(p)
   if(heat)ember(u,v,p.kind==='quake'?-.2:.18,.27/s,heat)
   if(spark){move(u,v,0,.21/s);cuffShine(102,0,-2.87,1,spark);end()}
  }
 }
 end()
}
// Artwork supplies painted trails and pigment origins. Reach, depth and
// damage windows still come from the original constrained combat skeleton.
function pigmentTip(p,tip){
 const pose=strikeDrawing(p,mode==='finish')
 const {cell,dx,dy}=pose,k=scale(p)/.223
 if(cell[8]==null)return tip
 return {...tip,x:p.x+p.face*(dx+cell[8]*cell[7])*k,y:p.y-p.air+(dy+cell[9]*cell[7])*k}
}
function paintPortrait(isR){
 const [idx]=paintingsC[isR?'I1':'B1']
 if(isR)c.drawImage(art[idx],158,29,112,112,-54,-50,104,104)
 else c.drawImage(art[idx],94,30,115,115,-47,-49,104,104)
}
