register({
 id:'rostam_hit_light_recoil',
 duration:0.292,
 description:"Short impact flinch, braced step and return to guard.",
 properties:"Normal hit without a launch",
 pose(q){return curve([[0,...ready],[.22,-78,17,-.38,-24,-65,-.42,218,-225],[.57,-71,77,-.19,-92,31,.161,288,-133],[1,...ready]],q)}
})
