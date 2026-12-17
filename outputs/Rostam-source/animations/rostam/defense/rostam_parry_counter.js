register({
 id:'rostam_parry_counter',
 duration:0.443,
 description:"Absorb the clash, drive the arm away and open a counter.",
 properties:"Refill stamina · +35 posture or +42 on perfect timing",
 pose(q,A,p){return curve([[0,...p.catchPose],
  keyPose(.296,-123,159,-.172,214,-131,-1.214,-.14,.011,-.21),
  keyPose(.49,-119,177,-.146,209,-126,-1.28,-.205,-.129,-.23),
  keyPose(.783,-32,81,.023,212,-175,-1.181,-.085,-.081,-.107),[1,...A]],q)}
})
