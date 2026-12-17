// Right-handed character space in painted atlas units. Positive Z faces the reader.
// The same lens projects the hands, the contact surface, and the painted handle.
const xyz=(x=0,y=0,z=0)=>({x,y,z})
const plus=(a,b)=>xyz(a.x+b.x,a.y+b.y,a.z+b.z)
const minus=(a,b)=>xyz(a.x-b.x,a.y-b.y,a.z-b.z)
const times=(a,k)=>xyz(a.x*k,a.y*k,a.z*k)
const dot3=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z
const length3=a=>sqrt(dot3(a,a))
const unit3=a=>times(a,1/max(.000001,length3(a)))
const mix3=(a,b,k)=>plus(a,times(minus(b,a),k))
function roll3(p,a){return xyz(p.x*cos(a)-p.y*sin(a),p.x*sin(a)+p.y*cos(a),p.z)}
function yaw3(p,a){return xyz(p.x*cos(a)-p.z*sin(a),p.y,p.x*sin(a)+p.z*cos(a))}
function screen(p){
 const k=1/(1-p.z/3860)
 return {x:p.x*k,y:(p.y+255)*k-255,z:p.z,k}
}
function unproject(x,y,z){
 const k=1-z/3860
 return xyz(x*k,(y+255)*k-255,z)
}
// Constrain a target, never the length of a segment. The pole picks a
// point on the elbow/knee circle perpendicular to the shoulder–hand axis.
function within(a,b,lo,hi){
 const u=minus(b,a),r=length3(u)
 if(r>=lo&&r<=hi)return b
 if(r<.001)return plus(a,xyz(0,lo,0))
 return plus(a,times(u,clamp(r,lo,hi)/r))
}
function jointChain(base,target,l1,l2,pole,prior){
 const arm=l1===226||l1===244
 const end=within(base,target,arm?(l1===244?198:170):abs(l1-l2)+.01,l1+l2-(arm?6:.01))
 const v=minus(end,base),r=length3(v),n=times(v,1/r)
 const reach=(l1*l1-l2*l2+r*r)/(2*r)
 const radius=sqrt(max(0,l1*l1-reach*reach))
 let side=minus(pole,times(n,dot3(pole,n)))
 if(dot3(side,side)<.000001){
  const alt=abs(n.x)<.7?xyz(1,0,0):xyz(0,1,0)
  side=minus(alt,times(n,dot3(alt,n)))
 }
 // Parallel transport the last flexion plane across the moving axis.
 // This removes a 180-degree pole flip when the arm passes the guide.
 let bend=unit3(side)
 // Bias the flexion plane toward the last elbow itself. A small change
 // in wrist direction must not make the elbow orbit the wrist.
 if(prior?.joint){
  const toward=minus(prior.joint,base)
  const tangent=minus(toward,times(n,dot3(toward,n)))
  const retain=clamp(length3(tangent)/125)*.5
  bend=unit3(mix3(bend,unit3(tangent),retain))
 }
 if(prior){
  const crossed=minus(prior,times(n,dot3(prior,n)))
  if(length3(crossed)>.01){
   let last=unit3(crossed),ang=Math.acos(clamp(dot3(last,bend),-1,1))
   if(ang>.065){
    const tangent=unit3(minus(bend,times(last,dot3(last,bend))))
    if(length3(tangent)>.5){
     const step=min(.17,ang*.36)
     bend=plus(times(last,cos(step)),times(tangent,sin(step)))
    }else bend=last
   }
  }
 }
 const mid=plus(plus(base,times(n,reach)),times(bend,radius))
 bend.joint=mid
 return {base,mid,end,l1,l2,bend,a:screen(base),b:screen(mid),c:screen(end)}
}
// Both hands belong to a single rigid object. Solve the common handle
// origin in the overlap of the reach volumes of both shoulders.
function placeHands(grip,axis,spacing,L,R,grasp){
 const offset=times(axis,spacing),other=minus(R,offset)
 const low=171,high=497
 grip=within(L,grip,low,high)
 if(grasp>.001){
  const start=grip
  for(let i=0;i<32;i++){
   const b=within(other,grip,low,high)
   if(b===grip)break
   grip=within(L,b,low,high)
  }
  grip=mix3(start,grip,grasp)
 }
 return [grip,plus(grip,offset)]
}
function gorz(grip,axis){
 const head=plus(grip,times(axis,746)),H=screen(head),G=screen(grip)
 const dx=H.x-G.x,dy=H.y-G.y
 return {grip,axis,head,x:G.x,y:G.y,tx:H.x,ty:H.y,z:head.z/746,
  perspective:H.k,angle:atan2(dy,dx),len:hypot(dx,dy)/746}
}
function projection(pose){
 return upperBody(pose,0,pose[10]).mace
}
// The ribcage leads the shoulder blades. Carry the collar around the spine,
// then slide each socket toward the arm's work space. Raise the outer end
// of the clavicle as the hand passes the head, leaving slack on the inside.
function clavicle(origin,goal,turn,side){
 const delta=minus(goal,origin),len=length3(delta)
 const reach=ease(245,526,len),high=ease(12,349,-delta.y)
 const across=side*delta.x*cos(turn)-side*delta.z*sin(turn)
 const wrap=ease(40,-353,across)
 const fwd=xyz(sin(turn),0,cos(turn))
 const advance=plus(times(unit3(delta),reach*34),times(fwd,wrap*23))
 advance.y-=high*37+wrap*7
 return plus(origin,advance)
}
function armPole(i,socket,target,turn,lean){
 // The elbow leads toward the outside of the rib cage, then trails the
 // hand in extension. Elevation opens the armpit instead of inverting it.
 const side=i?1:-1,d=minus(target,socket)
 const elev=ease(-29,-321,d.y)
 const outside=xyz(side*cos(turn),0,-side*sin(turn))
 const fwd=xyz(sin(turn),0,cos(turn))
 const back=times(fwd,-.52+.28*elev)
 const guide=plus(times(outside,.78+.63*elev),back)
 guide.y=1.26-.67*elev
 guide.z+=i?-.28:.28
 return roll3(guide,lean*.35)
}
function upperBody(pose,pivot,grasp,prior,dock=0,release=null,blend=1,rejoin=null,spin=false){
 const [,,lean,hx,hy,pitch,fx,fy,yaw,chest]=pose
 // Collar, deltoid sockets and the vest use the same ribcage frame.
 const twist=spin?.86-chest:.86-1.12*sin(chest)-.084*(1-cos(chest))+.105*sin(pose[13]-chest)
 const turn=lerp(atan2(sin(twist),cos(twist)),0,pivot)
 const tilt=.099*sin(chest)+.037*sin(pose[13])
 const socket=i=>{
  const side=i?1:-1
  const local=xyz(side*216*cos(turn),-271+side*216*tilt,-side*194*sin(turn))
  return roll3(local,lean)
 }
 const sockets=[socket(0),socket(1)]
 let axis=yaw3(xyz(cos(pitch),sin(pitch),0),yaw)
 let desire=xyz(hx,hy,pose[14]??58)
 if(pivot>0){
  axis=yaw3(axis,pi*.5*pivot)
  desire=yaw3(desire,pi*.5*pivot)
 }
 const spacing=154
 const far=xyz(fx*(1-pivot),fy,-179-170*(1-ease(85,371,hypot(fx-sockets[1].x,fy-sockets[1].y))))
 const guide=plus(desire,times(axis,spacing))
 const farGuide=mix3(far,guide,max(grasp,dock,1-blend))
 const shoulders=[clavicle(sockets[0],desire,turn,-1),clavicle(sockets[1],farGuide,turn,1)]
 const [grip,upper]=placeHands(desire,axis,spacing,shoulders[0],shoulders[1],grasp)
 const free=within(shoulders[1],far,175,492)
 // The free hand approaches a point beside the shaft on recovery.
 // This keeps it clear during light strokes, ready for a buffered heavy.
 const hover=plus(upper,xyz(36,15-axis.x*17,-31))
 const loose=release&&blend<1?mix3(release,free,blend):free
 const arc=sin(pi*dock)
 const approach=mix3(loose,hover,dock)
 if(rejoin){approach.y+=rejoin[3]*arc;approach.z+=rejoin[2]*arc}
 const hand=mix3(approach,upper,grasp)
 const arms=[jointChain(shoulders[0],grip,226,280,armPole(0,shoulders[0],grip,turn,lean),prior?.[0]),
  jointChain(shoulders[1],hand,226,280,armPole(1,shoulders[1],hand,turn,lean),prior?.[1])]
 return {turn,tilt,sockets,arms,mace:gorz(grip,axis),grasp,spacing}
}
function solveHero(p){
 let [x,dy,lean,,,,,,yaw,chest,grasp,front,rear,hip]=p.pose
 const q=ratio(p),attack=p.state==='attack',ev=p.state==='dodge'?p.evasion:''
 const f=p.fall?.age>=0?p.fall:null,downed=f?.down||0
 const pivot=ev||p.state==='idle'?max(1-ease(0,123,abs(p.x-div.x)),clamp((1-p.face*p.look)*.55)):0
 if(attack||mode==='finish')grasp=+(mode==='finish'||!isLight(p.style))
 const single=attack&&isLight(p.style)
 const rejoin=single?strokes[p.style].returnArc:null
 const dock=rejoin?ease(rejoin[0],rejoin[1],q):0
 const fold=ev?ease(0,.25,q)*(1-ease(.72,1,q)):0
 const tuck=ev==='roll'?fold:0
 const spin=tuck?(p.evadeDir||p.face)*p.face*tau*ease(.115,.895,q):0
 let y=-607+dy
 if(tuck){
  const high=max(0,-cos(spin+lean))
  const support=curve([[0,0],[.08,0],[.182,67],[.25,37],[.333,3],[.42,-3],[.50,-16],[.59,20],[.672,105],[.759,51],[.825,54],[.936,20],[1,0]],q)[0]
  y=lerp(y,-296-369*high,tuck)+support
 }
 y=lerp(y,-118,downed)
 x*=1-pivot
 const anchors=[],k=scale(p)
 const stride=p.tracking?p.walk:0
 const transfer=stride*sin(p.gait-.38)
 const depth=transfer*49
 const bank=.096*transfer+.041*sin(hip)
 const twist=.53+.67*sin(hip)+.24*stride*cos(p.gait)
 // The pelvis moves over the loaded foot. Keep the ground contacts in
 // world space while the weight shifts, including diagonal footwork.
 for(let i=0;i<2;i++){
  const side=i?-1:1,base=xyz(side*99*cos(twist),side*98*bank,side*99*sin(twist)+depth)
  let u=side*(i?252:248)+(i?rear:front)-x,v=-y-92-i*15,angle=0
  if(p.feet&&(p.tracking||p.walk>.015)){
   const foot=p.feet[i],r=p.tracking?1:clamp(p.walk*1.44)
   u=lerp(u,(foot.x-p.x)*p.face/k-x,r)
   v+=r*((foot.y-p.y-foot.z)/k);angle=foot.angle*r
  }
  if(ev){
   const boot=dodges[ev].foot(u,v,i,q,fold)
   u=boot.x;v=boot.y;angle=boot.angle
  }
  if(attack){
   const advance=p.step/k,plant=ease(.045,.293,q),gather=ease(.188,.438,q)
   const travel=(p.x-p.anchor)*p.face/k
   const foot=i?travel*gather:advance*plant+(travel-advance)*gather
   let stance=side*(i?252:248),lift=0
   // Shift pressure from rear sole to toe as the chest commits.
   const drive=ease(.29,.61,q)*(1-ease(.74,.96,q))
   angle=i?.28*drive:-.085*sin(pi*plant)
   // Two supporting steps and a final plant on the long pursuit.
   // Integrate in ground space, independent of the camera and hip sway.
   if(p.chase){
    const swing=(lo,hi)=>ease(lo,hi,q)
    const first=swing(.001,.147),second=swing(.126,.292),third=swing(.268,.432),fourth=swing(.356,.487)
    const f=i?second*.68+fourth*.32:first*.44+third*.56
    const dy=i?sin(pi*second)+.74*sin(pi*fourth):sin(pi*first)+sin(pi*third)
    u=stance+advance*f-travel-x;v=-y-92-i*15-106*dy
    angle=dy*.39
   }else{
   if(p.style===1||p.style===8){
    // The trailing heel peels off on the rise. Gather the stance beneath
    // the hips as the weight shifts forward.
    const high=ease(.32,.59,q)*(1-ease(.72,.965,q))
    if(i){stance+=107*high;lift=.39*high;angle=.45*high}
   }
   if(p.style===2||p.style===7){
    const brace=ease(.14,.365,q)*(1-ease(.764,.965,q))
    if(!i)stance+=101*brace
    if(i&&p.style===7){lift=.78*brace;angle=.52*brace}
   }
   if(p.style===5){
    const rot=i?ease(.108,.247,q)-ease(.421,.541,q):ease(.226,.346,q)-ease(.346,.439,q)
    lift=sin(pi*rot);stance-=side*lift*26
   }
   if(p.style===6||p.style===9){
    lift=i?sin(pi*ease(.29,.72,q)):sin(pi*ease(.622,.89,q))*.43
    angle=(i?.48:-.11)*lift
   }
   if(p.style===10&&i){lift=1.74*ease(.31,.56,q)*(1-ease(.72,.91,q));angle=lift*.52}
   v=-y-92-i*15-41*lift-(i?42*sin(pi*gather):36*sin(pi*plant))
   u=lerp(u,stance+foot-travel-x,ease(0,.09,q))
   }
  }
  const z=side*(104+38*sin(hip)),size=1/(1-z/3860)
  const toe=angle>0?116:-44
  const rollX=(toe*(1-cos(angle))+94*sin(angle))*size
  const rollY=(94*(1-cos(angle))-toe*sin(angle))*size
  if(!f&&!ev){
   u+=rollX
   v+=rollY+(92+i*15)-(94*size+i*13)
  }
  if(attack&&p.entryFeet&&q<.178){
   const prev=p.entryFeet[i],w=ease(.001,.178,q)
   u=lerp((p.anchor-p.x)*p.face/k+prev.x-x,u,w)
   v=lerp(prev.y-y,v,w)
   angle=lerp(prev.angle,angle||0,w)
  }
  if(f){
   u=lerp(u,-27+i*96+f.kick*170+f.knee*195,downed)
   v=lerp(v,456-i*96-f.kick*94-f.knee*215,downed)
   angle=downed*(.83-.37*i)
  }
  anchors.push({u,v:v+y,z,base,angle,side})
 }
 // Lower the pelvis enough to meet the more distant planted ankle.
 // Solve both legs from the same corrected pelvis; do not stretch boots.
 if(!f&&!tuck){
  for(const b of anchors){
   const u=b.u*(1-b.z/3860)-b.base.x
   const rise=sqrt(max(0,607**2-u*u-(b.z-b.base.z)**2))
   y=max(y,b.v+255-(255+rise+b.base.y)/(1-b.z/3860))
  }
 }
 const legs=anchors.map(b=>{
  const boot=unproject(b.u,b.v-y,b.z)
  const side=b.side
  const out=side*(.61+.19*cos(hip))+.43*sin(hip)-stride*.27*side
  const pole=xyz(.98-.22*sin(hip),.08,out)
  let chain=jointChain(b.base,boot,295,315,pole)
  chain.angle=b.angle??clamp((atan2(chain.c.y-chain.b.y,chain.c.x-chain.b.x)-1.6)*.21,-.18,.43)
  chain.swivel=clamp(.25*side+.45*sin(hip)+transfer*.25,-.92,.92)
  return chain
 })
 const result={x,y,bank,depth,legs,tuck,pivot,downed,lean,hip,roll:spin+(f?.roll||0),...upperBody(p.pose,pivot,grasp,p.bends,dock,single?p.entryHand:null,ease(0,.202,q),rejoin,attack&&p.style===5)}
 if(attack)guideElbows(result,p,q)
 return result
}

