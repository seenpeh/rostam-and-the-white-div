function ribbons(t,p,speed){
 for(let i=1;i>=0;i--){
   move(-119,-34,.16-i*.42+speed*.137)
   let f=sin(t*4+i*1.7)*44,a=sin(t*4+i*1.7-2)*43,D=491+i*111+speed*108
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-190,93+f,-D*.65,-24+a,-D,129+f)
   c.quadraticCurveTo(-D*.88,102+f,-D*.89,160+f);c.bezierCurveTo(-D*.65,74+a,-140,172+f,0,62)
   paint(grad(0,0,-D,0,'#942120','#ec4326','#9b111c','#ee5031'),'#591310',5)
   for(let j=0;j<11;j++){
    let q=.11+.066*j,V=1-q,X=-570*q*V*V-3*D*.65*V*q*q-D*.958*q**3,Y=26*V**3+3*(126+f)*V*V*q+3*(24+a)*V*q*q+(143+f)*q**3
    for(let k=0;k<5;k++)oval(X+7*cos(tau*k/5),Y+7*sin(tau*k/5),2.7,2.7,'#f4b95f')
   }
   for(let j=0;j<2;j++){c.beginPath();c.moveTo(0,14+34*j);c.bezierCurveTo(-180,114+j*39+f,-D*.65,-4+a+j*40,-D*(.94-j*.05),121+j*19+f);paint(null,'#ffb852',4)}
   end()
 }
}
// Vermilion wash and curling tongues of pigment in local limb space.
function ember(x,y,a,s,k){
 if(!k)return
 move(x,y,a,s,s)
 c.globalAlpha*=k
 glow(-7,0,260,171,'#bc081298')
 glow(-30,4,161,99,'#ff401666')
 for(let side of [-1,1]){
  move(0,0,0,1,side)
  for(let i=0;i<3;i++){
   move(i*63-82,55+sin(21*tm+side+i)*9,.29-i*.18,.9+.21*sin(tm*16+i),.79+.14*cos(tm*18-i))
   path('M-85 -43 Q-81 67 -3 50 Q39 41 69 74 Q61 51 32 42 Q85 63 113 28 C58 57 28 -27 -32 10 Q-62 24 -85 -43','#ba121799')
   path('M-77 -17 Q-66 40 -20 23 Q12 8 47 34 C4 21 -4 65 -59 30Z','#fa5427dc')
   path('M-61 14 Q-45 42 -10 29 Q-35 49 -61 14','#ffbd60')
   end()
  }
  end()
 }
 end()
}
function cuffShine(x,y,b,i,k){
 if(!(k>0))return
 move(x,y,b+(i?2.87:2.96),i?1.21:1.05)
 // Local coordinates on the turquoise cabochon and chased gold edge.
 move(i?-91:-146,i?-22:-19,.21)
 c.globalAlpha*=k
 path('M-38 -63Q1 0 -49 62Q-13 -3 -38 -63','#fff4b1','#f3c864',3)
 move(-12,-29+32*k,.42,k*.72+.31)
 path('M0 -56Q4 -5 40 0Q2 4 0 52Q-3 4 -46 0Q-5 -5 0 -56','#fff9df','#ecc062',2)
 line(-16,-21,16,21,'#fffad7',3)
 end();end();end()
}

