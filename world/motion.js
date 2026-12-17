const atlasUnit = 0.00172
function painted(p) {
  return vec(-p.z, -p.y, p.x).multiplyScalar(atlasUnit)
}
function anchor(p, point) {
  return turnBy(point.clone(), p.yaw).add(p.pos)
}
function local(p, point) {
  return turnBy(point.clone().sub(p.pos), -p.yaw)
}
function phaseOf(p) {
  return clamp(p.t / p.length)
}
function flex(a, b, guide, upper, lower) {
  const d = b.clone().sub(a),
    length = clamp(d.length(), abs(upper - lower) + 0.001, upper + lower - 0.002)
  d.normalize()
  const along = (upper * upper - lower * lower + length * length) / (2 * length)
  const normal = guide.addScaledVector(d, -guide.dot(d)).normalize()
  return a
    .clone()
    .addScaledVector(d, along)
    .addScaledVector(normal, sqrt(max(0, upper * upper - along * along)))
}
function weightShift(p, dt) {
  const big = p === div,
    stride = big ? 1.26 : 0.78
  const moving = p.vel.length() > 0.24 && ['idle', 'pursue'].includes(p.state)
  const amount = 1 - exp(-dt * 14)
  p.run = lerp(p.run, +moving, amount)
  if (!p.feet) {
    p.feet = [-1, 1].map((s) => anchor(p, vec(s * (big ? 0.57 : 0.247), 0, s * (big ? 0.306 : -0.188))))
    p.origin = p.feet[0].clone()
  }
  if (moving) {
    p.step += dt * max(2.3, p.vel.length() / stride)
    const i = p.swing,
      t = clamp(p.step),
      s = i ? 1 : -1
    const goal = anchor(p, vec(s * (big ? 0.53 : 0.19), 0, 0)).addScaledVector(
      p.vel,
      (stride * 0.51) / p.vel.length()
    )
    p.feet[i].lerpVectors(p.origin, goal, smooth(t))
    if (t === 1) {
      p.step = 0
      p.swing = 1 - i
      p.origin.copy(p.feet[p.swing])
      sound(big ? 'tread' : 'step')
      burst('dust', p.feet[i], big ? 6 : 2)
    }
  } else {
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1
      p.feet[i].lerp(anchor(p, vec(s * (big ? 0.57 : 0.247), 0, s * (big ? 0.306 : -0.188))), amount)
    }
    p.step = 0
    p.origin.copy(p.feet[p.swing])
  }
  p.gait = (p.step + p.swing) * pi
}
function legs(p, m, hip, twist, tuck, stamp = 0) {
  const big = p === div,
    q = phaseOf(p)
  const attacking = p.state === 'attack',
    weight = attacking ? sin(pi * q) : 0
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1,
      leg = m.limbs[i],
      reach = big ? 0.941 : 0.522
    const socket = turnBy(vec(s * (big ? 0.398 : 0.154), 0, 0), twist).add(hip)
    const boot = local(p, p.feet[i])
    const lift = i === p.swing ? sin(pi * p.step) * p.run : 0
    const step = big ? stamp * (1 - i) : 0
    const drive = weight * (i ? 0.035 : 0.168)
    boot.y = (big ? 0.282 : 0.134) + (big ? 0.35 : 0.215) * lift + drive + step * 1.07
    boot.z += step * 0.56 - s * weight * 0.122
    boot.x += s * 0.053 * weight
    boot.lerp(hip.clone().add(vec(s * 0.225, -0.18, -0.268 + s * 0.15)), tuck)
    // Bring the hip over the grounded ankle, and keep the knee in front.
    const pole = vec(s * 0.38 + 0.31 * sin(twist), 0.31, 1)
    const knee = flex(socket, boot, pole, reach, reach * 1.046)
    aim(leg.thigh, socket, knee)
    aim(leg.shin, knee, boot)
    if (!big) {
      leg.thigh.scale.x = leg.thigh.scale.z = 0.523
      leg.shin.scale.x = leg.shin.scale.z = 0.532
    }
    leg.shoe.position.copy(boot)
    leg.shoe.rotation.set(
      0.68 * lift + 0.83 * drive + step * 0.35 + tuck - 0.19 * p.fallen,
      s * 0.23 + twist * 0.37,
      0
    )
  }
}
function heroMotion(p, dt) {
  const q = phaseOf(p),
    s = p.state,
    k = p.style,
    t = clockTime,
    attack = s === 'attack'
  let target = clips.rostam_idle_guard.pose(t)
  const tuck = s === 'dodge' ? ease(0, 0.23, q) * (1 - ease(0.71, 0.993, q)) : 0
  if (attack) target = sampleStroke(attacks[k], q)
  else if (s === 'parry' || s === 'counter') {
    target = clips.rostam_parry_brace.pose(s === 'parry' ? q : 0.24 + q * 0.75, ready)
    target[8] = -0.8
    target[3] += 95
    target[4] -= 93
  } else if (s === 'dodge') target = [-4, 154, 1.03, 114, 46, -0.12, 275, 32, 0.94, 0.31, 1, 0, 0, 0.45, 113]
  else if (s === 'hurt' || s === 'fallen')
    target = [-45, 31, -0.23, 194, -197, -0.89, 298, -287, 0.86, 0.34, 1, 0, 0, 0.34, 184]
  else {
    const f = p.run,
      g = p.gait
    target[1] += f * (22 + 29 * cos(2 * g))
    target[2] += f * 0.15
    target[3] += f * 40 * sin(g)
    target[4] += f * 68 * cos(g * 2)
    target[5] += f * 0.182 * sin(g)
    target[3] += 19
    target[13] = -f * 0.295 * sin(g)
    target[9] = -0.302 + 0.25 * f * sin(g)
    target[8] = -0.19 + 0.101 * f * sin(g)
    target[14] = 69 + 64 * f * cos(g)
  }
  p.pose = p.pose.map((v, i) => {
    const u = (target[i] ?? 100) - v
    return v + (i === 8 || i === 9 || i === 13 ? wrap(u) : u) * (1 - exp(-dt * (attack ? 64 : 22)))
  })
  const arc = attack ? strokes[k].returnArc : null
  const r = upperBody(
    p.pose,
    0,
    +!arc,
    p.bends,
    arc ? ease(arc[0], arc[1], q) : 0,
    null,
    1,
    arc,
    attack && k === 5
  )
  if (attack) guideElbows(r, p, q)
  p.bends = r.arms.map((a) => a.bend)
  const hip = vec(0.045 * p.run * sin(p.gait), 1.052 - p.pose[1] * atlasUnit, p.pose[0] * atlasUnit)
  p.motion = { r, hip, tuck }
  const last = p.head
  p.head = anchor(p, painted(r.mace.head).add(hip))
  p.grip = anchor(p, painted(r.mace.grip).add(hip))
  if (attack && last && abs(q - moves[k][1]) < 0.142) swipe(last, p.head, p.grip, k)
}
function renderHero(p, m) {
  const { r, hip, tuck } = p.motion,
    twist = p.pose[13],
    t = clockTime
  const q = phaseOf(p),
    fallen = p.fallen
  m.root.position.copy(p.pos)
  m.root.rotation.y = p.yaw
  m.body.position.set(0, 0.319 * fallen + 0.498 * sin(pi * fallen) + (p.lift || 0), 0.04 * fallen)
  m.body.rotation.set(-1.519 * fallen, 0, 0)
  if (fallen > 0) m.body.position.z += 1.01 * fallen
  if (p.state === 'dodge') {
    const rot = tau * ease(0.114, 0.902, q),
      dir = turnBy(p.dir.clone(), -p.yaw)
    m.body.quaternion.setFromAxisAngle(vec(dir.z, 0, -dir.x), rot)
    const pivot = vec(0, 0.665, 0)
    m.body.position.copy(pivot).sub(pivot.clone().applyQuaternion(m.body.quaternion))
    m.body.position.y += sin(pi * q) * 0.092
  }
  m.chest.position.copy(hip)
  m.chest.rotation.set(p.pose[2], r.turn - pi * 0.5, r.tilt * 0.63, 'XYZ')
  m.head.rotation.y = clamp(wrap(pi * 0.5 - r.turn) * 0.78, -1.04, 1.04)
  m.head.rotation.x = -p.pose[2] * 0.56 - 0.078
  m.plume.rotation.set(
    0.09 * sin(6 * t) + 0.21 * p.run,
    0.11 * sin(t * 4.1),
    0.17 * sin(4.4 * t) + p.run * 0.38
  )
  m.belt.position.copy(hip)
  m.belt.rotation.set(0.13 * p.pose[2], twist, 0.086 * p.run * sin(p.gait))
  for (let i = 0; i < 2; i++) {
    const limb = m.limbs[i],
      a = r.arms[i],
      w = painted(a.end).add(hip)
    aim(limb.upper, painted(a.base).add(hip), painted(a.mid).add(hip))
    aim(limb.lower, painted(a.mid).add(hip), w)
    limb.upper.scale.x = limb.upper.scale.z = 0.393
    limb.lower.scale.x = limb.lower.scale.z = 0.478
    limb.hand.position.copy(w)
    limb.hand.quaternion.setFromUnitVectors(
      up,
      i && !r.grasp ? painted(minus(a.end, a.mid)).normalize() : painted(r.mace.axis).normalize()
    )
    const g = m.tails[i].geometry.attributes.position
    for (let j = 0; j < g.count; j++) {
      const u = (j % 25) / 24,
        v = Math.floor(j / 25) / 5 - 0.5
      const f = sin(t * 6 - u * 6 + i),
        speed = p.run + 0.57 * abs(sin(p.pose[9]))
      g.setXYZ(
        j,
        u * (0.343 + 0.36 * i + 0.085 * f) + v * 0.114,
        -u * (0.69 + 0.22 * i - 0.47 * speed) + 0.091 * f * u + v * 0.057,
        -u * (0.34 + speed * 0.57) + v * 0.102 + u * 0.133 * cos(t * 4 - u * 4)
      )
    }
    g.needsUpdate = true
  }
  m.handle.position.copy(hip).add(painted(r.mace.grip))
  m.handle.quaternion.setFromUnitVectors(up, painted(r.mace.axis).normalize())
  m.crown.rotation.y = 0.43 * t + p.pose[8]
  legs(p, m, hip, twist, tuck)
  m.glow.value = -p.flash
}
function deevMotion(d, dt) {
  const k = d.kind,
    s = d.state,
    q = phaseOf(d),
    clip = casts[k],
    g = d.gait,
    t = clockTime
  const strike = s === 'strike',
    wind = s === 'wind',
    recover = s === 'recover',
    stun = s === 'stun'
  let target = [
    0,
    10 * sin(t * 2.73) + d.run * 27 * cos(g * 2),
    -0.285 + 0.052 * sin(t * 2.45),
    0,
    -278,
    -47 + sin(t * 2) * 41,
    -413,
    -84 + cos(t * 2) * 41
  ]
  if (wind) target = clip.prepare(q, guard)
  if (strike) target = clip.strike(q, guard)
  if (recover) {
    const end = clip.strike(1, guard)
    target = target.map((v, i) => lerp(end[i], v, ease(0.04, 0.887, q)))
  }
  if (s === 'open' || s === 'roar') target = s === 'open' ? hurt : roar
  if (stun || s === 'dead') target = down
  d.pose = d.pose.map((v, i) => lerp(v, target[i], 1 - exp(-dt * (strike ? 65 : 19))))
  const [x, y, lean, neck, hx, hy, fx, fy] = d.pose
  const strength = wind ? ease(0, 0.6, q) : strike ? 1 : recover ? 1 - ease(0, 0.74, q) : 0
  const stamp = k === 'quake' ? (wind ? ease(0.39, 0.91, q) : strike ? 1 - ease(0.18, 0.84, q) : 0) : 0
  const hip = vec(-0.066 * d.run * sin(g) + 0.294 * stamp, 1.96 - y * 0.00325, -x * 0.0031)
  const yaw =
    (k === 'sweep' || k === 'delay'
      ? lerp(1.05, -0.92, strike ? smooth(q) : recover ? 1 : 0)
      : k === 'jab'
        ? -0.59
        : 0) *
      strength +
    0.154 * sin(g) * d.run
  const pitch = -lean + d.recoil * -0.245
  const rib = new T.Quaternion().setFromEuler(new T.Euler(pitch, yaw, 0))
  const arms = []
  for (let i = 0; i < 2; i++) {
    const sign = i ? 1 : -1
    const socket = vec(sign * 0.907, 1.025, 0.004)
      .applyQuaternion(rib)
      .add(hip)
    const cross = k === 'guard' && wind ? 0.99 * strength : k === 'grab' ? 0.46 * strength : 0
    let out = 1.564 - cross
    if (k === 'jab' && i) out -= strength * 1.302
    if (k === 'delay' && !i) out -= strength * 0.806
    if (k === 'sweep' && !i)
      out += strength * (wind ? 0.89 : strike ? lerp(0.82, -2.46, ease(0.05, 1, q)) : -1.64)
    if (k === 'smash' || k === 'leap') out -= 0.796 * strength
    if ((k === 'howl' || k === 'quake') && wind) out += 0.71 * strength
    if (stun) out = 1.48
    const goal = vec(out * sign, -(i ? fy : hy) * 0.0037, -(i ? fx : hx) * 0.00365).add(hip)
    if (strike && ['jab', 'grab', 'delay', 'sweep', 'guard'].includes(k)) {
      const extend = ease(0.12, clip.hit, q)
      if (k === 'grab' || k === 'guard' || (i === 1) === (k === 'jab')) {
        goal.y = lerp(goal.y, 1.23, extend)
        // The body commits to a point chosen during anticipation.
        // After that a sidestep can take Rostam outside the hand path.
        const committed = clamp(d.lockedAt.distanceTo(d.pos) / 1.083, 1.63, 3.09)
        goal.z = lerp(goal.z, committed, extend)
        if (k === 'grab' || k === 'guard') goal.x = lerp(goal.x, sign * 0.384, extend)
        if (k === 'delay') goal.x = lerp(goal.x, -0.255, extend)
        if (k === 'jab') goal.x = lerp(goal.x, 0.16, extend)
      }
    }
    if (d.seize > 0) {
      const lift = sin(pi * clamp(1 - d.seize / 0.382))
      const mark = local(d, hero.pos).multiplyScalar(1 / 1.083)
      goal.lerp(mark.set(mark.x + sign * 0.337, 1.17 + 0.82 * lift, mark.z), ease(0, 0.089, d.seize))
    }
    if (strike && ['smash', 'leap'].includes(k)) {
      goal.y = lerp(goal.y, 0.336, ease(0.48, clip.hit, q))
      goal.z = lerp(goal.z, 2.046, ease(0.54, clip.hit, q))
    }
    goal.y = max(0.346, goal.y)
    const diff = goal.clone().sub(socket)
    goal.copy(socket).add(diff.clampLength(0.717, 2.065))
    const elbow = flex(socket, goal, vec(sign * 0.92, -1, -0.66), 0.966, 1.129)
    arms.push({ socket, goal, elbow })
  }
  d.motion = { arms, hip, yaw, pitch, neck, stamp, strength }
  d.hands = arms.map((a) =>
    anchor(
      d,
      a.goal
        .clone()
        .multiplyScalar(1.083)
        .add(vec(0, d.air, 0))
    )
  )
}
function renderDiv(d, m) {
  const { arms, hip, yaw, pitch, neck, stamp, strength } = d.motion,
    s = d.state,
    k = d.kind
  m.root.position.copy(d.pos)
  m.root.rotation.y = d.yaw
  m.body.rotation.x = -1.77 * d.fallen
  m.body.position.set(0, d.fallen * 0.73 + d.air, d.fallen * 1.44)
  m.chest.position.copy(hip)
  m.chest.rotation.set(pitch, yaw, 0.057 * sin(d.gait) * d.run)
  m.head.position.set(0, 1.564, 0.426)
  m.head.rotation.set(-pitch * 0.55 - neck * 0.39 + 0.14, -yaw * 0.89, 0.054 * sin(clockTime * 2))
  m.mane.rotation.z = 0.07 * sin(clockTime * 3)
  m.kilt.position.copy(hip)
  m.kilt.rotation.set(0.18 * pitch, 0.41 * yaw, 0.071 * sin(d.gait))
  const dangerous = casts[k]?.response !== 'parry'
  const red = dangerous
    ? s === 'wind'
      ? ease(0.42, 0.81, phaseOf(d))
      : s === 'strike'
        ? 1 - ease(0.4, 1, phaseOf(d))
        : 0
    : 0
  m.glow.value = -d.flash
  m.portrait.material.color.setRGB(1, 1 - d.flash * 0.22 - red * 0.43, 1 - red * 0.45)
  for (let i = 0; i < 2; i++) {
    const arm = arms[i],
      limb = m.limbs[i]
    aim(limb.upper, arm.socket, arm.elbow)
    aim(limb.lower, arm.elbow, arm.goal)
    limb.hand.position.copy(arm.goal)
    limb.hand.rotation.set(0.312 + 0.54 * strength, i ? -0.38 : 0.38, i ? -0.184 : 0.184)
    limb.fiery.value = (k === 'quake' && i ? 0 : red) - d.flash
    limb.fiery.value *= 0.79
    for (const finger of limb.claws)
      finger.rotation.x = -0.84 + 0.153 * sin(clockTime * 2.6) + strength * (k === 'grab' ? -0.31 : 0.931)
  }
  legs(d, m, hip, yaw * 0.29, 0, stamp)
}
