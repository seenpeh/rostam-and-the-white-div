const arenaRadius=10.85,scenery=[]
let wind=[],ribbons=[],dustField
function garden(){
 textures.hide=texture(paper(108,112,c=>{c.drawImage(images.div,465,737,79,72,0,0,108,112)}))
 textures.chalk=texture(paper(32,32,c=>{c.fillStyle='#fff';c.fillRect(0,0,32,32)}))
 let seed=28460
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 // The two scrolls meet behind the tall blue crags. The sky extends
 // past the top row when the camera dips for a finishing stroke.
 const back=group(world)
 world.fog=new T.Fog(0xf6d9ac,10,183)
 function scroll(id,center,arc,top,base,crop){
  // Stretch only the gilded upper margin above the field of view.
  // This keeps the palace upright when a tall display reveals more sky.
  const g=weave(96,24,(u,v,i,j)=>{
   const a=center+(u-.5)*arc
   const level=(j-5)/16
   const height=level<=1?lerp(base,top,level):top+(level-1)*456
   const row=level<=1?crop*(1-level):min(.088,(level-1)*.46)
   return [sin(a)*54,height,-cos(a)*54,u,row]
  })
  mesh(back,g,flat(textures[id]))
 }
 scroll('palace',-.34,pi+.008,20.5,-21.2,1)
 scroll('miniature',pi-.34,pi+.008,23,-29,.716)
 const ground=mesh(world,new T.CircleGeometry(16.2,128),flat(textures.inlay))
 ground.rotation.x=-pi/2
 // Increase density toward the shamsa's centre, bleeding painted sand
 // under the garden so the ring is at walking distance.
 const uv=ground.geometry.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,.5+(uv.getX(i)-.5)*1.32,.5+(uv.getY(i)-.5)*1.32)
 textures.inlay.wrapS=textures.inlay.wrapT=T.MirroredRepeatWrapping
 textures.inlay.anisotropy=8
 const sprites=[[0,5,574,505],[625,0,266,511],[965,19,569,491],[8,528,508,475],[543,515,415,508],[970,595,562,395]]
 function plant(id,a,r,h,y=0,wide=1){
  const rect=sprites[id]
  const root=group(world,sin(a)*r,y,-cos(a)*r)
  root.rotation.y=-a;scenery.push(root)
  const b=photo(root,'orchard',rect,wide*h*rect[2]/rect[3],h,0,0,0,h*.094)
  if(random()>.49)b.scale.x=-1
  if(id<3||id===5)wind.push([b,random()*tau,id===5?.067:.018])
  return b
 }
 for(let i=0;i<40;i++){
  const a=tau*i/40
  const low=cos(a+.19)>.76
  plant(i%2?3:4,a,15.8+random()*2,(low?1.65:3.2)+random()*(low?1.4:4.1),-.58,1.38)
  if(i%2===0&&!low)plant(i%4===0?1:random()<.5?2:0,a+.12,15,4.3+random()*3,-.28)
 }
 for(let side of [-1,1]){
  plant(side<0?0:2,-.205+side*.633,13.7,5.8,-.23)
  plant(1,-.22+side*.458,14.4,4.06,-.4)
  plant(3,side*1.57-.31,16,11,-1.5,1.22)
 }
 for(let i=0;i<86;i++){
  const a=i*tau/86
  plant(i%4===0?4:i%3===0?3:5,a,12.55+random()*1.14,.67+random()*.96,-.15,1.34)
  if(i%2)plant(5,a,11.78,.26+random()*.46,-.035)
 }
 // The court's gateposts carry bands of inlaid enamel and the same
 // floral brocade as Rostam's doublet.
 const blue=pigment('turn'),lapis=pigment(null,'#293663'),gilt=pigment(null,'#d9a958')
 for(let a of [-1.62,-1.06,.72,1.37,2.17,2.82,3.61,4.06]){
  const plinth=group(world,sin(a)*13,0,-cos(a)*13)
  plinth.rotation.y=-a;scenery.push(plinth)
  const h=3.85+random()*.9
  form(plinth,blue,[[0,.56,.56,533,643,71],[.25,.56,.56,533,602,63],[.44,.36,.36,533,580,51],[h-.6,.28,.28,533,418,54],[h-.4,.48,.48,533,523,55],[h-.15,.48,.48,533,598,55],[h,.22,.22,533,664,58],[h+.29,0,0,533,664,58]],true,12)
  for(let [y,r] of [[.24,.54],[.47,.38],[h-.6,.31],[h-.34,.48],[h-.16,.48]])band(plinth,gilt,r,.047,y)
  ball(plinth,lapis,0,h+.27,0,.21,.33,.21,true)
  ball(plinth,gilt,0,h+.58,0,.09,.14,.09)
  const banner=weave(18,4,(u,v)=>[u*1.95,(v-.5)*(.73-.31*u)+.27*u,0,(429+u*270)/1774,(824-64*v)/887])
  const streamer=mesh(plinth,banner,flat(textures.turn))
  streamer.position.y=h-.31
  ribbons.push([streamer,a])
 }
 const motes=new T.BufferGeometry()
 const dots=new Float32Array(3*370)
 for(let j=0;j<dots.length;j+=3){
  dots[j]=random()*25-12.5;dots[j+1]=random()*7;dots[j+2]=random()*25-12.5
 }
 motes.setAttribute('position',new T.BufferAttribute(dots,3))
 dustField=new T.Points(motes,new T.PointsMaterial({size:.031,color:0xffdc8c,transparent:true,opacity:.76,depthWrite:false}))
 world.add(dustField)
}
function breeze(t){
 // Hide scenery between the tracking camera and the player at the rim.
 for(const o of scenery){
  const delta=o.position.clone().sub(hero.pos)
  const view=camera.position.clone().sub(hero.pos).setY(0)
  o.visible=delta.dot(view)<=0||abs(delta.x*view.z-delta.z*view.x)>view.length()*3.9
 }
 for(const [o,q,r] of wind)o.rotation.z=r*(sin(t*1.6+q)+.36*sin(t*3.7+q)+shake*3)
 for(const [r,a] of ribbons){
  const p=r.geometry.attributes.position
  for(let i=0;i<p.count;i++){
   const u=p.getX(i)/1.95
   p.setZ(i,.21*sin(10*u-t*5+a)*u)
   p.setY(i,(Math.floor(i/19)*.25-.5)*(.73-.31*u)+(.13+sin(7*u-t*4+a)*.16)*u)
  }
  p.needsUpdate=true
 }
 dustField.rotation.y=t*.043
 dustField.position.y=sin(t*.64)*.36
}
