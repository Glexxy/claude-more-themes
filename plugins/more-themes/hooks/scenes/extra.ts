// Nine scenes for dark windows: space, cyberpunk, retro, and three plain ones in zinc.
// Same rules as the scenes this mod was forked from: one SVG string per scene, animated by its own CSS,
// the same string on every call, no filters and no masks over anything that moves, and the middle of the
// frame (the reading column) kept calmer than the edges. Motion rests when the system asks for less of it.


const W = 1600
const H = 1000
const REST = '@media (prefers-reduced-motion: reduce){*{animation:none!important}}'
const TWINKLE = '.tw{fill:none;stroke-linecap:round;animation:tw 7s ease-in-out infinite}@keyframes tw{0%,100%{opacity:.12}50%{opacity:1}}'

/** A repeatable number in 0..1 from two integers, so every build draws the same picture. */
function unit(index: number, salt: number): number {
  let value = (Math.imul(index, 374761393) + Math.imul(salt, 668265263)) | 0
  value = Math.imul(value ^ (value >>> 13), 1274126177)
  value ^= value >>> 16
  return (value >>> 0) / 4294967296
}

function r1(value: number): number {
  return Math.round(value * 10) / 10
}

/** A smooth bump: 1 at the centre, 0 at halfWidth away and beyond. */
function lobe(x: number, centre: number, halfWidth: number): number {
  const distance = Math.abs(x - centre) / halfWidth
  if (distance >= 1) return 0
  const inner = 1 - distance * distance
  return inner * inner
}

function frame(style: string, defs: string, body: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" font-family="monospace"><style>${style}${REST}</style><defs>${defs}</defs>${body}</svg>`
}

/** A line drawn three times, widest and faintest first. That is the whole glow; no filter. */
function glow(d: string, colour: string, width: number, opacity: number, attributes = ''): string {
  return (
    `<g fill="none" stroke="${colour}" stroke-linecap="round" stroke-linejoin="round"${attributes}>` +
    `<path d="${d}" stroke-width="${r1(width * 8)}" stroke-opacity="${r1(opacity * 0.08)}"/>` +
    `<path d="${d}" stroke-width="${r1(width * 3.2)}" stroke-opacity="${r1(opacity * 0.22)}"/>` +
    `<path d="${d}" stroke-width="${width}" stroke-opacity="${opacity}"/></g>`
  )
}

/** Stars as zero-length strokes with round caps: three sizes, three paths. */
function starField(count: number, salt: number, colour: string, top: number, bottom: number, shiftX = 0): string {
  let small = ''
  let middling = ''
  let large = ''
  for (let index = 0; index < count; index += 1) {
    const point = `M${r1(unit(index, salt) * W + shiftX)} ${r1(top + unit(index, salt + 1) * (bottom - top))}h0`
    const pick = unit(index, salt + 2)
    if (pick < 0.62) small += point
    else if (pick < 0.9) middling += point
    else large += point
  }
  return (
    `<g fill="none" stroke="${colour}" stroke-linecap="round">` +
    `<path d="${small}" stroke-width="1.6" stroke-opacity=".42"/><path d="${middling}" stroke-width="2.3" stroke-opacity=".62"/><path d="${large}" stroke-width="3.1" stroke-opacity=".85"/></g>`
  )
}

function twinkles(count: number, salt: number, colour: string, top: number, bottom: number): string {
  let out = ''
  for (let index = 0; index < count; index += 1) {
    const seconds = r1(5 + unit(index, salt + 3) * 8)
    out += `<path class="tw" d="M${r1(unit(index, salt) * W)} ${r1(top + unit(index, salt + 1) * (bottom - top))}h0" stroke="${colour}" stroke-width="3.6" style="animation-duration:${seconds}s;animation-delay:-${r1(unit(index, salt + 4) * seconds)}s"/>`
  }
  return out
}

/** A stroke paint that is full at the edges and `low` across the reading column. It does a mask's job without a mask. */
function fadeStroke(name: string, colour: string, low: number): string {
  const half = r1((1 + low) / 2)
  return (
    `<linearGradient id="${name}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W}" y2="0">` +
    `<stop offset="0" stop-color="${colour}"/><stop offset="0.14" stop-color="${colour}"/><stop offset="0.26" stop-color="${colour}" stop-opacity="${half}"/>` +
    `<stop offset="0.38" stop-color="${colour}" stop-opacity="${low}"/><stop offset="0.66" stop-color="${colour}" stop-opacity="${low}"/>` +
    `<stop offset="0.78" stop-color="${colour}" stop-opacity="${half}"/><stop offset="0.9" stop-color="${colour}"/><stop offset="1" stop-color="${colour}"/></linearGradient>`
  )
}

/** Something that runs a path once and then rests for the remainder of its cycle: a head of `length`, hidden at rest. */
function runner(d: string, colour: string, width: number, opacity: number, length: number, seconds: number, delay: number, name: string): string {
  return `<path class="${name}" d="${d}" pathLength="1" fill="none" stroke="${colour}" stroke-width="${width}" stroke-opacity="${opacity}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${length} 3" stroke-dashoffset="-1.3" style="--from:${length};animation-duration:${seconds}s;animation-delay:-${delay}s"/>`
}

function runnerStyle(name: string, share: number, easing = 'linear'): string {
  return `.${name}{animation:${name} 10s ${easing} infinite}@keyframes ${name}{0%{stroke-dashoffset:var(--from)}${share}%,100%{stroke-dashoffset:-1.05}}`
}

// ───────────────────────────── space ─────────────────────────────

/** Ringed Giant: a banded gas giant rising from the lower right, its ring plane tilted, one moon going round. */
export function ringedGiantSvg(): string {
  const cx = 1390
  const cy = 800
  const radius = 340
  const squash = 0.28
  let rings = ''
  let at = 432
  for (let index = 0; index < 22; index += 1) {
    const width = 3 + unit(index, 41) * 9
    rings += `<circle r="${r1(at + width / 2)}" stroke-width="${r1(width)}" stroke-opacity="${r1(0.16 + unit(index, 43) * 0.5)}"/>`
    at += width + (index === 8 ? 28 : 2.5)
  }
  const moon = `<g class="orbit"><ellipse cx="800" cy="0" rx="13" ry="${r1(13 / squash)}" fill="#dcd3ea"/></g>`
  const plane = (clip: string): string =>
    `<g transform="translate(${cx} ${cy}) rotate(-17) scale(1 ${squash})"><g clip-path="url(#${clip})"><g fill="none" stroke="#ead9c4">${rings}</g>${moon}</g></g>`
  const bands = [
    [0, '#2e2440'], [0.12, '#4b3757'], [0.2, '#8a6068'], [0.27, '#c79a80'], [0.33, '#e6c39d'], [0.4, '#b98170'],
    [0.47, '#6c4862'], [0.55, '#a8776f'], [0.62, '#dcb590'], [0.7, '#946469'], [0.8, '#553d5c'], [0.9, '#3a2c4a'], [1, '#241c36'],
  ]
    .map(([offset, colour]) => `<stop offset="${offset}" stop-color="${colour}"/>`)
    .join('')

  const style = `${TWINKLE}.orbit{animation:orbit 280s linear infinite}@keyframes orbit{to{transform:rotate(360deg)}}.sky{animation:sway 260s ease-in-out infinite alternate}@keyframes sway{from{transform:translateX(-18px)}to{transform:translateX(18px)}}`
  const defs =
    `<linearGradient id="space" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#04050d"/><stop offset="1" stop-color="#0b1026"/></linearGradient>` +
    `<linearGradient id="bands" gradientUnits="userSpaceOnUse" x1="${cx}" y1="${cy - radius}" x2="${cx}" y2="${cy + radius}" gradientTransform="rotate(-17 ${cx} ${cy})">${bands}</linearGradient>` +
    `<radialGradient id="shade" cx="0.3" cy="0.22" r="0.95"><stop offset="0" stop-color="#fff" stop-opacity="0.12"/><stop offset="0.3" stop-color="#04050d" stop-opacity="0"/><stop offset="0.66" stop-color="#04050d" stop-opacity="0.6"/><stop offset="1" stop-color="#04050d" stop-opacity="0.95"/></radialGradient>` +
    `<radialGradient id="halo"><stop offset="0.6" stop-color="#7a68c8" stop-opacity="0.3"/><stop offset="1" stop-color="#7a68c8" stop-opacity="0"/></radialGradient>` +
    `<clipPath id="back"><rect x="-900" y="-900" width="1800" height="900"/></clipPath><clipPath id="front"><rect x="-900" y="0" width="1800" height="900"/></clipPath>`
  const body =
    `<rect width="${W}" height="${H}" fill="url(#space)"/>` +
    `<g class="sky">${starField(300, 3, '#dfe6ff', 0, H)}${twinkles(6, 9, '#ffffff', 0, 760)}</g>` +
    `<circle class="limb" cx="${cx}" cy="${cy}" r="${radius * 1.5}" fill="url(#halo)"/>` +
    plane('back') +
    `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="url(#bands)"/><circle cx="${cx}" cy="${cy}" r="${radius}" fill="url(#shade)"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${radius + 1}" fill="none" stroke="#cbbcff" stroke-opacity=".22" stroke-width="2"/>` +
    plane('front')
  return frame(style, defs, body)
}

// ───────────────────────────── cyberpunk ─────────────────────────────

type Tower = { x: number; width: number; height: number; index: number }

/** One row of towers: tall at the left and right thirds, sinking toward the middle so the reading column stays open. */
function towerRow(salt: number, least: number, most: number, tallest: number): Tower[] {
  const row: Tower[] = []
  let x = -40
  let index = 0
  while (x < W + 40) {
    const width = Math.round(least + unit(index, salt) * (most - least))
    const middle = x + width / 2
    const envelope = Math.max(lobe(middle, 140, 580) * 0.85, lobe(middle, 1460, 560))
    row.push({ x, width, height: Math.round(30 + envelope * tallest * (0.45 + 0.55 * unit(index, salt + 1))), index })
    x += width + (unit(index, salt + 2) < 0.3 ? 8 : 0)
    index += 1
  }
  return row
}

const DASHES = ['10 6', '4 9', '24 10', '3 4']

/** A row drawn as silhouettes with stepped crowns and spires; lit floors are dashed strips, four rhythms, four paths. */
function district(row: Tower[], salt: number, base: number, fill: string, strip: string, opacity: number): string {
  let shape = ''
  const strips = ['', '', '', '']
  for (const tower of row) {
    const top = base - tower.height
    shape += `M${tower.x} ${base}V${top}h${tower.width}V${base}`
    if (tower.height > 150 && unit(tower.index, salt + 4) < 0.5) {
      const inset = Math.round(tower.width * 0.2)
      const crown = Math.round(tower.height * (0.1 + 0.12 * unit(tower.index, salt + 5)))
      shape += `M${tower.x + inset} ${top + 1}v-${crown}h${tower.width - inset * 2}v${crown}`
      if (unit(tower.index, salt + 6) < 0.5) {
        const spire = Math.round(crown * 1.4)
        shape += `M${Math.round(tower.x + tower.width / 2) - 1} ${top - crown + 1}v-${spire}h3v${spire}`
      }
    }
    if (tower.height < 70) continue
    for (let y = top + 14; y < base - 10; y += 16) {
      if (unit(tower.index * 97 + y, salt + 7) > 0.5) continue
      const rhythm = Math.floor(unit(tower.index * 31 + y, salt + 8) * 4)
      strips[rhythm] = `${strips[rhythm] ?? ''}M${tower.x + 6} ${y}H${tower.x + tower.width - 6}`
    }
  }
  return (
    `<path d="${shape}" fill="${fill}"/>` +
    strips.map((d, rhythm) => `<path d="${d}" fill="none" stroke="${strip}" stroke-width="2.6" stroke-opacity="${opacity}" stroke-dasharray="${DASHES[rhythm] ?? '6 6'}"/>`).join('')
  )
}

