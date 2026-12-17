register({
 id:'rostam_walk_forward',
 duration:"0.908 s cycle at full speed",
 description:"Step forward with both hands keeping the head high.",
 properties:"Shift · 185 stage units/s · 84 per step",
 step:84, speed:185,
 pose(g,stride,weight){const r=0;return [6+13*r+13*stride,-12+30*r+(23+16*r)*weight,
 .148+.128*r+.035*sin(2*g-.4),186-34*r+46*stride,
 -145-23*r+(18+9*r)*sin(2*g-.71),-.976+.144*r+.074*sin(g-.9)+.038*sin(2*g-.86),
 332,-209,.131+.23*sin(g-.98),.038-.348*cos(g-.28),.99,0,0,.277*cos(g+.27)]}
})
