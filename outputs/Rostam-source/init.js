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
// Reuse the recurring leaves, blossoms, ink curls and dust contours.
const motifs=new Map()
function path(p,col,border,lw=1){
 let shape=motifs.get(p)
 if(!shape){
  shape=new Path2D(p)
  if(motifs.size<192)motifs.set(p,shape)
 }
 if(col){c.fillStyle=col;c.fill(shape)}
 if(border){c.strokeStyle=border;c.lineWidth=lw;c.stroke(shape)}
}
function curve(arr,p){
 let i=1;while(i<arr.length-1&&arr[i][0]<p)i++
 const a=arr[i-1],b=arr[i],t=clamp((p-a[0])/(b[0]-a[0]))
 return b.slice(1).map((v,j)=>lerp(a[j+1]??0,v,smooth(t)))
}
// Scene layers follow the simulation helpers.
const scenery=art[0]
function layer(d){return surface(1672,941,()=>{c.clip(new Path2D(d));c.drawImage(scenery,0,0)})}
