register({
 id:'deev_attack_guard_crush',
 duration:"1.295 + 0.28 + 0.42 s",
 description:"Cross the forearms, then batter the guard forward.",
 properties:"Unparryable · Reflects all strikes during wind-up · 15 damage · Impact at 77.0% of delivery",
 kind:'guard', wind:1.295, delivery:0.28, hit:0.77, recovery:0.42,
 reach:365, depth:78, damage:15, response:'heavy', lead:0,
 contactPose:[-123,104,-.68,-.37,-682,-88,-663,-71],
 prepare(q,A){
  const cast=[-24,58,-.44,-.23,-509,-368,-383,-95]
  return curve([[0,...A],...[[.16,...cast],[.85,...cast],[1,-67,65,-.56,-.23,-390,-194,-458,-169]]],q)
 },
 strike(q,A){
  const from=this.prepare(1,A),strike=this.contactPose
  return curve([[0,...from],[this.hit-.087,...strike],[1,...strike]],q)
 }
})
