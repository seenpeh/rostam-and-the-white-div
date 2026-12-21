function add(x,y,vx,vy,r,col,dur,type){particles.push({x,y,vx,vy,r,col,dur,type,t:0})}
function dust(x,y,n,s){for(let i=0;i<n;i++)add(x+rand(-38,38),y-9,rand(-85,230)*s,rand(-143,-35),rand(5,21),'#f7d897',rand(.25,.72),'dust')}
function burst(x,y,n,col,s){for(let i=0;i<n;i++)add(x,y,s*rand(-470,829),rand(-619,336),rand(1,4),Math.random()<.38?'#fff6c0':col,rand(.2,.73),'spark')}
function ring(x,y,r,col,dur,aspect=1){rings.push({x,y,r,col,dur,aspect,t:0})}
function slashMark(x,y,r,face){
 const angle=mode==='finish'?1.38:strokes[hero.style].angle
 trails.push({x,y,r,face,t:0,dur:.146,angle:angle+rand(-.13,.13)})
}
function earthquake(){
 for(let w of waves)for(let dir of [-1,1]){
  move(w.x+w.r*dir,lerp(w.y,748,clamp(w.r/168)),0,dir,1)
  glow(-47,0,155,36,'#a040259e')
  c.globalAlpha=clamp((1240-w.r)/347)
  for(let i=0;i<3;i++){
   move(-i*39,i%2*9,0,1-i*.19)
   path('M-83 5Q-22 -3 -58 -45Q-6 -39 -49 -103Q8 -84 -5 -45Q23 -78 26 -46Q3 -61 17 -28Q40 -3 2 7Z','#993320','#ffca60',3)
   path('M-47 3Q-3 -17 -30 -55Q0 -46 -6 -21C-4 -5 20 -4 9 -25Q13 -8 -2 -11Q-29 -1 -47 3','#efab43','#fff1bd',2)
   end()
  }
  end()
 }
}
const motes=Array.from({length:94},()=>[rand(0,1600),rand(0,840),rand(.64,2.16),rand(0,6.28)])
function tickEffects(dt){
 dryInk(dt);flash=max(0,flash-dt*1.65);blood=max(0,blood-dt);shake*=exp(-dt*9)
 for(let list of [particles,rings,trails])for(let i=list.length-1;i>=0;i--){
  let p=list[i];p.t+=dt;if(p.t>p.dur){list.splice(i,1);continue}
  if(list===particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*(p.type==='dust'?60:875);p.vx*=exp(-dt*2.4)}
 }
 const title=mode==='title',focus=(hero.x+div.x)*.5
 cam=decay(cam,title?800:focus,dt*4)
 let target=mode==='intro'?1.04+.26*sin(pi*clamp(mt/1.87)):mode==='finish'?1.31:mode==='transition'?1.15:title?1:1.026+.098*ease(830,210,abs(hero.x-div.x))
 if(div.kind==='leap'&&div.state==='strike')target=1.008
 zoom=decay(zoom,target+punch,dt*(punch>.02?18:4.7))
}
function scale(p){return (p===hero?(mode==='title'?.302:.223):(mode==='title'?.388:.375))*(1+(p.y-724)*.00083)}
function actorDraw(p){
 const isHero=p===hero,s=scale(p),dir=p.face*(isHero?1:-1)
 if(p.lit>0){glow(p.x,p.y-170,154,207,isHero?'#ff352485':'#ffdc8966')}
 move(p.x,p.y-p.air,0,dir*s,s)

 if(p.lit>.049)c.globalAlpha=.79
 paintFighter(p,isHero,paintedPose(p,isHero))
 if(isHero&&p.bloom>0)recoveryLeaves(p)
 end()
}
function effects(){
 wetInk();for(const p of rings){let t=p.t/p.dur,r=p.r*(1-(1-t)**3);move(p.x,p.y);c.globalAlpha=(1-t)*.93;oval(0,0,r,r*p.aspect,null,p.col,4*(1-t)+.2);oval(0,0,r*.88,r*p.aspect*.88,null,p.col,1);end()}
 for(const p of trails){let t=p.t/p.dur
  move(p.x,p.y,0,p.face,1);c.globalAlpha=1-t
  if(p.finish)paintFinisher(p,t)
  else{
   c.rotate(p.angle)
   let r=p.r*(.69+.61*sqrt(t)),a=1-t
   c.globalAlpha=a*a
   for(let j=0;j<13;j++){
    move(0,0,j*2.4,r/86*(j%3?.64:1),a)
    path('M-9 -5Q19 -3 91 0Q56 3 23 1L37 6Q13 2 -9 5',j%2?'#932c1d':'#40242a')
    if(j%3)path('M-8 -3Q13 -3 62 -4Q27 1 1 4','#ffcc62')
    end()
   }
   move(0,0,0,r/93,a)
   path('M-73 0Q-13 -5 -5 -14L21 -6L98 1L29 3L38 7Q11 5 -1 13L-6 6Z','#fffadc','#eeb638',1.8)
   end();glow(0,0,78,55,'#ffd156c0')
  }end()
 }
 for(let p of particles){
  let t=p.t/p.dur
  if(p.type==='spark'){c.globalAlpha=1-t;line(p.x,p.y,p.x-p.vx*.032,p.y-p.vy*.032,p.col,p.r*(1-t)+.3)}
  else {c.globalAlpha=.7*(1-t);move(p.x,p.y,t*.5,p.r/23*(1+t));path('M-36 7Q-15 9 -25 -12Q-7 -35 9 -11C31 -22 39 14 16 11Q5 21 -36 7','#d6aa71','#f6d49b',1.8);path('M-16 6C-18 -19 6 -17 4 -1Q2 7 -6 1',null,'#9f6d47',1.5);end()}
 }c.globalAlpha=1
}
// Characters, foot shadows, broken earth and the painted floor all
// share this camera. Only the distant cliffs and trees use parallax.
function floorPass(pan){
 move(pan,0)
 c.drawImage(ground,-19,595,1638,262)
 scarLayer();earthMarks()
 end()
}

