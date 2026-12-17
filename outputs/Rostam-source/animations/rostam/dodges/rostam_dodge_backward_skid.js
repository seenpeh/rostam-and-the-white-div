register({
 id:'rostam_dodge_backward_skid',
 duration:0.467,
 description:"Drive the boots backward and sink over the trailing leg.",
 properties:"Space away or neutral · 27 stamina · 262 ms invulnerability",
 evasion:'skid',
 foot(x,y,i,q,a){return {x:lerp(x,i?-357:391,a),y:y-(i?58*sin(pi*clamp(q/.53)):64*sin(pi*clamp((q-.45)/.47))),angle:(i?-.19:.26)*a}},
 keys:[rest,keyPose(.12,38,105,.28,259,-139,-.98,.1,-.26,-.15,.83),
 keyPose(.318,74,69,.264,261,-174,-.811,.26,-.41,-.26),
 keyPose(.556,51,122,.149,222,-161,-.736,.27,-.23,-.07),
 keyPose(.742,-35,166,-.034,141,-135,-.682,.48,.38,.261),
 keyPose(.879,-22,93,-.038,126,-149,-.945,.34,.27,.13,.79),done]
})
