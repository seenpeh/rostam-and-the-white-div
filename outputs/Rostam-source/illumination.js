// Two ink masks let the tree and the lower margin move against the painted valley.
const arch=layer('M0 0H285L201 136L329 204L442 157L481 233L381 329L339 456L436 551L571 616L651 676H0ZM1672 0H1329L1225 119L1159 336L1250 433L1082 571L948 673H1672Z')
const foreground=surface(1672,941,()=>{
 c.drawImage(scenery,0,0)
 c.globalCompositeOperation='destination-in'
 box(0,0,1672,941,grad(0,814,0,902,'#0000','#0004','#000'))
})
// Atlas coordinates are in the supplied manuscript image. Preserve the
// irregular gilded outlines, including the narrow facets behind the spikes.
// Feather the edge of the moving tree crowns back into the base painting.
function crownLayer(x,y,w,h){
 return surface(w,h,()=>{
  c.drawImage(scenery,-x,-y)
  c.globalCompositeOperation='destination-in'
  box(0,0,w,h,grad(0,0,w,0,'#0000','#000','#000','#000','#000','#0000'))
  box(0,0,w,h,grad(0,0,0,h,'#0000','#000','#000','#000','#000','#0000'))
 })
}
const trees=[[0,89,467,431,107,560],[1139,0,533,401,1551,428]].map(([x,y,w,h,a,b])=>({x,y,a,b,img:crownLayer(x,y,w,h)}))
const tooth=surface(384,288,()=>{
 let data=c.createImageData(384,288)
 for(let i=0;i<data.data.length;i+=4){
  const v=Math.random()>.46
  data.data.set([v?255:73,v?225:44,v?162:22,Math.random()*18],i)
 }
 c.putImageData(data,0,0)
})
const paper=ctx.createPattern(tooth,'repeat')

const ground=surface(1638,262,()=>{
 c.drawImage(scenery,0,-610,1638,872)
 c.globalCompositeOperation='destination-in'
 box(0,0,1638,262,grad(0,1,0,38,'#0000','#000'))
})
