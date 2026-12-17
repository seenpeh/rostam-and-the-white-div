register({
 id:'deev_posture_break_stunned',
 duration:3.18,
 description:"Rock back, drop the wrists and sag forward.",
 properties:"Full posture · 5× damage · On-hit health recovery · First heavy launches",
 pose(q,A,z,t){return curve([[0,...guard],[.1,...hurt],[.38,...down],[.8,...down],[1,...A]],q)}
})