/** Night City: three depths of towers with haze between them, lit floors, holo boards that falter, a train across the gap, rain at the edges. */
export function nightCitySvg(): string {
  const base = 830
  const far = towerRow(61, 40, 96, 380)
  const mid = towerRow(67, 52, 120, 470)
  const near = towerRow(73, 64, 150, 520)

  let signs = ''
  for (const tower of mid) {
    if (tower.height < 220 || unit(tower.index, 91) > 0.5) continue
    const pink = unit(tower.index, 92) < 0.5
    const x = Math.round(tower.x + tower.width * (0.3 + 0.4 * unit(tower.index, 93)))
    signs += glow(`M${x} ${base - tower.height + 30}v${Math.round(70 + unit(tower.index, 94) * 90)}`, pink ? '#ff3d9a' : '#3df2ff', 2.6, 0.8)
  }
  let boards = ''
  let wet = ''
  for (const tower of near) {
    if (tower.height < 300 || unit(tower.index, 95) > 0.65) continue
    const pink = unit(tower.index, 96) < 0.5
    const colour = pink ? '#ff4fa8' : '#46e8ff'
    const width = Math.round(tower.width * 0.72)
    const x = Math.round(tower.x + (tower.width - width) / 2)
    const y = base - tower.height + 36
    const blink = unit(tower.index, 97) < 0.5 ? ` class="blink" style="animation-delay:-${Math.round(unit(tower.index, 98) * 11)}s"` : ''
    boards += glow(`M${x} ${y}h${width}v48h-${width}Z`, colour, 2, 0.95, blink)
    boards += `<path d="M${x} ${y}h${width}v48h-${width}Z" fill="${colour}" fill-opacity=".16"/>`
    wet += `<path d="M${x + width / 2} ${base + 8}v${90 + Math.round(unit(tower.index, 99) * 60)}" stroke="${colour}" stroke-width="${Math.round(width * 0.5)}" stroke-opacity=".07"/>`
  }
  let rain = ''
  for (let index = 0; index < 90; index += 1) {
    const x = index % 2 === 0 ? unit(index, 7) * 420 - 20 : 1180 + unit(index, 7) * 440
    const y = unit(index, 8) * H
    const length = 28 + unit(index, 9) * 48
    const stroke = `l-${r1(length * 0.22)} ${r1(length)}`
    rain += `M${r1(x)} ${r1(y)}${stroke}M${r1(x + 220)} ${r1(y - H)}${stroke}`
  }
  const lane = 'M-60 262C380 190 900 214 1660 150'
  const rail = `M-60 ${base - 64}H1660`
  let pylons = ''
  for (let x = 40; x < W; x += 130) pylons += `M${x} ${base - 62}V${base}`

  const style = `.rain{animation:rain 10s linear infinite}@keyframes rain{to{transform:translate(-220px,${H}px)}}.blink{animation:blink 11s steps(1,end) infinite}@keyframes blink{0%,100%{opacity:1}46%{opacity:.2}48%{opacity:1}51%{opacity:.28}54%{opacity:1}}${runnerStyle('car', 16)}${runnerStyle('train', 34)}`
  const defs =
    `<linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#06040e"/><stop offset="0.5" stop-color="#120a2a"/><stop offset="0.83" stop-color="#3b144c"/><stop offset="1" stop-color="#3b144c"/></linearGradient>` +
    `<linearGradient id="mist" gradientUnits="userSpaceOnUse" x1="0" y1="${base - 420}" x2="0" y2="${base}"><stop offset="0" stop-color="#5a1d6a" stop-opacity="0"/><stop offset="1" stop-color="#5a1d6a" stop-opacity="0.32"/></linearGradient>` +
    `<linearGradient id="street" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#150b28"/><stop offset="1" stop-color="#05030b"/></linearGradient>` +
    `<radialGradient id="pinkHaze"><stop offset="0" stop-color="#ff3d9a" stop-opacity="0.36"/><stop offset="1" stop-color="#ff3d9a" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="cyanHaze"><stop offset="0" stop-color="#2fd6ff" stop-opacity="0.24"/><stop offset="1" stop-color="#2fd6ff" stop-opacity="0"/></radialGradient>`
  const mist = `<rect y="${base - 420}" width="${W}" height="420" fill="url(#mist)"/>`
  const body =
    `<rect width="${W}" height="${H}" fill="url(#night)"/>${starField(60, 13, '#cdbfff', 0, 400)}` +
    `<g class="haze"><ellipse cx="1340" cy="${base}" rx="660" ry="320" fill="url(#pinkHaze)"/><ellipse cx="190" cy="${base}" rx="580" ry="280" fill="url(#cyanHaze)"/></g>` +
    runner(lane, '#3df2ff', 1.6, 0.5, 0.09, 96, 30, 'car') + runner(lane, '#ffffff', 3.4, 1, 0.006, 96, 30, 'car') +
    district(far, 61, base, '#43226f', '#ffb86b', 0.3) + mist +
    district(mid, 67, base, '#27134f', '#ff7ac8', 0.32) + signs +
    `<path d="${pylons}" stroke="#241446" stroke-width="5"/><path d="${rail}" stroke="#2c1a52" stroke-width="6"/>` +
    runner(rail, '#ffe9a8', 3, 0.95, 0.07, 74, 12, 'train').replace('stroke-dasharray="0.07 3"', 'stroke-dasharray="0.012 0.004 0.012 0.004 0.012 0.004 0.012 3"') +
    mist +
    district(near, 73, base, '#0a0618', '#7fe9ff', 0.36) + boards +
    `<rect y="${base}" width="${W}" height="${H - base}" fill="url(#street)"/>${wet}` +
    `<path d="M0 ${base}H${W}" stroke="#ff7ac0" stroke-opacity=".32" stroke-width="1.5"/>` +
    `<path class="rain" d="${rain}" fill="none" stroke="#b9c8ff" stroke-opacity=".15" stroke-width="1.2" stroke-linecap="round"/>`
  return frame(style, defs, body)
}

type Bundle = [side: 0 | 1, top: number, count: number, lead: number, diagonal: number, direction: 1 | -1, tail: number]

/** Circuit: a board seen from above. Buses of traces come in from both edges, turn at forty-five degrees and end in vias; pulses run a few of them. */
export function circuitSvg(): string {
  const bundles: Bundle[] = [
    [0, 90, 5, 150, 70, 1, 110], [0, 300, 4, 90, 50, -1, 150], [0, 470, 6, 60, 90, 1, 170], [0, 720, 4, 170, 60, 1, 90], [0, 870, 4, 110, 50, 1, 160],
    [1, 60, 4, 120, 60, 1, 140], [1, 210, 6, 80, 100, 1, 190], [1, 470, 5, 160, 70, -1, 120], [1, 640, 4, 70, 50, 1, 200], [1, 790, 6, 130, 90, 1, 150],
  ]
  const labels = ['U7', 'R14', 'C22', 'J3', 'Q5', 'U12', 'R31', 'C8', 'TP4', 'U2']
  let traces = ''
  let vias = ''
  let pulses = ''
  let silk = ''
  bundles.forEach(([side, top, count, lead, diagonal, direction, tail], bundleIndex) => {
    const flip = (x: number): number => r1(side === 0 ? x : W - x)
    for (let lane = 0; lane < count; lane += 1) {
      const y = top + lane * 14
      const turn = lead - direction * lane * 5.8
      const endX = turn + diagonal + tail - lane * 18
      const endY = y + diagonal * direction
      const d = `M${flip(-10)} ${y}H${flip(turn)}L${flip(turn + diagonal)} ${endY}H${flip(endX)}`
      traces += d
      vias += `<circle cx="${flip(endX)}" cy="${endY}" r="5.5"/>`
      if (lane === 1) {
        const pink = (bundleIndex + lane) % 2 === 0
        const seconds = 34 + ((bundleIndex * 7) % 23)
        const delay = (bundleIndex * 11 + lane * 5) % seconds
        pulses += runner(d, pink ? '#ff8cc6' : '#8ff7ec', 2.6, 1, 0.12, seconds, delay, 'pulse')
      }
    }
    const labelX = flip(lead + diagonal + tail + 16)
    silk += `<text x="${labelX}" y="${top + diagonal * direction + 4}" text-anchor="${side === 0 ? 'start' : 'end'}">${labels[bundleIndex] ?? ''}</text>`
  })

  const style = `${TWINKLE}${runnerStyle('pulse', 22, 'cubic-bezier(.4,0,.6,1)')}`
  const defs =
    `<radialGradient id="board" cx="0.5" cy="0.5" r="0.75"><stop offset="0" stop-color="#0b1f20"/><stop offset="1" stop-color="#040b0c"/></radialGradient>` +
    `<pattern id="weave" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 6L6 0" stroke="#123034" stroke-opacity=".35" stroke-width="1"/></pattern>`
  const body =
    `<rect width="${W}" height="${H}" fill="url(#board)"/><rect width="430" height="${H}" fill="url(#weave)"/><rect x="1170" width="430" height="${H}" fill="url(#weave)"/>` +
    `<path d="${traces}" fill="none" stroke="#1f6266" stroke-width="5.5" stroke-opacity=".28" stroke-linejoin="round"/>` +
    `<path d="${traces}" fill="none" stroke="#2a8f8c" stroke-width="1.8" stroke-opacity=".9" stroke-linejoin="round"/>` +
    `<g fill="#040b0c" stroke="#3fb8b0" stroke-width="2">${vias}</g>` +
    `<g font-size="11" fill="#3fb8b0" fill-opacity=".55">${silk}</g>` +
    pulses
  return frame(style, defs, body)
}

// ───────────────────────────── retro ─────────────────────────────

/** Laser Dusk: a banded sun going down behind a floor of light, the floor's lines running toward you in true perspective. */
export function laserDuskSvg(): string {
  const horizon = 700
  const vanishX = 1240
  const sunY = 612
  const sunRadius = 204
  const depth = H - horizon
  /** Where the floor starts being drawn: nearer the horizon the lines would pile into a bright wedge. */
  const farEdge = depth / 12
  let slits = ''
  for (let index = 0; index < 8; index += 1) {
    slits += `<rect x="${vanishX - sunRadius - 4}" y="${sunY - 8 + index * 27}" width="${sunRadius * 2 + 8}" height="${r1(3 + index * 2.6)}" fill="url(#dusk)"/>`
  }
  let fan = ''
  for (let index = -11; index <= 11; index += 1) {
    const bottomX = vanishX + index * 210
    fan += `M${r1(vanishX + (bottomX - vanishX) * (farEdge / depth))} ${r1(horizon + farEdge)}L${bottomX} ${H}`
  }
  // One cross line's journey, sampled: its distance from the horizon is depth / z as z falls from 12 to 1.
  const samples = 16
  let frames = ''
  for (let sample = 0; sample <= samples; sample += 1) {
    const along = sample / samples
    const opacity = sample === 0 ? 0 : sample === 1 ? 0.45 : 1
    frames += `${r1(along * 100)}%{transform:translateY(${r1(depth / (12 - along * 11))}px);opacity:${opacity}}`
  }
  const lines = 8
  const cycle = 56
  let creep = ''
  for (let index = 0; index < lines; index += 1) creep += `<path class="creep" d="M-100 ${horizon}H1700" style="animation-delay:-${r1((index * cycle) / lines)}s"/>`
  let ridge = `M-60 ${horizon}`
  for (let x = -60; x <= 700; x += 44) {
    const height = lobe(x, 250, 380) * 190 * (0.5 + 0.5 * unit(x, 81)) * (Math.round(x / 44) % 2 === 0 ? 1 : 0.62)
    ridge += `L${x} ${r1(horizon - height)}`
  }
  ridge += `L720 ${horizon}`

  const style = `${TWINKLE}.creep{fill:none;stroke:url(#floor);stroke-width:1.5;stroke-opacity:.65;opacity:0;animation:creep ${cycle}s linear infinite}@keyframes creep{${frames}}`
  const defs =
    `<linearGradient id="dusk" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${horizon}"><stop offset="0" stop-color="#0b0420"/><stop offset="0.45" stop-color="#2a0b48"/><stop offset="0.76" stop-color="#7a1763"/><stop offset="0.93" stop-color="#d6336c"/><stop offset="1" stop-color="#ff7a3d"/></linearGradient>` +
    `<linearGradient id="disc" gradientUnits="userSpaceOnUse" x1="0" y1="${sunY - sunRadius}" x2="0" y2="${sunY + sunRadius}"><stop offset="0" stop-color="#ffe46a"/><stop offset="0.5" stop-color="#ff9a3d"/><stop offset="1" stop-color="#ff2f86"/></linearGradient>` +
    `<linearGradient id="ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0733"/><stop offset="1" stop-color="#06020e"/></linearGradient>` +
    `<linearGradient id="farHaze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0733"/><stop offset="0.3" stop-color="#1a0733" stop-opacity="0.85"/><stop offset="1" stop-color="#1a0733" stop-opacity="0"/></linearGradient>` +
    `<radialGradient id="corona"><stop offset="0.4" stop-color="#ff5a8a" stop-opacity="0.42"/><stop offset="1" stop-color="#ff5a8a" stop-opacity="0"/></radialGradient>` +
    `<clipPath id="sunClip"><circle cx="${vanishX}" cy="${sunY}" r="${sunRadius}"/></clipPath>` +
    fadeStroke('floor', '#ff4fd8', 0.3)
  const body =
    `<rect width="${W}" height="${horizon}" fill="url(#dusk)"/>${starField(110, 17, '#ffd9f4', 0, 430)}${twinkles(4, 19, '#ffffff', 0, 380)}` +
    `<circle class="sun" cx="${vanishX}" cy="${sunY}" r="${sunRadius * 2.1}" fill="url(#corona)"/>` +
    `<g clip-path="url(#sunClip)"><rect x="${vanishX - sunRadius}" y="${sunY - sunRadius}" width="${sunRadius * 2}" height="${sunRadius * 2}" fill="url(#disc)"/>${slits}</g>` +
    `<path d="${ridge}Z" fill="#170733"/><path d="${ridge}" fill="none" stroke="#ff5ec4" stroke-width="1.3" stroke-opacity=".5" stroke-linejoin="round"/>` +
    `<rect y="${horizon}" width="${W}" height="${depth}" fill="url(#ground)"/>` +
    `<path d="${fan}" fill="none" stroke="url(#floor)" stroke-width="1.4" stroke-opacity=".55"/>${creep}` +
    `<rect y="${horizon}" width="${W}" height="110" fill="url(#farHaze)"/>` +
    glow(`M-100 ${horizon}H1700`, '#ffd0f0', 1.4, 0.8)
  return frame(style, defs, body)
}

