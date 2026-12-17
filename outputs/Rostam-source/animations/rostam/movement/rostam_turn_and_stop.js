register({
 id:'rostam_turn_and_stop',
 duration:"0.218 s settle",
 description:"Turn through the frontal view and gather the trailing boot.",
 properties:"Overlay on gait and idle · Automatic tracking",
 pose(out,turn,stop){out[9]+=turn*1.62;out[2]-=.226*stop;out[1]+=48*stop+49*turn;return out}
})
