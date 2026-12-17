let heroModel,
  divModel,
  camTarget = vec(),
  camEye = vec(),
  drag = null,
  viewW,
  viewH,
  pixelRatio
function resize() {
  viewW = innerWidth
  viewH = innerHeight
  pixelRatio = min(devicePixelRatio, touchMode ? 1.375 : 1.75, 1950 / viewW)
  renderer.setPixelRatio(pixelRatio)
  renderer.setSize(viewW, viewH, false)
  camera.aspect = viewW / viewH
  camera.fov = clamp(45.5 * max(1, (1.54 / camera.aspect) ** 0.65), 43, 84)
  camera.updateProjectionMatrix()
  ui.width = Math.round(viewW * min(devicePixelRatio, 2))
  ui.height = Math.round(viewH * min(devicePixelRatio, 2))
  inkWidth.value = (0.00172 * 900) / viewH
}
function cameraPan(p) {
  return clamp(
    p.pos
      .clone()
      .sub(camera.position)
      .dot(turnBy(vec(1, 0, 0), orbit)) * 0.117,
    -0.57,
    0.57
  )
}
function resetCamera() {
  camEye.set(0, 0, 0)
  camTarget.set(0, 0, 0)
  frameCamera(10)
}
function frameCamera(dt) {
  const h = hero.pos,
    d = div.pos,
    axis = h.clone().sub(d),
    gap = axis.length()
  const right = +!!held.e - !!held.q,
    tilt = +!!held.up - !!held.down
  lookDelay -= dt
  if (!paused && (right || tilt)) {
    orbit -= right * dt * 2.53
    elevation = clamp(elevation + tilt * dt * 1.82, -0.78, 2.95)
    lookDelay = 1.18
  }
  if (locked && lookDelay < 0 && !drag && !paused) {
    orbit = approachAngle(orbit, angleOf(axis), dt * 8.35)
    elevation = decay(elevation, 0, dt * 2.84)
  }
  const close = 1 - ease(2.06, 5.92, gap)
  const wide = clamp((gap - 6) * 0.152)
  const fin = mode === 'finish' || mode === 'won' ? ease(0, 1.5, mode === 'won' ? 2 : phaseTime) : 0
  const aimYaw = orbit + fin * 0.57
  const vault = div.kind === 'leap' && div.state === 'strike' ? div.air : 0
  const raising = div.kind === 'smash' && div.state === 'wind' ? ease(0, 0.77, phaseOf(div)) : 0
  const portrait = 1 - ease(0.48, 1.22, camera.aspect)
  const eye = turnBy(
    vec(
      4.53 - 0.62 * close - 1.52 * portrait,
      2.64 + close * 0.67 + elevation + wide,
      3.93 + 1.12 * portrait + close * 1.83 + wide * 0.68 + vault * 1.4 + raising * 0.743
    ),
    aimYaw
  ).add(h)
  const target = turnBy(
    vec(
      0.109,
      1.507 + 0.374 * close + vault * 0.497 + raising * 0.31 + wide * 0.11 - 0.58 * fin,
      -2.17 + close * 0.292
    ),
    aimYaw
  ).add(h)
  camEye.lerp(eye, 1 - exp(-dt * 21))
  camTarget.lerp(target, 1 - exp(-dt * 28))
  camera.position.copy(camEye)
  camera.position.x += shake * rand(-0.088, 0.088)
  camera.position.y += shake * rand(-0.086, 0.086)
  camera.lookAt(camTarget)
  camera.updateMatrixWorld()
}
function action(key) {
  if (key === 'm') {
    muted = !muted
    if (master) master.gain.value = muted ? 0 : 0.42
    return
  }
  if (key === 'f') {
    if (document.fullscreenElement) document.exitFullscreen()
    else document.documentElement.requestFullscreen()?.catch(() => {})
    return
  }
  if (key === 'r' || (key === 'enter' && ['won', 'death'].includes(mode))) {
    reset()
    intend('enter')
    return
  }
  if (['p', 'escape', 'h'].includes(key)) {
    if (!['death', 'won', 'finish'].includes(mode)) {
      paused = !paused
      held = {}
      buffer = null
      stick.setScalar(0)
      thumb = drag = null
    }
    return
  }
  if (key === 'enter' && paused) {
    paused = false
    return
  }
  if (['w', 'a', 's', 'd', ' ', 'l', 'k', 'j', 'enter', 'tab'].includes(key)) intend(key)
}
function input() {
  const alias = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'q', ArrowRight: 'e', Space: ' ' }
  function key(e) {
    return (
      alias[e.code] ||
      e.code
        .replace('Key', '')
        .toLowerCase()
        .replace(/^shift.*$/, 'shift')
    )
  }
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.metaKey || e.ctrlKey) return
    const k = key(e)
    if (k === 'tab' || k === ' ') e.preventDefault()
    if (e.repeat) return
    startAudio()
    held[k] = true
    action(k)
  })
  window.addEventListener('keyup', (e) => delete held[key(e)])
  window.addEventListener('blur', () => {
    held = {}
    thumb = drag = null
    stick.setScalar(0)
    if (mode === 'fight') paused = true
  })
  window.addEventListener('resize', resize)
  ui.oncontextmenu = (e) => e.preventDefault()
  ui.onpointerdown = (e) => {
    startAudio()
    if (e.pointerType === 'touch' && !touchMode) {
      touchMode = true
      hud()
    }
    if (clickButton(e)) return
    if (e.button === 2) {
      action('k')
      return
    }
    if (e.button === 1) {
      action('tab')
      return
    }
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, total: 0 }
    ui.setPointerCapture(e.pointerId)
  }
  ui.onpointermove = (e) => {
    if (thumb?.id === e.pointerId) {
      moveThumb(e)
      return
    }
    if (drag?.id !== e.pointerId) return
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    drag.total += abs(dx) + abs(dy)
    drag.x = e.clientX
    drag.y = e.clientY
    if (drag.total > 6 && !paused) {
      orbit -= dx * 0.006
      elevation = clamp(elevation + dy * 0.013, -0.78, 2.95)
      lookDelay = 1.54
    }
  }
  ui.onpointerup = (e) => {
    if (drag?.id === e.pointerId && drag.total < 6) action('j')
    releasePointer(e)
  }
  ui.onpointercancel = releasePointer
  ui.onlostpointercapture = releasePointer
}
function draw(dt) {
  frameCamera(dt)
  breeze(clockTime)
  renderHero(hero, heroModel)
  renderDiv(div, divModel)
  // A manually orbited view can run directly into the Div's back.
  // Raise the camera past his shoulder, leaving a sightline to Rostam.
  const ray = camEye.clone().sub(hero.pos).setY(0)
  const delta = div.pos.clone().sub(hero.pos).setY(0)
  const projected = delta.dot(ray) / max(0.01, ray.lengthSq())
  const offset = delta.addScaledVector(ray, -projected).length()
  const obstruction =
    (1 - ease(0.82, 2.84, offset)) * ease(0, 0.27, projected) * (1 - ease(0.96, 1.54, projected))
  if (obstruction > 0) {
    camera.position.lerp(hero.pos, obstruction * 0.776)
    camera.position.y += obstruction * 8.2
    camera.lookAt(camTarget.clone().lerp(hero.pos, obstruction * 0.88))
    camera.updateMatrixWorld()
  }
  paintEffects()
  renderer.render(world, camera)
  hud()
}
async function initGame() {
  await Promise.all([
    loadArt(),
    document.fonts.load('700 21px Cinzel'),
    document.fonts.load('600 22px Garamond')
  ])
  document.getElementById('seal').href = paper(64, 64, (c) => {
    c.drawImage(images.face, 0, 0, 64, 64)
  }).toDataURL()
  garden()
  heroModel = rostam()
  divModel = whiteDiv()
  effects()
  resize()
  reset()
  input()
  for (let i = 0; i < strokes.length; i++) planElbows(i)
  draw(0.016)
  document.getElementById('loading').remove()
  let now = performance.now(),
    acc = 0
  function frame(ms) {
    const dt = clamp((ms - now) * 0.001, 0, 0.091)
    now = ms
    acc += dt
    while (acc >= 1 / 120) {
      step(1 / 120)
      acc -= 1 / 120
    }
    score()
    draw(dt)
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
initGame().catch((e) => {
  console.error(e)
  document.getElementById('loading').textContent = e.message
})
