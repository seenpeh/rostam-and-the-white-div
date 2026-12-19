// Interpolate the pose between exposure centers. Fit a single rigid transform
// to the crest, sash and support foot so limbs and weapon never detach.
// Work on either side of '*' independently. Contact has no incoming blend.
function exposurePose(id,t,after=false,dx=0,dy=0,lean=0,support=0){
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
 let angle=0,slide=0,lift=0
 if(mix){
  const [x,y,u,v]=anchorsC[key],[a,b,e,f]=anchorsC[neighbor]
  // Interpolated crest and belt displacements relative to a planted foot.
  // Limit travel on deep lunges, airborne flips and changes of perspective.
  const ax=x-support,bx=u-support
  const turn=atan2(ax*b-y*(a-support)+bx*f-v*(e-support),
                   ax*(a-support)+y*b+bx*(e-support)+v*f)
  angle=clamp(turn,-.068,.068)
  lift=clamp(((b-y)+(f-v)-(ax+bx)*angle)*.30,-6,6)
  slide=clamp((a-x+e-u+(y+v)*angle)*.26,-10,10)
  dx+=slide*mix;dy+=lift*mix
  lean=clamp(lean+angle*mix,-.124,.124)
 }
 return {id,key,cell,dx:dx+support*(1-cos(lean)),dy:dy-support*sin(lean),lean,after,t,neighbor,mix,angle,slide,lift}
}
function watchPose(isR,title,clock){
 const id=(isR?'rostam':'deev')+(title?'_title_guard':'_idle_guard')
 const phase=clock/(isR?2.205:2.544)%1
 return exposurePose(id,phase,false,0,0,(isR?-.012:.011)*sin(phase*tau))
}
function stridePose(id,phase,run=false){
 const step=phase*2%1
 // Two plants per cycle. Stride drawings 8 and 12 already contain
 // flight, so add only a small lift between push-off and landing.
 const push=sin(step*pi)
 return exposurePose(id,phase,false,0,-(run?6:2)*push*push,.014*sin(phase*tau))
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
 const rising=!finish&&[1,4,8].includes(p.style)
 const spin=!finish&&[2,5,6,9].includes(p.style)
 const gather=heavy?.53:.43
 const load=after?0:ease(0,gather,u)*(1-ease(gather,.94,u))
 const drive=after?1-ease(.19,.97,u):ease(gather,1,u)
 const follow=after?ease(0,spin?.24:.16,u)*(1-ease(.22,.74,u)):0
 const leap=!finish&&p.style===10&&!after?-35*ease(.29,.81,u)*(1-ease(.81,1,u)):0
 const lean=(heavy?.063:.036)*(drive*(rising?-.32:.45)+follow*(rising?-.56:.55)-load*(rising?-.58:1))
 // Spend time coiled in the middle, cross the final poses at speed.
 // Follow-through decelerates into the settle and returns under control.
 const exposure=after?u+.36*u*(1-u)**2:u+(heavy?.07:.048)*sin(tau*u)
 const uppercut=!finish&&p.style===1
 const step=reach*drive+(uppercut?13:spin?17:heavy?12:6)*follow-(uppercut?14:heavy?11:6)*load
 const carry=p.paintCarry
 const join=carry&&!after&&!finish?1-ease(0,.52,u):0
 return exposurePose(clip.id,exposure,after,step+join*(carry?.dx||0),leap,
  lean+join*(carry?.lean||0),lean>0?67:-58)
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
 const tilt=d.kind==='leap'?0:d.kind==='quake'?.032*load:.035*load-.039*reach-.018*follow
 // End the anticipation curve exactly at takeoff, even on a faster chain.
 const exposure=after?t+.28*t*(1-t)**2:wind?t+.04*sin(tau*ratio(d)):t-.18*travel*sin(pi*clamp(d.t/hit))
 return exposurePose(clip.id,exposure,after,(lunge?10:0)*load-lunge*(reach+follow*.15),0,tilt,tilt>0?120:-128)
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
   const air=clamp(f.age/f.landing)
   return exposurePose(drop.id,u,false,0,0,(isR?-.089:.126)*sin(pi*air))
  }
  return exposurePose(rise.id,(f.age-drop.duration)/rise.duration)
 }
 if(isR){
  if(scene==='finish')return strikeDrawing(p,true,time)
  if(scene==='transition'&&time<.88)return exposurePose('rostam_phase_brace',time/.88)
  if(a==='attack')return strikeDrawing(p)
  if(a==='dodge'){
   const roll=p.evasion==='roll',direction=p.evasion==='skid'?-1:1
   return exposurePose(dodges[p.evasion].id,q,false,0,roll?-9*sin(pi*q)**2:0,direction*(roll?.105:.035)*sin(q*tau))
  }
  if(a==='parry'){
   const brace=ease(0,.22,q)*(1-ease(.52,.97,q))
   return exposurePose('rostam_parry_brace',q,false,6*brace,0,.026*brace,70)
  }
  if(a==='counter')return exposurePose('rostam_parry_counter',q,false,-15*(1-ease(.13,.4,q)))
  if(a==='hurt')return exposurePose(p.reaction?'rostam_hit_heavy_recoil':'rostam_hit_light_recoil',q)
  if(a==='dead')return exposurePose('rostam_defeat_collapse',q)
  const stop=max(p.turn||0,p.braking||0)
  if(stop>.12)return exposurePose('rostam_turn_and_stop',1-stop)
  if(p.walk>.19){
   const name=p.retreat>.42?'rostam_walk_backward':p.pace>.45?'rostam_run_forward':'rostam_walk_forward'
   return stridePose(name,(p.gait/tau)%1,name==='rostam_run_forward')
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
 if(a==='roar'){
  const bellow=ease(.2,.52,q)*(1-ease(.63,.94,q))
  return exposurePose('deev_challenge_roar',q,false,0,0,.029*bellow-.017*sin(q*tau),110)
 }
 if(a==='wind'||a==='strike')return divStrikeDrawing(p)
 if(p.recoil>.08&&a!=='stun'){
  const strength=p.recoilStart||1
  const u=clamp(Math.log(p.recoil/strength)/Math.log(.08/strength))
  return exposurePose('deev_recoil_impact',u,false,15*(p.force||0),4*(p.bend||0))
 }
 if(a==='stun')return exposurePose('deev_posture_break_stunned',q,false,0,0,-.018*sin(q*tau*3),-90)
 if(a==='open')return exposurePose('deev_guard_open',q)
 if(a==='recover'){
  if(p.gripped)return exposurePose('deev_grab_release',q,false,-15*(1-ease(0,.24,q)))
  if(p.kind==='smash')return exposurePose('deev_attack_recovery',q,false,-39*(1-ease(.09,.64,q)),0,-.039*(1-ease(0,.6,q)),-128)
  return divStrikeDrawing(p)
 }
 if(a==='pursue')return stridePose('deev_pursuit_stride',p.gait/tau%1)
 return watchPose(false,false,clock)
}
function paintFighter(p,isR,pose){
 const {cell,dx,dy}=pose
 const s=cell[7]
 const depthUnit=isR?.223:.375
 move(0,0,0,1/depthUnit)
 const now=p.paintTime??weatherTime
 const spine=paintBrush(p,isR,now)
 c.save();c.translate(dx,dy);c.rotate(pose.lean)
 if(!isR)paintHands(p,pose,now)
 looseEnds(p,pose,isR,now)
 interpolateCel(pose)
 if(!isR)paintHands(p,pose,now,true)
 if(!isR&&(p.state==='wind'||p.state==='strike')){
  c.scale(s,s)
  wristLight(p,pose)
 }
 c.restore()
 if(spine&&!isR&&['jab','delay','sweep','grab','guard'].includes(p.kind))paintBrush(p,false,now,true,spine)
 end()
}
// Artwork supplies painted trails and pigment origins. Reach, depth and
// damage windows still come from the original constrained combat skeleton.
function pigmentTip(p,tip){
 const pose=strikeDrawing(p,mode==='finish')
 const {cell,dx,dy}=pose,k=scale(p)/.223
 if(cell[8]==null)return tip
 const [x,y]=vrot(cell[8],cell[9],pose.lean)
 return {...tip,x:p.x+p.face*(dx+x*cell[7])*k,y:p.y-p.air+(dy+y*cell[7])*k}
}
function paintPortrait(isR){
 const [idx]=paintingsC[isR?'I1':'B1']
 if(isR)headStudy(2,0,5,119,0)
 else c.drawImage(art[idx],113,35,147,147,-47,-49,104,104)
}

// Fit the tallest drawing of the entire action, including airborne travel.
// Fixed scales avoid visible zooming as the selection advances frame by frame.
function previewScale(id){
 if(id==='rostam_grab_suspended')return .388
 if(id==='deev_knockdown_finisher')return .525
 if(id.startsWith('deev'))return id==='deev_attack_leaping_slam' ? .469 : .558
 return clips[id].slot!=null||id==='rostam_finishing_slam' ? .366 : .452
}
