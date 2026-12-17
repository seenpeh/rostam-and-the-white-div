register({
 id:'rostam_phase_brace',
 duration:0.88,
 description:"Plant and shield the body from the new phase roar.",
 properties:"Phase transition · Control locked",
 pose(q,A,p){return curve([[0,...p.phasePose],keyPose(.4,-66,122,-.115,195,-138,-.436,.06,.24,.2),keyPose(.69,-47,101,.101,154,-89,-.316,.31,.24,.21),[1,...A]],q)}
})
