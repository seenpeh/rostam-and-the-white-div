register({
 id:'rostam_knockdown_backward',
 duration:0.663,
 description:"Rotate backward, land on the shoulders and settle.",
 properties:"0.405 s flight · 0.258 s prone · Starts after any grab hold",
 landing:.405, distance:268, height:121,
 pose(q){return curve([[0,-19,-28,-.36,166,-49,-.75,286,-379,.08,.26],
 [.43,0,-5,-.105,171,15,.246,279,-377,.66,.18],
 [.66,0,0,.046,55,-88,1.39,174,-471,.05,.08],
 [1,0,0,.046,62,-89,1.42,-30,-413,0,.09]],q)}
})
