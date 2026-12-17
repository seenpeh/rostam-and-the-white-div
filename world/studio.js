// Studio coordinates use metres, Y up, and +Z along each fighter's gaze.
const vec = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
const up = vec(0, 1, 0),
  forward = vec(0, 0, 1)
const heading = (a) => vec(sin(a), 0, cos(a))
const turnBy = (v, a) => v.applyAxisAngle(up, a)
const angleOf = (v) => atan2(v.x, v.z)
const wrap = (a) => atan2(sin(a), cos(a))
const approachAngle = (a, b, d) => a + wrap(b - a) * (1 - exp(-d))
const world = new T.Scene(),
  camera = new T.PerspectiveCamera(46, 1, 0.06, 145)
const renderer = new T.WebGLRenderer({
  antialias: true,
  canvas: document.querySelector('#world'),
  alpha: false,
  powerPreference: 'high-performance'
})
renderer.setClearColor(0xecc070)
const textures = {},
  images = {}
function paper(w, h, draw) {
  const page = document.createElement('canvas')
  page.width = w
  page.height = h
  draw(page.getContext('2d'), w, h)
  return page
}
function texture(img) {
  const map = new T.CanvasTexture(img)
  map.anisotropy = 4
  map.colorSpace = T.SRGBColorSpace
  return map
}
async function loadArt() {
  await Promise.all(
    Object.entries(plates).map(async ([k, url]) => {
      let img = new Image()
      img.src = url
      await img.decode()
      images[k] = img
      textures[k] = texture(img)
    })
  )
}
function group(parent, x = 0, y = 0, z = 0) {
  const o = new T.Group()
  parent.add(o)
  o.position.set(x, y, z)
  return o
}
function mesh(parent, geometry, material) {
  const m = new T.Mesh(geometry, material)
  parent.add(m)
  return m
}
function flat(map, tint = 0xffffff, opts = {}) {
  return new T.MeshBasicMaterial({ map, color: tint, side: T.DoubleSide, ...opts })
}
const inkWidth = { value: 0.0014 },
  sunlight = { value: 0 }
