register({
 id:'deev_challenge_roar',
 duration:"1.87 / 2.12 / 2.55 s",
 description:"Open the arms and bellow.",
 properties:"Intro, phase change or Rostam defeat",
 pose(q,A,z,t){return curve([[0,...guard],[.22,...coil],[.39,...roar],[.77,0,-32,.04+z*.03,.32+sin(t*32)*.05,450+z*32,-297,-536,-430],[1,...A]],q)}
})
