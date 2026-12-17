// Two ink masks let the tree and the lower margin move against the painted valley.
const arch=layer('M0 0H285L201 136L329 204L442 157L481 233L381 329L339 456L436 551L571 616L651 676H0ZM1672 0H1329L1225 119L1159 336L1250 433L1082 571L948 673H1672Z')
const foreground=surface(1672,941,()=>{
 c.drawImage(scenery,0,0)
 c.globalCompositeOperation='destination-in'
 box(0,0,1672,941,grad(0,814,0,902,'#0000','#0004','#000'))
})
// Atlas coordinates are in the supplied manuscript image. Preserve the
// irregular gilded outlines, including the narrow facets behind the spikes.
piece('front',4,0,0,870,887)
piece('back',4,888,0,886,887)
piece('gorzHead',3,601,85,483,458,`M671 290L671 281L614 209L708 228L718 214L704 192L728 198L738 186L725 95L795 155L807 152L820 117L842 147L883 151L950 96L944 185L979 221L1054 215L1007 277L1008 316L1073 363L983 382L973 404L977 426L951 421L965 498L892 456L865 466L839 468L809 530L790 464L756 453L693 409L674 377L671 362L610 350L667 315Z`)
piece('gorzRod',3,60,363,721,903,`M680 395Q700 360 751 389Q791 434 755 466L716 500L695 521Q689 534 677 535L541 691Q542 699 527 713Q524 724 514 728L387 888Q391 900 376 910L300 1010L247 1077Q247 1090 227 1113L215 1123Q197 1140 205 1167Q217 1210 173 1229Q155 1236 134 1237Q106 1273 74 1242Q66 1224 79 1205C49 1169 75 1121 113 1119Q145 1118 157 1083Q159 1061 186 1050L317 877Q314 863 335 855L453 698Q454 685 468 680L484 658L615 491Q616 468 648 463Q649 449 657 442Q676 430 678 412Q668 409 680 395Z`)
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