/** Five flat stripes run in along the foot, round one corner and leave by the top. A light runs the two pinstripes inside them. */
function supergraphic(colours: string[], ground: string, lamp: string, pinOpacity: number): string {
  const cornerX = 1160
  const cornerY = 700
  const path = (y: number): string => {
    const radius = y - cornerY
    return `M-60 ${y}H${cornerX}A${radius} ${radius} 0 0 0 ${cornerX + radius} ${cornerY}V-60`
  }
  const first = colours[0] ?? '#f3e4c3'
  const second = colours[1] ?? '#ecb23c'
  let stripes = ''
  colours.forEach((colour, index) => {
    stripes += `<path d="${path(820 + index * 40)}" stroke="${colour}" stroke-width="40.6"/>`
  })
  const pin = `<path d="${path(784)}" stroke="${first}" stroke-width="5" stroke-opacity="${pinOpacity}"/><path d="${path(770)}" stroke="${second}" stroke-width="2.5" stroke-opacity="${pinOpacity}"/>`
  const light = runner(path(784), '#fff8e6', 5, pinOpacity, 0.09, 38, 6, 'sheen') + runner(path(770), '#ffd978', 2.5, pinOpacity, 0.05, 38, 3, 'sheen')

  const style = `${runnerStyle('sheen', 30, 'cubic-bezier(.45,0,.55,1)')}`
  const defs = `<radialGradient id="lamp" cx="0.86" cy="0.78" r="0.8"><stop offset="0" stop-color="${lamp}" stop-opacity="0.9"/><stop offset="1" stop-color="${lamp}" stop-opacity="0"/></radialGradient>`
  const body = `<rect width="${W}" height="${H}" fill="${ground}"/><rect class="warm" width="${W}" height="${H}" fill="url(#lamp)"/><g fill="none">${pin}${stripes}</g>${light}`
  return frame(style, defs, body)
}

/** Supergraphic: the stripes at full strength, cream to plum on dark brown. */
export function supergraphicSvg(): string {
  return supergraphic(['#f3e4c3', '#ecb23c', '#e3722c', '#b9382b', '#63283a'], '#1c110b', '#4a2a16', 0.8)
}

/** Supergraphic, Night: the same stripes with the lights down, so they sit behind the text instead of beside it. */
export function supergraphicNightSvg(): string {
  return supergraphic(['#8a7d63', '#84641f', '#7c3f1b', '#62211d', '#351722'], '#0e0906', '#2a180d', 0.55)
}

// ───────────────────────────── plain: zinc, hairlines, one light ─────────────────────────────

const ZINC_GROUND = '#09090b'

/** Zinc Grid: a hairline grid that fades out from the top, and thin lights that run a few of its lines. */
export function zincGridSvg(): string {
  const pitch = 56
  let grid = ''
  for (let x = 0; x <= W; x += pitch) grid += `M${x} 0V${H}`
  for (let y = 0; y <= H; y += pitch) grid += `M0 ${y}H${W}`
  const routes: [string, number, number][] = [
    [`M${pitch * 2} -20V${H + 20}`, 31, 4], [`M${pitch * 5} ${H + 20}V-20`, 43, 19], [`M${pitch * 23} -20V${H + 20}`, 37, 11],
    [`M${pitch * 26} ${H + 20}V-20`, 29, 23], [`M-20 ${pitch * 3}H${W + 20}`, 47, 8], [`M${W + 20} ${pitch * 13}H-20`, 53, 30],
  ]
  const beams = routes
    .map(([d, seconds, delay]) => runner(d, '#fafafa', 1.4, 0.95, 0.14, seconds, delay, 'beam'))
    .join('')

  const style = `${runnerStyle('beam', 26, 'cubic-bezier(.4,0,.2,1)')}`
  const defs =
    `<radialGradient id="fall" gradientUnits="userSpaceOnUse" cx="800" cy="-80" r="1050"><stop offset="0" stop-color="#fff"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.8"/><stop offset="1" stop-color="#fff" stop-opacity="0.14"/></radialGradient>` +
    `<mask id="fade" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="url(#fall)"/></mask>` +
    `<radialGradient id="spot" gradientUnits="userSpaceOnUse" cx="800" cy="-140" r="760"><stop offset="0" stop-color="#fafafa" stop-opacity="0.16"/><stop offset="1" stop-color="#fafafa" stop-opacity="0"/></radialGradient>`
  const body =
    `<rect width="${W}" height="${H}" fill="${ZINC_GROUND}"/><rect class="lift" width="${W}" height="${H}" fill="url(#spot)"/>` +
    `<g mask="url(#fade)"><path d="${grid}" fill="none" stroke="#52525b" stroke-width="1" stroke-opacity=".95"/></g>${beams}`
  return frame(style, defs, body)
}

/** Dot Matrix: an even field of dots, quieter across the middle, a few of them lighting up at a time. */
export function dotMatrixSvg(): string {
  const pitch = 28
  let rows = ''
  for (let y = pitch / 2; y < H; y += pitch) rows += `M${pitch / 2} ${y}H${W}`
  let sparks = ''
  for (let index = 0; index < 18; index += 1) {
    const seconds = r1(6 + unit(index, 63) * 10)
    const x = pitch / 2 + Math.floor(unit(index, 61) * (W / pitch)) * pitch
    const y = pitch / 2 + Math.floor(unit(index, 62) * (H / pitch)) * pitch
    sparks += `<path class="tw" d="M${x} ${y}h0" stroke="#fafafa" stroke-width="3.4" style="animation-duration:${seconds}s;animation-delay:-${r1(unit(index, 64) * seconds)}s"/>`
  }

  const style = `${TWINKLE}`
  const defs =
    fadeStroke('dots', '#71717a', 0.4) +
    `<radialGradient id="corner" gradientUnits="userSpaceOnUse" cx="1500" cy="80" r="900"><stop offset="0" stop-color="#a1a1aa" stop-opacity="0.12"/><stop offset="1" stop-color="#a1a1aa" stop-opacity="0"/></radialGradient>`
  const body =
    `<rect width="${W}" height="${H}" fill="${ZINC_GROUND}"/><rect class="lift" width="${W}" height="${H}" fill="url(#corner)"/>` +
    `<path d="${rows}" fill="none" stroke="url(#dots)" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="0 ${pitch}"/>${sparks}`
  return frame(style, defs, body)
}

/** The five colours a Horizon is lit with, strongest glow first. Everything else in the scene is zinc. */
type HorizonLight = { glow: string; deep: string; pale: string; paler: string; column: string }

/**
 * Horizon: the curve of something very large along the foot, seen from orbit. Still stars, a dawn that sits on the rim
 * and drifts, a dozen soft columns of air that pulse, one light along the rim and a satellite now and then.
 * Kept cheap on purpose: every moving part is either a transform or an opacity on a small element, which the compositor
 * runs by itself, or a dash offset on one thin path. Nothing repaints a large area, and nothing listens to the pointer.
 */
function horizon(light: HorizonLight): string {
  const centreY = 3050
  const radius = 2300
  const rimAt = (x: number): number => centreY - Math.sqrt(radius * radius - (x - 800) * (x - 800))
  const arcOf = (r: number): string => {
    const y = r1(centreY - Math.sqrt(r * r - 1000 * 1000))
    return `M-200 ${y}A${r} ${r} 0 0 1 1800 ${y}`
  }
  const arc = arcOf(radius)
  const orbit = arcOf(radius + 130)
  let columns = ''
  for (let index = 0; index < 12; index += 1) {
    const x = 130 + unit(index, 81) * 1340
    const foot = rimAt(x)
    const height = 80 + unit(index, 82) * 200 * (0.45 + 0.55 * lobe(x, 1040, 900))
    const width = 14 + unit(index, 83) * 30
    const lean = r1((Math.asin((x - 800) / radius) * 180) / Math.PI)
    const seconds = r1(7 + unit(index, 84) * 9)
    columns += `<ellipse class="col" cx="${r1(x)}" cy="${r1(foot)}" rx="${r1(width)}" ry="${r1(height)}" transform="rotate(${lean} ${r1(x)} ${r1(foot)})" style="animation-duration:${seconds}s;animation-delay:-${r1(unit(index, 85) * seconds)}s"/>`
  }

  let parallels = ''
  for (const drop of [64, 150, 262, 400]) parallels += `<path d="${arcOf(radius - drop)}" stroke-opacity="${r1(0.2 - drop / 3000)}"/>`

  const style =
            `.col{fill:url(#column);animation:col 8s ease-in-out infinite}@keyframes col{0%,100%{opacity:.08}50%{opacity:.75}}` +
    `.dawn{animation:dawn 110s ease-in-out infinite alternate}@keyframes dawn{from{transform:translateX(-170px)}to{transform:translateX(150px)}}` +
        runnerStyle('cross', 42, 'cubic-bezier(.45,0,.55,1)') + runnerStyle('craft', 62)
  const defs =
    `<radialGradient id="air" gradientUnits="userSpaceOnUse" cx="800" cy="770" r="860" gradientTransform="translate(0 540) scale(1 .3)"><stop offset="0" stop-color="${light.glow}" stop-opacity="0.36"/><stop offset="0.5" stop-color="${light.deep}" stop-opacity="0.13"/><stop offset="1" stop-color="${light.deep}" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="rim" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W}" y2="0"><stop offset="0.04" stop-color="#fafafa" stop-opacity="0"/><stop offset="0.5" stop-color="#fafafa"/><stop offset="0.96" stop-color="#fafafa" stop-opacity="0"/></linearGradient>` +
    `<linearGradient id="bulk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#13131a"/><stop offset="0.1" stop-color="#09090b"/></linearGradient>` +
    `<radialGradient id="column"><stop offset="0" stop-color="${light.paler}" stop-opacity="0.6"/><stop offset="0.35" stop-color="${light.column}" stop-opacity="0.26"/><stop offset="1" stop-color="${light.glow}" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="glowWide"><stop offset="0" stop-color="${light.pale}" stop-opacity="0.8"/><stop offset="0.4" stop-color="${light.deep}" stop-opacity="0.3"/><stop offset="1" stop-color="${light.deep}" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="glowCore"><stop offset="0" stop-color="#ffffff"/><stop offset="0.3" stop-color="${light.paler}" stop-opacity="0.7"/><stop offset="1" stop-color="${light.paler}" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="streak" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.8"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`
  const body =
    `<rect width="${W}" height="${H}" fill="${ZINC_GROUND}"/>` +
    starField(190, 71, '#d4d4d8', 0, 790) + starField(60, 77, '#ffffff', 0, 790) +
    runner(orbit, '#ffffff', 3.2, 1, 0.0035, 97, 40, 'craft') +
    `<rect width="${W}" height="${H}" fill="url(#air)"/>` +
    `<g class="dawn"><g class="flare"><ellipse cx="1040" cy="768" rx="680" ry="300" fill="url(#glowWide)"/><ellipse cx="1040" cy="766" rx="250" ry="80" fill="url(#glowCore)"/><rect x="500" y="765" width="1080" height="2" fill="url(#streak)"/></g></g>` +
    columns +
    `<circle cx="800" cy="${centreY}" r="${radius}" fill="url(#bulk)"/>` +
    `<g fill="none" stroke="url(#rim)" stroke-width="1">${parallels}</g>` +
    `<g fill="none" stroke="url(#rim)"><path d="${arc}" stroke-width="22" stroke-opacity=".06"/><path d="${arc}" stroke-width="7" stroke-opacity=".2"/><path d="${arc}" stroke-width="1.6" stroke-opacity=".95"/></g>` +
    runner(arc, '#ffffff', 2, 1, 0.08, 34, 9, 'cross')
  return frame(style, defs, body)
}

