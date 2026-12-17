register({
 id:'deev_recoil_slam',
 duration:0.315,
 description:"Fold down under the weight of the overhead.",
 properties:"Heavy on exposed target · Overridden by a launch",
 reaction:3, pose(p,q){let s=sin(pi*sqrt(q));p[1]+=68*s;p[2]-=.2*s;p[3]-=.21*s}
})
