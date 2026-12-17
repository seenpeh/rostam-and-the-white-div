register({
 id:'deev_grab_release',
 duration:0.74,
 description:"Pull the captured warrior up and fling him away.",
 properties:"Only after a successful grab",
 pose(q,A,strike){return curve([[0,...strike],[.34,27,-16,.05,.1,-479,-490,-484,-518],[.65,...roar],[1,...A]],q)}
})