// Apply the wash once to the distant painting, before the feathered strip of
// ground, shadows and fighters. Color blending retains the manuscript's ink
// values and also catches the moving petals, water and reflected margins.
function ashValley(amount){
 c.save()
 c.globalAlpha=amount
 c.globalCompositeOperation='color'
 box(-108,-80,1820,995,'#858585')
 c.globalCompositeOperation='source-over'
 // Soot in the high vaults and a shallow bank of pale mist over the valley.
 box(-108,-80,1820,995,grad(0,0,0,675,'#060911ac','#090f18a1','#10172272','#141d274c','#57616b52','#79848377'))
 for(let i=0;i<3;i++){
  const drift=weatherTime*(.052+i*.014)
  glow(205+i*625+135*sin(drift+2*i),475+i*48,545,60+18*i,'#dbe1dc37')
 }
 // Flattened flakes fall across the ravine, away from the combat plane.
 for(let i=0;i<motes.length;i++){
  const [x,y,s,r]=motes[i],travel=weatherTime*(11+9*s)
  const h=(y+travel)%650
  const u=(x+travel*.81+62*sin(r+weatherTime*.31))%1740-65
  const v=h-12+9*sin(r+weatherTime*.78)
  c.globalAlpha=amount*.73*ease(0,138,h)*(1-ease(514,650,h))
  move(u,v,r+.35*sin(i+weatherTime*1.7),s*.23)
  path('M-8 1 Q0 -6 11 -1 L4 3 L0 2 L-4 5Z',i%3?'#e8ebe5':'#26242b')
  end()
 }
 c.restore()
}
// The painting has only 19 px of overscan. Reflect the outer brushwork
// into the margins when a pullback would uncover the top or sides.
function extendValley(x){
 move(x,-15,0,1638/1672,872/941)
 for(const edge of [0,1672]){
  move(edge,0,0,-1,1)
  const start=edge?1672-112:0,dx=edge?-112:0
  c.drawImage(scenery,start,0,112,720,dx,0,112,720)
  c.scale(1,-1)
  c.drawImage(scenery,start,0,112,80,dx,0,112,80)
  end()
 }
 c.scale(1,-1)
 c.drawImage(scenery,0,0,1672,80,0,0,1672,80)
 end()
}
// Leave the central 45% clear and shade the scenery before combat sprites.
let vignette
function renderWorld(){
 const title=mode==='title',z=zoom,w=800*(z-1),pan=clamp((800-cam)*z,-w,w)
 const amplitude=comfort.gentle?0:shake
 let sx=rand(-amplitude,amplitude),sy=rand(-amplitude,amplitude)
 let pivot=mode==='intro'?643:mode==='finish'||mode==='won'?690:mode==='death'||mode==='lost'?633:537
 move(800+sx,pivot+sy,0,z,z);c.translate(-800,-pivot)
 const ash=smooth(night),pull=.10*smooth(div.dolly||0)*(comfort.gentle?.35:1)
 {
  const offset=sin(weatherTime*.32)*2
  move(800,540,0,1-pull);c.translate(-800,-540)
  const x=-19+pan*.24+offset
  if(pull&&z*(1-pull)<1.04)extendValley(x)
  c.drawImage(scenery,x,-15,1638,872)
  c.drawImage(arch,-19+pan*.275+offset*.15,-15,1638,872)
  foliage(pan)
  end()
 }
 if(ash)ashValley(ash)
 floorPass(pan)
 const shade=grad(0,0,0,787,'#03152c24','#10274a41','#08193b36','#24132108')
 c.globalAlpha=1-ash;box(-41,0,1720,595,shade)
 c.globalAlpha=1;box(-41,595,1720,261,shade)
 if(ash<1){
 for(let i=0;i<26;i++){
  const p=(i*61+weatherTime*(16+i%4*6))%780
  move((i*273+sin(weatherTime*.43+i)*81+gust*43*sin(i)+weatherTime*8)%1670,p,weatherTime*(i%3+1)+i,.57+i%4*.14)
  c.globalAlpha=.78*(1-ash);path('M0 0Q-8 -9 1 -12Q11 -13 0 0',i%2?'#e47a4a':'#fff1d9','#662e23',.54);end()
 }

 if(title){box(0,0,W,830,'#02132d2a');glow(800,292,618,524,'#00112aea');glow(800,294,521,378,'#001829df')}
 for(let [x,y,s,r] of motes){
  let X=(x+weatherTime*s*8+sin(weatherTime+r)*12+1600)%1600,Y=829-((y+weatherTime*s*13)%828)
  c.globalAlpha=(1-ash)*(.65+.33*sin(weatherTime*2+r))
  oval(X,Y,s,s,'#ffef97')
  if(s>1.9){line(X-5,Y,X+5,Y,'#ffe69b',.7);line(X,Y-5,X,Y+5,'#ffe69b',.7)}
 }c.globalAlpha=1
 if(crimson){
  c.globalAlpha=smooth(crimson)*(1-ash)
  box(-60,-50,1720,960,grad(0,0,0,830,'#72051774','#a80c233d','#75000e32'))
 }
 }
 c.globalAlpha=1
 if(tension>.001&&comfort.shadeEdges){
  c.save();c.setTransform(canvas.width/2,0,0,canvas.height/2,canvas.width/2,canvas.height/2)
  if(!vignette){
   vignette=c.createRadialGradient(0,0,.45,0,0,1.38)
   vignette.addColorStop(0,'#0000');vignette.addColorStop(.6,'#0006');vignette.addColorStop(1,'#000')
  }
  c.globalAlpha=.38*tension
  box(-1,-1,2,2,vignette);c.restore()
 }
 move(pan,0)
 for(const p of [hero,div]){
  let w=(p===hero?484:434)*scale(p)*(1+.68*(p.fall?.down||0))
  c.globalAlpha=clamp(1-p.air/259)
  glow(p.x+(p===hero?p.pose[0]*.106:-p.pose[0]*.11)*p.face,p.y-3,w*1.45,w*.212,'#372032ba');glow(p.x,p.y,w,w*.09,'#1d1016c5')
  c.globalAlpha=1
 }
 earthquake()
 if(hero.y<div.y&&abs(hero.x-div.x)<100){actorDraw(hero);actorDraw(div)}else{actorDraw(div);actorDraw(hero)}
 effects();end()
 c.drawImage(foreground,-19+pan,-15,1638,872)
 grasses(pan);end()
 c.globalAlpha=1-ash;box(0,0,W,H,paper);c.globalAlpha=1
 if(flash>0){c.globalAlpha=flash*(comfort.gentle?.17:1);box(0,0,W,H,flashCol);c.globalAlpha=1}
 if(blood>0){let g=c.createRadialGradient(800,450,300,800,450,862);g.addColorStop(0,'#c1000000');g.addColorStop(1,'#bf0a00');c.globalAlpha=blood;box(0,0,W,H,g);c.globalAlpha=1}
}

