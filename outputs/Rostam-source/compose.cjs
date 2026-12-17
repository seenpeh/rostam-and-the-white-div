// Render the original sample library. Requires Node and FFmpeg with libmp3lame.
const fs=require('fs'),{execFileSync}=require('child_process')
const rate=32000,pi=Math.PI,T=2*pi,{sin,cos,min,max,abs,pow,exp,tanh}=Math
let seed=34150
const white=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648)-1
const clamp=x=>max(0,min(1,x))
function reson(hz,bw){
 let a=exp(-pi*bw/rate),b=2*a*cos(T*hz/rate),c=-a*a,p=0,q=0
 return x=>{let y=(1-a)*x+b*p+c*q;q=p;p=y;return y}
}
let meta={},start=0,blocks=[]
function sample(key,dur,fn){
 let n=Math.floor(dur*rate),a=new Float32Array(n+2400),peak=0
 for(let i=0;i<n;i++){
  let x=fn(i/rate,i/n,i)*clamp(i/36)*clamp((n-i)/530)
  peak=max(peak,abs(x));a[i]=x
 }
 if(!Number.isFinite(peak)||peak<.00001)throw Error(key)
 for(let i=0;i<n;i++)a[i]=tanh(1.45*a[i]/peak)*.89
 blocks.push(Buffer.from(a.buffer));meta[key]=[start/rate,dur];start+=a.length
}
// Paired plucked courses with a short dispersive delay loop and wooden body resonances.
function course(f){
 let n=Math.round(rate/f-.5),buf=Float32Array.from({length:n},white),last=0,pos=0
 return ()=>{let a=buf[pos];buf[pos]=.996*(.54*a+.46*last);last=a;pos=(pos+1)%n;return a}
}
for(let [name,f] of [['oud',146.83],['oud2',220],['bass',73.42]]){
 let a=course(f),b=course(f*1.007),body=reson(219,69),bridge=reson(532,143),wood=reson(987,214)
 sample(name,2.46,(t,p)=>{
  let x=a()+(t>.013?b()*.8:0)
  return (x*.63+body(x)*.91+bridge(x)*1.7+wood(x)*1.6)*exp(-1.77*t)
 })
}
// Air jet, bowed string and ceremonial horn with individually shaped partials.
for(let [type,f,len] of [['ney',440,3.8],['bow',293.66,3.64],['korna',146.83,3.11]]){
 let phase=0,jet=reson(f,62),reed=reson(1870,620),wind=0
 sample(type,len,(t,p)=>{
  wind=.991*wind+.009*white()
  let v=sin(T*5.13*t+sin(t*8)*.41),h=type==='korna',b=type==='bow'
  phase+=T*f/rate*(1+.004*v+wind*.025-.018*exp(-t*26)+(b?.006*sin(T*4.7*t):0))
  let a=clamp(t/(h?.17:b?.09:.074))*(1-p**5)*(.9+.062*v+wind*.4),x=0
  if(h||b){
   for(let j=1;j<=22;j++)x+=sin(phase*j+.045*j*wind)/(j**(b?1.39:1.28))*(1+1.5*exp(-(((f*j-(b?1930:752))/420)**2)))
   return a*(x+reed(white())*.7)
  }
  return a*(sin(phase)+.253*sin(2*phase+.76)+.156*sin(3*phase)+.05*sin(5*phase))+.47*(jet(white())*.65+reed(white()))*(1-p)*clamp(t*36)
 })
}
// Vocal tract formants, subharmonic vibration, unvoiced onset and aspirated tail.
for(const [name,dur,f0,end,mass,cry] of [
 ['stompRoar',1.34,31,52,.52,1.9],['gasp',.72,98,61,1,.16],['shout',.607,115,91,.99,1.23],['drive',.362,112,65,.97,.71],['bark',.396,172,89,1.09,.77],['effort',.489,86,123,1.03,1.29],['exert',.25,118,74,1,.74],['exert2',.21,162,82,1,.41],['heave',.44,141,62,1,1.12],
 ['heave2',.392,116,70,.95,.46],['victory',1.07,128,137,1,1.11],['pain',.7,201,73,1,.58],
 ['grunt',.36,124,78,1,.65],['snarl',.45,60,37,.64,.88],['roar',1.84,55,32,.59,1.4],
 ['growl',.86,41,29,.54,.28],['painDiv',.62,81,34,.64,.75],
 ['inhale',.56,45,90,.73,.37],['breath',.8,90,71,1,0],['huff',1.1,32,29,.6,0]
]){
 let beast=mass<1,fs=[590,1210,2340,3290].map((v,i)=>reson((v+(i===0?180*(cry-.64):0))*mass,[118,163,218,330][i]))
 let upper=reson(beast?600:802,85),chest=reson(beast?239:604,90),growl=reson(beast?386:1091,128),edge2=reson(beast?1055:2695,207),dirt=reson(beast?3000:3375,361),palate=reson(beast?742:899,213),mouth=reson(beast?385:469,128),ridge=reson(beast?1609:2442,350),woosh=reson(beast?293:610,341),swell=0, rasp=0,phase=0,jitter=0,bass=reson(beast?86:230,115),air=reson(beast?415:975,511)
 sample(name,dur,(t,p)=>{
  let curve=sin(pi*p**.72),breathing=!cry,j=white()
  jitter=jitter*.96+.04*j
  swell=.998*swell+.002*white()
  const edge=clamp((1-p)*2),open=sin(pi*p**(name==='pain'?.5:.86))
  phase+=(f0*(1-p)+end*p+curve*cry*(beast?19:22))*(1+.024*sin(19*t)+.18*jitter+(beast?.157*sin(11*t)+.14*sin(33*t)+2.1*swell:.105*sin(7*p)))/rate
  let r=phase%1,glottis=r<.195?sin(T*r/.195):-.065*exp(-14*(r-.195))
  glottis*=1+(beast?.57:.17)*sin(T*phase*.51)+.15*j
  let power=clamp(p*8)*clamp((.9-p)*4)
  let grit=white()*(.37+.41*sin(phase*3.01)+.36*white())
  let src=glottis*power*cry*(beast?.831:1.1)+(beast?.81:.46)*grit*(1.31-.56*power+.99*jitter)
  let resonance=mouth(src)*(1-.81*open)+palate(src)*open
  let a=fs[0](src),b=fs[1](src),c=fs[2](src),d=fs[3](src)
  let raw=(a*.81+b*1.46+c*1.61+d*.63)*.91+air(j)*.27+bass(src)*.23+resonance*1.44+ridge(src)*.61
  let saliva=woosh(grit)*(.39+1.8*abs(jitter)+.52*open)
  const vowels=upper(src)*1.2*(.41+.59*open)+chest(src)*.8+growl(src)*1.39+edge2(src)*.91+dirt(src)*.5
  const harsh=sin(phase*3.04)+.47*sin(phase*7.1)
  const shouted=vowels*1.34+raw*.33+saliva*.66
  const rasping=vowels*.46+saliva*(1.06+.13*harsh)+raw*.78
  const throat=beast?rasping*(.73+.135*harsh+2.89*swell):shouted
  const result=name==='stompRoar'?(.39+.61*abs(sin(p*5.2)))*(throat+2.32*bass(glottis)):throat
  if(['bark','drive','heave2'].includes(name))return (raw*.64+saliva*1.77+vowels*.38)*sin(pi*p**.58)**1.4
  if(name==='shout'||name==='effort')return (vowels*.87+raw*.54+saliva)*sin(pi*p**.88)**.89
  return (breathing?curve**1.4:clamp(t/.026)*clamp((1-p)*2.12)*(.28+open*.72))*result
 })
}
// Four slightly unison-detuned wires, a felt-covered hammer, a shared
// soundboard and an undamped octave responding from across the bridge.
for(const [key,f] of [['santur',293.665],['santurHigh',440]]){
 let box=reson(524,93),knock=reson(1850,736),bridge=reson(1011,118)
 const partials=[]
 for(let r of [.9983,.99973,1.00104,1.0028]){
  for(let i=1;i<=17;i++){
   let hz=f*r*i*Math.sqrt(1+.00016*(i*i-1))
   partials.push([T*hz,white()*.57,Math.sin(pi*.133*i)*(.42+.811*exp(-(((hz-1130)/617)**2)))/i**.83,1.28+i*.148+i*i*.034])
  }
 }
 sample(key,3.33,t=>{
  const n=white(),a=clamp(t/.0026)
  let strings=0
  for(let i=0;i<partials.length;i++){
   let [w,p,v,fall]=partials[i]
   strings+=v*sin(w*t+p)*exp(-fall*t)
  }
  let response=(.174*sin(T*f*1.998*t)+.079*sin(T*f*3.001*t))*exp(-t*.983)*clamp(t*17)
  return strings*a*.86+response+box(n)*.72*exp(-t*44)+knock(n)*.64*exp(-t*199)+bridge(strings)*.27
 })
}
// Drums. A fading membrane bend, a dry rim and off-axis taps.
for(const [key,f,len,tone] of [['daf',91,.8,.41],['rim',209,.33,.74],['tom',129,.57,.36],['tak',306,.22,.92]]){
 const hand=reson(f*4,327),slap=reson(1990,1441)
 sample(key,len,(t,p)=>{
  let a=T*f*(t+.0046*(1-exp(-t*146))),v=0
  for(let [i,r] of [1,1.532,2.063,2.374,2.883,3.72,4.139,5.51].entries())v+=sin(a*r+.42*i)*exp(-p*(6+1.3*i))*pow(i+1,-.81)
  let j=white()
  return .35*v+(hand(j)*.91+slap(j)*tone)*exp(-t*67)
 })
}
// Metal modes respond to two closely spaced contacts. The short
// low components carry force, the loosely coupled rim decays longer.
for(const [key,dur,tone] of [['parry',1.03,1],['block',.48,.72],['bell',2.28,.55],['break',.96,.58]]){
 let modes=[173,289,458,628,941,1323,1747,2148,2859,3581,4521].map((v,i)=>reson(v*tone, (key==='bell'?1.42:3.4)+abs(i-5)*1.3+i*.51))
 let rasp=reson(2300,1834),bowl=reson(363,232)
 sample(key,dur,(t,p)=>{
  let excitation=white()*(exp(-t*179)+.63*exp(-abs(t-.022)*204))
  let a=0
  modes.forEach((m,i)=>{a+=m(excitation)*pow(i+1,.93)*(.7+cos(i*.65)*.24)})
  return a+.214*rasp(excitation)+bowl(excitation)*.28
 })
}
// Coarse grains collide after a low pressure pulse.
for(const [key,dur,f,hiss] of [['crush',.84,68,1],['hit',.39,107,.72],['smash',1.12,54,1.44],['step',.232,168,.71],['tread',.53,79,.94],['stone',.95,243,2.3],['leather',.255,484,1.65],['jingle',.28,1460,1.74]]){
 const chips=Array.from({length:22},()=>[pow(abs(white()),2)*dur*.86,.27+.68*abs(white())])
 const bulk=reson(f,f*.52),shell=reson(2.24*f,f*.93),skin=reson(692,589),gravel=reson(key==='jingle'?4928:2360,1578),rock=reson(955,197)
 sample(key,dur,(t,p)=>{
  let roil=0
  for(let [dt,a] of chips)if(t>dt)roil+=exp(-173*(t-dt))*a
  let v=white(),crack=exp(-t*109)+.47*exp(-abs(t-.028)*117)
  let body=bulk(v)*exp(-p*8)*.45+shell(v)*exp(-p*13)*.63
  if(key==='leather'||key==='jingle')crack=roil*.21
  if(key==='stone')crack*=.214
  let grit=(gravel(v)*.75+rock(v)*1.15)*hiss*(crack+roil*.61*exp(-p*2.17))
  return body*(key==='stone'?0:key==='jingle'?.08:1)+grit+skin(v)*crack
 })
}
for(let [name,f,dur] of [['swish',502,.242],['heavy',281,.397],['dash',768,.397],['claw',681,.32],['sand',522,.63],['drag',309,.506]]){
 let low=reson(f*.45,f*.41),hi=reson(f,491),texture=reson(f*3,776),r=0
 sample(name,dur,(t,p)=>{
  let n=white();r=.984*r+.016*white()
  return (low(n)*p*1.52+hi(n)*(1-p)+texture(n)*(.28+.16*cos(p*25)+r))*sin(pi*p**.84)**2.3
 })
}
fs.writeFileSync('bank.json',JSON.stringify(meta))
execFileSync('ffmpeg',['-loglevel','error','-y','-f','f32le','-ac','1','-ar',String(rate),'-i','pipe:0','-b:a','96k','bank.mp3'],{input:Buffer.concat(blocks)})
