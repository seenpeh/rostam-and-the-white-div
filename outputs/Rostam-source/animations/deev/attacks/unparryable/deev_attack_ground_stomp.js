register({
 id:'deev_attack_ground_stomp',
 duration:"1.36 + 0.365 + 1.402 s",
 description:"Roar, shift onto one leg, raise the knee and stamp out a travelling wave.",
 properties:"Unparryable · Evade · 19 damage · Impact at 84.0% of delivery",
 accent:{index:5,fraction:.814,name:"lift"},
 kind:'quake', wind:1.36, delivery:0.365, hit:0.84, recovery:1.402,
 reach:368, depth:93, damage:19, response:'dodge', lead:0,
 contactPose:[-119,127,-.525,-.36,229,-263,-517,-161],
 prepare(q,A){
  const cast=[144,-47,.118,.12,385,-127,-580,-452]
  return curve([[0,...A],...[[.15,...coil],[.36,...roar],[.55,83,-39,.17,.36,543,-261,-569,-375],[.82,...cast],[1,123,-82,.015,-.13,372,-246,-578,-490]]],q)
 },
 strike(q,A){
  const from=this.prepare(1,A),strike=this.contactPose
  return curve([[0,...from],[.31,67,-47,-.06,-.26,356,-143,-639,-417],[.815,...strike],[1,-117,176,-.66,-.39,151,-55,-470,19]],q)
 }
})