// Turquoise leaves rise from the sash to echo the illuminated health bar.
function recoveryLeaves(p){
 const t=clamp(1-p.bloom/.61),rig=heroRig(p)
 move(rig.x,rig.y)
 c.globalAlpha*=ease(0,.13,t)*ease(1,.52,t)
 for(let i=-1;i<=1;i+=2){
  for(let j=0;j<4;j++){
   const k=clamp(t*1.17-j*.056)
   const x=i*(138+105*sin(pi*k)+31*sin(k*6+j*2))
   const y=28-428*k-26*j
   const size=.72+.31*cos(j*2+4*k)
   move(x,y,i*(.55+k*1.74),size,size)
   path('M0 17Q-26 6 1 -27Q19 -1 0 17','#0d897c','#fee093',3.8)
   path('M0 15Q-6 1 1 -18Q-2 1 0 15','#fff1b3')
   oval(0,-43,4,4,'#fff3bd')
   end()
  }
 }
 end()
}

// Three impact illuminations. The curves start at the projected collision
// point and only exist after a real hit, including contact with a guard.
function finisherMark(slot,x,y,face,guarded){
 const type=slot-7
 trails.push({x,y,face,t:0,dur:[0,.31,.356,.425][type],finish:type,guarded})
 if(guarded)return
 if(type===1){
  sound('tread')
  for(let i=0;i<12;i++)add(x,y,rand(-112,219)*face,rand(-510,-221),rand(1,3),'#f4de95',.48,'spark')
 }else if(type===2){
  gust=.9;sound('swish')
  dust(x,div.y,10,face)
 }else{
  sound('smash');dust(x,div.y,18,face);dust(x,div.y,13,-face)
  rupture(x,div.y,.55);gust=1
 }
 impact(8+type,.075+.008*type)
}
function paintFinisher(p,t){
 const u=1-(1-t)**3
 c.globalAlpha*=(p.guarded?.49:.91)*(1-t*t)
 c.scale(.36+.81*u,.36+.81*u)
 const gold='#ffcb64',ivory='#fff0b1'
 if(p.finish===1){
  c.rotate(-t*.38)
  path('M-49 60 C32 34 67 -53 23 -137 C87 -80 62 32 -49 60','#b74929',gold,2)
  path('M-24 62C41 37 97 -51 43 -132M41 -79Q53 1 -36 55',null,ivory,2.5)
  for(let j=0;j<5;j++){move(57+16*sin(j*.74),22-j*28,-.52-j*.29);path('M0 0Q-11 -21 19 -26Q4 -19 0 0',gold);end()}
 }else if(p.finish===2){
  for(let i of [-1,1]){
   move(0,0,-.086,i,i)
   path('M-28 6 C13 -26 104 6 169 -34Q126 -6 88 -4Q133 -7 145 8Q88 -7 -28 6','#176261',gold,1.6)
   path('M33 -17C100 -46 145 -13 183 -51M28 14Q108 -4 168 17',null,ivory,2)
   end()
  }
 }else{
  for(let i of [-1,1]){
   move(0,9,0,i,1)
   path('M-4 61Q24 8 8 -142L34 -59L29 -88Q62 -9 -4 61','#a63323',gold,1.6)
   path('M17 58Q63 29 58 -65Q84 11 116 -5Q87 10 77 2Q66 38 17 58','#f5b246',ivory,2)
   path('M-1 -153Q13 -21 0 68L-4 15Z',ivory)
   end()
  }
 }
}
