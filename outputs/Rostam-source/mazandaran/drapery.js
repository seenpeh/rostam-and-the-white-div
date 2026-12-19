// The drawings provide the anatomy. Each free edge is a separate pinned
// strip with seven bending links. Carry only the angles and velocities
// across a pose cut, never the previous attachment position.
const linksPerStrip=7,stripSize=linksPerStrip*4
function advancePainting(p,isR,dt){
 const pose=paintedPose(p,isR)
 const face=isR?p.face:-p.face
 const root=face*p.x+pose.dx,altitude=p.y-p.air+pose.dy
 const fresh=!p.drape||p.clothFace!==face
 if(fresh){p.drape=new Float32Array(2*stripSize);p.strokes=[];p.brushTip=null}
 const speed=fresh?0:clamp((root-p.fabricX)/dt,-900,900)
 const lift=fresh?0:clamp((altitude-p.fabricY)/dt,-620,620)
 const turn=fresh?0:clamp((pose.lean-p.fabricLean)/dt,-3,3)
 p.fabricX=root;p.fabricY=altitude;p.fabricLean=pose.lean;p.clothFace=face
 const motion=clamp(speed/550,-1,1)*(isR?1:-1)
 const swing=clamp((isR?p.flutter||0:turn*.22)+turn*.19,-1,1)
 const fabric=p.drape
 for(let strip=0;strip<2;strip++){
  const start=strip*stripSize,frequency=strip?23:31
  const flow=(strip?.15:.21)*sin(tm*5.7+strip)+(gust*.33-.12*motion)
  const bend=flow-.46*lift/620+(strip?-.31:.46)*swing
  const twist=sin(tm*3.4+strip)*.15+swing*.62
  for(let i=0;i<linksPerStrip;i++){
   const j=start+i*4
   for(let axis=0;axis<2;axis++){
    const at=j+axis*2,target=axis?twist:bend
    const goal=i?.77*fabric[at-4]+.23*target:target
    // Damped angular spring. The wave travels toward the lighter tip.
    const a=frequency*frequency*(goal-fabric[at])-1.47*frequency*fabric[at+1]
    fabric[at+1]+=a*dt
    fabric[at]=clamp(fabric[at]+fabric[at+1]*dt,-.83,.83)
   }
  }
 }
 recordBrush(p,pose,isR,face)
 if(!isR)recordHands(p,pose,face)
}

// Extrude a tapered ribbon through a 3D centerline. Adjacent spans share
// both edge vertices. Twist foreshortens the silk without scaling the body.
function drapeMesh(fabric,strip,x,y,dir,length,width,rest,phase,clock){
 const mesh=[],start=strip*stripSize,spans=linksPerStrip*(strip?1:3)
 let z=0
 for(let i=0;i<=spans;i++){
  const t=i/spans,link=t*(linksPerStrip-1),k=Math.floor(link)
  const j=start+4*k,next=start+4*min(k+1,linksPerStrip-1)
  const wave=phase+clock*5.4-t*5.8
  // Subdivide hair links so the tips curl like the ink locks in the mane.
  const curl=strip?0:ease(.23,.72,t)*sin(phase*1.7+clock*3.6-t*16)*(dir>0?.89:.49)
  const angle=rest+lerp(fabric[j],fabric[next],link-k)+.24*sin(wave)+.12*sin(2*wave+.8)+curl
  const yaw=lerp(fabric[j+2],fabric[next+2],link-k)+.16*sin(wave+.7),r=length/spans
  const twist=.8*yaw+.37*cos(wave*1.35)
  const half=width*(.94+.16*cos(wave))*(1-t*t*.98)*cos(twist)
  const projection=1/(1-z/880)
  mesh.push({x,y,nx:-dir*sin(angle)*half*projection,ny:cos(angle)*half*projection})
  x+=dir*cos(angle)*cos(yaw)*r*projection
  y+=sin(angle)*cos(yaw)*r*projection
  z+=sin(yaw)*r
 }
 return mesh
}
// Quadratic curves through shared midpoints keep the woven borders smooth.
function silkEdge(mesh,k,back=false){
 const step=back?-1:1,first=back?mesh.length-1:0,last=back?0:mesh.length-1
 const firstPoint=mesh[first]
 let x=firstPoint.x+k*firstPoint.nx,y=firstPoint.y+k*firstPoint.ny
 if(back)c.lineTo(x,y);else c.moveTo(x,y)
 for(let i=first+step;i!==last+step;i+=step){
  const pt=mesh[i],u=pt.x+k*pt.nx,v=pt.y+k*pt.ny
  c.quadraticCurveTo(x,y,(x+u)/2,(y+v)/2)
  x=u;y=v
 }
 c.lineTo(x,y)
}
function looseEnds(p,pose,isR,clock){
 if(!p.drape||/^(F([5-9]|1[02345])|X[234]|N[56])$/.test(pose.key))return
 const [x,y,bx,by]=anchorsC[pose.key]
 const dir=isR?-1:1
 // Tufts emerge from beneath the original contour, behind the figure.
 for(let i=0;i<(isR?2:3);i++){
  const tuft=drapeMesh(p.drape,0,x,y+i*(isR?3:13),dir,isR?65+i*10:113+i*9,isR?3.9:7.7,(isR?.02:-.34)+i*.115,1+i*.73,clock)
  c.beginPath();silkEdge(tuft,1);silkEdge(tuft,-1,true)
  paint(isR?'#bb3023':'#dcc9ce',isR?'#6c2c24':'#72556a',1)
  c.beginPath();silkEdge(tuft,-.37)
  paint(null,isR?'#ff9b50':'#f8e6d8',1.15)
 }
 const sash=drapeMesh(p.drape,1,bx,by,dir,isR?114:135,isR?7.2:9,isR?.43:.61,4,clock)
 c.beginPath();silkEdge(sash,1);silkEdge(sash,-1,true)
 paint(isR?'#ab2a1c':'#136554','#542d2c',1.55)
 for(const edge of [-.68,.64]){
  c.beginPath();silkEdge(sash,edge)
  paint(null,'#efba66',1.15)
 }
 for(let i=3;i<7;i++){
  const a=sash[i]
  oval(a.x,a.y,1.3,1.3,'#ffdea1')
 }
 const tip=sash[linksPerStrip]
 oval(tip.x,tip.y,2.4,2.9,'#f3bf52','#764227',1)
}