function solveDeev(d){
 let [x,dy,lean,neck,hx,hy,fx,fy]=d.pose,r=d.walk,g=d.gait
 const q=ratio(d),is=kind=>d.state===kind
 const stomp=d.kind==='quake'?(is('wind')?ease(.4,.96,q):is('strike')?1-ease(.234,.81,q):0):0
 const planted=d.kind==='quake'?(is('wind')?ease(.42,.98,q):is('strike')?1:is('recover')?1-ease(.34,.97,q):0):0
 const f=d.fall,downed=f?.down||0,fall=!f&&is('dead')?ease(.34,.82,q):0
 const jump=d.air/185,crash=!f&&['leap','smash'].includes(d.kind)&&(is('strike')||is('recover'))?ease(84,250,hy):0
 let y=lerp(-509+dy+crash*60,-172,downed)
 const legs=[0,1].map(i=>{
  const s=i?1:-1,lift=max(0,s*cos(g))*r
  let u=lerp(s*220-x-(i?0:198*planted)+fall*(i?88:231),s*sin(g)*310,r)
  let v=-y-131+fall*(i?196:46)-lift*137-(i?0:stomp*286)-i*9-jump*(i?125:46)
  if(f){
   u=lerp(u,31-i*111-(f.kick||0)*175-(f.knee||0)*157,downed)
   v=lerp(v,390-i*86-(f.knee||0)*140,downed)
  }
  if(d.feet3&&d.strideMix>0&&!f&&!fall){
   const foot=d.feet3[i],dir=-d.face
   const alpha=d.strideMix
   u=lerp(u,(foot.x-d.x)*dir/scale(d)-x,alpha)
   const pitch=-foot.pitch*alpha,pin=-125,size=1/(1+s*106/3860)
   u+=size*(pin*(1-cos(pitch))+133*sin(pitch))
   v=lerp(v,-y-i*9+(foot.y-d.y-foot.lift)/scale(d)-size*(pin*sin(pitch)+133*cos(pitch)),alpha)
  }
  const z=-s*106
  const limb=jointChain(xyz(s*91,12+s*r*15*sin(g),z),unproject(u,v,z),246,237,xyz(-1,.05,-s*.62))
  limb.striding=d.strideMix||0
  limb.angle=(d.feet3?.[i].pitch||0)*limb.striding
  return limb
 })
 const arms=[0,1].map(i=>{
  const s=i?-1:1,u=i?fx:hx,v=i?fy:hy
  const extension=ease(289,679,-u)
  const reach=extension*(i?56:137)
  const goal=unproject(u,v,s*(134+sin(g)*r*81))
  const socket=roll3(xyz((i?-59:123)-reach,-279+crash*66-36*ease(300,641,-v),s*(102+reach*.36)),lean)
  const crowd=1-ease(128,302,hypot(socket.x-goal.x,socket.y-goal.y))
  goal.z+=s*151*crowd
  // The back elbow rises over the near forearm to form an X before the thrust.
  const cross=i&&d.kind==='guard'?(is('wind')?ease(0,.2,ratio(d)):is('strike')?1-ease(0,.6,ratio(d)):0):0
  return jointChain(socket,goal,244,320,xyz(.63-.19*lean-.9*cross,1-3.5*cross,s*(.74+.47*jump)),d.bends?.[i])
 })
 return {x,y,lean,neck,legs,arms,roll:f?.roll||0}
}
// One cache per simulation frame, including off-screen deterministic tests.
// Never let a second draw during hit-stop advance the joint solution.
const rigCache=new WeakMap()
function heroRig(h){return rigCache.get(h)??solveHero(h)}
function deevRig(d){return rigCache.get(d)??solveDeev(d)}
function updateSkeleton(h,d){
 stepDeev(d)
 const a=solveHero(h),b=solveDeev(d)
 rigCache.set(h,a);rigCache.set(d,b)
 h.bends=a.arms.map(v=>v.bend)
 d.bends=b.arms.map(v=>v.bend)
}

