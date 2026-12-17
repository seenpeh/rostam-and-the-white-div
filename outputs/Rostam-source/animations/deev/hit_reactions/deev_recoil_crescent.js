register({
 id:'deev_recoil_crescent', duration:0.336,
 description:"The ribcage rises before the head snaps back.",
 properties:"Combo finisher on exposed target · Overridden by a launch",
 reaction:8, pose(p,q){const s=sin(pi*sqrt(q));p[1]-=134*s;p[2]+=.27*s;p[3]+=.52*s;p[5]-=183*s;p[7]-=124*s}
})