export function horizonSvg(): string {
  return horizon({ glow: '#818cf8', deep: '#6366f1', pale: '#c7d2fe', paler: '#e0e7ff', column: '#a5b4fc' })
}

export function horizonEmeraldSvg(): string {
  return horizon({ glow: '#34d399', deep: '#10b981', pale: '#a7f3d0', paler: '#d1fae5', column: '#6ee7b7' })
}

export function horizonCyanSvg(): string {
  return horizon({ glow: '#22d3ee', deep: '#06b6d4', pale: '#a5f3fc', paler: '#cffafe', column: '#67e8f9' })
}

export function horizonVioletSvg(): string {
  return horizon({ glow: '#c084fc', deep: '#a855f7', pale: '#e9d5ff', paler: '#f3e8ff', column: '#d8b4fe' })
}

export function horizonRoseSvg(): string {
  return horizon({ glow: '#fb7185', deep: '#f43f5e', pale: '#fecdd3', paler: '#ffe4e6', column: '#fda4af' })
}

export function horizonAmberSvg(): string {
  return horizon({ glow: '#fbbf24', deep: '#f59e0b', pale: '#fde68a', paler: '#fef3c7', column: '#fcd34d' })
}

export function horizonMonoSvg(): string {
  return horizon({ glow: '#a1a1aa', deep: '#71717a', pale: '#e4e4e7', paler: '#f4f4f5', column: '#d4d4d8' })
}

/** A four-point star as one closed path about a point. */
function fourPoint(x: number, y: number, radius: number): string {
  const waist = r1(radius * 0.16)
  return `M${x} ${r1(y - radius)}Q${r1(x + waist)} ${r1(y - waist)} ${r1(x + radius)} ${y}Q${r1(x + waist)} ${r1(y + waist)} ${x} ${r1(y + radius)}Q${r1(x - waist)} ${r1(y + waist)} ${r1(x - radius)} ${y}Q${r1(x - waist)} ${r1(y - waist)} ${x} ${r1(y - radius)}Z`
}

// ───────────────────────────── christmas ─────────────────────────────

/** The height of a rolling snow hill at x: two sines, so it never reads as a single wave. */
function hillAt(x: number, base: number, rise: number, length: number, phase: number): number {
  return base + rise * Math.sin(x / length + phase) + rise * 0.35 * Math.sin(x / (length * 0.41) + phase * 2.3)
}

function hill(base: number, rise: number, length: number, phase: number): string {
  let line = ''
  for (let x = -40; x <= W + 40; x += 20) line += `L${x} ${r1(hillAt(x, base, rise, length, phase))}`
  return `M-40 ${H + 40}${line}L${W + 40} ${H + 40}Z`
}

/** A pine as stacked tiers, widest at the foot, each with a sagging hem; snow lies on the upper part of each tier. */
function pine(x: number, foot: number, height: number, fill: string, snow: string, snowOpacity: number): string {
  const tiers = 4
  const width = height * 0.52
  let boughs = ''
  let caps = ''
  for (let tier = tiers - 1; tier >= 0; tier -= 1) {
    const top = foot - height + tier * height * 0.19
    const bottom = top + height * 0.4
    const half = (width / 2) * (0.4 + (0.6 * (tier + 1)) / tiers)
    boughs += `M${x} ${r1(top)}L${r1(x + half)} ${r1(bottom)}Q${x} ${r1(bottom + half * 0.22)} ${r1(x - half)} ${r1(bottom)}Z`
    const capBottom = top + (bottom - top) * 0.36
    const capHalf = half * 0.36
    caps += `M${x} ${r1(top)}L${r1(x + capHalf)} ${r1(capBottom)}Q${r1(x + capHalf * 0.3)} ${r1(capBottom - capHalf * 0.3)} ${x} ${r1(capBottom + capHalf * 0.12)}Q${r1(x - capHalf * 0.4)} ${r1(capBottom - capHalf * 0.25)} ${r1(x - capHalf)} ${r1(capBottom)}Z`
  }
  const trunk = `<rect x="${r1(x - height * 0.025)}" y="${r1(foot - height * 0.08)}" width="${r1(height * 0.05)}" height="${r1(height * 0.1)}" fill="#0a1512"/>`
  return `${trunk}<path d="${boughs}" fill="${fill}"/><path d="${caps}" fill="${snow}" fill-opacity="${snowOpacity}"/>`
}

const BULBS = ['#ff5a5f', '#ffcf5c', '#4fdc8c', '#fff1cf']

/**
 * Christmas Eve: a still, snowed-in night. Blue snow hills along the foot, pines standing at both sides with one
 * tall tree lit on the right, a cabin with a warm window on the left, a string of coloured lights hung in swags
 * along the top, one bright star, and snow coming down. The middle of the frame holds only sky and thin snow.
 * What moves: each flake falls on its own clock (a transform on a dot), and bulbs, windows and stars breathe
 * (opacity). Nothing large is repainted.
 */
export function christmasSvg(): string {
  // The string of lights: five swags along the top edge, a bulb every so often along each.
  const posts = [-30, 300, 640, 960, 1300, 1630]
  let wire = ''
  let bulbs = ''
  let count = 0
  for (let swag = 0; swag < posts.length - 1; swag += 1) {
    const from = posts[swag] ?? 0
    const to = posts[swag + 1] ?? W
    const mid = (from + to) / 2
    const hang = 26
    const sag = 58 + (swag % 2) * 14
    wire += `M${from} ${hang}Q${mid} ${hang + sag * 2} ${to} ${hang}`
    for (let step = 1; step <= 6; step += 1) {
      const t = step / 7
      const x = r1((1 - t) * (1 - t) * from + 2 * t * (1 - t) * mid + t * t * to)
      const y = r1((1 - t) * (1 - t) * hang + 2 * t * (1 - t) * (hang + sag * 2) + t * t * hang)
      const colour = count % BULBS.length
      const seconds = r1(3.5 + unit(count, 701) * 4)
      bulbs +=
        `<g class="bulb" style="animation-duration:${seconds}s;animation-delay:-${r1(unit(count, 702) * seconds)}s">` +
        `<circle cx="${x}" cy="${r1(y + 12)}" r="26" fill="url(#bulb${colour})"/>` +
        `<rect x="${r1(x - 2.5)}" y="${y}" width="5" height="5" fill="#16202c"/>` +
        `<ellipse cx="${x}" cy="${r1(y + 12)}" rx="5" ry="7.5" fill="${BULBS[colour]}"/></g>`
      count += 1
    }
  }

  // Far trees on the back hill, small and dark, thinner across the middle.
  let far = ''
  for (let index = 0; index < 26; index += 1) {
    const x = r1(20 + unit(index, 711) * 1560)
    const middle = lobe(x, 800, 460)
    if (unit(index, 712) < middle * 0.7) continue
    const height = 46 + unit(index, 713) * 60
    far += pine(x, hillAt(x, 742, 22, 210, 0.6) + 6, height, '#0b1a24', '#8fa9c7', 0.25)
  }

  // The stands at each side, back to front.
  const midFoot = (x: number): number => hillAt(x, 812, 26, 260, 2.1) + 8
  const frontFoot = (x: number): number => hillAt(x, 900, 22, 330, 4.2) + 10
  const leftStand =
    pine(338, midFoot(338), 150, '#0d2a26', '#c9d9ec', 0.5) +
    pine(60, midFoot(60), 250, '#0c2622', '#c9d9ec', 0.55)
  const rightStand =
    pine(1210, midFoot(1210), 170, '#0d2a26', '#c9d9ec', 0.5) +
    pine(1545, midFoot(1545), 270, '#0c2622', '#c9d9ec', 0.55)
  const leftFront = pine(170, frontFoot(170), 330, '#0a211d', '#dbe7f5', 0.7)

  // The lit tree: taller than the rest, with its own small lights and a star at the top.
  const litX = 1392
  const litFoot = frontFoot(litX)
  const litHeight = 470
  let litLights = ''
  for (let index = 0; index < 16; index += 1) {
    const down = 0.2 + unit(index, 721) * 0.72
    const y = litFoot - litHeight + down * litHeight
    const reach = litHeight * 0.26 * down * 0.86
    const x = litX + (unit(index, 722) * 2 - 1) * reach
    const colour = index % BULBS.length
    const seconds = r1(2.8 + unit(index, 723) * 3.6)
    litLights +=
      `<g class="bulb" style="animation-duration:${seconds}s;animation-delay:-${r1(unit(index, 724) * seconds)}s">` +
      `<circle cx="${r1(x)}" cy="${r1(y)}" r="13" fill="url(#bulb${colour})"/><circle cx="${r1(x)}" cy="${r1(y)}" r="3.2" fill="${BULBS[colour]}"/></g>`
  }
  const topY = r1(litFoot - litHeight - 6)
  const litTree =
    pine(litX, litFoot, litHeight, '#0a211d', '#dbe7f5', 0.62) +
    litLights +
    `<circle class="win" cx="${litX}" cy="${topY}" r="54" fill="url(#gold)"/><path d="${fourPoint(litX, topY, 26)}" fill="#ffe7a3"/>`

  // The cabin, tucked behind the left stand on the middle hill.
  const cabinX = 428
  const cabinY = r1(midFoot(cabinX + 40) - 2)
  const cabin =
    `<g transform="translate(${cabinX} ${cabinY})">` +
    `<circle class="win" cx="40" cy="-20" r="70" fill="url(#gold)"/>` +
    `<rect x="56" y="-74" width="10" height="26" fill="#0a121c"/><rect x="54" y="-78" width="14" height="5" fill="#c9d9ec"/>` +
    `<rect x="4" y="-42" width="72" height="44" fill="#0a121c"/>` +
    `<path d="M-8 -40L40 -72L88 -40Z" fill="#0a121c"/><path d="M-10 -38L40 -73L90 -38L84 -36L40 -66L-4 -36Z" fill="#c9d9ec"/>` +
    `<rect class="win" x="16" y="-28" width="15" height="15" fill="#ffc86b"/><rect class="win" x="46" y="-28" width="15" height="15" fill="#ffc86b" style="animation-delay:-3s"/>` +
    `<path d="M23.5 -28v15M16 -20.5h15M53.5 -28v15M46 -20.5h15" stroke="#0a121c" stroke-width="1.6"/></g>`

  // Snow coming down: near flakes are larger, brighter and faster; flakes over the reading column are fainter.
  let snow = ''
  for (let index = 0; index < 54; index += 1) {
    const x = r1(unit(index, 731) * (W + 120) - 60)
    const near = unit(index, 732)
    const radius = r1(1.2 + near * 2.6)
    const seconds = r1(30 - near * 15 + unit(index, 733) * 5)
    const drift = Math.round((unit(index, 734) * 2 - 1) * 90)
    const quiet = 1 - 0.55 * lobe(x, 800, 430)
    snow += `<circle class="fl" cx="${x}" cy="0" r="${radius}" fill-opacity="${r1((0.35 + near * 0.55) * quiet)}" style="--dx:${drift}px;animation-duration:${seconds}s;animation-delay:-${r1(unit(index, 735) * seconds)}s"/>`
  }

  const style =
    TWINKLE +
    `.bulb{animation:bulb 5s ease-in-out infinite}@keyframes bulb{0%,100%{opacity:.38}50%{opacity:1}}` +
    `.win{animation:win 7s ease-in-out infinite alternate}@keyframes win{from{opacity:.62}to{opacity:1}}` +
    `.fl{fill:#fff;animation:fl 20s linear infinite}@keyframes fl{from{transform:translate(0,-20px)}to{transform:translate(var(--dx),1030px)}}`
  const defs =
    `<linearGradient id="eve" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#040913"/><stop offset="0.5" stop-color="#0a1a2e"/><stop offset="0.82" stop-color="#173654"/><stop offset="1" stop-color="#1d4266"/></linearGradient>` +
    `<radialGradient id="gold"><stop offset="0" stop-color="#ffd98a" stop-opacity="0.55"/><stop offset="0.4" stop-color="#ffb24d" stop-opacity="0.16"/><stop offset="1" stop-color="#ffb24d" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="north"><stop offset="0" stop-color="#eaf3ff" stop-opacity="0.6"/><stop offset="0.35" stop-color="#9cc4ff" stop-opacity="0.14"/><stop offset="1" stop-color="#9cc4ff" stop-opacity="0"/></radialGradient>` +
    BULBS.map((colour, index) => `<radialGradient id="bulb${index}"><stop offset="0" stop-color="${colour}" stop-opacity="0.5"/><stop offset="0.45" stop-color="${colour}" stop-opacity="0.13"/><stop offset="1" stop-color="${colour}" stop-opacity="0"/></radialGradient>`).join('') +
    `<linearGradient id="snowBack" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c3550"/><stop offset="1" stop-color="#12263b"/></linearGradient>` +
    `<linearGradient id="snowMid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b4a6b"/><stop offset="1" stop-color="#172d45"/></linearGradient>` +
    `<linearGradient id="snowFront" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#46698f"/><stop offset="1" stop-color="#1d3854"/></linearGradient>`
  const crest = (d: string, opacity: number): string => `<path d="${d}" fill="none" stroke="#cfe0f4" stroke-opacity="${opacity}" stroke-width="2"/>`
  const back = hill(742, 22, 210, 0.6)
  const mid = hill(812, 26, 260, 2.1)
  const front = hill(900, 22, 330, 4.2)
  const body =
    `<rect width="${W}" height="${H}" fill="url(#eve)"/>` +
    starField(130, 741, '#ffffff', 90, 700) +
    twinkles(14, 745, '#eaf3ff', 100, 620) +
    `<circle class="win" cx="250" cy="250" r="120" fill="url(#north)"/><path d="M250 170V330M170 250H330" stroke="#dcebff" stroke-opacity=".35" stroke-width="1.2"/><path d="${fourPoint(250, 250, 32)}" fill="#f2f8ff"/>` +
    `<path d="${back}" fill="url(#snowBack)"/>${crest(back, 0.18)}` +
    far +
    `<path d="${mid}" fill="url(#snowMid)"/>${crest(mid, 0.28)}` +
    cabin +
    leftStand +
    rightStand +
    `<path d="${front}" fill="url(#snowFront)"/>${crest(front, 0.42)}` +
    leftFront +
    litTree +
    `<path d="${wire}" fill="none" stroke="#16202c" stroke-width="2.4"/>` +
    bulbs +
    snow
  return frame(style, defs, body)
}

