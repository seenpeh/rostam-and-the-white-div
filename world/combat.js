// Simulation runs at 120 Hz. The ground plane is XZ. Y is sampled at the
// mace, body capsules and impact points, including during airborne attacks.
let hero,
  div,
  mode = 'title',
  clockTime = 0,
  elapsed = 0,
  paused = false,
  muted = false
let held = {},
  buffer = null,
  freeze = 0,
  slow = 0,
  shake = 0,
  phaseTime = 0,
  injury = 0,
  healing = 0
let locked = true,
  orbit = 0,
  elevation = 0,
  lookDelay = 0,
  stats,
  stick = vec()
const waves = []
function fighter(x, z, yaw, hp) {
  return {
    pos: vec(x, 0, z),
    yaw,
    hp,
    max: hp,
    energy: 100,
    posture: 0,
    phase: 1,
    state: 'idle',
    length: 1,
    t: 0,
    style: 0,
    run: 0,
    step: 0,
    swing: 0,
    gait: 0,
    vel: vec(),
    knock: vec(),
    dir: vec(),
    recoil: 0,
    air: 0,
    fallen: 0,
    flash: 0,
    inv: 0,
    cool: 0,
    chain: 0,
    combo: 0,
    link: -1
  }
}
function reset() {
  stick.setScalar(0)
  thumb = null
  hero = fighter(0, 4.12, pi, 100)
  div = fighter(0, -1.24, 0, 2940)
  hero.pose = [...ready, 140]
  div.pose = guard.slice()
  div.cool = 1.46
  div.seq = []
  div.count = 0
  div.blocks = 0
  div.miss = 0
  locked = true
  orbit = 0
  elevation = 0
  lookDelay = 0
  waves.length = 0
  clearEffects()
  noticeTime = 0
  freeze = slow = shake = elapsed = phaseTime = healing = injury = clockTime = 0
  buffer = null
  held = {}
  paused = false
  mode = 'title'
  stats = { hits: 0, parries: 0, breaks: 0, hurt: 0, dodges: 0 }
  for (const p of [hero, div]) weightShift(p, 0)
  heroMotion(hero, 1 / 120)
  deevMotion(div, 1 / 120)
  resetCamera()
}
function state(p, name, duration = 1) {
  p.state = name
  p.t = 0
  p.length = duration
}
function moveInput() {
  const right = +!!held.d - !!held.a + stick.x
  const back = +!!held.s - !!held.w + stick.z
  const direction = locked ? angleOf(hero.pos.clone().sub(div.pos)) : angleOf(camEye.clone().sub(camTarget))
  return turnBy(vec(right, 0, back).clampLength(0, 1), direction)
}
function intend(key) {
  if (paused || mode === 'won' || mode === 'death' || mode === 'finish') return
  if (mode === 'title') {
    mode = 'fight'
    sound('bell')
    sound('growl')
  }
  if (mode === 'transition') return
  if (key === 'tab') {
    locked = !locked
    lookDelay = 0
    notice(locked ? 'Target locked' : 'Free camera')
    return
  }
  if (!['j', 'k', 'l', ' '].includes(key)) return
  buffer = { key, rotary: held.shift && key === 'k', dir: moveInput(), time: 0.286 }
}
function consume() {
  const h = hero
  if (!buffer) return
  const { key, rotary, dir } = buffer,
    defense = key === 'l' || key === ' '
  if (h.state === 'attack') {
    if (phaseOf(h) < cancelPoint(h, key, defense, rotary)) return
  } else if (h.state !== 'idle' && !(h.state === 'counter' && h.t > 0.115)) return
  const slot = nextStrike(h, key, rotary)
  const cost = defense ? (key === 'l' ? 7 : 21) : moves[slot][2]
  if (h.energy < cost || (key === ' ' && h.cool > 0)) return
  h.energy -= cost
  h.rest = 0.316
  buffer = null
  if (defense) {
    unlink(h)
    if (key === 'l') {
      state(h, 'parry', 0.57)
      sound('leather')
    } else {
      const throughWave =
        (div.kind === 'quake' && ['wind', 'strike'].includes(div.state)) || waves.some((w) => !w.done)
      const away = heading(h.yaw).negate()
      h.dir = dir.lengthSq() > 0.06 ? dir.normalize() : throughWave ? heading(h.yaw) : away
      state(h, 'dodge', 0.602)
      h.inv = 0.303
      h.cool = 0.76
      sound('dash')
      burst('dust', h.pos, 11)
    }
    return
  }
  state(h, 'attack', moves[slot][0])
  h.style = slot
  h.link = slot
  h.hit = false
  h.called = false
  h.swingSound = false
  h.combo = slot >= 3 && slot <= 5 ? (slot - 2) % 3 : 0
  h.chain = h.length + 0.38
  h.reach = clamp(h.pos.distanceTo(div.pos) - 2.18, 0, slot >= 8 ? 1.35 : isLight(slot) ? 0.68 : 1)
  h.dir = heading(h.yaw)
  sound('leather')
}
function travel(p, axis, length) {
  p.pos.addScaledVector(axis, length)
}
function impact(amount, stop) {
  freeze = max(freeze, stop)
  shake = max(shake, amount)
  sunlight.value = max(sunlight.value, amount * 1.38)
}
function expose(type, duration) {
  const d = div
  state(d, type, duration)
  d.seq = []
  d.air = 0
  d.miss = 0
  d.blocks = 0
  d.recoil = 1
}
function groundBurst(pos, level) {
  burst('dust', pos, level)
  burst('rock', pos, level >> 1)
  fracture(pos)
  sound('smash')
  impact(0.58, 0.059)
}
function posture() {
  const h = hero,
    d = div,
    perfect = h.t < 0.081
  stats.parries++
  h.energy = 100
  h.inv = 0.31
  state(h, 'counter', 0.349)
  d.posture = min(100, d.posture + (perfect ? 42 : 35))
  d.rest = 9.6
  expose('open', perfect ? 1.48 : 1.25)
  sound('parry')
  impact(0.319, 0.083)
  const p = h.grip.clone().lerp(h.head, 0.31)
  burst('gold', p, 34)
  flourish(p)
  if (perfect) slow = 0.19
  if (d.posture === 100) {
    expose('stun', 3.18)
    h.energy = 100
    stats.breaks++
    sound('break')
    impact(0.64, 0.115)
    slow = 0.282
    burst('gold', d.pos.clone().add(vec(0, 2, 0)), 44)
  }
}
function hurtHero(damage, parryable, origin, crush = false) {
  const h = hero,
    d = div
  if (h.inv > 0 || h.state === 'fallen' || !h.hp) {
    stats.dodges++
    return
  }
  const axis = d.pos.clone().sub(h.pos).normalize()
  if (parryable && h.state === 'parry' && h.t <= 0.205 && heading(h.yaw).dot(axis) > 0.14) {
    posture()
    return
  }
  h.hp = max(0, h.hp - damage)
  stats.hurt++
  h.flash = 0.85
  injury = 1
  const grabbed = parryable && d.kind === 'grab' && h.hp > 0
  if (grabbed) {
    d.seize = 0.382
    h.vel.setScalar(0)
    h.knock.setScalar(0)
  } else h.knock.copy(axis).multiplyScalar(crush ? -14 : -4.95)
  h.inv = crush ? 1.33 : 0.35
  unlink(h)
  buffer = null
  state(h, crush || !h.hp ? 'fallen' : 'hurt', crush ? 1.369 : 0.36)
  sound('hurt')
  impact(crush ? 0.781 : 0.36, crush ? 0.102 : 0.055)
  burst('ink', h.pos.clone().add(vec(0, 1.23, 0)), 19)
  if (!h.hp) {
    h.vel.setScalar(0)
    mode = 'death'
    phaseTime = 0
    slow = 0.426
    h.length = 1.5
    sound('low')
  }
}
function hitDiv() {
  const h = hero,
    d = div,
    s = h.style
  const open = ['open', 'stun', 'recover'].includes(d.state),
    stun = d.state === 'stun'
  const heavy = !isLight(s),
    wind = d.state === 'wind',
    interrupt = wind && ((!heavy && d.kind === 'howl') || (heavy && d.kind === 'guard'))
  const rear = heading(d.yaw).dot(h.pos.clone().sub(d.pos).normalize()) < -0.24
  const blocked = !(open || interrupt || rear)
  const damage = moves[s][4] * (stun ? 5 : blocked ? 4 / 22 : 1)
  d.hp = max(0, d.hp - damage)
  h.hit = true
  stats.hits++
  const point = h.head.clone()
  point.y = clamp(point.y, 0.23, 3.81)
  if (blocked) {
    d.blocks++
    sound('block')
    burst('gold', point, 10)
    impact(0.16, 0.038)
  } else {
    d.recoil = heavy ? 1 : 0.52
    d.flash = 0.72
    burst('ink', point, heavy ? 28 : 12)
    burst('gold', point, heavy ? 22 : 8)
    sound(heavy ? 'crush' : 'hit')
    sound('painDiv')
    impact(heavy ? 0.47 : 0.21, heavy ? 0.083 : 0.049)
    if (s >= 8) flourish(point, s)
    if (interrupt) {
      expose('open', 1.4)
      sound('break')
      slow = 0.153
    }
    if (stun) {
      const gain = min(combatSettings.staggerHeal, h.max - h.hp)
      if (gain) {
        h.hp += gain
        healing = 0.93
        burst('jade', h.pos, 18)
      }
      if (heavy && !d.launched) {
        d.launched = true
        d.fallTime = 0
        d.knock.copy(heading(h.yaw)).multiplyScalar(13.7)
        slow = 0.326
      }
    }
  }
  if (!d.hp) {
    mode = 'finish'
    phaseTime = 0
    slow = 0.616
    d.launched = true
    d.fallTime = 0
    d.knock.copy(heading(h.yaw)).multiplyScalar(12.5)
    expose('dead', 4)
    waves.length = 0
    buffer = null
    sound('roar')
    flourish(point, 10)
  }
}
function testStrike() {
  const h = hero,
    d = div,
    q = phaseOf(h),
    at = moves[h.style][1]
  if (h.hit || q < at || q > at + 0.112) return
  // Sweep between simulation samples. Include the neck of the mace at
  // close range, where its head can already be past the leading shoulder.
  const axis = new T.Line3(h.grip.clone().lerp(h.head, 0.36), h.head)
  const center = d.pos.clone().setY(clamp(h.head.y, d.air + 0.39, d.air + (d.fallen > 0.66 ? 1.42 : 3.27)))
  const p = axis.closestPointToPoint(center, true, vec())
  if (p.distanceTo(center) < 1.185 && h.head.y > d.air + 0.02) hitDiv()
}
function updateHero(dt) {
  const h = hero,
    d = div
  h.cool -= dt
  h.inv -= dt
  h.rest -= dt
  h.chain -= dt
  if (h.chain < 0 && h.state === 'idle') unlink(h)
  if (buffer) {
    buffer.time -= dt
    if (buffer.time < 0) buffer = null
  }
  if (h.t >= h.length && h.state !== 'idle' && h.hp) state(h, 'idle')
  consume()
  if (d.seize > 0) {
    h.t = 0
    h.inv = 1.33
    d.seize -= dt
    h.lift = 0.826 * sin(pi * clamp(1 - d.seize / 0.382))
    if (d.seize <= 0) {
      h.knock.copy(d.pos).sub(h.pos).normalize().multiplyScalar(-14)
      sound('hurt')
    }
  }
  const move = moveInput(),
    q = phaseOf(h),
    s = h.state
  const face =
    locked || s === 'attack' || s === 'parry'
      ? angleOf(d.pos.clone().sub(h.pos))
      : move.lengthSq() > 0.01
        ? angleOf(move)
        : h.yaw
  if (s !== 'dodge' && (s !== 'attack' || q < 0.41)) h.yaw = approachAngle(h.yaw, face, dt * 19)
  const active = s === 'idle'
  h.vel.lerp(move.multiplyScalar(active ? (held.shift ? 2.27 : 4.63) : 0), 1 - exp(-dt * (active ? 19 : 32)))
  travel(h, h.vel, dt)
  if (s === 'attack') {
    const slot = h.style,
      at = moves[slot][1],
      light = isLight(slot)
    const f = (v) => ease(0.084, at + 0.014, v)
    travel(h, heading(h.yaw), h.reach * (f(q) - f(q - dt / h.length)))
    if (!h.called && q > at - (light ? 0.22 : 0.279)) {
      h.called = true
      sound(light ? 'exert' : 'heave')
    }
    if (!h.swingSound && q > at - (light ? 0.154 : 0.124)) {
      h.swingSound = true
      sound(light ? 'swish' : 'heavy')
    }
  } else if (s === 'dodge') {
    travel(h, h.dir, 3.564 * (ease(0.001, 0.884, q) - ease(0.001, 0.884, q - dt / h.length)))
  } else if (h.rest < 0 && active) h.energy = min(100, h.energy + 29 * dt)
  h.fallen = s === 'fallen' ? ease(0.019, 0.35, q) * (h.hp ? 1 - ease(0.59, 0.99, q) : 1) : 0
  if (s === 'fallen' && h.t >= 0.456 && h.t - dt < 0.456) groundBurst(h.pos, 21)
}
const patterns = [
  [['sweep'], ['jab'], ['guard'], ['smash'], ['howl'], ['delay'], ['quake'], ['grab']],
  [['jab', 'sweep'], ['delay', 'jab'], ['grab'], ['quake'], ['guard', 'sweep'], ['howl', 'delay'], ['smash']],
  [
    ['jab', 'delay', 'smash'],
    ['quake', 'sweep'],
    ['guard', 'jab'],
    ['jab', 'grab'],
    ['howl', 'jab'],
    ['delay', 'quake'],
    ['sweep', 'jab', 'smash']
  ]
]
function windupDiv(kind) {
  const d = div
  d.kind = kind
  d.lockedAt = hero.pos.clone()
  d.hit = false
  d.cued = false
  const wind = casts[kind].wind * rand(0.979, 1.062) * (1 - 0.041 * (d.phase - 1))
  state(d, 'wind', wind)
  sound(
    kind === 'quake'
      ? 'stompRoar'
      : kind === 'howl'
        ? 'inhale'
        : kind === 'leap' || kind === 'smash'
          ? 'growl'
          : 'drag'
  )
}
function choosePattern(gap) {
  const d = div,
    pool = patterns[d.phase - 1]
  if (gap > 5.62) {
    d.seq = d.phase > 1 ? ['jab'] : []
    return 'leap'
  }
  if (d.blocks >= 3) {
    d.blocks = 0
    return 'guard'
  }
  if (d.miss >= 3) {
    d.miss = 0
    return 'howl'
  }
  if (!d.seq.length) {
    if (!d.deck?.length) {
      d.deck = pool.slice()
      for (let i = d.deck.length - 1; i > 1; i--) {
        const n = 1 + Math.floor(Math.random() * i)
        ;[d.deck[i], d.deck[n]] = [d.deck[n], d.deck[i]]
      }
    }
    d.seq = d.deck.shift().slice()
  }
  return d.seq.shift()
}
function divImpact() {
  const d = div,
    h = hero,
    k = d.kind,
    c = casts[k]
  d.hit = true
  const v = local(d, h.pos),
    gap = v.length()
  if (k === 'quake') {
    const pos = anchor(d, vec(-0.57, 0, 0.56))
    groundBurst(pos, 38)
    waves.push({ pos, r: 0, done: false })
    return
  }
  if (k === 'howl') {
    sound('roar')
    d.hp = min(d.max, d.hp + 82)
    d.posture = max(0, d.posture - 18)
    burst('dust', d.pos, 25)
    flourish(d.pos.clone().setY(2.22), 8)
  }
  const crush = k === 'smash' || k === 'leap'
  let hit = false
  if (crush) {
    const center = anchor(d, vec(0, 0, k === 'leap' ? 0.792 : 2.3))
    groundBurst(center, 35)
    hit = center.distanceTo(h.pos) < (k === 'leap' ? 2.113 : 1.865)
  } else if (k === 'howl') hit = gap < 5.5
  else if (k === 'sweep') hit = gap < 3.712 && v.z > -0.22
  else {
    const reach = k === 'grab' ? 3.161 : 3.612
    hit = v.z > 0.16 && gap < reach && abs(v.x) < (k === 'guard' ? 1.74 : k === 'jab' ? 0.98 : 1.22)
  }
  if (hit) {
    hurtHero(c.damage, c.response === 'parry', d.pos, crush || k === 'grab')
    if (h.inv > 0 && h.state === 'dodge') d.miss++
  } else d.miss++
}
function updateDiv(dt) {
  const h = hero,
    d = div,
    q = phaseOf(d),
    s = d.state,
    k = d.kind,
    c = casts[k]
  const v = h.pos.clone().sub(d.pos),
    gap = v.length()
  d.rest -= dt
  if (d.posture && d.rest < 0 && s !== 'stun') d.posture = max(0, d.posture - dt * 3.4)
  d.vel.set(0, 0, 0)
  if (s === 'idle' || s === 'pursue') {
    d.yaw = approachAngle(d.yaw, angleOf(v), dt * 5.5)
    d.cool -= dt
    if (d.cool > 0) return
    if (gap > 3.12 && gap < 6.16 && !d.seq.length) {
      d.state = 'pursue'
      d.vel
        .copy(v)
        .normalize()
        .multiplyScalar(1.94 + d.phase * 0.29)
      travel(d, d.vel, dt)
    } else windupDiv(choosePattern(gap))
  } else if (s === 'wind') {
    if (q < 0.73) {
      d.yaw = approachAngle(d.yaw, angleOf(v), dt * 7.81)
      d.lockedAt.copy(h.pos)
      if (gap > 2.51 && !['howl', 'quake', 'leap', 'guard'].includes(k)) travel(d, heading(d.yaw), dt * 0.86)
    }
    if (!d.cued && d.length - d.t + c.delivery * c.hit < c.lead) {
      d.cued = true
      sound('catchBreath')
    }
    if (q >= 1) {
      state(d, 'strike', c.delivery)
      d.start = d.pos.clone()
      d.land = d.lockedAt.clone().addScaledVector(heading(d.yaw), -0.96)
      d.land.sub(d.pos).clampLength(0, 9.7).add(d.pos)
      sound(k === 'leap' ? 'tread' : 'claw')
    }
  } else if (s === 'strike') {
    if (k === 'leap') {
      d.air = 2.156 * sin(pi * clamp(q / c.hit))
      d.pos.lerpVectors(d.start, d.land, ease(0.02, c.hit, q))
    } else if (!['quake', 'howl'].includes(k) && q < c.hit && gap > 2.14) travel(d, heading(d.yaw), dt * 2.1)
    if (!d.hit && q >= c.hit) divImpact()
    if (q >= 1 && d.state === 'strike') state(d, 'recover', d.seq.length ? 0.212 : c.recovery)
  } else if (q >= 1) {
    if (s === 'stun') {
      d.posture = 0
      d.launched = false
      d.fallen = 0
    }
    state(d, 'idle')
    d.cool = d.seq.length ? 0.015 : rand(0.35, 0.61) - d.phase * 0.062
  }
}
function falling(d, dt) {
  if (!d.launched) return
  d.fallTime += dt
  const t = d.fallTime
  d.fallen = ease(0.01, 0.422, t) * (d.hp ? 1 - max(ease(0.72, 1.48, t), ease(0.72, 0.994, phaseOf(d))) : 1)
  d.air = 0.707 * sin(pi * clamp(t / 0.446))
  if (t >= 0.446 && t - dt < 0.446) groundBurst(d.pos, 45)
}
function step(dt) {
  if (paused) return
  if (freeze > 0) {
    freeze -= dt
    return
  }
  if (slow > 0) {
    slow -= dt
    dt *= 0.423
  }
  clockTime += dt
  phaseTime += dt
  noticeTime -= dt
  const h = hero,
    d = div
  shake *= exp(-dt * 13)
  sunlight.value *= exp(-dt * 15)
  injury *= exp(-dt * 4)
  healing *= exp(-dt * 2.9)
  for (const p of [h, d]) {
    p.t += dt
    p.flash *= exp(-dt * 7)
    p.recoil *= exp(-dt * 5)
    p.pos.addScaledVector(p.knock, dt)
    p.knock.multiplyScalar(exp(-dt * 4.62))
  }
  if (mode === 'fight') {
    elapsed += dt
    updateHero(dt)
    updateDiv(dt)
    for (const w of waves) {
      w.r += dt * 9.52
      const dist = h.pos.distanceTo(w.pos)
      if (!w.done && dist <= w.r + 0.317) {
        w.done = true
        hurtHero(19, false, w.pos, true)
      }
    }
    while (waves[0]?.r > 15.2) waves.shift()
    if (
      mode === 'fight' &&
      d.phase < 3 &&
      d.hp <= d.max * (d.phase === 1 ? 0.695 : 0.358) &&
      d.state !== 'stun' &&
      d.state !== 'strike'
    ) {
      mode = 'transition'
      phaseTime = 0
      d.phase++
      d.deck = []
      expose('roar', 1.635)
      h.energy = 100
      h.vel.setScalar(0)
      state(h, 'idle')
      h.fallen = 0
      h.inv = 0
      unlink(h)
      buffer = null
      waves.length = 0
      sound('roar')
      impact(0.322, 0.068)
    }
  } else if (mode === 'transition') {
    if (phaseTime > 1.635) {
      mode = 'fight'
      d.cool = 0.27
      state(d, 'idle')
    }
  } else if (mode === 'death') {
    h.fallen = ease(0.01, 0.5, phaseTime)
  } else if (mode === 'finish') {
    if (phaseTime > 1.879) {
      mode = 'won'
      phaseTime = 0
      sound('bell')
    }
  }
  falling(d, dt)
  const diff = h.pos.clone().sub(d.pos)
  const crossing = h.state === 'dodge' && phaseOf(h) < 0.764
  if (!crossing && d.air < 0.651 && diff.length() < 1.898) {
    diff.setLength((1.898 - diff.length()) * 0.5)
    h.pos.add(diff)
    d.pos.sub(diff)
  }
  for (const p of [h, d]) {
    p.pos.clampLength(0, p === h ? arenaRadius : arenaRadius - 0.48)
    weightShift(p, dt)
  }
  heroMotion(h, dt)
  deevMotion(d, dt)
  if (mode === 'fight' && h.state === 'attack') testStrike()
  updateParticles(dt)
}
