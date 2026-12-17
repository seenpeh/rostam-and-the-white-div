register({
 id:'rostam_walk_backward',
 duration:"0.612 s cycle or 0.909 s with Shift",
 description:"Take short heel-led steps with a braced, backward lean.",
 properties:"268 or 143 stage units/s · Remain oriented toward the Deev",
 step:82, slowStep:65, speed:268, slowSpeed:143,
 pose(g,stride,weight){let s=sin(g);return [-35+12*stride,60+18*weight,-.043-.045*s,244-23*stride,-161-16*weight,-1.21-.069*s,
  332,-210,.122-.147*s,.173+.27*stride,1,0,0,-.18*stride]}
})