// ───────────────────────────── snow day ─────────────────────────────

const LOOP = 60 // seconds for all five runs
const CROSS = 15 // share of the loop one crossing takes, in percent: nine seconds
const RUN_FROM = -130
const RUN_TO = 1730
const SLOPE_TOP = 690
const SLOPE_FALL = 0.087

function slopeAt(x: number): number {
  return SLOPE_TOP + (x - RUN_FROM) * SLOPE_FALL
}

/** Where in the loop, in percent, a rider crossing at a steady pace is over x. */
function whenOver(x: number): number {
  return r1(((x - RUN_FROM) / (RUN_TO - RUN_FROM)) * CROSS * 10) / 10
}

/** Keyframes that lift a rider off the snow and set it down again: each air is [start %, length %, height]. */
function airs(name: string, jumps: readonly (readonly [number, number, number])[]): string {
  let frames = `0%{transform:translateY(0)}`
  for (const [start, length, height] of jumps) {
    frames +=
      `${start}%{transform:translateY(0);animation-timing-function:cubic-bezier(.15,.55,.4,1)}` +
      `${r1(start + length / 2)}%{transform:translateY(-${height}px);animation-timing-function:cubic-bezier(.6,0,.85,.45)}` +
      `${r1(start + length)}%{transform:translateY(0)}`
  }
  return `@keyframes ${name}{${frames}100%{transform:translateY(0)}}`
}

/** Keyframes for what the rider's body does: each step is [percent, transform]. The first holds from 0, the last to 100. */
function moves(name: string, steps: readonly (readonly [number, string])[], easing = 'linear'): string {
  const first = steps[0]
  const last = steps[steps.length - 1]
  if (first === undefined || last === undefined) return ''
  let frames = `0%{transform:${first[1]}}`
  for (const [percent, transform] of steps) frames += `${percent}%{transform:${transform};animation-timing-function:${easing}}`
  return `@keyframes ${name}{${frames}100%{transform:${last[1]}}}`
}

/**
 * The mascot in its true proportions, the 12 by 8 grid the app itself draws: body 8 wide, arms across rows 2 and 3,
 * square eyes at columns 3 and 8, legs at columns 2, 4, 7 and 9, one colour throughout. 80 wide, about the point
 * `lift` below its feet; `hat` adds the bobble hat in that colour.
 */
function trueClawd(lift = 0, hat = ''): string {
  const u = 20 / 3
  const box = (x: number, y: number, w: number, h: number): string =>
    `M${r1(x * u)} ${r1(y * u - lift)}H${r1((x + w) * u)}V${r1((y + h) * u - lift)}H${r1(x * u)}Z`
  const body = box(-4, -8, 8, 6) + box(-6, -6, 2, 2) + box(4, -6, 2, 2) + box(-4, -2, 1, 2) + box(-2, -2, 1, 2) + box(1, -2, 1, 2) + box(3, -2, 1, 2)
  const worn =
    hat === '' ? '' : `<path d="${box(-4, -9, 8, 1) + box(-0.5, -11, 1, 1)}" fill="#faf9f5"/><path d="${box(-3, -10, 6, 1)}" fill="${hat}"/>`
  return `<path d="${body}" fill="#DD775B"/><path d="${box(-3, -7, 1, 1) + box(2, -7, 1, 1)}" fill="#141413"/>${worn}`
}

/** The little orange one on a snowboard, about the point where the board meets the snow, in a bobble hat. */
const RIDER = `<path d="M-54 -10Q-47 -1 -38 -1H38Q47 -1 54 -10L51 -13Q45 -7 38 -7H-38Q-45 -7 -51 -13Z" fill="#6a9bcc"/>` + trueClawd(6, '#c46686')

/**
 * Snow Day: a warm-dark night on the hill. Flat mountains, a pale moon, a long slope falling gently to the right,
 * and the little orange one riding it on a snowboard. Five runs make the loop, a minute in all, each different:
 * a carve, a backflip, a flat spin, a frontflip and a hop, and a double flip ridden backwards. Each crossing takes
 * nine seconds with three of rest after it, so most of the time the hill is empty but for the snow.
 * What moves is a handful of small groups, by transform alone: one rider at a time, and the flakes.
 */
export function snowDaySvg(): string {
  const lipA = 524
  const lipB = 1054
  const a = whenOver(lipA)
  const b = whenOver(lipB)

  const runs: { air: string; body: string }[] = [
    {
      air: airs('air0', [[b, 1.6, 46]]),
      body: moves(
        'body0',
        [[0, 'rotate(-6deg)'], [2.4, 'rotate(7deg)'], [4.8, 'rotate(-7deg)'], [7.2, 'rotate(7deg)'], [b, 'rotate(0deg)'], [r1(b + 1.6), 'rotate(0deg)'], [13.2, 'rotate(-7deg)'], [15, 'rotate(6deg)']],
        'ease-in-out',
      ),
    },
    {
      air: airs('air1', [[a, 3.2, 175]]),
      body: moves('body1', [[a, 'rotate(0deg)'], [r1(a + 3.2), 'rotate(-360deg)']]),
    },
    {
      air: airs('air2', [[b, 3.2, 150]]),
      body: moves('body2', [
        [b, 'rotate(0deg) scaleX(1)'],
        [r1(b + 0.8), 'rotate(-14deg) scaleX(0)'],
        [r1(b + 1.6), 'rotate(-18deg) scaleX(-1)'],
        [r1(b + 2.4), 'rotate(-14deg) scaleX(0)'],
        [r1(b + 3.2), 'rotate(0deg) scaleX(1)'],
      ]),
    },
    {
      air: airs('air3', [[a, 3, 150], [b, 1.8, 62]]),
      body: moves('body3', [[a, 'rotate(0deg)'], [r1(a + 3), 'rotate(360deg)'], [b, 'rotate(360deg)'], [r1(b + 0.9), 'rotate(381deg)'], [r1(b + 1.8), 'rotate(360deg)']]),
    },
    {
      air: airs('air4', [[b, 4.2, 235]]),
      body: moves('body4', [[b, 'scaleX(-1) rotate(0deg)'], [r1(b + 4.2), 'scaleX(-1) rotate(720deg)']]),
    },
  ]

  let riders = ''
  let runStyle = ''
  runs.forEach((run, index) => {
    const delay = index * (LOOP / runs.length) - LOOP
    riders +=
      `<g class="cross" style="animation-delay:${delay}s"><g class="lift" style="animation-name:air${index};animation-delay:${delay}s">` +
      `<g class="trick" style="animation-name:body${index};animation-delay:${delay}s"><g transform="rotate(5)">${RIDER}</g></g></g></g>`
    runStyle += run.air + run.body
  })

  // The slope: one straight fall, with two small kickers built into it for the jumps.
  const kicker = (lip: number): string =>
    `L${lip - 96} ${r1(slopeAt(lip - 96))}Q${lip - 30} ${r1(slopeAt(lip - 30) - 2)} ${lip} ${r1(slopeAt(lip) - 22)}Q${lip + 6} ${r1(slopeAt(lip) - 4)} ${lip + 22} ${r1(slopeAt(lip + 22))}`
  const slopeLine = `M-40 ${r1(slopeAt(-40))}${kicker(lipA)}${kicker(lipB)}L${W + 40} ${r1(slopeAt(W + 40))}`
  const slope = `${slopeLine}L${W + 40} ${H + 40}L-40 ${H + 40}Z`

  let back = ''
  for (let index = 0; index < 18; index += 1) {
    const x = r1(30 + unit(index, 811) * 1540)
    if (unit(index, 812) < lobe(x, 800, 420) * 0.75) continue
    back += pine(x, hillAt(x, 668, 16, 240, 1.3) + 5, 44 + unit(index, 813) * 50, '#262d22', '#e8e4d8', 0.22)
  }

  let snow = ''
  for (let index = 0; index < 44; index += 1) {
    const x = r1(unit(index, 831) * (W + 120) - 60)
    const near = unit(index, 832)
    const seconds = r1(32 - near * 15 + unit(index, 833) * 5)
    const quiet = 1 - 0.55 * lobe(x, 800, 430)
    snow += `<circle class="fl" cx="${x}" cy="0" r="${r1(1.2 + near * 2.4)}" fill-opacity="${r1((0.3 + near * 0.5) * quiet)}" style="--dx:${Math.round((unit(index, 834) * 2 - 1) * 90)}px;animation-duration:${seconds}s;animation-delay:-${r1(unit(index, 835) * seconds)}s"/>`
  }

  const style =
    `.cross{transform:translate(${RUN_FROM}px,${SLOPE_TOP}px);animation:cross ${LOOP}s linear infinite}` +
    `@keyframes cross{0%{transform:translate(${RUN_FROM}px,${SLOPE_TOP}px)}${CROSS}%,100%{transform:translate(${RUN_TO}px,${r1(slopeAt(RUN_TO))}px)}}` +
    `.lift{animation:air0 ${LOOP}s linear infinite}` +
    `.trick{transform-box:fill-box;transform-origin:50% 55%;animation:body0 ${LOOP}s linear infinite}` +
    runStyle +
    `.fl{fill:#faf9f5;animation:fl 20s linear infinite}@keyframes fl{from{transform:translate(0,-20px)}to{transform:translate(var(--dx),1030px)}}`
  const defs =
    `<linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#131211"/><stop offset="0.6" stop-color="#1f1d1a"/><stop offset="1" stop-color="#2d2925"/></linearGradient>` +
    `<radialGradient id="halo"><stop offset="0" stop-color="#d4a27f" stop-opacity="0.3"/><stop offset="0.5" stop-color="#d4a27f" stop-opacity="0.07"/><stop offset="1" stop-color="#d4a27f" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="run" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d887c"/><stop offset="1" stop-color="#4a4640"/></linearGradient>`
  const farRange = `M-40 ${H}L-40 610L150 450L290 560L470 400L690 620L860 540L1040 640L1250 430L1420 580L1540 500L${W + 40} 590L${W + 40} ${H}Z`
  const farCaps = `M150 450L206 494L160 486L128 508L96 494ZM470 400L538 466L486 452L452 484L412 452ZM1250 430L1306 478L1262 466L1228 496L1186 478ZM1540 500L1580 530L1546 524L1520 540L1498 530Z`
  const midHill = hill(668, 16, 240, 1.3)
  const body =
    `<rect width="${W}" height="${H}" fill="url(#dusk)"/>` +
    starField(70, 841, '#faf9f5', 0, 430) +
    `<circle cx="1180" cy="200" r="230" fill="url(#halo)"/><circle cx="1180" cy="200" r="58" fill="#f0eee6" fill-opacity=".92"/>` +
    `<path d="${farRange}" fill="#262422" stroke="#262422" stroke-width="10" stroke-linejoin="round"/><path d="${farCaps}" fill="#e8e4d8" fill-opacity=".38"/>` +
    `<path d="${midHill}" fill="#4a4640"/><path d="${midHill}" fill="none" stroke="#faf9f5" stroke-opacity=".22" stroke-width="2"/>` +
    back +
    `<path d="${slope}" fill="url(#run)"/><path d="${slopeLine}" fill="none" stroke="#faf9f5" stroke-opacity=".5" stroke-width="2.5" stroke-linejoin="round"/>` +
    riders +
    pine(96, 1010, 330, '#1c2419', '#e8e4d8', 0.6) +
    pine(236, 1030, 220, '#222b1e', '#e8e4d8', 0.55) +
    pine(1500, 1040, 300, '#1c2419', '#e8e4d8', 0.6) +
    pine(1380, 1050, 190, '#222b1e', '#e8e4d8', 0.55) +
    snow
  return frame(style, defs, body)
}

