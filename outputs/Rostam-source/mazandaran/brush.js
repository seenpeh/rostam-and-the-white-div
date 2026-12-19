// Sweep from the last painted weapon or cuff to the next. Use stage units,
// before mirroring. Store only immutable stroke data so the viewer can seek.
function brushPoint(p,pose,face){
 const {cell,lean,dx,dy}=pose
 const [x,y]=vrot(cell[8]*cell[7],cell[9]*cell[7],lean)
 return {x:x+dx,y:y+dy,root:face*p.x,floor:p.y-p.air,key:pose.key,id:pose.id,face}
}
function recordBrush(p,pose,isR,face){
 const clip=clips[pose.id]
 const casting=isR?clip.slot!=null||pose.id==='rostam_finishing_slam':!!clip.kind&&clip.kind!=='howl'
 const last=p.brushTip
 const tip=p.brushTip=casting&&pose.cell[8]!=null?brushPoint(p,pose,face):null
 // Drop the outgoing ribbon at a cancellation or deflection. The clash
 // has its own sparks and must not leave a floating wrist in the air.
 if(p.strokes?.length&&(!tip||tip.id!==last?.id||pose.after&&pose.t>.43)){
  p.strokes=[]
 }
 if(p.strokes?.length&&weatherTime-p.strokes[0].born>=p.strokes[0].life)
  p.strokes=p.strokes.filter(mark=>weatherTime-mark.born<mark.life)
 if(!tip||!last||last.id!==tip.id||last.face!==face||last.key===tip.key)return
 // No paint while winding up or resetting the guard.
 if(pose.after?pose.t>.43:pose.t<(isR?.69:.79))return
 const ax=last.x+last.root-tip.root,ay=last.y+last.floor-tip.floor
 const dx=tip.x-ax,dy=tip.y-ay,length=hypot(dx,dy)
 if(length<(isR?29:14.5))return
 const heavy=isR?!isLight(clip.slot):clip.response!=='parry'
 const lateral=isR?[2,5,6,9].includes(clip.slot):['sweep','jab','grab','guard'].includes(clip.kind)
 // Bend the control point outwards from the shoulder. A transverse cast
 // passes through depth and has a much flatter projected arc.
 const nx=-dy/length,ny=dx/length
 const side=sign((ax+tip.x)*nx+(ay+tip.y+(isR?342:490))*ny)||1
 const bend=lateral?(isR?1:-1)*length*.16:side*min(131,length*length/(isR?530:590))
 const width=(isR?heavy?29:19:heavy?34:24)*clamp(length/115,.48,1)
 const mark={ax,ay,dx,dy,nx,ny,bend,width,root:tip.root,floor:tip.floor,face,
  born:weatherTime,life:heavy?.157:.116,id:tip.id}
 const prior=p.strokes?.at(-1)
 // Break on reversals and changes of facing. A backwards fold would
 // invert the edges of a single continuous strip.
 const link=prior&&prior.face===face&&prior.id===tip.id&&prior.dx*dx+prior.dy*dy>-.12*hypot(prior.dx,prior.dy)*length
 p.strokes=link?[...p.strokes.slice(-3),mark]:[mark]
}
// Treat each change of drawing as a knot. A bent segment halfway between
// knots gives a single fast exposure an arc, even with no adjacent samples.
// Use common tangents at each join so a long sweep reads as one brushstroke.
function brushSpine(marks,p,now){
 const knots=[],head=marks.at(-1),first=marks.findIndex(m=>now-m.born<m.life)
 for(let i=first;i<marks.length;i++){
  const m=marks[i],x=m.ax+m.root-m.face*p.x,y=m.ay+m.floor-p.y+p.air
  if(i===first)knots.push([x,y])
  const a=knots.at(-1)
  let bx=x+m.dx,by=y+m.dy
  if(i===marks.length-1&&p.brushTip?.id===m.id){
   bx=p.brushTip.x;by=p.brushTip.y
  }
  knots.push([(a[0]+bx+m.nx*m.bend)/2,(a[1]+by+m.ny*m.bend)/2],[bx,by])
 }
 // Interpolate the centerline with a quadratic B-spline. Retract the dry end
 // before dropping its reference, including while combat is stopped.
 const pts=[],n=knots.length-1
 const age=(now-marks[first].born)/marks[first].life
 const trim=2*ease(.1,1,age)
 for(let j=0;j<=24;j++){
  const t=lerp(trim,n,j/24),k=Math.round(t),u=t-k+.5
  const a=knots[max(0,k-1)],b=knots[k],d=knots[min(k+1,n)]
  function at(i){
   const left=k?b[i]-a[i]:d[i]-b[i]
   const right=k<n?d[i]-b[i]:b[i]-a[i]
   return b[i]+.5*(right*u*u-left*(1-u)**2)
  }
  pts.push([at(0),at(1)])
 }
 const u=(now-head.born)/head.life
 const width=head.width*(1-.38*u)
 return pts.map(([x,y],i)=>{
  const a=pts[max(0,i-1)],b=pts[min(i+1,24)],dx=b[0]-a[0],dy=b[1]-a[1]
  const scale=width/max(1,hypot(dx,dy))
  return {x,y,nx:-dy*scale,ny:dx*scale}
 })
}
function paintBrush(p,isR,now,front=false,spine=null){
 const marks=p.strokes,m=marks?.at(-1)
 if(!m||m.face!==(isR?p.face:-p.face))return
 const age=(now-m.born)/m.life
 if(age<0||age>=1)return
 if(!spine)spine=brushSpine(marks,p,now)
 c.save()
 const alpha=c.globalAlpha*(comfort.gentle?.62:1)*(1-age)**1.37
 function point(i,w){
  const pt=spine[i]
  c.lineTo(pt.x+pt.nx*w,pt.y+pt.ny*w)
 }
 function stroke(begin,finish,off,thickness,color,fray=0){
  c.beginPath()
  for(let side=1;side>=-1;side-=2)for(let i=begin;i<=finish;i++){
   const j=side===1?i:finish+begin-i
   const q=(j-begin)/(finish-begin)
   const pressure=q*(1-q)*(1.3+4*q)
   point(j,off+side*thickness*pressure+fray*sin(j*.64))
  }
  c.closePath();c.fillStyle=color;c.fill()
 }
 if(front){
  // Finer parallel claw edges pass in front of the forearm, then
  // disappear under the cuff. Leave the face and telegraph uncovered.
  c.globalAlpha=alpha*.79
  for(let i=-1;i<=1;i++){
   stroke(12+2*abs(i),23,i*.68,.18,'#8e412a')
   stroke(12+2*abs(i),23,i*.68,.107,'#fff2ca')
  }
 }else{
  c.globalAlpha=alpha
  stroke(0,24,0,.92,isR?'#862323':'#583343')
  stroke(1,24,-.06,.72,isR?'#d45628':'#b89a88')
  stroke(2,24,-.18,.39,isR?'#f8ae43':'#f1dfbf')
  stroke(5,24,-.27,.13,'#fff4bd')
  for(let i=0;i<5;i++){
   const k=i%2?-1:1
   stroke(i,20+i,k*(.61+.083*i),.045+(i%3)*.024,i===3?'#a84428':'#ffdf89',.032)
  }
  // For the first few frames drag a compact silhouette of the mace
  // spikes (or the claw edges) through the last part of the arc.
  if(age<.44){
   c.globalAlpha=alpha*(1-age/.44)
   const start=12+Math.floor(age*12)
   stroke(start,24,0,1.08,isR?'#63352d':'#47333b')
   stroke(start+1,24,0,.9,isR?'#ae6230':'#977565')
   for(let i=-1;i<=1;i++)
    stroke(start+2*abs(i),24,i*.58,.17,isR?'#ffcd68':'#ffebc5',.065)
   if(isR)for(let i of [-1,1]){
    c.beginPath();point(18,.42*i);point(16,1.13*i);point(21,.47*i)
    c.fillStyle='#ffcb6b';c.fill()
   }
  }
 }
 c.restore()
 return spine
}

