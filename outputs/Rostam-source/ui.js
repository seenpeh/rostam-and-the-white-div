const gold='#e7bb69',ivory='#fff1c7',dark='#061726',jade='#56e0cb',red='#dc4e32'
let buttons=[],pointer={x:-1,y:-1}
function label(str,x,y,size,col=ivory,space=0,font='Cinzel',align='center',stroke=0){
 c.save();c.font=size+'px '+font;c.textAlign=align;c.textBaseline='alphabetic'
 if('letterSpacing' in c)c.letterSpacing=space+'px'
 if(stroke){c.lineJoin='round';c.strokeStyle='#091420';c.lineWidth=stroke;c.strokeText(str,x,y)}
 c.fillStyle=col;c.fillText(str,x,y);c.restore()
}
function jewel(x,y,r,col=gold){move(x,y,pi/4);box(-r*.7,-r*.7,1.4*r,1.4*r,col);end()}
function rosette(x,y,r,n=8){
 move(x,y,0,r/40)
 for(let i=0;i<n;i++){
  c.rotate(tau/n)
  path('M0 -9Q-15 -25 0 -38Q15 -25 0 -9','#113a53',gold,1.6)
  path('M0 -12Q-8 -23 0 -30Q8 -23 0 -12','#56ac9d','#ffdc85',.8)
 }
 oval(0,0,11,11,'#991f1a',gold,2.3);oval(0,0,4,4,'#ffe9a2')
 end()
}
function flourish(x,y,w){
 for(let i of [-1,1]){
  move(x,y,0,i,1)
  line(14,0,w,0,grad(12,0,w,0,gold,'#f2cb7c','#b7833000'),1.5)
  path('M22 0C35 -13 52 -12 57 -5C62 3 51 6 50 0M61 0 Q71 -10 90 -5 Q79 -5 77 0 M25 0Q40 13 46 0',null,gold,1.3)
  jewel(15,0,5);jewel(97,0,3.5)
  end()
 }rosette(x,y,13)
}
function sun(x,y,r){
 move(x,y,0,r/73)
 for(let i=0;i<32;i++){
  c.rotate(pi/16)
  let m=i%4===0?80:i%2===0?66:57
  path('M-4 -35L0 -'+m+'L4 -35L0 -43Z',i%2?'#ffc966':gold)
  oval(0,-m-5,1.5,1.5,ivory)
 }
 oval(0,0,39,39,dark,gold,2)
 oval(0,0,34,34,'#177a84',gold,2)
 rosette(0,0,33,12)
 end()
}
const frame=surface(W,H,()=>{
 for(let i of [6,11,15]){
  c.lineWidth=i===11?3:1;c.strokeStyle=i===11?'#af813a':'#f4c971';c.strokeRect(i,i,W-i*2,H-i*2)
 }
 for(let x of [0,W])for(let y of [0,H]){
  move(x,y,0,x?-1:1,y?-1:1)
  for(let i=0;i<2;i++){
   c.save();if(i)c.transform(0,1,1,0,0,0)
   path('M9 9H167Q149 13 142 22Q131 14 117 23C103 34 93 20 85 31Q69 58 46 49L9 91Z',dark,gold,1.8)
   path('M12 13H131Q95 27 85 24Q68 20 64 32C60 45 86 38 76 29Q73 27 70 33M24 22Q39 52 62 38Q45 18 35 30',null,gold,1.6)
   path('M49 22Q61 30 66 18Q52 16 49 22M87 19Q95 25 105 18Z','#60c4b3',gold,.8)
   jewel(142,15,3);jewel(173,11,4);c.restore()
  }
  rosette(32,32,25);end()
 }
})
const controls=surface(W,H,()=>{
 box(0,814,W,86,grad(0,814,0,900,'#132c3e','#061829','#081927'))
 for(let x=0;x<1600;x+=40){
  c.globalAlpha=.055;path('M'+x+' 818l20 36 -20 36 -20 -36Z',null,gold)
 }c.globalAlpha=1
 line(0,814,1600,814,'#ffdf86',2);line(0,819,1600,819,'#a26727')
 for(let x of [78,1522])rosette(x,851,20)
 let data=[['W A S D','Move',133],['J','Light',403],['K','Heavy',603],['L','Parry',811],['Space','Dodge',1007],['Esc','Pause',1280]]
 for(let [key,text,x] of data){
  let width=key.length===1?41:key==='Space'?92:key==='Esc'?64:127
  c.beginPath();c.roundRect(x,832,width,38,6);paint('#152e40','#d7ad63',1.35)
  label(key.toUpperCase(),x+width/2,859,key.length===1?24:19,ivory,1)
  label(text,x+width+14,860,29,'#fff1d6',.36,'Garamond','left')
  if(x>133)jewel(x-40,852,4,'#c89c5b')
 }
})
function hot(x,y,w,h){return abs(pointer.x-x)<=w/2&&abs(pointer.y-y)<=h/2}
function button(x,y,str,key,w=326){
 let hover=hot(x,y,w,78);buttons.push({x,y,w,h:78,key})
 move(x,y,0,w/326,1)
 if(hover)glow(0,0,268,80,'#ff9b4590')
 c.shadowColor='#020d1eee';c.shadowBlur=14;c.shadowOffsetY=6
 let shape='M-162 0Q-142 -8 -138 -23Q-125 -24 -121 -37H121Q125 -24 138 -23Q142 -8 162 0Q142 8 138 23Q125 24 121 37H-121Q-125 24 -138 23Q-142 8 -162 0Z'
 path(shape,grad(0,-38,0,36,hover?'#f26232':'#d6512c',hover?'#c6371b':'#a42518','#671412'),'#fede84',3)
 c.shadowColor='transparent'
 move(0,0,0,.948,.86);path(shape,null,'#ecaf59',1.35);end()
 for(let i of [1,-1]){jewel(i*131,0,6);jewel(i*115,0,2.5)}
 label(str,0,10,27,'#ffefc8',1.4)
 end()
}
function icons(){
 for(let [x,k] of [[1450,'m'],[1512,'f']]){
  let y=67;buttons.push({x,y,w:56,h:56,key:k})
  move(x,y);oval(0,0,25,25,hot(x,y,56,56)?'#176361':'#071d30ed',gold,1.7)
  c.lineCap='round';c.lineJoin='round'
  if(k==='m'){
   path('M-13 -5H-8L-2 -11V11L-8 5H-13Z',ivory)
   path(muted?'M5 -5L14 5M5 5L14 -5':'M3 -5Q9 0 3 5M8 -10Q19 0 8 10',null,ivory,2.35)
  }else path('M-11 -4V-11H-4M4 -11H11V-4M11 4V11H4M-4 11H-11V4',null,ivory,2.4)
  end()
 }
}
const titleArt=surface(W,H,()=>{
 sun(800,135,64)
 label('THE SEVENTH LABOR',803,248,22,'#ffdf90',5.4)
 for(let i of [-1,1]){
  move(800,240,0,i,1);jewel(191,0,4);line(201,0,287,0,grad(200,0,287,0,gold,'#ffc56000'),1.3);end()
 }
 c.shadowColor='#011120cc';c.shadowBlur=15;c.shadowOffsetY=6
 label('ROSTAM',801,366,122,'#975119',2.5,'Cinzel','center',3)
 c.shadowColor='transparent'
 label('ROSTAM',801,362,122,grad(0,266,0,364,'#fff6c9','#f5d889','#efbb59','#fbe6a0'),2.5)
 label('AND THE WHITE DIV',802,430,42,'#fff2c9',3.8,'Cinzel','center',2.5)
 flourish(800,473,227)
})
function portrait(p,x,y){
 move(x,y)
 oval(0,0,55,55,dark,gold,2)
 for(let i=0;i<36;i++){c.rotate(tau/36);jewel(0,51,3.2,i%2?gold:'#56bbab')}
 oval(0,0,46,46,p===hero?'#12656f':'#7e271e',gold,2);c.clip()
 if(p===hero){sprite('plume',-12,-24,296,81,0,.24);sprite('hero',-2,-1,332,212,0,.25)}
 else sprite('head',1,2,166,187,0,.234)
 end()
}
function bar(p){
 let left=p===hero
 move(left?107:1493,90,0,left?1:-1,1)
 let outline='M0 -15H526Q546 -15 549 -20Q555 -8 586 0Q555 8 549 20Q546 15 526 15H0Z'
 path(outline,dark,gold,2)
 box(51,-9,491*p.trail/p.max,18,'#ffe8b1')
 box(51,-9,491*p.hp/p.max,18,left?grad(0,-10,0,11,'#63eac2','#1db49c','#067877'):grad(0,-10,0,11,'#ff9062','#dc4326','#8e1f1c'))
 if(left&&p.bloom>0){
  let x=51+491*p.hp/p.max,w=491*(p.hp-p.healStart)/p.max,t=p.bloom/.61
  move(x,0)
  c.globalAlpha*=ease(0,.71,t)
  box(-w,-9,w,18,grad(-w,0,0,0,'#89ffdd87','#ffe9a3'))
  rosette(0,0,10+8*sin(t*pi))
  end()
 }
 for(let i=1;i<6;i++)line(51+491*i/6,-9,51+491*i/6,9,'#0d101e66',2)
 jewel(552,0,7,gold);jewel(552,0,4,left?jade:red)
 end()
 label(left?'Rostam':'White Div',left?174:1426,63,31,ivory,1.7,'Cinzel',left?'left':'right',3)
 portrait(p,left?107:1493,81)
}
function hud(){
 box(0,0,W,181,grad(0,0,0,181,'#021329dd','#03192f85','#03192f00'))
 bar(hero);bar(div)
 move(800,78)
 for(let i=0;i<8;i++){c.rotate(pi/4);path('M-20 -34L0 -53L20 -34Z',dark,gold,1.7)}
 oval(0,0,41,41,dark,gold,1.8)
 label(['I','II','III'][div.phase-1],1,12,32,ivory,1)
 end()
 buttons.push({x:800,y:78,w:86,h:90,key:'escape'})
 const d=div
 for(let i=0;i<2;i++){
  let x=i?1430:170,b=i?(d.state==='stun'?100*(1-ratio(d)):d.posture):hero.energy,fill=i?'#f6b848':strain>0?'#ef5634':'#79daca'
  move(x,126,0,i?-1:1,1)
  path('M0 0L9 -8H330L341 0L330 8H9Z','#101c2b','#ecbe70',1.6)
  box(9,-4,321*b/100,8,fill)
  for(let j=1;j<4;j++)jewel(9+j*80,0,3,dark)
  end()
  label(i?(d.state==='stun'?'Stagger ×5':'Posture'):'Stamina',i?1078:521,133,18,ivory,1,'Cinzel',i?'right':'left',3)
 }

}
function guideText(){
 const rows=[
 ['L   Parry','Deflect strikes and grabs to refill stamina and build posture.'],
 ['Space   Dodge','Evade a crimson limb. Roll through the stomp or its wave.'],
 ['J   Light','Overhead, rising, level, diagonal. Tap J as each blow lands.'],
 ['K   Heavy','Strike with both hands for 3×. Shift + K sweeps across.'],
 ['Finishers','J K   3.5×      ·      J J K   4×      ·      J J K K   4.5×']
 ]
 rows.forEach(([a,b],i)=>{
  let y=318+i*53
  label(a,477,y,23,gold,.6,'Cinzel','right')
  label(b,516,y,26,ivory,0,'Garamond','left')
 })
 label('During stagger, each hit restores '+combatSettings.staggerHeal+' health and deals fivefold damage.',800,605,27,ivory,0,'Garamond')
 label('Time the last K during the backhand to pursue the falling Div.',800,644,26,gold,0,'Garamond')
}
function overlay(){
 box(0,0,W,H,'#010c20ac')
 glow(800,436,687,569,'#061525ff')
 sun(800,131,49)
 if(paused||guide){
  box(0,0,W,H,'#030d238c')
  label(guide?'Combat Guide':'Paused',800,253,51,ivory,2)
  guideText()
  button(800,723,guide?'Back':'Resume','enter')
  if(paused){
   label('R   Restart',1117,733,22,gold,1)
   buttons.push({x:1117,y:716,w:206,h:54,key:'r'})
  }
 }else{
  let won=mode==='won'
  label(won?'THE SEVENTH LABOR':'THE WHITE DIV',800,287,25,gold,4)
  label(won?'Victory':'Defeat',800,390,89,ivory,3);flourish(800,430,270)
  let time=Math.floor(elapsed/60)+':'+String(Math.floor(elapsed)%60).padStart(2,'0')
  label(won?time+'    ·    '+stats.hits+' strikes    ·    '+stats.parries+' parries    ·    '+stats.breaks+' breaks':tip,800,500,32,ivory,0,'Garamond')
  button(800,600,won?'Fight Again':'Retry','enter')
 }
 icons()
}
function render(){
 buttons=[];renderWorld()
 if(mode==='title'){
  c.drawImage(titleArt,0,0);button(800,560,'Begin Battle','enter',349);icons()
  label('Combat Guide',800,660,24,ivory,2,'Cinzel','center',4)
  buttons.push({x:800,y:650,w:266,h:53,key:'h'})
  for(let dir of [-1,1])jewel(800+dir*135,650,5,gold)
  if(guide){buttons=[];overlay()}
 }else{
  if(!['finish','victoryFall','death','lost','won'].includes(mode)&&!paused)hud()
  if(mode==='intro'||mode==='transition'){
   let a=ease(0,.28,mt)*ease(div.dur,div.dur-.35,mt)
   c.globalAlpha=a;glow(800,273,580,196,'#021627ea')
   label(['Phase I','Phase II','Phase III'][div.phase-1],800,234,25,gold,4,'Cinzel','center',2)
   label(['Div-e Sepid','The Cavern Shakes','Wrath of the Div'][div.phase-1],800,303,58,ivory,2,'Cinzel','center',3)
   flourish(800,345,241);c.globalAlpha=1
  }
  if(mode==='finish'||mode==='victoryFall'||mode==='death'){let a=48*ease(0,.34,mt);box(0,0,W,a,dark);box(0,814-a,W,a,dark)}
  if(paused||mode==='lost'||mode==='won')overlay()
 }
 c.drawImage(controls,0,0)
 if(mode==='fight'){
  for(let [k,x,w,cd] of [['l',811,41,hero.parryCD/.59],[' ',1007,92,hero.cd/.793],['j',403,41,0],['k',603,41,0]]){
   const cost=k===' '?27:k==='l'?7:k==='k'?moves[nextStrike(hero,'k',held.shift)][2]:moves[nextStrike(hero,'j')][2]
   if(hero.energy<cost)box(x+2,834,w-4,34,'#8b3023ae')
   if(held[k])box(x+2,834,w-4,34,'#f0bf5945')
   if(cd>0){box(x+1,875,w-2,3,'#42262a');box(x+1,875,(w-2)*(1-cd),3,jade)}
  }
 }
 c.drawImage(frame,0,0)
 canvas.style.cursor=buttons.some(b=>hot(b.x,b.y,b.w,b.h))?'pointer':'default'
}
