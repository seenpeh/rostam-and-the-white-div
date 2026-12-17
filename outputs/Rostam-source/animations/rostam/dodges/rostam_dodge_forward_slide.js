register({
 id:'rostam_dodge_forward_slide',
 duration:0.467,
 description:"Carry the mace behind the low sliding body.",
 properties:"Space toward the Deev from stillness · 27 stamina · 262 ms invulnerability",
 evasion:'slide',
 foot(x,y,i,q,a){return {x:lerp(x,i?-179:495,a),y:y-a*(i?21:0),angle:i?.46*a:-.29*a}},
 keys:[rest,keyPose(.125,-36,164,.447,161,-103,-1.213,-.29,-.31,-.14,.46),
 keyPose(.31,49,267,.619,-94,-44,-2.48,-.516,-.57,-.36,0,390,-93),
 keyPose(.531,87,318,.454,-212,-44,-3.014,-.29,-.8,-.46,0,423,32),
 keyPose(.72,114,286,.708,-168,-41,-2.96,-.59,-.43,-.19,0,363,163),
 keyPose(.86,61,162,.58,17,-89,-1.97,-.81,.11,.1,.44,361,-26),done]
})
