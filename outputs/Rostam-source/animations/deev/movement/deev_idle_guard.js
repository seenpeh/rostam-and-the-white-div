register({
 id:'deev_idle_guard',
 duration:"2.544 s loop",
 description:"Guard with shifting shoulders and breathing.",
 properties:"Combat idle",
 pose(t,z){return [0,z*15,-.3+z*.033,-.04+.032*sin(t*2.5-1),-298-z*19,-28-z*27,-536+19*z,-168+30*z]}
})
