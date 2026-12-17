// Pelvis, spine, grip, elevation, free hand, weapon yaw, torso yaw,
// hand closure, two foot offsets and hip yaw. Foot locks are evaluated
// separately, in world space, so a long swing doesn't slide the boots.
const ready=[0,0,.095,191,-151,-1.077,398,-219,.08,.1,1,0,0,0]
const rest=[0,...ready],done=[1,...ready]
function keyPose(t,x,y,bend,hx,hy,pitch,yaw,chest,hip,grip=1,fx=395,fy=-194){
 return [t,x,y,bend,hx,hy,pitch,fx,fy,yaw,chest,grip,0,0,hip]
}
// Hip, torso lean, neck, near and far hands.
const guard=[0,0,-.31,-.06,-300,-30,-550,-190]
const raised=[50,70,.04,.3,328,-717,-213,-583]
const slam=[-105,154,-.79,-.39,-654,256,-645,263]
const windup=[72,29,.05,.21,450,-265,-463,-136]
const sweep=[-121,65,-.59,-.2,-681,-116,-345,61]
const coil=[30,160,-.48,-.04,229,123,-483,59]
const fly=[-28,-40,-.69,.12,-495,110,-608,151]
const roar=[12,-49,.08,.48,493,-344,-537,-428]
const hurt=[90,27,.14,.34,326,17,-384,23]
const down=[-37,151,-.78,-.73,-222,222,-584,244]

const clips=Object.create(null)
function register(clip){
 if(clips[clip.id])throw Error('Repeated animation '+clip.id)
 clips[clip.id]=clip
}
function sampleClip(id,...args){return clips[id].pose(...args)}
