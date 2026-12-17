register({
 id:'rostam_get_up_from_back',
 duration:0.525,
 description:"Roll to the hip, bring the feet under the body and stand.",
 properties:"Control returns at the end · 85 ms protection after rising",
 pose(q,A){return curve([[0,0,0,.046,62,-89,1.42,-30,-413,0,.09],
 [.41,-28,113,.52,188,-104,.355,41,96,-.62,.62],
 [.69,-44,208,.43,202,-71,.097,261,-187,-.28,.32],[1,...A]],q)}
})