// Plan a bend track along each authored wrist path. A single frame gives
// an entire circle of feasible elbows. Pick a route through those circles
// in both time directions so the arm can start turning *before* it folds.
// The offline-style pass runs once per strike, never delays button input.
const bendTracks=new Map()
function planElbows(slot){
 const clip=strokes[slot],n=Math.round(clip.duration*120),rows=[]
 let pose=attacks[slot][0].slice(1),prev
 const arc=clip.returnArc
 for(let t=0;t<=n;t++){
  const q=t/n,key=sampleStroke(attacks[slot],q)
  pose=pose.map((v,i)=>{
   const d=key[i]-v
   return v+(i===8||i===9||i===13?atan2(sin(d),cos(d)):d)*(1-exp(-64/120))
  })
  const arm=upperBody(pose,0,+!arc,prev,arc?ease(arc[0],arc[1],q):0,null,1,arc,slot===5).arms
  prev=arm.map(a=>a.bend)
  rows.push(arm.map(a=>{
   const axis=unit3(minus(a.end,a.base)),base=plus(a.base,times(axis,dot3(axis,minus(a.mid,a.base))))
   return {axis,base,r:length3(minus(a.mid,base)),point:a.mid,ref:a.mid}
  }))
 }
 for(let pass=0;pass<32;pass++){
  for(let j=1;j<n;j++){
   const i=pass%2?j:n-j
   for(let side=0;side<2;side++){
    const a=rows[i][side],before=rows[i-1][side].point,after=rows[i+1][side].point
    const smooth=mix3(before,after,.5)
    const target=mix3(smooth,a.ref,.021)
    const offset=minus(target,a.base)
    const radial=minus(offset,times(a.axis,dot3(offset,a.axis)))
    a.point=plus(a.base,times(unit3(radial),a.r))
   }
  }
 }
 const track=rows.map(row=>row.map(a=>a.point))
 bendTracks.set(slot,track)
 return track
}
function guideElbows(r,p,q){
 const track=bendTracks.get(p.style)||planElbows(p.style)
 const k=q*(track.length-1),lo=Math.floor(k),hi=min(lo+1,track.length-1)
 const weight=ease(.038,.26,q)*(1-ease(.86,.998,q))
 for(let i=0;i<2;i++){
  const arm=r.arms[i]
  const target=mix3(track[lo][i],track[hi][i],k-lo)
  const pole=minus(mix3(arm.mid,target,weight),arm.base)
  let result=jointChain(arm.base,arm.end,arm.l1,arm.l2,pole)
  // A free wrist can yield to the elbow instead of whipping around a
  // tightly folded arm. Fade out before the return to a shared grip.
  if(i&&!r.grasp&&p.bends?.[i]?.joint){
   const last=p.bends[i].joint,d=length3(minus(result.mid,last))
   const give=clamp(1-50/max(50,d))*(1-ease(.83,.97,q))
   if(give>0){
    const point=minus(mix3(result.mid,last,give),arm.base)
    const mid=plus(arm.base,times(unit3(point),arm.l1))
    const wrist=plus(mid,times(unit3(minus(arm.end,mid)),arm.l2))
    result=jointChain(arm.base,wrist,arm.l1,arm.l2,point)
   }
  }
  r.arms[i]=result
 }
}

