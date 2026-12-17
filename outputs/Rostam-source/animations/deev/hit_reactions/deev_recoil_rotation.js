register({
 id:'deev_recoil_rotation',
 duration:0.315,
 description:"Twist across the waist and throw the far shoulder open.",
 properties:"Heavy on exposed target · Overridden by a launch",
 reaction:6, pose(p,q){let s=sin(pi*sqrt(q));p[0]+=94*s;p[2]+=.285*s;p[3]-=.155*s;p[4]+=149*s;p[6]-=72*s;p[7]-=218*s}
})