// Both hands can travel in opposite directions. Track each palm separately
// in unmirrored stage space, including the motion of the root through the air.
function recordHands(p,pose,face){
 const pins=armPins[pose.key],last=p.hands
 if(!pins||!['wind','strike','recover'].includes(p.state)){
  p.hands=null
  return
 }
 const s=pose.cell[7]
 const same=last&&last.kind===p.kind&&last.face===face
 const hands={key:pose.key,face,kind:p.kind}
 for(const i of [0,4]){
  const ex=pins[i+2]-pins[i],ey=pins[i+3]-pins[i+1]
  const reach=26/max(32,hypot(ex,ey)*s)
  const u=(pins[i+2]+ex*reach)*s,v=(pins[i+3]+ey*reach)*s
  const [rx,ry]=vrot(u,v,pose.lean)
  const x=rx+pose.dx+face*p.x,y=ry+pose.dy+p.y-p.air
  const prev=same&&last[i]
  let drag=prev?.drag
  if(prev&&last.key!==pose.key){
   const dx=prev.x-x,dy=prev.y-y,d=hypot(dx,dy)
   // Carry the tail across short in-betweens but release it on a reversal.
   const age=drag?(weatherTime-drag.born)/drag.life:1
   const carry=age<1?(1-age)*drag.length*.65*max(0,cos(drag.angle-atan2(dy,dx))):0
   const length=min(132,d+carry)
   drag=d>6&&length>14?{angle:atan2(dy,dx),length,born:weatherTime,life:.073+.048*clamp(length/110)}:null
  }
  hands[i]={x,y,u,v,drag}
 }
 p.hands=hands
}