const contour = new T.ShaderMaterial({
  side: T.BackSide,
  uniforms: { width: inkWidth },
  vertexShader: `uniform float width;
 void main(){
  vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);
  vec3 n=normalize(normalMatrix*normal);
  p.xy+=n.xy*vec2(projectionMatrix[0][0]/projectionMatrix[1][1],1.)*width*min(9.,p.w+1.0);
  p.z+=0.000014*p.w;
  gl_Position=p;
 }`,
  fragmentShader: 'void main(){gl_FragColor=vec4(.173,.095,.104,1.);}'
})
// Pigment stays in the original sRGB paint range. Two bands of cooler shade,
// a fine dark edge and tiny paper fibres replace glossy surface reflections.
function pigment(id, color = '#ffffff', wash = { value: 0 }) {
  const paint = textures[id] || textures.chalk
  return new T.ShaderMaterial({
    uniforms: {
      paint: { value: paint },
      tint: { value: new T.Color(color).convertLinearToSRGB() },
      wash,
      flash: sunlight
    },
    vertexShader: `varying vec2 tex;varying vec3 n;varying vec3 v;
   void main(){tex=uv;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=-p.xyz;gl_Position=projectionMatrix*p;}`,
    fragmentShader: `varying vec2 tex;varying vec3 n;varying vec3 v;
   uniform sampler2D paint;uniform vec3 tint;uniform float wash,flash;
   void main(){
    vec4 c=texture2D(paint,tex);
    if(c.a<.32) discard;
    vec3 N=normalize(n);
    float day=dot(N,vec3(-.51,.79,.36));
    float edge=abs(dot(N,normalize(v)));
    vec3 p=pow(max(c.rgb,vec3(.00001)),vec3(.4545))*tint;
    vec3 shade=mix(vec3(.69,.64,.71),vec3(.94,.93,.91),smoothstep(-.35,-.18,day));
    shade+=smoothstep(.18,.35,day)*vec3(.132,.124,.094);
    p=p*shade+vec3(.049,.014,.009)*smoothstep(.62,.91,day);
    p=mix(vec3(.14,.067,.087),p,smoothstep(.025,.27,edge));
    p+=vec3(.84,.22,.07)*max(0.,wash)*(.35+pow(1.-edge,1.7));
    p+=vec3(.65,.41,.16)*max(0.,-wash)+flash*vec3(.18,.09,.015);
    gl_FragColor=vec4(p,1.);
   }`
  })
}
function solid(parent, geo, mat, outline = false) {
  const obj = mesh(parent, geo, mat)
  if (outline) mesh(obj, geo, contour)
  return obj
}
// Parameterized surfaces with shared seams and explicit UV contours.
// Input rows run from bottom to crown, angles run from left to right.
function weave(cols, rows, fn, flip = false) {
  const p = [],
    uv = [],
    index = []
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const [x, y, z, u, v] = fn(i / cols, j / rows, i, j)
      p.push(x, y, z)
      uv.push(u, 1 - v)
      if (i && j) {
        const d = j * (cols + 1) + i,
          a = d - cols - 2,
          b = a + 1,
          c = d - 1
        if (flip) index.push(a, c, b, b, c, d)
        else index.push(a, b, c, b, d, c)
      }
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}
const unitBall = new T.SphereGeometry(1, 20, 14)
function ball(parent, mat, x, y, z, rx, ry, rz, outline = false) {
  const o = solid(parent, unitBall, mat, outline)
  o.position.set(x, y, z)
  o.scale.set(rx, ry, rz)
  return o
}
function aim(bone, a, b, rest = 1) {
  const d = b.clone().sub(a)
  bone.position.copy(a)
  bone.scale.y = max(0.001, d.length() / rest)
  bone.quaternion.setFromUnitVectors(up, d.normalize())
}
// An ellipse at each station carries a different width of the painted
// pattern. Each half may have a separate projection for front and back.
function form(parent, mat, rows, outline = false, facets = 24) {
  const map = mat.uniforms.paint.value.image
  const sides = rows[0][7] ? [0, 1] : [0]
  const holder = group(parent)
  for (const side of sides) {
    const g = weave(facets / sides.length, rows.length - 1, (u, v, i, j) => {
      const [y, rx, rz, cx = 0, cy = 0, rw = 0, dz = 0, back = 0, dx = 0] = rows[j]
      const a = sides.length === 2 ? (u - 0.5) * pi + pi * side : tau * u - pi
      const s = sin(a),
        k = cos(a)
      return [
        dx + rx * s,
        y,
        dz + rz * k,
        ((side ? back : cx) + rw * s * (side ? -1 : 1)) / map.width,
        cy / map.height
      ]
    })
    solid(holder, g, mat, outline)
  }
  return holder
}
function photo(parent, id, rect, w, h, x, y, z, bow = 0, tint = 0xffffff) {
  const img = images[id],
    [l, t, sx, sy] = rect
  const geo = weave(bow ? 24 : 1, bow ? 12 : 1, (u, v) => {
    const a = 2 * u - 1
    return [
      (a * w) / 2,
      v * h,
      bow * (1 - a * a) * sin(pi * v),
      (l + u * sx) / img.width,
      (t + (1 - v) * sy) / img.height
    ]
  })
  const o = mesh(parent, geo, flat(textures[id], tint, { alphaTest: 0.42 }))
  o.position.set(x, y, z)
  return o
}
function band(parent, mat, r, w, y, depth = 1) {
  const o = solid(parent, new T.TorusGeometry(r, w, 7, 32), mat)
  o.rotation.x = pi / 2
  o.position.y = y
  o.scale.y = depth
  return o
}
function bent(parent, mat, points, radii, outline = false) {
  const curve = new T.CatmullRomCurve3(points.map((p) => vec(...p)))
  const n = points.length * 3,
    frames = curve.computeFrenetFrames(n, false)
  const geo = weave(10, n, (u, v, i, j) => {
    const s = v * (radii.length - 1),
      k = min(radii.length - 2, Math.floor(s))
    const r = lerp(radii[k], radii[k + 1], s - k)
    const p = curve
      .getPointAt(v)
      .addScaledVector(frames.normals[j], r * cos(tau * u))
      .addScaledVector(frames.binormals[j], r * sin(tau * u))
    return [p.x, p.y, p.z, u, v]
  })
  return solid(parent, geo, mat, outline)
}
