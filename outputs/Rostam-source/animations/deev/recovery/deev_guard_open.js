register({
 id:'deev_guard_open',
 duration:"1.277–1.604 s",
 description:"Sag into an exposed stance and recover the guard.",
 properties:"Guard crush, parry or interrupted roar",
 pose(q,A,z,t){return curve([[0,...hurt],[.32,18,87,-.52,-.39,-162,127,-523,35],[.71,0,100,-.58,-.44,-192,108,-529,51],[1,...A]],q)}
})