// ───────────────────────────── more of the little orange one ─────────────────────────────

/** The little orange one alone, drawn about the point under its feet. */
const CLAWD = trueClawd()

/** One crossing of the frame: where it starts and ends (both out of sight), what it is, and how it bobs and turns. */
interface Pass {
  from: readonly [number, number]
  to: readonly [number, number]
  art: string
  lift?: (name: string) => string
  trick?: (name: string) => string
}

/** Steps that swing between two poses `beats` times over the crossing, for a bob or a sway. */
function swing(share: number, beats: number, one: string, other: string): [number, string][] {
  const steps: [number, string][] = []
  for (let beat = 0; beat <= beats; beat += 1) steps.push([r1((share * beat) / beats), beat % 2 === 0 ? one : other])
  return steps
}

/**
 * Passes one after another, evenly spaced through the loop; each is on screen for `share` percent of it.
 * Three nested groups each carry one transform animation: across, up and down, and the turn of the body.
 */
function passes(list: readonly Pass[], loop: number, share: number): { style: string; body: string } {
  let style =
    `.px,.pl{animation:${loop}s linear infinite}.pt{transform-box:fill-box;transform-origin:50% 50%;animation:${loop}s linear infinite}` +
    `@keyframes still{from,to{transform:none}}`
  let body = ''
  list.forEach((pass, index) => {
    const delay = r1((index * loop) / list.length - loop)
    style += `@keyframes x${index}{0%{transform:translate(${pass.from[0]}px,${pass.from[1]}px)}${share}%,100%{transform:translate(${pass.to[0]}px,${pass.to[1]}px)}}`
    if (pass.lift) style += pass.lift(`l${index}`)
    if (pass.trick) style += pass.trick(`t${index}`)
    body +=
      `<g class="px" style="transform:translate(${pass.from[0]}px,${pass.from[1]}px);animation-name:x${index};animation-delay:${delay}s">` +
      `<g class="pl" style="animation-name:${pass.lift ? `l${index}` : 'still'};animation-delay:${delay}s">` +
      `<g class="pt" style="animation-name:${pass.trick ? `t${index}` : 'still'};animation-delay:${delay}s">${pass.art}</g></g></g>`
  })
  return { style, body }
}

const bob = (share: number, beats: number, height: number) => (name: string): string =>
  moves(name, swing(share, beats, 'translateY(0px)', `translateY(-${height}px)`), 'ease-in-out')
const sway = (share: number, beats: number, one: number, other: number) => (name: string): string =>
  moves(name, swing(share, beats, `rotate(${one}deg)`, `rotate(${other}deg)`), 'ease-in-out')

/**
 * Orbit: the little orange one out in space, in a bubble helmet. Five passes in a loop of seventy-five seconds:
 * a slow tumble, a ride on a rocket, a sit on an asteroid, a climb by jetpack, and a drift holding a star.
 * A planet's limb fills the lower left corner and a ringed moon hangs upper right; both stand still.
 */
export function orbitSvg(): string {
  const share = 16
  const helmet =
    `<rect x="-47" y="-64" width="94" height="58" rx="27" fill="#faf9f5" fill-opacity=".09" stroke="#faf9f5" stroke-opacity=".75" stroke-width="2.5"/>` +
    `<path d="M-33 -52Q-24 -59 -10 -59" fill="none" stroke="#faf9f5" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>`
  const suited = CLAWD + helmet
  const flame = (x: number, y: number, turn: number): string => `<path class="fk" transform="translate(${x} ${y}) rotate(${turn})" d="M-7 0L0 26L7 0Z" fill="#d4a27f"/>`
  const rocket =
    `<g transform="scale(-1 1) rotate(-6)">${flame(-62, 0, 90)}` +
    `<path d="M-52 -18L-78 -38L-34 -20ZM-52 18L-78 38L-34 20Z" fill="#c46686"/>` +
    `<path d="M-62 0Q-62 -18 -30 -20H30Q62 -14 80 0Q62 14 30 20H-30Q-62 18 -62 0Z" fill="#e3dacc"/>` +
    `<circle cx="34" cy="0" r="8" fill="#6a9bcc"/><g transform="translate(-8 -18)">${suited}</g></g>`
  const asteroid =
    `<path d="M-74 12L-58 -10L-22 -18L18 -14L58 -20L80 4L66 34L24 46L-30 42L-64 34Z" fill="#5e5a52"/>` +
    `<circle cx="-34" cy="16" r="9" fill="#4a4640"/><circle cx="36" cy="22" r="6" fill="#4a4640"/><circle cx="8" cy="6" r="4" fill="#4a4640"/>` +
    `<g transform="translate(0 -14)">${suited}</g>`
  const jetpack = `<g transform="rotate(14)">${flame(-22, -2, 0)}${flame(22, -2, 0)}<rect x="-36" y="-12" width="28" height="12" rx="3" fill="#8d887c"/><rect x="8" y="-12" width="28" height="12" rx="3" fill="#8d887c"/>${suited}</g>`
  const holder = `${suited}<path d="${fourPoint(64, -46, 24)}" fill="#ffd98a"/><circle class="fk" cx="64" cy="-46" r="34" fill="url(#halo)"/>`

  const acts = passes(
    [
      { from: [-170, 640], to: [1770, 380], art: suited, trick: name => moves(name, [[0, 'rotate(0deg)'], [share, 'rotate(360deg)']]) },
      { from: [1790, 280], to: [-220, 520], art: rocket, lift: bob(share, 6, 14) },
      { from: [-220, 860], to: [1790, 720], art: asteroid, trick: sway(share, 4, -9, 9) },
      { from: [-170, 800], to: [1770, 150], art: jetpack, lift: bob(share, 6, 34), trick: sway(share, 6, -5, 9) },
      { from: [1770, 150], to: [-170, 330], art: holder, trick: name => moves(name, [[0, 'rotate(0deg)'], [share, 'rotate(-360deg)']]) },
    ],
    75,
    share,
  )
  const style = `${TWINKLE}${acts.style}.fk{animation:fk 1.1s ease-in-out infinite alternate}@keyframes fk{from{opacity:.45}to{opacity:1}}`
  const defs =
    `<linearGradient id="void" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d0c0b"/><stop offset="1" stop-color="#1c1917"/></linearGradient>` +
    `<linearGradient id="world" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b06045"/><stop offset="0.55" stop-color="#6b3c2d"/><stop offset="1" stop-color="#2a1c17"/></linearGradient>` +
    `<radialGradient id="halo"><stop offset="0" stop-color="#ffd98a" stop-opacity="0.45"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>`
  const body =
    `<rect width="${W}" height="${H}" fill="url(#void)"/>` +
    starField(190, 851, '#faf9f5', 0, H) +
    twinkles(16, 855, '#faf9f5', 40, 900) +
    `<circle cx="150" cy="1190" r="560" fill="none" stroke="#d4a27f" stroke-opacity=".12" stroke-width="26"/><circle cx="150" cy="1190" r="540" fill="url(#world)"/>` +
    `<path d="M-330 930Q150 800 640 960M-300 1010Q150 890 690 1050" fill="none" stroke="#e3dacc" stroke-opacity=".1" stroke-width="22"/>` +
    `<g transform="translate(1330 200) rotate(-18)"><circle r="46" fill="#d4a27f" fill-opacity=".9"/><ellipse rx="92" ry="17" fill="none" stroke="#faf9f5" stroke-opacity=".55" stroke-width="5"/><path d="M-46 0A46 46 0 0 1 46 0Z" fill="#d4a27f" fill-opacity=".9"/></g>` +
    acts.body
  return frame(style, defs, body)
}

/**
 * Deep Dive: under the sea at night. Four passes in a loop of sixty-four seconds: a swim in mask and snorkel,
 * a small submarine, a swim with a school of fish, and a ride up the right side under a jellyfish.
 * Kelp stands at both sides and bubbles rise; the middle holds only water.
 */
