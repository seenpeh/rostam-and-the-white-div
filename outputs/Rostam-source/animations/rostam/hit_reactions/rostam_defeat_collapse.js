register({
 id:'rostam_defeat_collapse',
 duration:1.42,
 description:"Fall to the knees and bow over the mace.",
 properties:"Lethal hit · Hold for defeat",
 pose(q,A){return curve([[0,...A],[.19,-145,3,-.44,-213,-132,-.27,201,-119],[.53,-113,235,-.17,-122,142,.011,325,12],[.81,2,267,.41,92,136,.013,368,170],[1,65,277,.72,128,122,.012,328,205]],q)}
})
