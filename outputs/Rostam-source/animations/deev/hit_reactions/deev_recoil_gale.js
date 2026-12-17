register({
 id:'deev_recoil_gale', duration:0.381,
 description:"Twist around the waist and let the near wrist fly wide.",
 properties:"Combo finisher on exposed target · Overridden by a launch",
 reaction:9, pose(p,q){const s=sin(pi*sqrt(q));p[0]+=129*s;p[2]+=.204*s;p[3]-=.094*s;p[4]+=251*s;p[6]-=132*s;p[7]-=246*s}
})