export function deepDiveSvg(): string {
  const share = 20
  const mask =
    `<rect x="-25" y="-53" width="50" height="20" rx="8" fill="#6a9bcc" fill-opacity=".3" stroke="#faf9f5" stroke-width="2.5"/>` +
    `<path d="M-27 -43h-11M27 -43h9v-30" fill="none" stroke="#d4a27f" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`
  const swimmer = `<g transform="rotate(14)">${CLAWD}${mask}</g><circle cx="-58" cy="-52" r="5" fill="none" stroke="#faf9f5" stroke-opacity=".6" stroke-width="1.5"/><circle cx="-76" cy="-70" r="3.5" fill="none" stroke="#faf9f5" stroke-opacity=".5" stroke-width="1.5"/>`
  const submarine =
    `<g transform="scale(-1 1)"><path d="M-104 -34v-22M-116 -45h24" stroke="#8d887c" stroke-width="6" stroke-linecap="round"/>` +
    `<rect x="-14" y="-104" width="44" height="34" rx="8" fill="#b8895f"/><path d="M14 -104v-22h16" fill="none" stroke="#b8895f" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<rect x="-96" y="-82" width="196" height="82" rx="41" fill="#d4a27f"/><path d="M-70 -14H74" stroke="#b8895f" stroke-width="5" stroke-linecap="round"/>` +
    `<circle cx="30" cy="-44" r="27" fill="#0f2433"/><g transform="translate(30 -30) scale(.46)">${CLAWD}</g><circle cx="30" cy="-44" r="27" fill="none" stroke="#faf9f5" stroke-width="4"/>` +
    `<circle cx="-40" cy="-46" r="10" fill="#0f2433" stroke="#faf9f5" stroke-width="3"/></g>`
  const fish = (x: number, y: number, colour: string, size: number): string =>
    `<path transform="translate(${x} ${y}) scale(${size})" d="M-8 -7L2 0L-8 7ZM0 0Q12 -10 26 0Q12 10 0 0Z" fill="${colour}"/>`
  const school =
    `<g transform="rotate(10)">${CLAWD}${mask}</g>` +
    fish(-110, -86, '#d4a27f', 1) + fish(-150, -40, '#6a9bcc', 0.9) + fish(-96, 6, '#e3dacc', 0.8) + fish(-176, -96, '#6a9bcc', 0.7) +
    fish(84, -98, '#d4a27f', 0.8) + fish(96, 4, '#6a9bcc', 1) + fish(-200, -6, '#d4a27f', 0.75) + fish(130, -52, '#e3dacc', 0.7)
  const jelly =
    `<path d="M-40 -128v54M-14 -128v70M14 -128v70M40 -128v54" fill="none" stroke="#c46686" stroke-opacity=".7" stroke-width="4" stroke-linecap="round"/>` +
    `<path d="M-62 -124Q-62 -196 0 -196Q62 -196 62 -124Q46 -112 31 -124Q16 -112 0 -124Q-16 -112 -31 -124Q-46 -112 -62 -124Z" fill="#c46686" fill-opacity=".85"/>` +
    `<path d="M-38 -150Q-34 -176 -10 -182" fill="none" stroke="#faf9f5" stroke-opacity=".45" stroke-width="4" stroke-linecap="round"/>${CLAWD}`

  const acts = passes(
    [
      { from: [-180, 400], to: [1780, 520], art: swimmer, lift: bob(share, 8, 20), trick: sway(share, 8, -4, 6) },
      { from: [1820, 730], to: [-240, 640], art: submarine, lift: bob(share, 4, 12) },
      { from: [-300, 830], to: [1780, 740], art: school, lift: bob(share, 6, 16) },
      { from: [1480, 1260], to: [1250, -80], art: jelly, trick: name => moves(name, swing(share, 12, 'scale(1,1)', 'scale(1.07,.93)'), 'ease-in-out') },
    ],
    64,
    share,
  )
  let bubbles = ''
  for (let index = 0; index < 26; index += 1) {
    const x = r1(unit(index, 861) * W)
    const seconds = r1(16 + unit(index, 862) * 16)
    const quiet = 1 - 0.6 * lobe(x, 800, 430)
    bubbles += `<circle class="bu" cx="${x}" cy="${H + 20}" r="${r1(2.5 + unit(index, 863) * 6)}" stroke-opacity="${r1(0.5 * quiet)}" style="--dx:${Math.round((unit(index, 864) * 2 - 1) * 60)}px;animation-duration:${seconds}s;animation-delay:-${r1(unit(index, 865) * seconds)}s"/>`
  }
  const kelp = (x: number, height: number, lean: number, colour: string): string => {
    let d = `M${x} ${H + 10}`
    for (let step = 1; step <= 6; step += 1) {
      const y = H + 10 - (height * step) / 6
      d += `Q${r1(x + (step % 2 === 0 ? -lean : lean) * 1.6)} ${r1(y + height / 12)} ${r1(x + (step % 2 === 0 ? 6 : -6))} ${r1(y)}`
    }
    return `<path d="${d}" fill="none" stroke="${colour}" stroke-width="13" stroke-linecap="round"/>`
  }
  const style = `${acts.style}.bu{fill:none;stroke:#faf9f5;stroke-width:1.5;animation:bu 20s linear infinite}@keyframes bu{from{transform:translate(0,0)}to{transform:translate(var(--dx),-1060px)}}`
  const defs = `<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12303f"/><stop offset="0.45" stop-color="#0d2230"/><stop offset="1" stop-color="#08141d"/></linearGradient>`
  const seabed = hill(952, 14, 190, 1.1)
  const body =
    `<rect width="${W}" height="${H}" fill="url(#sea)"/>` +
    `<path d="M180 0L330 0L120 ${H}L-120 ${H}ZM1060 0L1170 0L1420 ${H}L1230 ${H}ZM1400 0L1470 0L1790 ${H}L1660 ${H}Z" fill="#faf9f5" fill-opacity=".028"/>` +
    kelp(70, 430, 16, '#1d3a33') + kelp(150, 300, 14, '#24463c') + kelp(250, 210, 12, '#1d3a33') + kelp(22, 250, 12, '#24463c') +
    kelp(1530, 400, 16, '#1d3a33') + kelp(1450, 260, 13, '#24463c') + kelp(1585, 280, 12, '#24463c') + kelp(1370, 170, 10, '#1d3a33') +
    `<path d="${seabed}" fill="#07111a"/>` +
    acts.body +
    bubbles
  return frame(style, defs, body)
}

/**
 * Up and Away: a warm dusk sky. Four slow passes in a loop of eighty seconds: a hot-air balloon, a bunch of
 * party balloons, a paper plane that swoops, and a float down under an umbrella. Clouds, far hills and a moon stand still.
 */
export function upAndAwaySvg(): string {
  const share = 22
  const hotAir =
    `<path d="M-20 -52L-15 -24M20 -52L15 -24" stroke="#8d887c" stroke-width="2"/>` +
    `<g transform="translate(0 -17) scale(.5)">${CLAWD}</g><rect x="-19" y="-26" width="38" height="26" rx="4" fill="#a67c52"/><path d="M-19 -17h38" stroke="#8a6642" stroke-width="2"/>` +
    `<path d="M0 -236C-62 -236 -86 -188 -86 -154C-86 -110 -40 -80 -22 -52H22C40 -80 86 -110 86 -154C86 -188 62 -236 0 -236Z" fill="#d97757"/>` +
    `<path d="M0 -236C-22 -236 -31 -188 -31 -154C-31 -110 -14 -80 -8 -52H8C14 -80 31 -110 31 -154C31 -188 22 -236 0 -236Z" fill="#e3dacc"/>`
  const party =
    `<path d="M0 -54L-26 -138M0 -54L0 -160M0 -54L28 -136" stroke="#e3dacc" stroke-opacity=".6" stroke-width="1.5"/>` +
    `<ellipse cx="-28" cy="-166" rx="25" ry="30" fill="#c46686"/><ellipse cx="30" cy="-164" rx="25" ry="30" fill="#6a9bcc"/><ellipse cx="0" cy="-190" rx="26" ry="31" fill="#d97757"/>${CLAWD}`
  const plane =
    `<path d="M-96 -22L104 -6L-40 28Z" fill="#e3dacc"/><path d="M-96 -22L104 -6L-30 4Z" fill="#faf9f5"/><path d="M-30 4L-40 28L-10 12Z" fill="#b9b2a4"/>` +
    `<g transform="translate(-24 -8) scale(.62)">${CLAWD}</g>`
  const umbrella =
    `<path d="M36 -34V-128" stroke="#8d887c" stroke-width="3.5" stroke-linecap="round"/>` +
    `<path d="M-30 -122Q36 -196 102 -122Q80 -134 58 -122Q36 -134 14 -122Q-8 -134 -30 -122Z" fill="#c46686"/>${CLAWD}`

  const acts = passes(
    [
      { from: [-170, 520], to: [1770, 380], art: hotAir, lift: bob(share, 4, 16), trick: sway(share, 4, -2, 2) },
      { from: [1770, 820], to: [-170, 300], art: party, trick: sway(share, 6, -7, 7) },
      {
        from: [-190, 300],
        to: [1800, 440],
        art: plane,
        lift: name => moves(name, [[0, 'translateY(0px)'], [5, 'translateY(110px)'], [10, 'translateY(-30px)'], [16, 'translateY(90px)'], [share, 'translateY(20px)']], 'ease-in-out'),
        trick: name => moves(name, [[0, 'rotate(10deg)'], [2.5, 'rotate(16deg)'], [7.5, 'rotate(-14deg)'], [13, 'rotate(14deg)'], [19, 'rotate(-8deg)'], [share, 'rotate(0deg)']], 'ease-in-out'),
      },
      { from: [1770, 160], to: [-170, 800], art: umbrella, trick: sway(share, 6, 9, -7) },
    ],
    80,
    share,
  )
  const cloud = (x: number, y: number, size: number, opacity: number): string =>
    `<g transform="translate(${x} ${y}) scale(${size})" fill="#3a332e" fill-opacity="${opacity}"><rect x="-150" y="-26" width="300" height="52" rx="26"/><circle cx="-56" cy="-30" r="44"/><circle cx="20" cy="-48" r="58"/><circle cx="84" cy="-22" r="36"/></g>`
  const defs =
    `<linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121110"/><stop offset="0.55" stop-color="#231d1a"/><stop offset="0.85" stop-color="#3d2a23"/><stop offset="1" stop-color="#553427"/></linearGradient>` +
    `<radialGradient id="halo"><stop offset="0" stop-color="#d4a27f" stop-opacity="0.28"/><stop offset="1" stop-color="#d4a27f" stop-opacity="0"/></radialGradient>`
  const body =
    `<rect width="${W}" height="${H}" fill="url(#dusk)"/>` +
    starField(80, 871, '#faf9f5', 0, 420) +
    `<circle cx="300" cy="190" r="190" fill="url(#halo)"/><circle cx="300" cy="190" r="44" fill="#f0eee6" fill-opacity=".9"/>` +
    cloud(130, 610, 1.1, 0.7) + cloud(1480, 300, 1, 0.6) + cloud(1320, 700, 1.4, 0.75) + cloud(420, 330, 0.7, 0.45) + cloud(980, 160, 0.6, 0.4) + cloud(-20, 860, 1.5, 0.8) +
    `<path d="${hill(905, 24, 250, 0.4)}" fill="#1f1a17"/><path d="${hill(952, 16, 170, 2.2)}" fill="#141211"/>` +
    acts.body
  return frame(acts.style, defs, body)
}

// ───────────────────────────── pixel christmas ─────────────────────────────

type Block = readonly [number, number, number, number]

/** Rectangles as one path: each is [x, y, width, height] in cells of `u` pixels. */
function blocks(u: number, list: readonly Block[], fill: string, attributes = ''): string {
  let d = ''
  for (const [x, y, w, h] of list) d += `M${r1(x * u)} ${r1(y * u)}h${r1(w * u)}v${r1(h * u)}h${r1(-w * u)}z`
  return `<path d="${d}" fill="${fill}"${attributes}/>`
}

const PIXEL_CLAY = '#DD775B'
const PIXEL_SNOW = '#e3e9f4'
const PIXEL_WHITE = '#f4f1ea'
const PIXEL_GOLD = '#ffcf5c'
const HAT_RED = '#C8463C'
const HAT_BLUE = '#4C8BD6'
const HAT_GREEN = '#3f8f5f'

interface PixelPose {
  /** Arm lift in cells, left and right: positive is up. */
  left?: number
  right?: number
  /** Legs step in turn. */
  walk?: boolean
  /** A class that animates the right arm, and anything it holds. */
  armClass?: string
  held?: string
}

/**
 * The mascot pixel for pixel, as the status bar draws it: a 12 by 8 grid, body 8 wide, arms across rows 2 and 3,
 * eyes at columns 3 and 8, four legs, and the December bobble hat. Drawn about the point between its feet.
 */
function pixelClawd(u: number, hat: string, pose: PixelPose = {}): string {
  const outer = blocks(u, [[-4, -2, 1, 2], [3, -2, 1, 2]], PIXEL_CLAY)
  const inner = blocks(u, [[-2, -2, 1, 2], [1, -2, 1, 2]], PIXEL_CLAY)
  const legs = pose.walk === true ? `<g class="wa">${outer}</g><g class="wb">${inner}</g>` : outer + inner
  const arm = `<g${pose.armClass ? ` class="${pose.armClass}"` : ''}>${blocks(u, [[4, -6 - (pose.right ?? 0), 2, 2]], PIXEL_CLAY)}${pose.held ?? ''}</g>`
  return (
    legs +
    blocks(u, [[-4, -8, 8, 6], [-6, -6 - (pose.left ?? 0), 2, 2]], PIXEL_CLAY) +
    arm +
    `<g class="bk">${blocks(u, [[-3, -7, 1, 1], [2, -7, 1, 1]], '#141413')}</g>` +
    blocks(u, [[-4, -9, 8, 1], [-0.5, -11, 1, 1]], PIXEL_WHITE) +
    blocks(u, [[-3, -10, 6, 1]], hat)
  )
}

/** A pine in stacked rows of cells, with snow on the tip and on the ends of each tier. Returns the art and its top row. */
function pixelPine(size: number, cx: number, foot: number, tiers: number, fill: string, snow: string): { art: string; top: number; mid: number } {
  const green: Block[] = []
  const white: Block[] = []
  const rows = tiers * 4
  const top = foot / size - rows - 2
  const mid = cx / size
  for (let tier = 0; tier < tiers; tier += 1) {
    for (let row = 0; row < 4; row += 1) {
      const width = 1 + 2 * row + 2 * tier
      const y = top + tier * 4 + row
      green.push([mid - width / 2, y, width, 1])
      if (tier === 0 && row === 0) white.push([mid - 0.5, y, 1, 1])
      if (row === 3) white.push([mid - width / 2, y, 2, 1], [mid + width / 2 - 2, y, 2, 1])
    }
  }
  const art = blocks(size, [[mid - 0.5, top + rows, 1, 2]], '#3b2a20') + blocks(size, green, fill) + blocks(size, white, snow)
  return { art, top, mid }
}

/**
 * Pixel Christmas: the status-bar mascot, drawn on its own pixel grid, out in the snow at night. One hangs
 * baubles on a lit tree, one pats a snowman into shape, and three more cross the foreground one at a time:
 * on a sledge, carrying a present, and hauling a little tree home. A string of lights along the top, a blocky
 * moon, and square flakes coming down. Everything is whole cells and stepped motion; only the snow glides.
 */
