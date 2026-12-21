// Optional offline authoring tool. Run with Node + sharp. Gameplay only needs
// the baked atlases. Coordinates in joints.json are at 35% of trimmed cel size:
// face, waist, far elbow/cuff, near elbow/cuff, far ankle, near ankle.
const fs=require('node:fs'),sharp=require('sharp')
const atlas=require('./atlas.json'),anchors=require('./anchors.json')
const joints=require('./joints.json'),wrists=require('./wrists.json')
const names=require('./sheets.json'),tracks=require('./choreography.cjs')
const {hypot,sqrt,min,max,round,sin,cos,atan2}=Math
const clip=(v,r)=>max(-r,min(v,r))
const transition=require('./spacing.cjs'),accents=require('./accents.json')
const pairs=new Map()
for(const [id,track] of Object.entries(tracks)){
 const keys=track.replace(' * ',' ').split(' ').map(t=>t.split(':')[0])
 keys.forEach((a,i)=>{
  const step=transition(id,a,keys[i+1],keys[0])
  if(step&&!pairs.has(step.key))pairs.set(step.key,[a,step.next])
 })
}
function readPose(key){
 const sheet=names[key[0]]
 const [x,y,w,h,ox,oy,s,tx,ty]=atlas[sheet][+key[1]-1]
 const points=[]
 for(let i=0;i<16;i+=2)points.push([(joints[key][i]/.35-ox)*s,(joints[key][i+1]/.35-oy)*s])
 const [head,hip]=points
 // Shoulder girdle is offset toward the leading arm. The two sockets
 // stay tied to the same chest even when the forearms cross.
 for(const side of [-1,1])points.push([hip[0]*.59+head[0]*.41+side*65,hip[1]*.33+head[1]*.67])
 return {key,sheet,x,y,w,h,ox,oy,s,tx,ty,points}
}
// Project the arc halfway between two foreshortened bone directions.
// Infer depth from projected length, then bisect on the unit sphere.
// Limit turns when the opposite pose reveals the other side of a limb.
function halfArc(a,b,i,j){
 const bone=p=>[p[j][0]-p[i][0],p[j][1]-p[i][1]]
 const [x,y]=bone(a),[u,v]=bone(b)
 const length=max(108,hypot(x,y),hypot(u,v))
 const z=(x,y)=>sqrt(max(0,length*length-x*x-y*y))
 const r=length/hypot(x+u,y+v,z(x,y)+z(u,v))
 if(!Number.isFinite(r))return [0,0,0]
 const turn=atan2(x*v-y*u,x*u+y*v)
 return [clip((x+u)*(r-.5),12),clip((y+v)*(r-.5),12),clip(turn*.5,.32)]
}
function skin(a,b,id){
 const offsets=a.map(([x,y],i)=>{
  const dx=b[i][0]-x,dy=b[i][1]-y
  const f=min(.5,(i<2?48:i===6||i===7?49:80)/max(1,hypot(dx,dy)))
  return [dx*f,dy*f,0]
 })
 for(const [i,j] of [[8,2],[2,3],[9,4],[4,5]]){
  const [x,y,turn]=halfArc(a,b,i,j)
  offsets[j][0]+=x;offsets[j][1]+=y
  offsets[j][2]=turn
 }
 // Separate the upward flight from the tucked landing pose.
 if(id==='V4-V5'){
  offsets[2]=[-30,-50,.26];offsets[3]=[-23,-91,.5]
  offsets[4]=[4,-50,.22];offsets[5]=[-20,-85,.55]
 }
 const trunk=halfArc(a,b,1,0)[2]
 offsets[0][2]=clip(trunk,.09)
 offsets[1][2]=clip(trunk,.045)
 // A glove, head or planted foot keeps a rigid core. Spread the remaining
 // weight across the surrounding tissue. Pin the mane behind the skull.
 const radii=[65,78,40,48,40,48,67,67,52,52]
 function vertex(x,y){
  let sx=0,sy=0,sum=0
  for(let i=0;i<a.length;i++){
   const [px,py]=a[i],dx=x-px,dy=y-py
   const [u,v,r]=offsets[i],dist=(dx*dx+dy*dy)/(radii[i]**2)
   const weight=1/(.34+dist)**2
   sx+=(u+dx*(cos(r)-1)-dy*sin(r))*weight
   sy+=(v+dy*(cos(r)-1)+dx*sin(r))*weight
   sum+=weight
  }
  return [sx/sum,sy/sum]
 }
 return vertex
}
// Keep one unbroken contour at an occlusion. Use the drawing that already
// shows the leading hand, open shoulder, raised sole or trailing mane.
const lead=new Set('B5-P1 P2-P3 B5-J1 J3-J4 B6-D2 D2-D3 Q1-Q2 Q4-Q5 K4-K5 D1-K5 O1-O3 O3-O4 B1-V1 V2-V3 V4-V5 R3-R4 U2-U3 D4-D5 N1-N2 N4-N5 X1-X2 X4-X5 M2-M3 M5-M6'.split(' '))
const spacing=12,margin=135
function makeMesh(a,b,id){
 const cols=Math.ceil(a.w/spacing)+1,rows=Math.ceil(a.h/spacing)+1
 const offset=skin(a.points,b.points,id),mesh=[]
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const x=i*spacing,y=j*spacing
  const [u,v]=offset((x-a.ox)*a.s,(y-a.oy)*a.s)
  mesh.push([x,y,u/a.s,v/a.s])
 }
 // Limit strain across each edge and both diagonals. A crossed wrist
 // cannot drag a lip or a horn through the forearm.
 for(let n=0;n<12;n++){
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const k=i+j*cols
   if(i)relax(mesh[k],mesh[k-1])
   if(j)relax(mesh[k],mesh[k-cols])
   if(i&&j)relax(mesh[k],mesh[k-cols-1])
   if(i&&j+1<rows)relax(mesh[k],mesh[k+cols-1])
  }
 }
 // Keep the standing foot on the original floor.
 for(const p of mesh){
  const weight=max(0,min(1,1-(a.oy-p[1])/56))
  p[3]*=1-weight
 }
 function pin(x,y){
  const i=min(cols-2,max(0,Math.floor(x/spacing))),j=min(rows-2,max(0,Math.floor(y/spacing)))
  const u=x/spacing-i,v=y/spacing-j,k=i+cols*j
  const d=n=>(1-v)*((1-u)*mesh[k][n]+u*mesh[k+1][n])+v*((1-u)*mesh[k+cols][n]+u*mesh[k+cols+1][n])
  return [x+d(2),y+d(3)]
 }
 return {mesh,cols,rows,pin}
}
function relax(a,b){
 const x=b[2]-a[2],y=b[3]-a[3],d=hypot(x,y)
 const limit=.39*hypot(a[0]-b[0],a[1]-b[1])
 if(d<=limit)return
 const f=(d-limit)/d*.5
 a[2]+=f*x;a[3]+=f*y;b[2]-=f*x;b[3]-=f*y
}
function triangle(A,B,C,src,dst){
 const x=A[0]+A[2],y=A[1]+A[3]
 const ax=B[0]+B[2]-x,ay=B[1]+B[3]-y,bx=C[0]+C[2]-x,by=C[1]+C[3]-y
 const det=ax*by-bx*ay
 if(det<=0)throw Error('Fold in skin at '+A)
 const top=Math.ceil(y+min(0,ay,by)),bottom=y+max(0,ay,by)
 const left=Math.ceil(x+min(0,ax,bx)),right=x+max(0,ax,bx)
 for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
  const u=((i-x)*by-(j-y)*bx)/det,v=((j-y)*ax-(i-x)*ay)/det
  if(u< -1e-6||v< -1e-6||u+v>1.000001)continue
  const px=A[0]+(B[0]-A[0])*u+(C[0]-A[0])*v,py=A[1]+(B[1]-A[1])*u+(C[1]-A[1])*v
  const ix=px|0,iy=py|0
  if(ix>=src.w-1||iy>=src.h-1)continue
  const q=(ix+iy*src.w)*4,t=(i+margin+(j+margin)*dst.w)*4
  const f=px-ix,g=py-iy,r=q+src.w*4,s=src.data
  for(let k=0;k<4;k++)dst.data[t+k]=round((1-g)*((1-f)*s[q+k]+f*s[q+4+k])+g*((1-f)*s[r+k]+f*s[r+4+k]))
 }
}
async function bake(id,keys){
 // Ten changes of silhouette have their own paintings. No morph or
 // blend touches the calligraphic smears or the joined fists.
 if(accents[id]){
  const [sheet,[left,top,width,height,...rest],root,cuffs,hands]=accents[id]
  const input=await sharp(__dirname+'/'+sheet+'.webp').extract({left,top,width,height}).png().toBuffer()
  return {id,input,width,height,root,cuffs,hands,cell:[width,height,...rest]}
 }
 if(lead.has(id))keys.reverse()
 let [a,b]=keys.map(readPose)
 a.data=await sharp(__dirname+'/'+a.sheet+'.webp').extract({left:a.x,top:a.y,width:a.w,height:a.h}).ensureAlpha().raw().toBuffer()
 const {mesh,cols,rows,pin}=makeMesh(a,b,id)
 const w=a.w+margin*2,h=a.h+margin*2,data=Buffer.alloc(w*h*4),dst={w,data}
 for(let j=1;j<rows;j++)for(let i=1;i<cols;i++){
  const k=i+cols*j
  triangle(mesh[k-cols-1],mesh[k-cols],mesh[k-1],a,dst)
  triangle(mesh[k],mesh[k-1],mesh[k-cols],a,dst)
 }
 let l=w,t=h,r=0
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[4*(x+y*w)+3]>6){
  l=min(l,x-2);r=max(r,x+2);t=min(t,y-2)
 }
 const ox=margin+a.ox-l,oy=margin+a.oy-t
 const project=(p,relative)=>p.flatMap((x,i)=>i%2?[]:pin(x+(relative?a.ox:0),p[i+1]+(relative?a.oy:0)).map((v,j)=>round(v-(j?a.oy:a.ox))))
 const tip=a.tx==null?[]:project([a.tx,a.ty],true)
 const root=project(anchors[a.key],false).map((x,i)=>round(x*a.s))
 const cuffs=wrists[a.key]?project(wrists[a.key],true):tip
 const hands=project(joints[a.key].slice(4,12).map(v=>v/.35),false)
 const width=r-l+1,height=margin+a.h-t+2
 const input=await sharp(data,{raw:{width:w,height:h,channels:4}}).extract({left:l,top:t,width,height}).png().toBuffer()
 return {id,input,width,height,root,cuffs,hands,cell:[width,height,ox,oy,a.s,...tip]}
}
async function build(){
 const result={files:[],poses:{}},all=[...pairs]
 for(let start=0;start<all.length;start+=9){
  const cells=await Promise.all(all.slice(start,start+9).map(([id,keys])=>bake(id,keys)))
  const width=max(...cells.map(c=>c.width))+8,height=max(...cells.map(c=>c.height))+8
  const layers=cells.map(({id,input,cell,root,cuffs,hands},i)=>{
   const left=4+i%3*width,top=4+Math.floor(i/3)*height
   result.poses[id]=[[result.files.length,left,top,...cell],root,cuffs,hands]
   return {input,left,top}
  })
  const file='interval'+(result.files.length+1)+'.webp'
  await sharp({create:{width:width*3,height:height*3,channels:4,background:'#00000000'}})
   .composite(layers).webp({quality:86,effort:4}).toFile(__dirname+'/'+file)
  result.files.push(file)
 }
 fs.writeFileSync(__dirname+'/intervals.json','{\n "files":'+JSON.stringify(result.files)+',\n "poses":{\n'+Object.entries(result.poses).map(([key,v])=>'  "'+key+'":'+JSON.stringify(v)).join(',\n')+'\n }\n}\n')
 console.log(all.length+' shared intermediate poses')
}
build()
