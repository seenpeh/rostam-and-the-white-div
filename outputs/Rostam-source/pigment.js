// Sparse marks in world coordinates. Only damaging contacts shed pigment.
let flecks=[],stains=[],fractures=[],blooms=[],gust=0,punch=0
function clearPigment(){flecks=[];stains=[];fractures=[];blooms=[];gust=punch=0}
function bleed(x,y,floor,s,power,vertical){
 for(let i=0;i<18*power;i++){
  const a=rand(-1.12,.33)+vertical*.29,v=rand(104,567)*power
  flecks.push({x,y:y+rand(-9,9),vx:cos(a)*s*v*(i%6?.99:-.67),vy:sin(a)*v-89,
   r:rand(1.7,5.4)*power,col:['#9c1023','#670f22','#b72421','#85212b'][i%4],floor:floor+rand(-19,17),t:0})
 }
}
// Cut a silhouette for every fissure. Branch length and width taper
// independently. The near bank catches the same warm light as the earth.
function rupture(x,y,p){
 gust=p
 const f={x,y,t:0,phase:div.phase,fade:0,seams:[],chips:[],power:p}
 const reach=245*p*(1+(y-724)*.0009)
 function split(a,b,angle,len,width,n,start,order){
  const base=angle
  for(let i=0;i<n;i++){
   const part=len/n*rand(.6,1.4),u=i/n
   angle=base+rand(-.63,.63)
   const X=a+cos(angle)*part,Y=b+sin(angle)*part*.32
   const time=start+u*len/reach*.295
   const w=width*(1-u)**.87
   f.seams.push({a,b,X,Y,w,t:time,span:part/reach*.355})
   if(!order&&i>0&&i<n-1&&Math.random()<.37)
    split(X,Y,base+(i%2?1:-1)*rand(.46,1.33),len*rand(.14,.33),w*.59,4,time+.034,1)
   if(!order&&rand(0,1)<.64){
    const size=rand(2.9,10)*(1.1-u*.73)
    f.chips.push({x:X+rand(-7,7),y:Y+rand(-6,7),size,t:time,angle:rand(-.37,.37)})
   }
   a=X;b=Y
  }
 }
 const phase=rand(-.34,.34)
 for(let j=0;j<9;j++){
  const a=phase+tau*j/9+rand(-.19,.19)
  split(0,0,a,reach*rand(.47,1),rand(4,9)*p,7+(j%3),0,0)
 }
 fractures.push(f)
 for(let i=0;i<25*p;i++)flecks.push({stone:true,x:x+rand(-47,47),y:y-12,vx:rand(-461,461)*p,vy:rand(-542,-174)*p,r:rand(2,10),floor:y+rand(1,28),t:0})
}
function drawFracture(f,time){
 c.lineJoin='round';c.lineCap='round'
 const chip='#e4ae61'
 for(const {a,b,X,Y,w,t,span} of f.seams){
  const q=clamp((time-t)/span)
  if(!q)continue
  const u=lerp(a,X,q),v=lerp(b,Y,q)
  const tilt=atan2(v-b,u-a),d=hypot(u-a,v-b)
  const wide=w*(.58+.42*abs(cos(tilt)))
  move(a,b,tilt,1,wide)
  c.beginPath()
  c.moveTo(-.53,.08);c.lineTo(d*.29,-.36);c.lineTo(d*.42,-.2);c.lineTo(d,-.36)
  c.lineTo(d,.21);c.lineTo(d*.51,.49);c.lineTo(d*.26,.31);c.closePath()
  paint('#714027')
  c.beginPath();c.moveTo(0,.38);c.lineTo(d*.38,.84);c.lineTo(d,.35);c.lineTo(d*.31,.29)
  paint('#ffda88')
  c.beginPath();c.moveTo(0,-.12);c.lineTo(d*.43,-.85);c.lineTo(d,-.38);c.lineTo(d*.31,-.28)
  paint('#a66b37')
  end()
 }
 for(const c0 of f.chips){
  const k=ease(c0.t,c0.t+.089,time)
  if(!k)continue
  move(c0.x,c0.y,c0.angle,c0.size*k/8,c0.size*k/11)
  path('M-11 4Q-6 0 9 -1L14 3L4 6Z','#93592f87')
  path('M-9 1L-5 -5Q1 -8 4 -5L9 0L3 4L-6 4Z',chip,'#835333',1.25)
  path('M-7 0L-4 -4L3 -5L6 -2Q0 -4 -7 0','#ffe0a0')
  path('M3 3L6 -2L9 0L4 3','#a67447')
  end()
 }
}
function scarLayer(){
 for(const f of fractures){
  move(f.x,f.y)
  c.globalAlpha=.895*(1-ease(.1,2.48,f.fade))
  if(f.t<.56)drawFracture(f,f.t)
  else{
   if(!f.paint)f.paint=surface(620,220,()=>{c.translate(310,110);drawFracture(f,1)})
   c.drawImage(f.paint,-310,-110)
  }
  end()
 }
}
function ornament(x,y,r){blooms.push({x,y,r,t:0})}
function dryInk(dt){
 gust*=exp(-dt*2.98);punch*=exp(-dt*5)
 for(let i=flecks.length-1;i>=0;i--){
  const f=flecks[i]
  f.x+=dt*f.vx;f.y+=dt*f.vy;f.vy+=dt*1220;f.vx*=exp(-dt*.92);f.t+=dt
  if(f.y>=f.floor||f.t>1.69){
   if(!f.stone){stains.push({...f,t:0});if(stains.length>104)stains.shift()}
   flecks.splice(i,1)
  }
 }
 for(let i=fractures.length-1;i>=0;i--){
  const f=fractures[i];f.t+=dt
  if(f.phase!==div.phase)f.fade+=dt
  if(f.fade>=2.48)fractures.splice(i,1)
 }
 for(const [list,limit] of [[stains,9],[blooms,.5]]){
  for(let i=list.length-1;i>=0;i--)if((list[i].t+=dt)>limit)list.splice(i,1)
 }
}
function earthMarks(){
 for(const f of stains){
  move(f.x,f.y,sign(f.vx)*.13,f.r*.29,f.r*.195);c.globalAlpha=.67*(1-ease(3,9,f.t))
  path('M-12 0 Q-1 -2 3 -4 L1 -2 Q14 0 4 2 L7 4 Q-2 1 -12 0',f.col);end()
 }
}
function wetInk(){
 for(let f of flecks){
  if(f.stone){
   move(f.x,f.y,f.t*11,f.r/9);path('M-9 3L-3 -7 7 -5 10 6 0 8Z','#8c593e','#4d302d',1.3)
   path('M-9 3L-3 -7 7 -5 3 -2Z','#ebbb73');end()
  }else{
   move(f.x,f.y,atan2(f.vy,f.vx),f.r*(1+exp(-12*f.t)*3.6),f.r)
   path('M1 0C1 1 -.2 1 -1 .71L-4.6 .17L-2 .09L-6.6 -.23Q.9 -1.8 1 0',f.col)
   end()
  }
 }
 for(const f of blooms){
  const q=f.t*2
  move(f.x,f.y,q*.29,(.25+.75*(1-(1-q)**4))*f.r/120)
  c.globalAlpha=(1-q)**1.24
  for(let i=0;i<12;i++){
   c.rotate(pi/6)
   path('M5 0 Q46 -9 59 -17 Q86 -12 81 0Q85 14 59 17Q34 6 5 0 M34 0 Q76 -19 109 0Q75 18 34 0',null,'#ffce6e',1.68)
   path('M49 0C60 -12 78 0 62 4Q55 4 60 -1M81 0L121 0',null,'#fff6c2',2)
   path('M92 0Q104 -9 115 0Q104 9 92 0','#fde89a')
  }end()
 }
}
function foliage(pan){
 const breeze=sin(weatherTime*1.42)+.42*sin(weatherTime*3.28)+gust*3*sin(weatherTime*29)
 move(-19+pan*.275+sin(weatherTime*.32)*.3,-15,0,1638/1672,872/941)
 for(let tree of trees){
  move(tree.a,tree.b,.0063*breeze)
  c.drawImage(tree.img,tree.x-tree.a,tree.y-tree.b);end()
 }
 for(let [x,y,dir] of [[224,269,1],[90,352,-1],[311,398,1],[1414,228,-1],[1467,149,1],[1298,294,-1]]){
  move(x,y,.05*breeze+.13*sin(weatherTime*1.81+x),dir,1)
  path('M0 0Q52 -21 71 -68M38 -23Q65 -39 98 -24M57 -42L43 -64',null,'#733828',2.4)
  for(let [a,b] of [[71,-68],[43,-64],[98,-24],[60,-46],[29,-18]]){
   move(a,b,.31*breeze+.42*sin(weatherTime*2+a))
   for(let i=0;i<5;i++){
    c.rotate(tau/5)
    path('M0 0C-15 -14 -1 -18 0 -14Q10 -15 0 0',x<500?'#ffe2cf':'#a8391c','#823126',.9)
    line(0,0,-1,-10,'#d79747',.9)
   }oval(0,0,3,3,'#e1b75d','#8b421d');end()
  }end()
 }
 end()
 move(-19+pan*.24+sin(weatherTime*.32)*2,-15,0,1638/1672,872/941)
 for(let [x,y,s] of [[452,93,.8],[1008,84,1],[638,121,.5]]){
  move(x+47*sin(weatherTime*.115+x),y+6*cos(weatherTime*.32+x),0,s)
  c.globalAlpha=.75
  path('M-110 6Q-43 2 -14 -14Q0 -41 32 -25Q56 -42 76 -21Q95 -23 98 -6Q127 3 174 -5Q115 12 80 4Q55 19 23 7Q-4 15 -18 2Q-66 13 -110 6','#ffe2b5','#935841',1.6)
  path('M-52 6Q-35 4 -14 -5C-13 -29 18 -26 13 -9Q10 -3 6 -10 M21 3Q39 -17 64 -7Q85 5 103 0 M32 -23C65 -40 77 -4 54 -14Q51 -21 61 -20',null,'#b48d73',1.7)
  end()
 }
 for(let [x,y,dir] of [[864,390,1],[794,455,-1],[856,562,1]]){
  for(let j=0;j<16;j++){
   let p=(j*.618+weatherTime*.85)%1
   c.globalAlpha=sin(pi*p)*.59
   let a=x+(p*47-p*p*20)*dir+sin(j*5.2)*12,b=y+p*p*31+cos(j)*4
   line(a,b,a+dir*(1-p)*6,b+9*p,'#fbf5e0',1.6)
  }
 }
 end()
}
function grasses(pan){
 for(let i=0;i<24;i++){
  let x=(i*267)%1690+pan*1.05,y=804+sin(i*39)*29
  move(x,y,.136*sin(weatherTime*1.8+i)+gust*.3, .55+.32*cos(i))
  for(let k=-2;k<=2;k++){
   move(0,0,k*.52)
   path('M0 0Q-12 -7 -7 -32Q4 -11 0 0','#657246','#383e30',1.2)
   line(-1,-3,-6,-24,'#eab769',1.3);end()
  }end()
 }
}