// Drive the Deev's step from stage travel. One planted sole stays in
// world coordinates while the other swings over the passing knee.
function stepDeev(d){
 const active=d.state==='pursue'&&!d.fall
 if(!active){
  d.strideMix=max(0,(d.strideMix||0)-.073)
  if(!d.strideMix)d.feet3=null
  return
 }
 const s=scale(d)
 if(!d.feet3||d.walkFace!==d.face){
  d.feet3=[1,-1].map(side=>({x:d.x+side*d.face*s*220,y:d.y,lift:0,pitch:0}))
  d.walkFace=d.face;d.support=0;d.cycle=0;d.strideMix=0
  d.origin={...d.feet3[1]};d.px=d.x;d.py=d.y
 }
 d.strideMix=min(1,d.strideMix+.077)
 const stride=92
 d.cycle+=hypot(d.x-d.px,(d.y-d.py)*1.6)/stride
 d.px=d.x;d.py=d.y
 const a=d.feet3[d.support],b=d.feet3[1-d.support]
 const q=clamp(d.cycle),u=smooth(q)
 b.x=lerp(d.origin.x,d.x+d.face*(1.52-q)*stride,u)
 b.y=lerp(d.origin.y,d.y,u)
 b.lift=34*sin(pi*q)**1.4
 b.pitch=.34*sin(2*pi*q)
 a.pitch=.13*ease(.72,1,q)
 if(q>=1){
  d.origin={...a};d.support=1-d.support;d.cycle-=1
  b.pitch=b.lift=0
  sound('tread');dust(b.x,b.y,6,-d.face)
 }
}
