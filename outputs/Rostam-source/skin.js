// Bind the ink and textile textures once, in along-bone coordinates.
// Each column contains a pair of vertices. Store weights for the shared
// parent/child joint so a bend also moves the skin on the adjacent bone.
const skins={}
function bindSkin(id,ox,oy,ex,ey,half,pad,flex){
 const l=hypot(ex-ox,ey-oy),angle=atan2(ey-oy,ex-ox)
 const img=surface(Math.ceil(l+2*pad),half*2,()=>sprite(id,pad,half,ox,oy,-angle))
 const columns=[-pad/l,0,.225,.5,.775,1,1+pad/l].map(t=>({
  t,u:t*l+pad,
  parent:.46*(1-ease(0,.49,t)),child:.46*ease(.51,1,t),
  swell:flex*sin(pi*clamp(t))**2
 }))
 skins[id]={img,l,half,columns}
}
for(let i=0;i<2;i++){
 bindSkin('arm'+i,588,146,653,282,108,87,.096)
 bindSkin('forearm'+i,655,280,859,450,99,85,.052)
 bindSkin('thigh'+i,1389,124,1397,365,131,87,.046)
 bindSkin('shin'+i,1397,365,1370,666,121,88,.019)
 bindSkin('haunch'+i,1415,318,1428,557,137,98,.051)
 bindSkin('ankle'+i,1428,557,1436,777,155,108,.024)
}
bindSkin('backarm',868,674,726,825,153,119,.072)
bindSkin('upper',920,306,806,425,162,135,.079)
bindSkin('claw',806,425,806+271*cos(-2.96),425+271*sin(-2.96),169,160,.022)
bindSkin('fist',726,825,726+237*cos(-2.87),825+237*sin(-2.87),166,114,.019)

// Two textured triangles per quad. Expand the clip by less than one
// screen pixel to suppress antialiasing cracks along shared edges.
function textile(img,u,v,du,dv,A,B,C){
 const m=(B.x-A.x)/du,n=(B.y-A.y)/du,h=(C.x-A.x)/dv,k=(C.y-A.y)/dv
 if(abs(m*k-h*n)<.002)return
 c.save()
 c.transform(m,n,h,k,A.x,A.y)
 const x=sign(du)*1.75,y=sign(dv)*1.75
 c.beginPath();c.moveTo(-x,-y);c.lineTo(du+x*2.4,-y);c.lineTo(-x,dv+y*5)
 c.closePath();c.clip()
 const sx=max(0,min(u,u+du)-4),sw=min(img.width-sx,abs(du)+8)
 c.drawImage(img,sx,0,sw,img.height,sx-u,-v,sw,img.height)
 c.restore()
}
function skin(id,joint,distal,width){
 const {img,l,half,columns}=skins[id],{a,b,c:g}=joint
 const from=distal?b:a,to=distal?g:b
 const t1=atan2(b.y-a.y,b.x-a.x),t2=atan2(g.y-b.y,g.x-b.x)
 const axis=distal?t2:t1
 const bend=clamp(atan2(sin(t2-t1),cos(t2-t1)),-1.59,1.59)
 const flex=1-dot3(unit3(minus(joint.mid,joint.base)),unit3(minus(joint.end,joint.mid)))
 const len=hypot(to.x-from.x,to.y-from.y)
 // Preserve a rounded end even when the bone is pointing into the lens.
 const ext=clamp(len/l,.67,1.18)
 let last
 for(const col of columns){
  const {t,u}=col,q=clamp(t)
  const shoulder=distal?col.parent:0,elbow=distal?0:col.child
  const angle=axis+(elbow-shoulder)*bend
  const f=lerp(from.k,to.k,q)*width*(1+.51*flex*col.swell)
  const along=len*q+(t-q)*l*ext
  const x=from.x+cos(axis)*along,y=from.y+sin(axis)*along
  // Cap the shear at extreme foreshortening. No vertex may invert the
  // miter at the elbow or knee when its face turns away from the lens.
  const shear=clamp(sin(angle-axis)*half*f,-len*.212,len*.212)
  const reach=cos(angle-axis)*half*f
  const dx=-sin(axis)*reach-cos(axis)*shear,dy=cos(axis)*reach-sin(axis)*shear
  const top={x:x-dx,y:y-dy},bottom={x:x+dx,y:y+dy}
  if(last){
   textile(img,last.u,0,u-last.u,half*2,last.top,top,last.bottom)
   textile(img,u,2*half,last.u-u,-half*2,bottom,last.bottom,top)
  }
  last={top,bottom,u}
 }
}

// Wrap four fingers across the shaft and close the thumb over the index.
// Coordinates are in the hand frame. The little finger trails the grip.
function knuckleInk(i,x,y,angle,k){
 move(x,y,angle-.92,k,k)
 sprite('grip'+i,0,0,860,451,.92,1.045)
 const outline=i?'#502916':'#793815'
 const welt=grad(-38,16,31,36,...(i?['#925235','#bd825a','#83472d']:['#ba7446','#e7aa72','#b56d43']))
 path('M-33 -11 C-22 -33 -11 -29 0 -25 Q11 -29 21 -20 Q36 -19 40 -3 Q49 6 41 20 L28 36 Q14 46 6 38 Q-4 44 -11 33 Q-23 36 -27 24 Q-41 19 -33 -11',welt,outline,2.6)
 path('M-29 -15 Q-11 -23 0 -9 Q8 -3 13 11 Q12 21 1 17 L-13 8 Q-21 10 -22 16 L-34 15',welt,outline,2)
 path('M-27 24Q-16 20 -11 13 M-11 33Q-2 30 3 20 M6 38Q16 35 21 21 M28 36Q36 26 37 17 M-8 3L0 9',null,outline,2.25)
 path('M-21 -11Q-12 -16 -5 -10 M-3 -16L4 -13 M14 -11L20 -8 M28 0L33 2 M27 21L25 25 M8 24L5 27',null,i?'#d4a67a':'#ffe0a4',2.6)
 end()
}
