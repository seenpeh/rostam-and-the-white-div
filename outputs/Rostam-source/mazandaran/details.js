// Source rectangles are isolated by an alpha gutter. Filter once at 3x
// fighting size so scaling down the gold filigree doesn't shimmer in motion.
const headRects=[[138,0,432,590],[684,0,428,590],[130,592,430,658],[670,592,430,658]]
const headCache=[]
function headStudy(i,x,y,h,angle){
 const [sx,sy,w,v]=headRects[i]
 const tile=headCache[i]??=surface(Math.round(204*w/v),204,()=>{
  c.imageSmoothingQuality='high'
  c.drawImage(art[portraitIndex],sx,sy,w,v,0,0,Math.round(204*w/v),204)
 })
 move(x,y,angle*pi/180,h/204)
 c.drawImage(tile,-tile.width/2,-102)
 end()
}
function portraitDetail(key){
 // Keep the original occlusion when a hand, shaft or shoulder crosses the face.
 const pin=facePins[key]
 if(!pin)return
 const [x,y,h,r,i=0]=pin,[px,py]=anchorsC[key]
 headStudy(i,px+x-30,py+y-15,h,r)
}

// Cuff centers in trimmed source pixels relative to the figure's root.
// The ground and brush pins on the stomp track the foot, independently.
const wristPins={
 P2:[-191,-271],D2:[-130,-263],D3:[-165,-260],Q2:[130,-311],Q3:[128,-278],
 K3:[-64,-275],K4:[-141,-290,-69,-303],K5:[-168,-273,16,-265],
 O3:[-26,-345],O4:[-61,-358],V4:[-167,-343,140,-372],V5:[-54,-133,-185,-155],
 R1:[-117,-235,110,-223],R2:[-145,-166,61,-143],R3:[-148,-283,52,-273],R4:[-153,-274,135,-265],R5:[-143,-291,146,-269]
}
let cuffMask
function wristLight(p,pose){
 const red=auraStrength(p),white=cuffLight(p)
 if(!red&&!white)return
 const [idx,x,y,w,h,ox,oy,,hx,hy]=pose.cell
 const pins=wristPins[pose.key]||[hx,hy]
 if(pins[0]==null)return
 // Alpha-mask the colored glaze to the painted hand, leaving only a faint
 // wash outside the silhouette. Never sample beyond this cel into a neighbor.
 const mask=cuffMask??=surface(144,144,()=>{})
 const g=mask.getContext('2d')
 for(let i=0;i<pins.length;i+=2){
  const u=pins[i],v=pins[i+1],a=ox+u-72,b=oy+v-72
  const l=max(0,a),t=max(0,b),rw=min(w,a+144)-l,rh=min(h,b+144)-t
  g.clearRect(0,0,144,144)
  g.drawImage(art[idx],x+l,y+t,rw,rh,l-a,t-b,rw,rh)
  g.globalCompositeOperation='source-in'
  const color=g.createRadialGradient(72,72,5,72,72,red?69:50)
  color.addColorStop(0,red?'#ff361fde':'#fffdf3e8')
  color.addColorStop(.47,red?'#fc2116a4':'#fff9e893')
  color.addColorStop(1,red?'#b3070800':'#fff7dd00')
  g.fillStyle=color;g.fillRect(0,0,144,144)
  g.globalCompositeOperation='source-over'
  move(u,v)
  c.globalAlpha*=red?.72*red:.83*white
  glow(0,0,red?82:59,red?78:57,red?'#fd281982':'#fff7e477')
  c.drawImage(mask,-72,-72)
  end()
 }
}

// Clear only the old outer profile under the replacement. The plume, neck,
// shoulder silhouette and the hand in front of the chest stay in the cel.
function drawCel(key){
 const [idx,x,y,w,h,ox,oy,s]=paintingsC[key],pin=facePins[key]
 if(pin){
  const [a,b,size,r]=pin,[px,py]=anchorsC[key]
  c.save()
  c.beginPath()
  c.rect(-ox*s,-oy*s,w*s,h*s)
  c.save()
  c.translate(px+a-30,py+b-15)
  c.rotate(r*pi/180)
  c.scale(size,size)
  c.moveTo(.01,-.53)
  c.lineTo(.60,-.53)
  if(/^(E[5-7]|C14|F16|H1[126]|W[345]|S[25]|T5|L[5-8])$/.test(key)){
   c.lineTo(.43,.11);c.lineTo(.19,.11)
  }else{
   // Leave room for the original fur collar below the beard.
   const free=/^(F[259]|F17|S10|I[1-9]|I1[012]|G[5-9]|G1[012])$/.test(key)
   c.lineTo(.60,free?.57:.40);c.lineTo(.28,free?.57:.42);c.lineTo(.16,.36)
  }
  c.lineTo(.10,.18);c.lineTo(-.05,.05)
  c.closePath()
  c.restore()
  c.clip('evenodd')
 }
 c.drawImage(art[idx],x,y,w,h,-ox*s,-oy*s,w*s,h*s)
 if(pin){c.restore();portraitDetail(key)}
}

// These pairs have closely matching silhouettes and the same visible limbs.
// Only interpolate pigment across those pairs. A second mace or a transparent
// arm would be especially distracting on the faster changes of drawing.
const matchedCels=new Set([
 'I2/I4','B1/B2','B2/B3','B3/B4','B1/B5','B1/K1','A1/B1',
 'J3/J4','K5/K6','B5/J1','B5/P6','R4/R5','P5/P6','A1/A6','B5/P1'
])
let tweenSurface
function interpolateCel(pose){
 const {key,neighbor,mix,angle,slide,lift}=pose
 if(mix<.035||!matchedCels.has(key<neighbor?key+'/'+neighbor:neighbor+'/'+key)){
  drawCel(key)
  return
 }
 // Accumulate premultiplied samples on transparent black. The weights sum
 // to one even at the midpoint, so no scenery shows through opaque figures.
 const layer=tweenSurface??=surface(700,580,()=>{})
 const dest=c
 c=layer.getContext('2d')
 c.clearRect(0,0,700,580)
 move(360,555)
 c.globalAlpha=1-mix
 drawCel(key)
 c.globalCompositeOperation='lighter'
 c.globalAlpha=mix
 // Register the second painting in the first one's local coordinates.
 c.translate(-slide,-lift)
 c.rotate(-angle)
 drawCel(neighbor)
 end()
 c=dest
 c.drawImage(layer,-360,-555)
}
