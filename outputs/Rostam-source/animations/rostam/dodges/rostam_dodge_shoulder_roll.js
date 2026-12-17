register({
 id:'rostam_dodge_shoulder_roll',
 duration:0.467,
 description:"Tuck into a shoulder roll and open into a landing step.",
 properties:"Space forward at speed, through a ground strike or with depth · 27 stamina · 262 ms invulnerability",
 evasion:'roll',
 foot(x,y,i,q,a){return {x:lerp(x,i?-96:102,a),y:lerp(y,i?166:98,a),angle:(i?-.41:.64)*a}},
 keys:[rest,keyPose(.139,66,189,.584,117,-176,-1.019,-.91,-.52,-.38,.5),
 keyPose(.302,99,121,.522,51,-201,-.48,-1.312,-.682,-.43,0,369,-242),
 keyPose(.517,16,29,.298,173,-89,-.265,-1.43,.086,.32,0,269,-194),
 keyPose(.728,4,187,.403,104,-147,-.357,-1.48,.6,.47,.634),
 keyPose(.867,82,198,.711,99,-162,-.684,-.83,.53,.19,.94),done]
})
