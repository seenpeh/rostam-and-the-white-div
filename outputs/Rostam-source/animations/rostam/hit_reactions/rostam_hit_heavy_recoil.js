register({
 id:'rostam_hit_heavy_recoil',
 duration:0.39,
 description:"Reel, sink and brace through a delayed strike.",
 properties:"Hard hit without a launch",
 pose(q){return curve([[0,...ready],[.21,-132,11,-.54,-262,-101,-.46,159,-355],[.66,-87,183,.34,-242,98,.082,445,85],[.82,0,134,.32,66,42,.12,365,-47],[1,...ready]],q)}
})
