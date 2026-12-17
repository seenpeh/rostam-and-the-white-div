register({
 id:'deev_attack_short_jab',
 duration:"0.51 + 0.167 + 0.38 s",
 description:"Shift weight forward and extend the far fist.",
 properties:"Parry · Rasp 272 ms before impact · 10 damage · Impact at 76.0% of delivery",
 kind:'jab', wind:0.51, delivery:0.167, hit:0.76, recovery:0.38,
 reach:358, depth:62, damage:10, response:'parry', lead:0.272,
 contactPose:[-91,58,-.53,-.12,-144,76,-730,-135],
 prepare(q,A){
  const cast=[-6,73,-.5,-.2,-440,27,-151,-258]
  return curve([[0,...A],...[[.35,27,32,-.21,-.06,-327,-162,-447,-143],[.74,...cast],[1,-34,76,-.36,-.07,-328,71,-277,-231]]],q)
 },
 strike(q,A){
  const from=this.prepare(1,A),strike=this.contactPose
  return curve([[0,...from],[this.hit-.087,...strike],[1,...strike]],q)
 }
})
