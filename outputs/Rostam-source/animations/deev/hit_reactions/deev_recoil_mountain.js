register({
 id:'deev_recoil_mountain', duration:0.448,
 description:"Buckle at both knees, with the horns pitching toward the ground.",
 properties:"Combo finisher on exposed target · Overridden by a launch",
 reaction:10, pose(p,q){const s=sin(pi*sqrt(q));p[0]+=65*s;p[1]+=129*s;p[2]-=.314*s;p[3]-=.296*s;p[5]+=94*s;p[7]+=136*s}
})
