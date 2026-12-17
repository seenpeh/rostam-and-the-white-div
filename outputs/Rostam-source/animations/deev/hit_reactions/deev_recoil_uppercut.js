register({
 id:'deev_recoil_uppercut',
 duration:0.315,
 description:"Lift the chin and shoulders in recoil.",
 properties:"Heavy on exposed target · Overridden by a launch",
 reaction:4, pose(p,q){let s=sin(pi*sqrt(q));p[1]-=106*s;p[2]+=.266*s;p[3]+=.46*s}
})
