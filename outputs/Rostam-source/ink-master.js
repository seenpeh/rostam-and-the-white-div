// Production art for the eleven whole-figure cels. Only used by draw-cels.cjs.
// Coordinates in the original costume atlas, centered at the painted sash.
// Each entry contains a continuous near-arm silhouette, the flexor folds,
// cloth pulled from the front knee and the contours of the streaming sash.
// These are independent pen drawings. No runtime bone transforms are applied
// to a baked figure. The grip registration is taken from the contact pose.
const drawings=[
 // Overhead
 ['M-73 -313C-37 -389 39 -366 69 -301C126 -284 132 -239 194 -210Q244 -220 273 -190L219 -106Q183 -78 121 -109C62 -145 14 -141 -24 -192Q-111 -252 -73 -313Z',
 'M-61 -260Q-68 -219 3 -203C40 -181 70 -191 87 -166Q139 -116 191 -147M18 -308Q38 -273 85 -266',
 'M140 78C210 85 256 192 390 140Q315 190 214 144M353 211L280 209',
 'M-136 13Q-289 13 -402 -61T-679 -124Q-523 -42 -425 3Q-214 76 -111 53'],
 // Rising
 ['M-224 -340C-199 -420 -90 -405 -60 -346C-14 -349 18 -303 80 -306Q145 -293 174 -255L152 -193Q117 -174 32 -182C-38 -184 -58 -211 -109 -214C-196 -215 -249 -286 -224 -340Z',
 'M-209 -304Q-206 -255 -129 -264C-84 -262 -49 -236 -13 -242Q26 -227 67 -243M-108 -333Q-80 -292 -46 -291',
 'M93 91Q164 111 219 170T346 205M301 240Q253 258 203 216',
 'M-128 27C-362 104 -468 243 -791 147C-488 302 -355 188 -132 65Z'],
 // Level sweep
 ['M-56 -310C-17 -384 81 -357 93 -284Q143 -261 168 -180L231 -165L246 -95Q176 -15 99 -53C62 -69 54 -108 20 -131Q-85 -190 -56 -310Z',
 'M-37 -282Q-63 -217 12 -204C68 -197 33 -144 132 -136M40 -305Q59 -253 89 -248',
 'M131 49C251 52 295 126 429 99Q372 150 274 116M393 173L332 177',
 'M-130 12C-398 -92 -602 45 -851 -113Q-697 70 -410 43Q-201 37 -135 68Z'],
 // Standard slam
 ['M-60 -340C-29 -395 62 -382 84 -323C144 -317 178 -262 212 -249Q261 -270 297 -238L251 -144Q225 -113 140 -143C56 -156 6 -179 -39 -223Q-96 -284 -60 -340Z',
 'M-44 -308Q-48 -227 29 -239Q104 -182 176 -202M18 -338Q32 -309 70 -295',
 'M106 69Q182 77 270 161Q340 187 386 141M347 210Q317 218 270 194',
 'M-140 34C-287 -45 -444 -146 -702 -82C-468 -82 -337 31 -131 72Z'],
 // Rising heavy
 ['M-119 -288C-105 -365 -13 -375 39 -302C112 -286 103 -236 161 -197Q206 -204 252 -192L260 -114Q216 -46 106 -88C42 -128 11 -132 -45 -165C-108 -198 -137 -243 -119 -288Z',
 'M-102 -268Q-94 -209 -29 -214Q44 -144 146 -142M-28 -306Q-19 -273 3 -273',
 'M124 89C211 88 264 228 369 197M350 244Q312 260 274 241',
 'M-119 21C-378 53 -521 233 -731 185Q-583 290 -354 162L-118 69Z'],
 // Pivot
 ['M-116 -326C-73 -411 7 -366 32 -308C94 -288 114 -235 152 -219Q206 -230 233 -189L205 -119Q147 -72 61 -122C16 -146 -30 -158 -66 -201C-97 -229 -135 -269 -116 -326Z',
 'M-95 -296Q-105 -236 -40 -239Q22 -165 114 -166M-33 -322Q-19 -292 5 -281',
 'M147 110C197 108 255 190 363 173M341 236Q301 244 219 206',
 'M-124 9C-342 -107 -551 55 -783 -129Q-656 71 -351 21Q-218 8 -120 68Z'],
 // Shift sweep
 ['M-101 -331C-68 -412 12 -374 45 -309C121 -283 90 -246 144 -211Q207 -212 224 -173L197 -100C99 -64 61 -127 0 -156C-68 -187 -139 -257 -101 -331Z',
 'M-81 -305Q-86 -229 -24 -239C4 -215 21 -167 99 -162M-20 -337Q-15 -289 18 -285',
 'M75 66Q156 89 236 164T369 168M319 217Q260 221 230 201',
 'M-119 34C-304 19 -462 -42 -710 9C-448 14 -263 108 -124 69Z'],
 // Diagonal
 ['M-81 -381C-48 -455 49 -427 71 -351C119 -318 92 -274 132 -222L220 -213L212 -131Q147 -73 64 -117C17 -136 13 -200 -39 -235Q-99 -273 -81 -381Z',
 'M-63 -351Q-68 -278 -5 -272C37 -251 -13 -192 96 -177M12 -379Q23 -329 47 -318',
 'M81 37C181 58 283 109 397 67M356 133Q317 142 245 129',
 'M-148 12C-384 9 -520 -146 -733 -149Q-455 11 -124 61Z'],
 // Crescent Lift
 ['M-151 -302C-129 -384 -36 -362 -1 -303C78 -280 77 -235 137 -220C183 -228 222 -205 254 -179L201 -102Q121 -52 41 -121C10 -154 -51 -118 -114 -194Q-170 -231 -151 -302Z',
 'M-137 -285Q-119 -209 -63 -213Q1 -155 111 -163Q163 -166 189 -189M-57 -325Q-43 -284 -9 -275',
 'M121 114C187 121 240 211 356 193M347 245Q284 262 205 212',
 'M-135 20C-401 121 -386 301 -746 183C-422 379 -303 153 -137 72Z'],
 // Whirling Gale
 ['M-54 -315C-20 -396 77 -357 92 -284C167 -254 123 -211 201 -175L275 -185L284 -89Q199 -16 125 -62C88 -83 75 -113 27 -134Q-82 -194 -54 -315Z',
 'M-30 -289Q-40 -214 29 -213C99 -203 77 -123 162 -113M55 -315Q58 -279 90 -253',
 'M168 112Q222 109 309 182Q345 193 393 152M362 234Q282 226 238 201',
 'M-113 3C-403 -134 -560 32 -832 -149C-577 100 -287 -12 -137 56Z'],
 // Mountain Fall
 ['M-56 -380C-18 -466 84 -429 96 -354Q144 -317 145 -245Q222 -246 246 -196L232 -130Q117 -82 58 -125C13 -147 36 -210 -17 -221Q-94 -276 -56 -380Z',
 'M-44 -348Q-47 -289 13 -278C67 -253 28 -193 106 -178M39 -392Q55 -353 88 -337',
 'M59 83Q188 138 387 112M373 166Q262 196 148 164',
 'M-130 6C-364 -91 -370 -316 -719 -251C-443 -186 -339 -18 -120 44Z']
]
// Register the painted accents to each exposure. Only scale along
// the bone, keeping the thickness of the muscle across the arm.
const pins=[
 [-12,-282,168,-149,345,159],[-152,-306,70,-240,282,213],[8,-281,168,-118,371,107],
 [0,-295,200,-194,341,160],[-46,-269,149,-137,311,206],[-47,-295,128,-160,317,196],
 [-37,-302,124,-154,295,181],[-8,-345,104,-161,338,79],[-77,-270,127,-152,302,216],
 [18,-274,177,-108,326,188],[13,-351,110,-175,322,137],
 [-188,-229,-34,-402],[-198,-304,-353,-157],[105,-344,45,-186]
]
function registered(path,slot,r,knee=false){
 const [x,y,u,v,m,n]=pins[slot],a=r.arms[0].a,b=r.arms[0].b,h=r.legs[0].b
 const d=hypot(u-x,v-y),l=hypot(b.x-a.x,b.y-a.y)
 return path.replace(/(-?\d+) (-?\d+)/g,(_,px,py)=>{
  if(knee)return (+px+(h.x-m))+' '+(+py+(h.y-n))
  const t=((px-x)*(u-x)+(py-y)*(v-y))/(d*d)
  const w=((py-y)*(u-x)-(px-x)*(v-y))/(d*l)
  return (a.x+t*(b.x-a.x)-w*(b.y-a.y))+' '+(a.y+t*(b.y-a.y)+w*(b.x-a.x))
 })
}
function inkFigure(slot){
 const r=heroRig(hero),m=r.mace,[outline,cut,pleats,sash]=drawings[slot].map((d,i)=>i===3?d:registered(d,slot,r,i===2))
 const near=r.arms[0],far=r.arms[1]
 const b=near.b
 const brush=(d,col,size)=>path(d,null,col,size)
 const figure=surface(1216,832,()=>{
  // Ground anchor is independent of the width of the swing.
  move(466,793,0,.478)
  move(r.x,r.y)
  c.lineJoin=c.lineCap='round'
  // Vermilion tails with a second, much thinner line of undyed silk.
  ribbons(.36+slot*.11,hero,.26+abs(sin(hero.pose[9]))*.53)
  path(sash,grad(-87,0,-660,-40,'#791713','#e44b23','#9a1618','#e34221'),'#521423',4)
  brush(sash,'#f8bc5c',1.9)
  for(let i=1;i>=0;i--){
   const leg=r.legs[i],x=leg.b.x,y=leg.b.y
   paintLeg(leg,i)
   move(x,y,atan2(leg.c.y-y,leg.c.x-x)-1.51)
   path('M-82 11C-39 -12 22 29 79 -20Q26 46 -82 11',i?'#0c1539a0':'#0e173f97')
   brush('M-60 21Q15 47 74 2','#c58646',2)
   end()
  }
  brush(pleats,'#111532b3',7)
  move(0,4);brush(pleats,'#f3b855bc',2);end()
  // The far arm is partly seen under the pelt. Restore the entire cuff
  // silhouette for these foreshortened grips before painting the fingers.
  paintArm(far,1,true);paintArm(far,1,false)
  if(r.grasp){
   const e=far.b
   move(e.x,e.y,atan2(far.c.y-e.y,far.c.x-e.x))
   path('M-43 18C-83 -42 -26 -73 57 -56L66 31Q22 83 -43 18',grad(-19,-52,0,40,'#955738','#b47753','#75402c'),'#60341c',2)
   brush('M-30 -28Q-42 20 18 30Q46 25 58 8','#874d2b',3)
   end()
   skin('forearm1',far,true,1.06)
  }
  if(!r.grasp)knuckleInk(1,far.c.x,far.c.y,atan2(far.c.y-far.b.y,far.c.x-far.b.x)-.68,1.02)
  torso(r,hero,tm)
  move(0,0,r.lean)
  path('M-143 -146Q-70 -54 86 -72C42 -49 -39 -62 -115 -80Z','#6a2f1361')
  brush('M-136 -101 Q-63 -70 64 -77M-154 -115Q-106 -92 -85 -93','#f0ab56',3.1)
  end()
  // Ink the entire deltoid, biceps and crook as one volume in the
  // illustrated pose. Reuse the atlas pigment as tooth under the modeling.
  const a=near.a
  const paint=c.createRadialGradient(a.x+11,a.y-22,8,a.x+38,a.y+45,238)
  ;['#f5c48c','#e6a970','#c88553','#af6235','#7a3d27'].forEach((v,j)=>paint.addColorStop(j*.25,v))
  path(outline,paint,'#522b23',4.5)
  c.save();c.clip(new Path2D(outline))
  c.globalAlpha=.48
  paintArm(near,0,true)
  c.globalAlpha=1
  const texture=c.createPattern(surface(57,57,()=>c.drawImage(art[1],563,111,55,55,0,0,57,57)),'repeat')
  c.globalCompositeOperation='overlay';c.globalAlpha=.34
  box(a.x-106,a.y-115,530,437,texture)
  c.restore()
  brush(cut,'#883c20ac',4.4)
  move(0,-5);brush(cut,'#ffdd9d91',2.9);end()
  move(a.x,a.y,atan2(b.y-a.y,b.x-a.x)-.7)
  path('M-53 -25Q-27 -82 29 -52Q-20 -57 -53 -25','#ffda9f')
  brush('M-62 -17Q-50 -44 -38 -46 M-68 -10Q-66 -23 -57 -31M23 -49Q56 -34 61 -8','#6e3526ab',2)
  end()
  // The painted handle and hand centroids stay registered to the contact.
  handleSection(m,-238,751);crown(m,false)
  if(r.grasp)knuckleInk(1,far.c.x,far.c.y,m.angle+1.06,far.c.k*1.08)
  // Paint across the crook instead of introducing a second elbow seam.
  move(b.x,b.y,atan2(near.c.y-b.y,near.c.x-b.x))
  path('M-43 -35C-2 -63 61 -67 99 -55L153 43Q67 89 -19 52Q-56 39 -43 -35',grad(0,-59,0,65,'#f3bc7d','#cc8754','#904c30'),'#71391e',2)
  brush('M-39 19Q-21 40 35 35M-29 35Q-14 46 10 46','#753820',2.6)
  end()
  skin('forearm0',near,true,1.12)
  knuckleInk(0,near.c.x,near.c.y,m.angle+1.06,near.c.k*1.09)
  end();end()
 })
 return figure.toDataURL('image/webp',.96).split(',')[1]
}

