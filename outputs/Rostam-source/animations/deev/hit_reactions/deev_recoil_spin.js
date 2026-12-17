register({
 id:'deev_recoil_spin',
 duration:0.315,
 description:"Carry the near arm back with the spinning blow.",
 properties:"Heavy on exposed target · Overridden by a launch",
 reaction:5, pose(p,q){let s=sin(pi*sqrt(q));p[0]+=108*s;p[2]+=.217*s;p[4]+=229*s;p[6]+=172*s}
})