export function pixelChristmasSvg(): string {
  const u = 10
  const snap = (value: number): number => Math.round(value / u) * u
  const farAt = (x: number): number => snap(hillAt(Math.floor(x / u) * u + u / 2, 730, 30, 210, 0.3))
  const nearAt = (x: number): number => snap(hillAt(Math.floor(x / u) * u + u / 2, 790, 10, 260, 1.1))
  const stepped = (at: (x: number) => number, fill: string, edge: string): string => {
    let body = ''
    let top = ''
    for (let x = 0; x < W; x += u) {
      const y = at(x)
      body += `M${x} ${y}h${u}V${H}h${-u}z`
      top += `M${x} ${y}h${u}v${u}h${-u}z`
    }
    return `<path d="${body}" fill="${fill}"/><path d="${top}" fill="${edge}"/>`
  }

  // Sky: four flat bands, stars on the grid, a blocky moon.
  const sky =
    `<rect width="${W}" height="${H}" fill="#0c111e"/>` +
    blocks(1, [[0, 380, W, 180]], '#0f1526') + blocks(1, [[0, 560, W, 140]], '#131a2e') + blocks(1, [[0, 680, W, 320]], '#172038')
  const steady: Block[] = []
  const blinkA: Block[] = []
  const blinkB: Block[] = []
  for (let index = 0; index < 84; index += 1) {
    const star: Block = [snap(unit(index, 611) * W), snap(150 + unit(index, 612) * 430), 6, 6]
    if (index % 7 === 0) blinkA.push(star)
    else if (index % 7 === 3) blinkB.push(star)
    else steady.push(star)
  }
  const stars = blocks(1, steady, '#cfd8ea', ' fill-opacity=".5"') + blocks(1, blinkA, '#f4f1ea', ' class="sa"') + blocks(1, blinkB, '#f4f1ea', ' class="sb"')
  const disc: Block[] = []
  for (let row = -6; row < 6; row += 1) {
    const half = Math.floor(Math.sqrt(36 - (row + 0.5) * (row + 0.5)) + 0.5)
    disc.push([-half, row, half * 2, 1])
  }
  const moon = `<g transform="translate(250 270)">${blocks(u, disc, '#efe9dc')}${blocks(u, [[-3, -3, 2, 1], [1, 1, 2, 2], [-4, 2, 1, 1], [2, -4, 1, 1]], '#cfc8bc')}</g>`

  // A string of lights in four swags along the top.
  let cable = ''
  const lit = ['', '']
  for (let x = 0; x < W; x += u) {
    const along = (x % 400) / 400
    const y = 110 + snap(240 * along * (1 - along))
    cable += `M${x} ${y}h${u}v4h${-u}z`
    if (x % 80 === 40) {
      const count = Math.floor(x / 80)
      cable += `M${x + 2} ${y + 4}h6v4h-6z`
      lit[count % 2] += `<path d="M${x} ${y + 8}h${u}v14h${-u}z" fill="${BULBS[count % BULBS.length]}"/>`
    }
  }
  const lights = `<path d="${cable}" fill="#2b3550"/><g class="ba">${lit[0]}</g><g class="bb">${lit[1]}</g>`

  // The far hill and its pines; the near hill with the tree, the snowman and the two at work.
  let woods = ''
  const stands: readonly (readonly [number, number, number])[] = [[70, 8, 3], [170, 6, 2], [560, 6, 3], [660, 8, 2], [930, 6, 2], [1040, 8, 3], [1130, 6, 2], [1520, 8, 3], [1580, 6, 2]]
  for (const [x, size, tiers] of stands) woods += pixelPine(size, x, farAt(x) + size, tiers, '#14342c', '#93a3c2').art

  const treeX = 1392
  const tree = pixelPine(16, treeX, nearAt(treeX) + 16, 4, '#1f5a43', PIXEL_SNOW)
  const hung: readonly (readonly [number, number])[] = [[1, 0], [2, -1], [3, 1], [5, 1], [6, -2], [7, 2], [7, -1], [9, -2], [10, 2], [10, -4], [11, 0], [11, 3], [13, -3], [13, 2], [14, 4], [14, -1], [14, -5], [15, -3], [15, 3]]
  const baubles = ['', '']
  hung.forEach(([row, offset], index) => {
    baubles[index % 2] += blocks(16, [[tree.mid + offset - 0.5, tree.top + row, 1, 1]], BULBS[index % BULBS.length] ?? PIXEL_GOLD)
  })
  const topper =
    blocks(16, [[tree.mid - 0.5, tree.top - 2, 1, 2], [tree.mid - 1.5, tree.top - 1, 3, 1]], PIXEL_GOLD) +
    blocks(16, [[tree.mid - 3, tree.top - 3, 0.5, 0.5], [tree.mid + 2.5, tree.top - 2.5, 0.5, 0.5]], PIXEL_WHITE, ' class="sa"') +
    blocks(16, [[tree.mid + 2, tree.top - 4, 0.5, 0.5], [tree.mid - 2.5, tree.top - 0.5, 0.5, 0.5]], PIXEL_WHITE, ' class="sb"')
  const giftsAt = 1262
  const gifts =
    `<g transform="translate(${giftsAt} ${nearAt(giftsAt) + u})">` +
    blocks(u, [[0, -4, 4, 4]], HAT_RED) + blocks(u, [[1.5, -4, 1, 4], [0, -2.5, 4, 0.5]], PIXEL_GOLD) +
    blocks(u, [[4.5, -3, 3, 3]], HAT_GREEN) + blocks(u, [[5.5, -3, 1, 3]], PIXEL_WHITE) +
    blocks(u, [[-3.5, -2, 3, 2]], HAT_BLUE) + blocks(u, [[-2.5, -2, 1, 2]], PIXEL_GOLD) +
    '</g>'
  const decoratorAt = 1160
  const decorator =
    `<g transform="translate(${decoratorAt} ${nearAt(decoratorAt) + u})">` +
    pixelClawd(u, HAT_RED, { right: 1, armClass: 'dc', held: blocks(u, [[4.5, -8.5, 1, 1.5]], PIXEL_GOLD) }) +
    '</g>'

  const snowmanAt = 300
  const snowman =
    `<g transform="translate(${snowmanAt} ${nearAt(snowmanAt) + u})">` +
    blocks(u, [[-5.5, -6.5, 3.5, 0.5], [2, -6.5, 3.5, 0.5], [-5.5, -7.5, 0.5, 1], [5, -7.5, 0.5, 1]], '#8a6b45') +
    blocks(u, [[-3, -4, 6, 4], [-2, -7, 4, 3], [-1.5, -9.5, 3, 2.5]], PIXEL_WHITE) +
    blocks(u, [[-1, -9, 0.5, 0.5], [0.5, -9, 0.5, 0.5], [-0.25, -5.75, 0.5, 0.5], [-0.25, -3, 0.5, 0.5]], '#141413') +
    blocks(u, [[0, -8.25, 1.5, 0.5]], '#f07a5a') +
    blocks(u, [[-2, -7.5, 4, 0.75], [1, -7, 1, 2]], HAT_RED) +
    blocks(u, [[-2, -10.5, 4, 1], [-1.25, -12, 2.5, 1.5]], '#3d4660') +
    '</g>'
  const builderAt = 440
  const builder =
    `<g transform="translate(${builderAt} ${nearAt(builderAt) + u})"><g class="hp"><g transform="scale(-1 1)">` +
    pixelClawd(u, HAT_GREEN, { right: 1, armClass: 'pat', held: blocks(u, [[6, -7.5, 1.5, 1.5]], PIXEL_WHITE) }) +
    '</g></g></g>'

  // Three crossings along the front, one at a time.
  const sledge =
    blocks(u, [[-9, -1, 17, 1], [8, -2, 1, 1], [9, -3, 1, 1], [-6, -2, 1, 1], [4, -2, 1, 1]], '#8a6b45') +
    blocks(u, [[-8, -3, 15, 1]], '#b07f1e') +
    blocks(u, [[-8, -7, 4, 4]], HAT_RED) + blocks(u, [[-6.5, -7, 1, 4]], PIXEL_GOLD) +
    `<g transform="translate(20 -30)">${pixelClawd(u, HAT_BLUE, { right: 1 })}</g>`
  const carrier =
    pixelClawd(u, HAT_RED, { left: 5, right: 5, walk: true }) +
    blocks(u, [[-5, -15, 10, 4]], HAT_GREEN) + blocks(u, [[-0.5, -15, 1, 4]], PIXEL_WHITE)
  const hauler =
    `<g transform="translate(-60 0)">${pixelClawd(u, HAT_GREEN, { walk: true })}</g>` +
    blocks(u, [[0, -5.2, 3.5, 0.4]], '#8d887c') +
    blocks(u, [[3, -1, 14, 1], [3, -2, 1, 1], [2, -3, 1, 1], [6, -2, 1, 1], [13, -2, 1, 1]], '#8a6b45') +
    blocks(u, [[4, -3, 12, 1]], '#b07f1e') +
    pixelPine(8, 100, -22, 2, '#1f5a43', PIXEL_SNOW).art
  const share = 26
  const acts = passes(
    [
      { from: [-220, 880], to: [1820, 880], art: sledge, lift: bob(share, 12, 3) },
      { from: [1820, 880], to: [-220, 880], art: carrier },
      { from: [1900, 880], to: [-320, 880], art: hauler },
    ],
    96,
    share,
  )

  // Snow: three sheets of square flakes, each drawn twice so the fall never shows a seam.
  const sheet = (count: number, salt: number, size: number, opacity: number, cls: string): string => {
    const flakes: Block[] = []
    for (let index = 0; index < count; index += 1) {
      const x = snap(unit(index, salt) * W)
      const y = snap(unit(index, salt + 1) * H)
      flakes.push([x, y, size, size], [x, y - H, size, size])
    }
    return blocks(1, flakes, PIXEL_WHITE, ` class="${cls}" fill-opacity="${opacity}"`)
  }
  const snow = sheet(46, 701, 6, 0.55, 'f2') + sheet(30, 711, 8, 0.7, 'f3') + sheet(34, 721, 10, 0.9, 'f1')

  const style =
    acts.style +
    '.f1{animation:fall 28s linear infinite}.f2{animation:fall 44s linear infinite}.f3{animation:fall 35s linear infinite}@keyframes fall{to{transform:translateY(1000px)}}' +
    '.ba{animation:bl 2.4s steps(1) infinite}.bb{animation:bl 2.4s steps(1) -1.2s infinite}@keyframes bl{0%,49.9%{opacity:1}50%,100%{opacity:.3}}' +
    '.sa{animation:st 5s steps(1) infinite}.sb{animation:st 5s steps(1) -2.5s infinite}@keyframes st{0%,59.9%{opacity:.9}60%,100%{opacity:.25}}' +
    '.wa{animation:wk .5s steps(1) infinite}.wb{animation:wk .5s steps(1) -.25s infinite}@keyframes wk{0%,49.9%{transform:translateY(-5px)}50%,100%{transform:none}}' +
    '.bk{transform-box:fill-box;transform-origin:50% 50%;animation:bk 5.2s infinite}@keyframes bk{0%,92%,98%,100%{transform:none}94%,96%{transform:scaleY(.15)}}' +
    '.dc{animation:dc 6s steps(1) infinite}@keyframes dc{0%,39.9%{transform:none}40%,54.9%{transform:translateY(-10px)}55%,79.9%{transform:translateY(-20px)}80%,89.9%{transform:translateY(-10px)}90%,100%{transform:none}}' +
    '.pat{animation:pat 8s steps(1) infinite}@keyframes pat{0%,59.9%,65%,69.9%,75%,79.9%,85%,100%{transform:none}60%,64.9%,70%,74.9%,80%,84.9%{transform:translateY(-10px)}}' +
    '.hp{animation:hp 9s infinite}@keyframes hp{0%,88%,100%{transform:none}90%{transform:translateY(4px)}94%{transform:translateY(-22px)}98%{transform:translateY(2px)}}'

  const body =
    '<g shape-rendering="crispEdges">' +
    sky + stars + moon + lights +
    stepped(farAt, '#1c2740', '#6f80a3') + woods +
    stepped(nearAt, '#27345a', '#b9c6de') + tree.art + `<g class="ba">${baubles[0]}</g><g class="bb">${baubles[1]}</g>` + topper + gifts + decorator + snowman + builder +
    blocks(1, [[0, 870, W, 130]], '#2d3a60') + blocks(1, [[0, 870, W, u]], '#cfd8ea') +
    acts.body +
    snow +
    '</g>'
  return frame(style, '', body)
}