// Sample the two painted sides on an elliptical ribcage. Bake the
// scanlines only once per view. Width tapers into the red waist sash.
const coatViews=new Map()
function coatView(angle){
 const index=Math.round(angle*17)
 if(coatViews.has(index))return coatViews.get(index)
 const turn=index/17
 const img=surface(334,272,()=>{
  const paint=art[4]
  // The pelt overlaps beneath the collar and around each armhole.
  c.drawImage(paint,1161,396,338,278,50,18,234,220)
  for(let v=0;v<272;v+=4){
   const t=v/272,y=353+354*t
   const width=curve([[0,151],[.195,253],[.444,223],[.83,179],[1,154]],t)[0]
   const radius=width*.887*(1-.13*sin(turn)**2)
   const offset=turn-.39*sin(turn)*ease(.54,1,t)
   const w=radius*.72,dy=4
   for(let i=0;i<52;i++){
    const a=i/26-1,b=a+1/26
    // Unwrap the near seam onto the back texture as it passes the camera.
    let l=Math.asin(clamp(a,-1,1))-offset,r=Math.asin(clamp(b,-1,1))-offset
    const rear=cos((l+r)*.5)<0
    const center=rear?1334:523
    const x1=center+width*sin(l)*(rear?-1:1),x2=center+width*sin(r)*(rear?-1:1)
    c.drawImage(paint,min(x1,x2),y,max(.5,abs(x2-x1)),5.4,167+a*w,v,w/26+.75,dy+.5)
   }
  }
  c.globalCompositeOperation='destination-in'
  path('M73 16Q166 -15 261 16Q328 28 314 83L280 171L259 272H72L50 190L19 84Q2 30 73 16Z','#000')
 })
 coatViews.set(index,img)
 return img
}
function paintLeg(leg,i){
 const {a,b,c:g,angle}=leg
 skin('thigh'+i,leg,false,1.075)
 skin('shin'+i,leg,true,1.044)
 const flex=1-dot3(unit3(minus(leg.mid,leg.base)),unit3(minus(leg.end,leg.mid)))
 if(flex>.15){
  c.save()
  c.globalAlpha*=ease(.15,.82,flex)
  move(b.x,b.y,atan2(g.y-a.y,g.x-a.x)-pi*.5,b.k)
  sprite('patella'+i,0,0,1393,365,0,1.05)
  path('M-75 34 Q-19 57 50 25 Q-5 72 -75 34','#11132c77')
  path('M-56 44 Q-20 56 31 38',null,'#e8ab4780',2)
  end();c.restore()
 }
 const swivel=leg.swivel||0,pin=angle>0?116:-44
 move(g.x,g.y,angle,g.k)
 c.translate(pin,94)
 c.transform(1-.23*swivel**2,.045*swivel,0,1,0,0)
 c.translate(-pin,-94)
 sprite('foot'+i,0,0,1370,666)
 end()
}
function paintArm(arm,i,upper){
 const {a,b,c:g}=arm
 if(upper){
  sprite('deltoid'+i,a.x,a.y,590,146,0,a.k*1.071)
  skin('arm'+i,arm,false,1.12)
 }else{
  sprite('elbow'+i,b.x,b.y,653,281,atan2(g.y-b.y,g.x-b.x)-.68,b.k*1.04)
  skin('forearm'+i,arm,true,1.073)
 }
}
function torso(r,p,t){
 const {lean,turn,tilt,hip,pivot}=r
 move(0,0,lean)
 move(0,-293,tilt+.29*r.bank)
 c.drawImage(coatView(turn),-243,-100,486,373)
 end()
 const turnHead=-.45*lean+.065*sin(hip)+.044*sin(turn)+.066*r.bank
 move(3+42*sin(turn),-333,turnHead)
 const behind=ease(1.95,2.69,abs(turn))
 sprite('plume',-28,-259,296,81,sin(t*4)*.08+p.walk*.41+sin(p.gait)*.136*p.walk+.21*lean+(p.flutter||0))
 if(behind<1){
  c.save();c.globalAlpha*=1-behind
  sprite('profile',0,0,322,368,0,.925+.075*sin(turn),.975)
  c.restore()
 }
 if(behind>0){
  c.save();c.globalAlpha*=behind
  sprite('helmetBack',0,0,1335,371,0,.936,.975)
  c.restore()
 }
 end()
 end()
 move(0,0,.22*lean+.078*sin(hip)+r.bank,1+r.depth/2960,1)
 sprite('sash',-7+24*sin(.6+hip),-1,530,765,0,.915+.035*cos(hip),.907)
 end()
}
function crown(m,smear){
 move(m.tx,m.ty,m.angle)
 const size=.804*m.perspective
 if(smear){
  c.save();c.globalAlpha*=.129;c.transform(1,0,.19,1.27,0,0)
  sprite('gorzHead',0,0,836,302,.90194,size)
  c.restore()
 }
 sprite('gorzHead',0,0,836,302,.90194+.106*m.z,size*(1-.065*m.z*m.z),size)
 end()
}
// Cut the shaft where it passes the chest plane. Projection is linear
// along the image of a 3D line but not along the original handle.
function handleSection(m,start,stop){
 const a=screen(plus(m.grip,times(m.axis,start)))
 const b=screen(plus(m.grip,times(m.axis,stop)))
 const L=hypot(a.x-b.x,a.y-b.y)
 if(L<.12)return
 move(a.x,a.y,m.angle,L/(stop-start),(a.k+b.k)*.5)
 c.beginPath();c.rect(-1,-119,stop-start+2,238);c.clip()
 sprite('gorzRod',-start,0,261,1023,.90194,.804)
 end()
}
// An illustration may hold for a few exposure ticks at a natural
// reversal. A live clash or interrupt always supersedes the exposure.
function accentOf(p){
 if(p.state==='attack'){
  const art=strokes[p.style]?.accent
  if(art&&abs(p.t*120-art.tick)<1.51)return art
 }
 if(p.state==='wind'&&p.recoil<.04&&(p.stagger||0)<=0&&(p.bind||0)<=0&&!auraStrength(p)&&!cuffLight(p)){
  const art=casts[p.kind]?.accent
  if(art&&abs(ratio(p)-art.fraction)*p.dur*120<1.65)return art
 }
}
function accentSprite(p){
 const info=accentOf(p)
 if(!info)return false
 const img=art[5+strokes.length+info.index]
 if(!img)return false
 move(0,0,0,1/.478)
 c.drawImage(img,-604,-1074)
 end()
 return true
}
function drawHero(p,t,raw=false){
 if(!raw&&accentSprite(p))return
 if(!raw&&p.ink&&p.state==='attack'){
  move(0,0,0,1/.478)
  c.drawImage(art[5+p.style],-466,-793)
  end()
  return
 }
 const r=heroRig(p),m=r.mace,attack=p.state==='attack'
 const smear=attack&&abs(ratio(p)-moves[p.style][1]+.036)<.049
 move(r.x,r.y,r.roll)
 move(0,0,0,1-.77*r.tuck-.84*r.downed,1-.45*r.tuck-.3*r.downed)
 ribbons(t+sin(p.pose[9])*.1,p,p.walk+abs(p.flutter||0)*.76+(p.state==='dodge'?.85:0)+abs(sin(p.pose[9]))*.58)
 end()
 // Sort projected geometry in camera space. Separating arm segments
 // lets a forearm emerge from behind the tunic without redrawing it.
 const layers=[]
 const add=(z,fn)=>layers.push({z,fn})
 const leg=(i)=>add(-9+r.legs[i].base.z*.018,()=>paintLeg(r.legs[i],i))
 leg(0);leg(1)
 add(0,()=>torso(r,p,t))
 const split=abs(m.axis.z)>.001?clamp(-m.grip.z/m.axis.z,-238,751):-238
 for(const [lo,hi] of [[-238,split],[split,751]]){
  if(hi-lo<1)continue
  const z=m.grip.z+m.axis.z*(lo+hi)/2
  add(z<0?-18:300,()=>handleSection(m,lo,hi))
 }
 add(m.head.z<0?-24:518,()=>crown(m,smear))
 for(let i=1;i>=0;i--){
  const arm=r.arms[i],g=arm.c
  const holding=!i||r.grasp>.5
  // Split across the actual depth crossing. A wrist behind the chest
  // can no longer pull a visible elbow out of the foreground.
  function portion(a,b,upper){
   const paint=()=>paintArm(arm,i,upper)
   const nearZ=upper?31:148
   const farZ=upper?-27:-20
   const dx=b.x-a.x,dy=b.y-a.y,len=hypot(dx,dy)
   if(a.z*b.z>=0||len<30){
    add(a.z+b.z>0?nearZ:farZ,paint)
    return
   }
   const t=clamp(a.z/(a.z-b.z)),ang=atan2(dy,dx)
   const X=a.x+t*dx,Y=a.y+t*dy
   // A rounded cross section follows the volume of the muscle.
   // Underpaint the whole limb to avoid a seam at the occlusion.
   add(farZ,paint)
   add(nearZ,()=>{
    move(X,Y,ang+(a.z<0?pi:0))
    c.beginPath()
    c.moveTo(-900,-450);c.lineTo(-900,450);c.lineTo(-75,450)
    c.lineTo(-75,84);c.bezierCurveTo(74,81,74,-81,-75,-84)
    c.lineTo(-75,-450);c.closePath();c.clip()
    c.rotate(-ang-(a.z<0?pi:0));c.translate(-X,-Y)
    paint();end()
   })
  }
  portion(arm.a,arm.b,true);portion(arm.b,g,false)
  const handAngle=atan2(g.y-arm.b.y,g.x-arm.b.x)-.684
  const ang=holding?m.angle+1.06:handAngle
  add(g.z>=0?401+g.z*.2:-14+g.z*.015,()=>knuckleInk(i,g.x,g.y,ang,g.k*1.055))
 }
 layers.sort((a,b)=>a.z-b.z)
 for(const layer of layers)layer.fn()
 end()
}
function beastLeg(leg,i,red){
 const {a,b,c:g}=leg
 skin('haunch'+i,leg,false,1.06)
 skin('ankle'+i,leg,true,1)
 const turn=-leg.angle+(1-leg.striding)*clamp((atan2(g.y-b.y,g.x-b.x)-1.58)*.055,-.12,.08)
 sprite('toes'+i,g.x,g.y,1436,777,turn,g.k)
 ember(g.x-62,g.y+55,turn,.93*g.k,red)
}
function beastArm(arm,i,glint,red){
 const {a,b,c:g}=arm
 const ang=atan2(g.y-b.y,g.x-b.x)
 skin(i?'backarm':'upper',arm,false,i?1.16:1.18)
 skin(i?'fist':'claw',arm,true,i?1.23:1.07)
 // The ink and the colored cuff glint are children of the forearm.
 const base=i?237:271,ratio=hypot(g.x-b.x,g.y-b.y)/base
 move(b.x,b.y,ang,ratio,(i?1.23:1.07)*(b.k+g.k)*.5)
 if(red){
  move(0,0,i?2.87:2.96)
  ember(i?-192:-261,-43,0,1,red)
  end()
 }
 end()
 cuffShine(b.x,b.y,ang,i,glint)
}
function drawDiv(d,t,raw=false){
 if(!raw&&accentSprite(d))return
 const {x,y,roll,arms,legs,lean,neck}=deevRig(d),q=ratio(d),r=d.walk
 const carmine=auraStrength(d),cue=cuffLight(d)
 const fistGlow=['quake','howl'].includes(d.kind)?0:carmine
 move(x,y,roll)
 beastLeg(legs[1],1,0)
 beastLeg(legs[0],0,d.kind==='quake'?carmine:0)
 const crossed=d.kind==='guard'&&(d.state==='wind'||d.state==='strike'&&q<.45)
 if(!crossed)beastArm(arms[1],1,d.kind==='jab'?cue:0,fistGlow)
 move(0,0,lean)
 sprite('body',0,0,199,804)
 end()
 let [nx,ny]=vrot(-48,-363,lean)
 move(nx-60,ny-37,neck-.082*cue)
 sprite('mane',-2,-17,248,244,.118*sin(t*3.7)+.1*sin(t*1.9)-r*.24,.97)
 const call=a=>d.state===a
 const jaw=call('roar')?sin(pi*q):call('wind')&&d.kind==='quake'?ease(.09,.32,q)*(1-ease(.55,.88,q)):call('strike')?sin(pi*q):0
 const gape=clamp(.23+.57*cue+.096*sin(t*4.4)+jaw*.79+.37*d.recoil)
 move(0,0,0,.87)
 const face=parts.head.img
 c.drawImage(face,0,0,486,239,0-252,-239,486,239)
 c.drawImage(face,0,238,486,188,-252,-1,486,158+40*gape)
 path('M-193 -61Q-174 '+(-67+11*(1-gape))+' -142 -72Q-159 -84 -193 -61','#39282b')
 if(d.kind==='howl')ember(-174,44,-.32,.7,carmine)
 end()
 end()
 if(crossed)beastArm(arms[1],1,0,fistGlow)
 beastArm(arms[0],0,cue,fistGlow)
 end()
}
