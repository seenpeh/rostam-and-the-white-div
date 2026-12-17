const stains = [],
  glyphs = [],
  fragments = [],
  traces = [],
  ambient = []
let fractureMap, stampMap, trail, stroke, glare
function clearEffects() {
  fragments.length = stains.length = glyphs.length = traces.length = 0
}
function burst(type, p, n) {
  for (let i = 0; i < n; i++) {
    const air = type === 'gold' || type === 'ink',
      jade = type === 'jade'
    const start = p.clone()
    if (jade) start.y += 0.72
    const velocity = heading(rand(-pi, pi)).multiplyScalar(rand(0.37, jade ? 1.2 : air ? 5.7 : 3.6))
    velocity.y = rand(0.21, jade ? 2.8 : air ? 4.1 : 2.65)
    fragments.push({
      p: start,
      v: velocity,
      type,
      time: 0,
      size: rand(0.5, 1.4),
      life: rand(0.26, 0.73),
      spin: rand(-pi, pi)
    })
  }
}
function fracture(p) {
  stains.push({ p: p.clone(), time: 0, r: rand(1.48, 2.2), angle: rand(-pi, pi), blood: false })
}
function flourish(p, id = 1) {
  glyphs.push({ p: p.clone(), t: 0, id })
}
function swipe(a, b, handle, style) {
  if (a.distanceTo(b) > 0.358 || a.distanceTo(b) < 0.007) return
  const width = isLight(style) ? 0.22 : 0.42
  traces.push({ head: b.clone(), base: b.clone().lerp(handle, width), time: 0, style })
}
function updateParticles(dt) {
  for (let i = fragments.length - 1; i >= 0; i--) {
    const f = fragments[i]
    f.time += dt
    f.v.y -= dt * (f.type === 'jade' ? 1.54 : f.type === 'dust' ? 3 : 10)
    f.p.addScaledVector(f.v, dt)
    if (f.type === 'ink' && f.p.y <= 0.031)
      stains.push({ p: f.p.clone(), time: 0, r: rand(0.058, 0.163), angle: f.spin, blood: true })
    if (f.time >= f.life || f.p.y <= -0.004) fragments.splice(i, 1)
  }
  for (const t of traces) t.time += dt
  while (traces.length && traces[0].time > 0.177) traces.shift()
  for (const a of stains) a.time += dt
  while (stains.length && (stains[0].time > 8 || stains.length > 45)) stains.shift()
  for (const g of glyphs) g.t += dt
  while (glyphs.length && glyphs[0].t > 0.53) glyphs.shift()
}
function effects() {
  const shade = texture(
    paper(128, 128, (c) => {
      const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
      g.addColorStop(0, '#321729da')
      g.addColorStop(0.49, '#4d26337a')
      g.addColorStop(1, '#48233300')
      c.fillStyle = g
      c.fillRect(0, 0, 128, 128)
    })
  )
  for (const m of [heroModel, divModel]) {
    const s = m === heroModel ? 1.9 : 4.1
    const shadow = mesh(
      m.root,
      new T.PlaneGeometry(s, s * 0.74),
      flat(shade, 0xffffff, { transparent: true, depthWrite: false })
    )
    shadow.rotation.x = -pi / 2
    shadow.position.y = 0.01
    const page = paper(256, 256, () => {})
    m.cast = mesh(
      world,
      new T.PlaneGeometry(7, 7),
      flat(texture(page), 0x422235, { transparent: true, depthWrite: false, opacity: 0.29 })
    )
    m.cast.rotation.x = -pi * 0.5
    for (const l of m.limbs) {
      l.contact = mesh(
        world,
        new T.PlaneGeometry(s * 0.45, s * 0.45),
        flat(shade, 0xffffff, { transparent: true, depthWrite: false })
      )
      l.contact.rotation.x = -pi / 2
    }
  }
  const paint = paper(512, 128, (c) => {
    for (let j = 0; j < 235; j++) {
      c.beginPath()
      const y = rand(2, 126)
      c.moveTo(rand(0, 270), 64 + (y - 64) * 0.13)
      c.quadraticCurveTo(293, y, 512, y)
      c.strokeStyle = y > 111 ? '#ffedab' : y > 84 ? '#ffc34d' : y < 29 ? '#862117' : '#da4c1a'
      c.globalAlpha = rand(0.16, 0.78)
      c.lineWidth = rand(0.63, 2.43)
      c.stroke()
    }
  })
  const geom = weave(24, 1, (u, v) => [0, 0, 0, u, v])
  trail = mesh(
    world,
    geom,
    flat(texture(paint), 0xffffff, { transparent: true, opacity: 0.85, depthWrite: false })
  )
  trail.frustumCulled = false
  for (let i = 0; i < 61; i++)
    ambient.push({ x: rand(-12, 12), y: rand(0, 8), z: rand(-12, 12), s: rand(0.4, 1.8), r: rand(0.8, 2.2) })
}
function castShadow(p, m) {
  const map = m.cast.material.map,
    c = map.image.getContext('2d')
  m.root.updateMatrixWorld(true)
  m.cast.position.copy(p.pos)
  m.cast.position.y = 0.016
  c.clearRect(0, 0, 256, 256)
  c.fillStyle = c.strokeStyle = '#fff'
  c.lineCap = 'round'
  const pos = (o) => {
    const a = o.getWorldPosition(vec()).sub(p.pos)
    return [128 + 36.5 * (a.x - a.y * 0.596), 128 + 36.5 * (a.z - a.y * 0.32)]
  }
  const line = (a, b, w) => {
    c.beginPath()
    c.moveTo(...pos(a))
    c.lineTo(...pos(b))
    c.lineWidth = w
    c.stroke()
  }
  const big = p === div
  line(m.chest, m.head, big ? 52 : 19)
  if (!big) line(m.limbs[0].hand, m.crown, 4)
  for (const l of m.limbs) {
    const pt = l.shoe.getWorldPosition(vec())
    l.contact.position.copy(pt)
    l.contact.position.y = 0.02
    l.contact.material.opacity = clamp(1.3 - pt.y * 1.58)
    line(l.thigh, l.shin, big ? 23 : 10)
    line(l.shin, l.shoe, big ? 19 : 8)
    line(l.upper, l.lower, big ? 22 : 8)
    line(l.lower, l.hand, big ? 18 : 6)
  }
  map.needsUpdate = true
}
function paintEffects() {
  castShadow(hero, heroModel)
  castShadow(div, divModel)
  const p = trail.geometry.attributes.position
  trail.visible = traces.length > 1
  if (!trail.visible) return
  const last = traces.at(-1)
  trail.material.opacity = 0.91 * clamp(1 - last.time * 5.66)
  for (let i = 0; i <= 24; i++) {
    const T = traces[Math.round((i / 24) * (traces.length - 1))]
    p.setXYZ(i, T.base.x, T.base.y, T.base.z)
    p.setXYZ(25 + i, T.head.x, T.head.y, T.head.z)
  }
  p.needsUpdate = true
}
function drawInk(w, h) {
  const c = ctx
  const project = (p) => {
    const a = p.clone().project(camera)
    return [
      (a.x + 1) * 0.5 * w,
      (1 - a.y) * 0.5 * h,
      a.z > 1 ? 0 : clamp((h * 1.12) / camera.position.distanceTo(p), 0, 535)
    ]
  }
  c.save()
  for (const a of stains) {
    const [x, y, size] = project(a.p.clone().setY(0.015))
    if (!size) continue
    c.save()
    c.translate(x, y)
    c.scale(size * a.r, size * a.r * 0.41)
    c.rotate(a.angle)
    c.globalAlpha = 0.72 * clamp(1 - a.time / 8)
    if (a.blood) {
      pathUI(
        'M-1 0Q-1 -.6 -.2 -.43L.49 -1L.38 -.47Q1 -.7 1 0L.77 .29L1 .74L.34 .63Q-.5 .99 -.37 .38Z',
        '#7b1416'
      )
    } else {
      for (let i = 0; i < 11; i++) {
        c.rotate(2.4)
        pathUI(
          'M0 0L.31 -.06L.466 -.028L.76 -.13L.55 -.031L1.13 .119L.51 0L.32 -.021Z',
          i % 2 ? '#814420' : '#3d2527'
        )
      }
    }
    c.restore()
  }
  for (const wave of waves) {
    c.save()
    c.globalAlpha = clamp(1 - wave.r / 15.2)
    for (let i = 0; i < 120; i++) {
      const angle = (tau * i) / 120
      const end = wave.pos.clone().addScaledVector(heading(angle), wave.r)
      const next = wave.pos.clone().addScaledVector(heading(angle + tau / 120), wave.r)
      const [x, y, size] = project(end),
        [u, v] = project(next)
      if (!size || end.length() > 12) continue
      const crest = size * (0.097 + 0.157 * sin(i * 1.99) ** 2)
      c.beginPath()
      c.moveTo(x, y)
      c.quadraticCurveTo(x + crest * 0.2, y - crest, u, v)
      c.lineTo(x, y + 3)
      c.fillStyle = '#ecbb69'
      c.fill()
      c.strokeStyle = i % 2 ? '#894727' : '#fff3ba'
      c.lineWidth = 1.7
      c.stroke()
    }
    c.restore()
  }
  for (const f of fragments) {
    const [x, y, size] = project(f.p)
    if (!size) continue
    const u = f.time / f.life,
      s = f.size * size * 0.041
    c.save()
    c.globalAlpha = clamp((1 - u) * 2.63)
    c.translate(x, y)
    c.rotate(f.spin + u * (f.type === 'ink' ? 0.2 : 2))
    c.scale(s, s)
    if (f.type === 'dust') {
      c.globalAlpha *= 0.366
      c.scale(1 + u * 5, 1 + u * 5)
      pathUI(
        'M-1 0Q-2 -1 -.68 -.86Q.02 -1.7 .6 -.74Q1.48 -.52 .9 .03Q.64 .5 -.2 .21Z',
        '#f9d699',
        '#aa6a37',
        0.043
      )
    } else if (f.type === 'rock') pathUI('M-1 0L.08 -1L1 -.43L.53 .67L-.62 .42Z', '#975734', '#593724', 0.09)
    else if (f.type === 'ink')
      pathUI('M0 -3.97 Q.17 -1 .48 -.4C1 .81 -.77 1 -.4 -.18Z', '#9a151a', '#581624', 0.052)
    else
      pathUI(
        'M0 -2.65Q.11 -.07 .78 .03Q.21 .14 0 1.73Q-.11 .03 -.79 0Q-.15 -.06 0 -2.65Z',
        f.type === 'jade' ? '#59ffdb' : '#fff5ad',
        '#bb672c',
        0.085
      )
    c.restore()
  }
  for (const a of ambient) {
    const p = vec(a.x + sin(clockTime + a.y) * 0.58, (a.y + 8e4 - clockTime * a.s * 0.443) % 8, a.z)
    const [x, y, s] = project(p)
    if (s && x > 0 && x < w) {
      c.save()
      c.translate(x, y)
      c.rotate(clockTime * a.r)
      const k = s * 0.024 * a.s
      c.scale(k, k)
      pathUI('M-1 0Q-.11 -1 1 0Q0 1 -1 0', a.s > 1.37 ? '#b33213' : '#ffe9a2')
      c.restore()
    }
  }
  for (const a of glyphs) {
    const [x, y, size] = project(a.p)
    const t = a.t / 0.53
    if (!size) continue
    c.save()
    c.translate(x, y)
    c.globalAlpha = (1 - t) ** 1.6
    const r = size * (0.12 + sqrt(t) * 0.72)
    for (let i = 0; i < (a.id === 9 ? 16 : 12); i++) {
      c.rotate(a.id === 9 ? pi / 8 : pi / 6)
      goldLeaf(0, -r, 0.027 * r, a.id === 8 ? 0.64 : a.id === 9 ? 1.32 : 0)
    }
    c.restore()
  }
  c.restore()
}
