const ui = document.getElementById('ui'),
  ctx = ui.getContext('2d')
const ink = '#161627',
  gilt = '#eab660',
  pale = '#ffeaab',
  ivory = '#fff2cd'
let liveControls = [],
  scaleUI = 1,
  hover = '',
  message = '',
  noticeTime = 0
function notice(value) {
  message = value
  noticeTime = 1.45
}
function label(str, x, y, size, color = ivory, align = 'center', face = 'Cinzel', stroke = 0) {
  const c = ctx
  c.save()
  c.font = (face === 'Cinzel' ? '700 ' : '600 ') + size + 'px ' + face
  c.textAlign = align
  c.textBaseline = 'middle'
  if (stroke) {
    c.lineWidth = stroke
    c.strokeStyle = '#281617d9'
    c.lineJoin = 'round'
    c.shadowBlur = 6
    c.shadowColor = '#171326'
    c.strokeText(str, x, y)
  }
  c.fillStyle = color
  c.fillText(str, x, y)
  c.restore()
}
function pathUI(points, color, outline, width = 1) {
  const c = ctx,
    p = typeof points === 'string' ? new Path2D(points) : points
  if (color) {
    c.fillStyle = color
    c.fill(p)
  }
  if (outline) {
    c.lineWidth = width
    c.strokeStyle = outline
    c.stroke(p)
  }
}
function ring(x, y, r, color, line, size = 1) {
  let p = new Path2D()
  p.arc(x, y, r, 0, tau)
  pathUI(p, color, line, size)
}
function goldLeaf(x, y, scale = 1, rot = 0) {
  const c = ctx
  c.save()
  c.translate(x, y)
  c.rotate(rot)
  c.scale(scale, scale)
  pathUI('M-5 0 Q-15 -9 0 -21 Q15 -9 5 0 Q-2 -8 0 -14 Q-6 -8 -5 0Z', gilt, '#432222', 0.6)
  c.restore()
}
function jewel(x, y, r, base = '#147977') {
  const c = ctx
  c.save()
  c.translate(x, y)
  c.scale(r / 20, r / 20)
  pathUI(
    'M0 -26 Q6 -15 12 -12 Q18 -6 26 0 Q16 5 12 12 Q5 15 0 26 Q-5 15 -12 12 Q-16 5 -26 0 Q-18 -6 -12 -12 Q-6 -15 0 -26Z',
    ink,
    gilt,
    1.8
  )
  for (let i = 0; i < 8; i++) goldLeaf(0, 0, i % 2 ? 0.64 : 0.99, (i * pi) / 4)
  ring(0, 0, 8, '#43261d', pale, 1.2)
  ring(0, 0, 6, base, gilt, 1.1)
  ring(-1.6, -2.7, 1.38, ivory)
  c.restore()
}
function meter(x, y, w, h, fraction, palette, tail = false) {
  const c = ctx,
    cut = h * 0.64
  const shape = (z) =>
    new Path2D(
      'M' +
        (x + z) +
        ' ' +
        (y + z) +
        'H' +
        (x + w - cut - z) +
        'L' +
        (x + w - z) +
        ' ' +
        (y + h / 2) +
        'L' +
        (x + w - cut - z) +
        ' ' +
        (y + h - z) +
        'H' +
        (x + z) +
        'L' +
        (x - cut + z) +
        ' ' +
        (y + h / 2) +
        'Z'
    )
  pathUI(shape(-3.5), ink, '#40221f', 1.6)
  pathUI(shape(-2.5), '#0e1423', gilt, 1.65)
  pathUI(shape(0.16), '#30202a', '#986235', 1.3)
  const g = c.createLinearGradient(0, y, 0, y + h)
  palette.forEach((v, j) => g.addColorStop(j / (palette.length - 1), v))
  c.save()
  c.clip(shape(0.99))
  c.fillStyle = g
  c.fillRect(x - cut, y, (w + cut) * clamp(fraction), h)
  c.globalAlpha = 0.27
  c.fillStyle = pale
  c.fillRect(x - cut, y + 1, (w + cut) * clamp(fraction), 1.2)
  c.restore()
  if (tail) jewel(x + w - 1, y + h / 2, h * 0.69)
}
const healthColors = ['#ff975a', '#db3b27', '#bd1f17', '#8b161b', '#d0512d']
function portrait() {
  const c = ctx
  c.save()
  c.translate(84, 84)
  for (let i = 0; i < 16; i++) {
    c.rotate(pi / 8)
    pathUI('M-11 -51Q-13 -60 0 -69Q13 -60 11 -51Z', ink, gilt, 1.5)
    ring(0, -60, 2.14, gilt)
  }
  ring(0, 0, 57, ink, '#ffe29a', 2.4)
  ring(0, 0, 53, '#123343', '#996038', 2)
  c.save()
  c.beginPath()
  c.arc(0, 0, 50, 0, tau)
  c.clip()
  c.drawImage(images.palace, 90, 10, 351, 330, -52, -52, 104, 104)
  c.fillStyle = '#751a10a6'
  c.fillRect(-51, -51, 102, 102)
  c.drawImage(images.hero, 0, 0, 531, 498, -81, -49, 143, 134)
  c.restore()
  ring(0, 0, 50, null, gilt, 1.8)
  jewel(0, 54, 13)
  c.restore()
}
function badge(x, y, key, icon, r = 25) {
  const c = ctx
  c.save()
  c.translate(x, y)
  const selected = hover === key
  ring(0, 0, r + 2, ink, '#552d1d', 1.5)
  ring(0, 0, r, selected ? '#73412a' : '#111b2bef', pale, 1.8)
  ring(0, 0, r - 3, null, '#ab7941', 0.79)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  icon()
  c.restore()
  liveControls.push({ x, y, key, w: r + 3, h: r + 3 })
}
function iconBar(w) {
  badge(w - 53, 52, 'p', () => {
    if (paused) pathUI('M-6 -11L11 0L-6 11Z', pale)
    else pathUI('M-8 -9H-3V9H-8ZM3 -9H8V9H3Z', pale)
  })
  badge(w - 116, 52, 'm', () => {
    pathUI('M-13 -4H-8L-2 -10V10L-8 4H-13Z', pale)
    pathUI(muted ? 'M4 -5L12 5M4 5L12 -5' : 'M3 -5Q8 0 3 5 M7 -9Q16 0 7 9', null, pale, 2.34)
  })
  badge(w - 179, 52, 'h', () => label('?', 0, 2, 31, pale))
}
function bossHUD(w, h) {
  const c = ctx,
    l = min(w * (touchMode ? 0.453 : 0.584), 998),
    mid = w / 2,
    y = h - 68
  const gradient = c.createLinearGradient(0, h - 161, 0, h)
  gradient.addColorStop(0, '#16132300')
  gradient.addColorStop(1, '#100e20c2')
  c.fillStyle = gradient
  c.fillRect(0, h - 161, w, 161)
  c.save()
  c.translate(mid, y)
  const left = -l / 2
  for (let sign of [-1, 1]) {
    c.save()
    c.scale(sign, 1)
    c.translate(l / 2, 10)
    pathUI(
      'M-30 -12C-1 -13 8 -33 22 -14Q42 -19 55 -3Q67 1 85 0Q68 4 53 7Q32 21 20 14Q6 35 -26 11Z',
      ink,
      gilt,
      1.6
    )
    pathUI('M12 -1Q24 -18 43 -7Q30 -8 30 -2L60 1L28 3Q24 12 41 8Q23 18 12 -1', gilt)
    c.restore()
  }
  const gone = div.state === 'stun' ? 1 - phaseOf(div) : div.posture / 100
  meter(left, 2, l, 17, div.hp / div.max, healthColors)
  meter(left + 42, 26, l - 84, 6, gone, ['#fff5a6', '#e0a039', '#d98221'])
  for (let i = 1; i < 5; i++) {
    const x = left + (l * i) / 5
    c.fillStyle = '#602116af'
    c.fillRect(x, 3, 2, 15)
    c.fillStyle = '#fac07b8f'
    c.fillRect(x + 2, 3, 1, 15)
  }
  for (let s of [-1, 1]) {
    jewel((s * l) / 2, 10, 26, '#178087')
    jewel(s * (l / 2 - 42), 29, 8, '#c67725')
  }
  const name = div.state === 'stun' ? 'Staggered' : 'Div-e Sepid'
  label(name, 0, -26, 32, div.state === 'stun' ? pale : ivory, 'center', 'Cinzel', 4.4)
  for (let s of [-1, 1]) {
    c.save()
    c.scale(s, 1)
    c.translate(127, -27)
    pathUI('M-6 0Q32 -5 92 0Q32 4 -6 0', '#f8d48c', '#763424', 0.97)
    jewel(4, 0, 8)
    c.restore()
  }
  for (let j = 0; j < 3; j++) ring((j - 1) * 14, -7, 4, j < div.phase ? pale : ink, '#683717', 1.36)
  c.restore()
}
function panel(w, h) {
  const c = ctx,
    guide = paused
  const end = mode === 'won' || mode === 'death'
  if (!guide && !end) return
  if (!guide && mode === 'death' && phaseTime < 0.94) return
  c.fillStyle = '#0f102473'
  c.fillRect(0, 0, w, h)
  c.save()
  c.translate(w / 2, h / 2)
  const factor = min(1, (h - 46) / (guide ? 688 : 330), (w - 43) / 772)
  c.scale(factor, factor)
  const height = guide ? 322 : 148
  c.fillStyle = '#111927f7'
  c.fillRect(-381, -height, 762, height * 2)
  c.strokeStyle = gilt
  c.lineWidth = 2
  c.strokeRect(-377, -height + 4, 754, height * 2 - 8)
  c.strokeStyle = '#90623a'
  c.lineWidth = 1
  c.strokeRect(-371, -height + 10, 742, height * 2 - 20)
  for (let s of [-1, 1]) for (let i of [-1, 1]) jewel(370 * s, (height - 10) * i, 20)
  if (guide) {
    label('The Seventh Labor', 0, -269, 38, pale)
    label('Rostam and the White Div', 0, -226, 25, ivory, 'center', 'Garamond')
    const keys = [
      ['W A S D', 'Move and circle'],
      ['J  /  K', 'Light / heavy strike'],
      ['L', 'Parry'],
      ['Space', 'Dodge'],
      ['Shift + K', 'Spinning sweep'],
      ['Shift + move', 'Walk'],
      ['Drag  /  Q E', 'Orbit camera'],
      ['Tab', 'Toggle lock'],
      ['Click', 'Light strike'],
      ['Right click', 'Heavy strike'],
      ['F  /  M', 'Fullscreen / sound'],
      ['R', 'Restart']
    ]
    keys.forEach(([k, v], i) => {
      const x = i < 6 ? -332 : 14,
        y = -166 + (i % 6) * 36
      label(k, x, y, 17, gilt, 'left')
      label(v, x + 141, y, 21, ivory, 'left', 'Garamond')
    })
    for (const [i, s] of [
      'Parry punches and grabs just before contact to refill stamina.',
      'Dodge red limbs. Interrupt the howl with J and break crossed arms with K.',
      'Three parries stagger the Div. Each hit heals and deals fivefold damage.',
      'Link J J J J or J J K K by tapping the next key as the mace lands.'
    ].entries())
      label(s, 0, 78 + 34 * i, 21, ivory, 'center', 'Garamond')
  } else {
    label(mode === 'won' ? 'The Div Has Fallen' : 'Rostam Has Fallen', 0, -61, 41, pale)
    label(
      stats.parries +
        ' parries   ·   ' +
        stats.breaks +
        ' posture breaks   ·   ' +
        Math.floor(elapsed / 60) +
        'm ' +
        Math.floor(elapsed % 60) +
        's',
      0,
      0,
      25,
      ivory,
      'center',
      'Garamond'
    )
  }
  const y = height - 72
  c.translate(0, y)
  pathUI('M-176 0L-152 -28H152L176 0L152 28H-152Z', hover === 'continue' ? '#c04c22' : '#8e2a1b', gilt, 2.3)
  label(guide ? 'Resume  ·  Enter' : 'Fight again  ·  Enter', 0, 2, 20)
  liveControls.push({ x: w / 2, y: h / 2 + y * factor, w: 176 * factor, h: 30 * factor, key: 'continue' })
  c.restore()
}
function hud() {
  const c = ctx
  scaleUI = min(viewW / 1330, viewH / 822) * 0.934
  if (viewW < 780) scaleUI = max(scaleUI, min(viewW / 871, viewH / 780))
  const w = viewW / scaleUI,
    h = viewH / scaleUI
  c.setTransform(ui.width / w, 0, 0, ui.height / h, 0, 0)
  c.clearRect(0, 0, w, h)
  drawInk(w, h)
  liveControls = []
  if (injury > 0.01 || healing > 0.01) {
    const g = c.createRadialGradient(w * 0.5, h * 0.5, h * 0.19, w * 0.5, h * 0.5, w * 0.61)
    g.addColorStop(0, '#951b1300')
    g.addColorStop(1, injury > 0.01 ? '#ad160e' : '#00b4a0')
    c.fillStyle = g
    c.globalAlpha = injury + 0.38 * healing
    c.fillRect(0, 0, w, h)
    c.globalAlpha = 1
  }
  if (!['won', 'death', 'finish'].includes(mode)) {
    c.save()
    c.shadowColor = '#25151a99'
    c.shadowOffsetY = 3
    c.shadowBlur = 6
    meter(95, 63, 316, 20, hero.hp / 100, healthColors, true)
    meter(95, 95, 259, 10, hero.energy / 100, ['#b6f9cc', '#30bbab', '#0b7f82', '#26a99a'], true)
    c.shadowBlur = 0
    c.shadowOffsetY = 0
    label('Rostam', 147, 42, 26, ivory, 'left', 'Cinzel', 3.8)
    portrait()
    if (healing > 0.021) {
      c.globalAlpha = healing
      ring(84, 84, 56, null, '#86fff1', 4)
      c.globalAlpha = 1
    }
    c.restore()
    iconBar(w)
    bossHUD(w, h)
    if (touchMode && !paused) touchHud(w, h)
    if (mode === 'transition' || noticeTime > 0) {
      const phase = mode === 'transition'
      c.globalAlpha = phase ? sin(pi * clamp(phaseTime / 1.635)) : clamp(noticeTime * 4)
      label(
        phase ? (div.phase === 2 ? 'The Div Awakens' : 'The Final Fury') : message,
        w / 2,
        phase ? h * 0.29 : 83,
        phase ? 43 : 22,
        pale,
        'center',
        'Cinzel',
        4
      )
      c.globalAlpha = 1
    }
  }
  panel(w, h)
}
function selectButton(e) {
  return liveControls.findLast(
    (b) => abs(b.x - e.clientX / scaleUI) < b.w && abs(b.y - e.clientY / scaleUI) < b.h
  )?.key
}
ui.addEventListener('pointermove', (e) => {
  hover = selectButton(e)
  ui.style.cursor = hover ? 'pointer' : drag ? 'grabbing' : 'default'
})
function clickButton(e) {
  const key = selectButton(e)
  if (key === 'move') {
    const control = liveControls.find((b) => b.key === 'move')
    thumb = { ...control, id: e.pointerId }
    ui.setPointerCapture(e.pointerId)
    moveThumb(e)
    return true
  }
  if (key) action(key === 'continue' ? 'enter' : key)
  return !!key || paused
}