// Pull a tapered strip of the actual painted knuckles and bracelet back
// along the last displacement. A clean full cel always covers the leading
// edge. Retract on the effects clock even while the impact pose is held.
function paintHands(p,pose,now,front=false){
 if(!p.hands||p.hands.key!==pose.key||p.hands.face!==-p.face)return
 const [idx,x,y,w,h,ox,oy,s]=pose.cell
 for(const i of [0,4]){
  if(front&&i===0)continue
  const {u,v,drag}=p.hands[i]
  if(!drag)continue
  const age=(now-drag.born)/drag.life
  if(age<0||age>=1)continue
  const len=drag.length*(1-smooth(age))
  if(len<9)continue
  const alpha=ease(14,63,drag.length)*(1-age)**.85*(comfort.gentle?.5:1)
  const a=drag.angle-pose.lean
  move(u,v,a)
  c.globalAlpha*=alpha*(front?.33:.9)
  const bend=(i?1:-1)*len*.115
  if(front){
   // The near fist can cross the chest. Leave the fist and cuff themselves crisp.
   if(len<47){end();continue}
   c.beginPath();c.rect(31,-33,len,66);c.clip()
  }
  // Uneven, split bristle tips in the same ivory and umber as the fur.
  for(let k=-1;k<=1;k++){
   const tail=len*(k===0?1.06:k<0?.82:.69),off=k*16
   c.beginPath();c.moveTo(0,off-16)
   c.quadraticCurveTo(tail*.52,off+bend-9,tail,off+bend)
   c.quadraticCurveTo(tail*.59,off+bend+3,0,off+15)
   paint(k?'#ceaf92b0':'#efe0c8d9','#55364490',1.2)
  }
  c.save()
  c.beginPath();c.moveTo(-5,-32)
  c.quadraticCurveTo(.6*len,bend-23,len,bend)
  c.quadraticCurveTo(.7*len,bend+18,-5,33)
  c.clip()
  c.scale(1+len/46,1);c.rotate(-a)
  c.globalAlpha*=.62
  c.drawImage(art[idx],x,y,w,h,-ox*s-u,-oy*s-v,w*s,h*s)
  c.restore()
  c.beginPath();c.moveTo(0,-21)
  c.quadraticCurveTo(len*.47,bend-25,len*.93,bend-17)
  c.quadraticCurveTo(len*.38,bend-20,0,-16)
  paint('#ffdf96')
  end()
 }
}