// Second exposures. These are placed at the turns of the action, where the
// eye has time to read both hands, the fold of a sleeve and the heel lift.
function accentFigure(v){
 const n=v.accent.index
 const img=surface(1408,1120,()=>{
  move(604,1074,0,.478)
  c.lineJoin=c.lineCap='round'
  if(n<3){
   const r=heroRig(hero),m=r.mace
   drawHero(hero,tm,true)
   move(r.x,r.y)
   const arm=r.arms[0],b=arm.b
   const marks=[
    ['M-249 -196C-217 -130 -129 -174 -113 -238Q-51 -241 1 -357L-67 -453Q-164 -389 -191 -319Q-276 -285 -249 -196',
     'M-224 -198Q-187 -187 -172 -239Q-156 -284 -122 -304Q-67 -346 -70 -388M-238 -213Q-246 -275 -203 -284',
     'M-97 13C-180 121 -42 150 -12 269M133 97Q232 129 315 251'],
    ['M-191 -373C-261 -397 -303 -336 -296 -287C-348 -286 -370 -215 -397 -185Q-436 -95 -326 -95L-228 -154Q-234 -212 -162 -245Q-98 -337 -191 -373',
     'M-169 -349Q-254 -356 -252 -292Q-318 -264 -327 -180M-297 -140Q-391 -98 -370 -169',
     'M-71 -13Q-106 111 140 187M97 61Q218 96 335 74'],
    ['M52 -401C-32 -369 17 -320 -21 -211Q-50 -132 63 -128L151 -175Q122 -225 168 -311C213 -381 104 -441 52 -401',
     'M79 -389Q23 -356 64 -310Q12 -239 42 -204M142 -364Q141 -315 105 -310',
     'M-99 33Q-115 164 -247 161M132 49Q247 112 346 66']
   ][n].map((d,i)=>i===2?d:registered(d,11+n,r))
   const shade=c.createRadialGradient(arm.a.x-12,arm.a.y-11,12,b.x,b.y,283)
   ;['#f5bf88','#d89158','#a85832'].forEach((s,i)=>shade.addColorStop(i/2,s))
   path(marks[0],shade,'#64341d',4)
   c.save();c.clip(new Path2D(marks[0]));c.globalAlpha=.64;paintArm(arm,0,true);c.restore()
   path(marks[1],null,'#914423',3.9)
   move(1,-5);path(marks[1],null,'#ffdd9bc0',2.5);end()
   path(marks[2],null,'#1913297a',6)
   move(0,5);path(marks[2],null,'#eda75cb5',2);end()
   // Fold the near bracer around the elbow and re-ink the handle above it.
   paintArm(arm,0,false)
   handleSection(m,-238,751);crown(m,false)
   for(let i of [1,0]){
    const hand=r.arms[i].c
    knuckleInk(i,hand.x,hand.y,m.angle+1.06,hand.k*1.08)
   }
   end()
  }else{
   const r=deevRig(div)
   drawDiv(div,tm,true)
   move(r.x,r.y)
   // These tufts are drawn across the elbow and thigh, following the
   // pull of the two fur fields in the three different preparations.
   const [fur,fold,drift]=[
    ['M-204 -243Q-214 -166 -157 -119L-180 -118Q-137 -53 -35 -65L-65 -79Q4 -57 32 -92L-38 -124Q-106 -113 -100 -175L-127 -148L-123 -232',
     'M-154 -255Q-194 -207 -127 -140 M-144 -186Q-129 -141 -35 -114 M-114 -119Q-83 -93 -35 -95',
     'M58 -51Q127 67 307 25M78 -62Q170 51 255 32'],
    ['M94 -125L85 -54L105 -75Q94 -15 169 2L155 -23Q181 23 245 4L270 -36Q219 -92 224 -134L190 -107L203 -174',
     'M207 -132Q157 -124 148 -44 M117 -96Q112 -42 184 -29M143 -100Q138 -46 209 -8',
     'M46 37Q-17 99 74 214M84 56Q78 154 154 176'],
    ['M50 -190Q66 -147 28 -81L50 -97L29 -14L63 -38Q109 0 183 -36L217 -83Q159 -117 184 -160L147 -132L147 -180',
     'M69 -133Q34 -68 103 -49M96 -141Q82 -119 139 -104M149 -136Q106 -87 168 -79',
     'M-111 29Q-98 124 -13 196M-111 68Q-94 127 -81 153']
   ][n-3]
   const j=r.arms[0].b
   path(fur,grad(j.x-40,j.y-64,j.x+36,j.y+59,'#d5c5b2ab','#efe5d4b8','#7c716988'))
   for(let w=0;w<12;w++){
    move(4*sin(9*w),5*cos(3*w)+w*.58)
    path(fold,null,w%3?'#68595061':'#fff3d9c9',w%3?1.4:2.7);end()
   }
   move(0,0,r.lean)
   path(drift,null,'#591b16a8',6)
   move(4,-5);path(drift,null,'#fac478da',2.3);end()
   end()
   const [nx,ny]=vrot(-48,-363,r.lean)
   move(nx-60,ny-37,r.neck,.87)
   path('M-203 -66Q-174 -47 -142 -66L-171 -62Q-193 -52 -203 -66','#3a2222')
   path('M-178 -59L-171 -66L-164 -61L-173 -56Z','#ffcd6b','#622c1f',1.4)
   path('M-206 -79Q-191 -80 -167 -96M-143 -58L-164 -41M-185 -92Q-160 -102 -140 -127',null,'#524748',2.7)
   end();end()
  }
  end()
 })
 return img.toDataURL('image/webp',.943).split(',')[1]
}