// Keep the thumbpad independent of the attacking finger and orbit gesture.
let touchMode = matchMedia('(pointer: coarse)').matches,
  thumb = null
function touchHud(w, h) {
  const c = ctx,
    r = min(67, w * 0.0625),
    x = r + 53,
    y = h - r - 92
  c.save()
  c.globalAlpha = 0.71
  ring(x, y, r, '#171d2ec2', pale, 2)
  ring(x, y, r - 7, null, gilt, 1)
  ring(x + stick.x * r * 0.63, y + stick.z * r * 0.63, r * 0.34, ink, pale, 2)
  jewel(x + stick.x * r * 0.63, y + stick.z * r * 0.63, r * 0.22)
  liveControls.push({ x, y, w: r * 1.4, h: r * 1.4, key: 'move' })
  c.globalAlpha = 0.94
  for (const [text, k, i, j] of [
    ['Light', 'j', 0, -1],
    ['Heavy', 'k', 1, 0],
    ['Dodge', ' ', 0, 1],
    ['Parry', 'l', -1, 0]
  ]) {
    const cx = w - r * 2.17 + i * r,
      cy = y - 26 + j * r
    ring(cx, cy, r * 0.68, '#111827e0', pale, 2)
    ring(cx, cy, r * 0.59, null, '#ae7748', 1)
    label(text, cx, cy + 1, r * 0.318, ivory, 'center', 'Garamond')
    liveControls.push({ x: cx, y: cy, w: r * 0.68, h: r * 0.68, key: k })
  }
  c.restore()
}
function moveThumb(e) {
  stick
    .set(e.clientX / scaleUI - thumb.x, 0, e.clientY / scaleUI - thumb.y)
    .multiplyScalar(1 / 43)
    .clampLength(0, 1)
  if (stick.length() > 0.12 && mode === 'title') intend('w')
}
function releasePointer(e) {
  if (thumb?.id === e.pointerId) {
    thumb = null
    stick.setScalar(0)
  }
  if (drag?.id === e.pointerId) drag = null
}
