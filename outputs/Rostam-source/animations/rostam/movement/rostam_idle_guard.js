register({
 id:'rostam_idle_guard',
 duration:"2.205 s loop",
 description:"Breathing stance with a subtle shift of the mace.",
 properties:"Combat idle",
 pose(t){let b=sin(t*2.85);return [0,b*10,.09+b*.018,197+12*b,-119+b*13,-1.05+b*.026,404,-223-b*11,.08+.025*b,.11,1,0,0,0]}
})
