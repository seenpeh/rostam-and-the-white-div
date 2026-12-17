const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d',{alpha:false}), W=1600,H=900,
pi=Math.PI, tau=pi*2,{sin,cos,atan2,hypot,min,max,abs,sign,exp,sqrt,pow}=Math,
clamp=(v,a=0,b=1)=>max(a,min(v,b)),lerp=(a,b,p)=>a+(b-a)*p,
smooth=t=>(t=clamp(t),t*t*(3-2*t)),ease=(a,b,t)=>smooth((t-a)/(b-a)),
rand=(a,b)=>a+Math.random()*(b-a),decay=(a,b,d)=>lerp(a,b,1-exp(-d)),
vrot=(x,y,r)=>[x*cos(r)-y*sin(r),x*sin(r)+y*cos(r)]
let c=ctx
function surface(w,h,draw){const s=document.createElement('canvas');s.width=w;s.height=h;let prev=c;c=s.getContext('2d');draw();c=prev;return s}
function move(x,y,r=0,s=1,t=s){c.save();c.translate(x,y);if(r)c.rotate(r);if(s!==1||t!==1)c.scale(s,t)}
function end(){c.restore()}
function line(x,y,u,v,col,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function oval(x,y,w,h,col,border,lw=1){c.beginPath();c.ellipse(x,y,w,h,0,0,tau);paint(col,border,lw)}
function paint(col,border,w=1){if(col){c.fillStyle=col;c.fill()}if(border){c.strokeStyle=border;c.lineWidth=w;c.stroke()}}
function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function grad(x,y,i,j,...colors){let g=c.createLinearGradient(x,y,i,j);colors.forEach((a,n)=>g.addColorStop(n/(colors.length-1),a));return g}
function glow(x,y,w,h,color){move(x,y,0,w,h);let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');box(-1,-1,2,2,g);end()}
function path(p,col,border,lw=1){let s=new Path2D(p);if(col){c.fillStyle=col;c.fill(s)}if(border){c.strokeStyle=border;c.lineWidth=lw;c.stroke(s)}}
function curve(arr,p){
 let i=1;while(i<arr.length-1&&arr[i][0]<p)i++
 const a=arr[i-1],b=arr[i],t=clamp((p-a[0])/(b[0]-a[0]))
 return b.slice(1).map((v,j)=>lerp(a[j+1]??0,v,smooth(t)))
}
// Atlas pieces keep the coordinates of the original painting for joint positions.
const parts={}
function piece(name,id,x,y,w,h,mask,tint=0){
 const img=surface(w,h,()=>{
   c.translate(-x,-y)
   if(mask)c.clip(new Path2D(mask))
   c.drawImage(art[id],0,0)
   if(tint){c.globalCompositeOperation='source-atop';box(x,y,w,h,'rgba(7,16,45,'+tint+')')}
 })
 parts[name]={img,x,y}
}
function sprite(name,x,y,ox,oy,r=0,s=1,t=s){let a=parts[name];move(x,y,r,s,t);c.drawImage(a.img,a.x-ox,a.y-oy);end()}
piece('hero',1,60,0,480,814,'M310 0L502 0V330L539 357V815H60V335L182 251H193L260 174L250 127L267 97Z')
piece('plume',1,0,0,319,330,'M0 0H251L304 54L300 74L265 99L240 183L213 236L167 265L95 324H0Z')
for(let i of [0,1]){
 const t=i*.24
 piece('arm'+i,1,515,75,200,257,'M516 75H712L707 278C704 346 615 362 589 287L519 228Z',t)
 piece('wrist'+i,1,594,228,325,272,'M607 307Q607 233 680 239L919 260V500H705Z',t)
 piece('thigh'+i,1,1290,62,200,371,'M1290 62H1490L1488 333C1480 446 1311 479 1293 356Z',t)
 piece('patella'+i,1,1305,283,177,163,'M1309 367C1309 255 1477 265 1477 362C1477 456 1309 459 1309 367Z',t)
 piece('shin'+i,1,1288,280,237,424,'M1293 398C1291 252 1487 243 1487 370L1485 660Q1365 733 1318 671Z',t)
 piece('foot'+i,1,1315,612,216,160,'M1315 671Q1378 587 1430 642L1530 703V772H1315Z',t)
}
piece('body',2,16,400,435,624,'M16 504L103 400H298Q412 429 377 541Q328 601 337 683L419 889L416 1024H15Z')
piece('head',2,0,0,486,426,'M0 0H486V268L408 333L241 389L90 425H0Z')
piece('mane',2,210,44,272,294,'M211 125L464 45H482V252L381 321L230 324Z')
piece('upper',2,732,197,288,301,'M762 362Q752 426 796 498L985 442L1020 194H783Z')
piece('claw',2,410,249,467,273,'M478 249H808L872 373Q892 448 815 511L459 521L410 450V346Z')
piece('backarm',2,695,575,292,320,'M735 747Q692 801 784 890L934 851L984 574H752Z',.26)
piece('fist',2,425,664,395,253,'M425 664H654L784 742Q862 837 778 917H425Z',.26)
for(let i of [0,1]){
 piece('haunch'+i,2,1308,219,225,400,'M1308 219H1533V521Q1429 701 1324 526Z',i*.25)
 piece('ankle'+i,2,1255,468,280,360,'M1330 561Q1403 429 1534 524V809L1360 808Z',i*.25)
 piece('toes'+i,2,1255,736,280,198,'M1354 771Q1424 733 1509 780L1534 934H1255V831Z',i*.25)
}
const scenery=art[0]
function layer(d){return surface(1672,941,()=>{c.clip(new Path2D(d));c.drawImage(scenery,0,0)})}
piece('knuckles',1,800,394,121,107,'M800 446L846 397L919 417V500H800Z',.14)
// Separate the head, collar and sash at painted seams. The turn atlas
// supplies both sides of the wraparound tiger pelt.
piece('helmetBack',4,1120,0,420,398,'M1155 98L1190 28L1271 0H1425L1519 94L1478 258L1523 365L1341 390L1135 358L1200 231Z')
piece('profile',1,126,0,365,421,'M306 0H490V350L446 350L414 374L388 402Q352 386 314 378Q256 369 223 373L145 349L160 276L192 251L261 182L252 120L269 96Z')
piece('sash',4,280,652,488,235,'M282 716L359 671Q394 661 435 688L530 695L695 677L768 719V887H279Z')
for(let i=0;i<2;i++){
 const tint=i*.18
 piece('elbow'+i,1,587,218,130,132,'M604 281C604 218 701 221 701 283C701 345 605 349 604 281Z',tint)
 piece('deltoid'+i,1,520,80,151,146,'M523 175Q518 91 588 81Q654 85 659 158Q648 214 577 211Q530 207 523 175Z',tint)
 piece('forearm'+i,1,600,231,276,240,'M605 301C587 244 655 216 704 249L840 318L864 393Q867 441 808 459L711 396Z',tint)
 piece('grip'+i,1,795,393,123,110,'M812 450Q812 437 848 401L907 416Q933 471 870 496Q815 504 812 450Z',tint)
}
