// Keep the foot plane fixed. All changes of attitude come from the drawings.
// Work on each side of contact independently to preserve the exact impact tick.
function exposurePose(id,t,after=false,dx=0,dy=0){
 const strip=exposureC[id][+after]
 t=clamp(t)
 let i=0
 while(i<strip.length-1&&t>=strip[i][0])i++
 const [until,key]=strip[i],cell=paintingsC[key],from=i?strip[i-1][0]:0
 const phase=(t-from)/(until-from)
 const j=phase<.5?i-1:i+1
 const loops=/(_stride|_guard|_forward|_backward)$/.test(id)&&!id.includes('knockdown')
 const neighbor=(strip[j]||(loops?strip.at(j<0?-1:0):null))?.[1]
 const mix=neighbor&&neighbor!==key?smooth(abs(phase-.5)):0
 return {id,key,cell,dx,dy,after,t,neighbor,mix}
}
function watchPose(isR,title,clock){
 const id=(isR?'rostam':'deev')+(title?'_title_guard':'_idle_guard')
 const phase=clock/(isR?2.205:2.544)%1
 return exposurePose(id,phase)
}
function strikeDrawing(p,finish=false,time=mt){
 const clip=finish?clips.rostam_finishing_slam:strokes[p.style]
 const hit=finish?.853:clip.inkTick/120
 const age=finish?time:p.hit&&p.t-p.contactTime<.024?hit:p.t
 const after=age+1e-8>=hit
 const u=clamp(after?(age-hit)/(clip.duration-hit):age/hit)
 // Match the silhouette's plant to the forward step. Do not change the
 // simulation root or acquire a target during the swing.
 const reach=finish?90:[49,42,85,66,98,81,24,61,101,69,42][p.style]
 const heavy=finish||!isLight(p.style)
 // Load the rear leg before the drive. Peak travel comes after contact.
 const spin=!finish&&[2,5,6,9].includes(p.style)
 const gather=heavy?.53:.43
 const load=after?0:ease(0,gather,u)*(1-ease(gather,.94,u))
 const drive=after?1-ease(.19,.97,u):ease(gather,1,u)
 const follow=after?ease(0,spin?.24:.16,u)*(1-ease(.22,.74,u)):0
 const leap=!finish&&p.style===10&&!after?-35*ease(.29,.81,u)*(1-ease(.81,1,u)):0
 // Spend time coiled in the middle, cross the final poses at speed.
 // Follow-through decelerates into the settle and returns under control.
 const exposure=after?u+.36*u*(1-u)**2:u+(heavy?.07:.048)*sin(tau*u)
 const uppercut=!finish&&p.style===1
 const step=reach*drive+(uppercut?13:spin?17:heavy?12:6)*follow-(uppercut?14:heavy?11:6)*load
 const join=after||finish?0:1-ease(0,.52,u)
 return exposurePose(clip.id,exposure,after,step+join*(p.paintCarry||0),leap)
}
function divStrikeDrawing(d){
 const clip=casts[d.kind],hit=clip.delivery*clip.hit
 const wind=d.state==='wind',release=d.state==='recover'
 const after=release||!wind&&d.hit
 // The final part of the anticipation plays during delivery, including
 // phase acceleration. End the high hold before the fists descend.
 const travel=({smash:.30,leap:.545,quake:.20,guard:.13,grab:.17})[d.kind]??.21
 const exit=clip.delivery-hit
 // Advance continuously through both sides of the strike/recover boundary.
 // Chained moves have a shorter recovery. A grab and a smash switch to
 // dedicated recovery tracks, so keep their contact cel until that switch.
 const duration=d.gripped?clips.deev_grab_release.duration:
  (d.seq?.length&&!unblock(d)) ? .182 : recoveryTime(d.kind)
 const recover=release?(d.t+exit)/(d.dur+exit):(d.t-hit)/(duration+exit)
 const t=clamp(after?recover:wind?ratio(d)*(1-travel):1-travel+travel*clamp(d.t/hit))
 const lunge=({jab:42,delay:45,grab:15,guard:40,smash:39,leap:39,sweep:35})[d.kind]||0
 const load=after?0:ease(.05,.54,t)*(1-ease(.55,.96,t))
 const reach=after?1-ease(.13,.86,t):ease(.58,1,t)
 const follow=after?ease(0,.11,t)*(1-ease(.11,.52,t)):0

 // End the anticipation curve exactly at takeoff, even on a faster chain.
 const exposure=after?t+.28*t*(1-t)**2:wind?t+.04*sin(tau*ratio(d)):t-.18*travel*sin(pi*clamp(d.t/hit))
 // The shoulders continue forward as the knuckles come to rest.
 const drive=lunge*(reach+follow*(d.kind==='jab'?.16:.25))
 const coil=(lunge?13:0)*load
 return exposurePose(clip.id,exposure,after,coil-drive)
}
function paintedPose(p,isR,scene=mode,time=mt,clock=tm){
 const q=ratio(p),a=p.state
 if(scene==='title')return watchPose(isR,true,clock)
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
  if(a==='dodge'){
   return exposurePose(dodges[p.evasion].id,q)
  }
  if(a==='parry'){
   const brace=ease(0,.22,q)*(1-ease(.52,.97,q))
   return exposurePose('rostam_parry_brace',q,false,6*brace)
  }
  if(a==='counter')return exposurePose('rostam_parry_counter',q,false,-15*(1-ease(.13,.4,q)))
  if(a==='hurt')return exposurePose(p.reaction?'rostam_hit_heavy_recoil':'rostam_hit_light_recoil',q)
  if(a==='dead')return exposurePose('rostam_defeat_collapse',q)
  const stop=max(p.turn||0,p.braking||0)
  if(stop>.12)return exposurePose('rostam_turn_and_stop',1-stop)
  if(p.walk>.19){
   const name=p.retreat>.42?'rostam_walk_backward':p.pace>.45?'rostam_run_forward':'rostam_walk_forward'
   return exposurePose(name,(p.gait/tau)%1)
  }
  return watchPose(true,false,clock)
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
  return exposurePose('deev_recoil_impact',u)
 }
 if(a==='stun')return exposurePose('deev_posture_break_stunned',q)
 if(a==='open')return exposurePose('deev_guard_open',q)
 if(a==='recover'){
  if(p.gripped)return exposurePose('deev_grab_release',q,false,-15*(1-ease(0,.24,q)))
  if(p.kind==='smash')return exposurePose('deev_attack_recovery',q,false,-39*(1-ease(.09,.64,q)))
  return divStrikeDrawing(p)
 }
 if(a==='pursue')return exposurePose('deev_pursuit_stride',p.gait/tau%1)
 return watchPose(false,false,clock)
}
function paintFighter(p,isR,pose){
 const {cell,dx,dy}=pose
 const s=cell[7]
 const depthUnit=isR?.223:.375
 move(0,0,0,1/depthUnit)
 const now=p.paintTime??weatherTime
 const spine=paintBrush(p,isR,now)
 const roar=spine&&!isR&&p.kind==='howl'
 if(roar){
  move(0,0,0,-1,1)
  paintBrush(p,false,now,false,spine)
  end()
 }
 c.save();c.translate(dx,dy)
 if(!isR)paintHands(p,pose,now)
 interpolateCel(pose)
 if(!isR)paintHands(p,pose,now,true)
 if(!isR&&(p.state==='wind'||p.state==='strike')){
  c.scale(s,s)
  wristLight(p,pose)
 }
 c.restore()
 if(spine)paintBrush(p,isR,now,true,spine)
 if(roar){
  move(0,0,0,-1,1)
  paintBrush(p,false,now,true,spine)
  end()
 }
 end()
}
// Artwork supplies painted trails and pigment origins. Reach, depth and
// damage windows still come from the original constrained combat skeleton.
function pigmentTip(p,tip){
 const pose=strikeDrawing(p,mode==='finish')
 const {cell,dx,dy}=pose,k=scale(p)/.223
 if(cell[8]==null)return tip
 const [x,y]=cell.slice(8)
 return {...tip,x:p.x+p.face*(dx+x*cell[7])*k,y:p.y-p.air+(dy+y*cell[7])*k}
}
function paintPortrait(isR){
 const [idx,x,y]=paintingsC[isR?'I1':'B1']
 if(isR)headStudy(2,0,5,119,0)
 else c.drawImage(art[idx],x+88,y+74,187,187,-54,-55,108,108)
}

// Fit the tallest drawing of the entire action, including airborne travel.
// Fixed scales avoid visible zooming as the selection advances frame by frame.
function previewScale(id){
 if(id==='rostam_grab_suspended')return .388
 if(id==='deev_knockdown_finisher')return .525
 if(id.startsWith('deev'))return id==='deev_attack_leaping_slam' ? .469 : .558
 return clips[id].slot!=null||id==='rostam_finishing_slam' ? .366 : .452
}
