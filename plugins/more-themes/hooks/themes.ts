import type { ThemeBackdropGlass } from 'claude-code'

import {
  circuitSvg,
  dotMatrixSvg,
  horizonAmberSvg,
  horizonCyanSvg,
  horizonEmeraldSvg,
  horizonMonoSvg,
  horizonRoseSvg,
  horizonSvg,
  horizonVioletSvg,
  laserDuskSvg,
  nightCitySvg,
  christmasSvg,
  pixelChristmasSvg,
  snowDaySvg,
  orbitSvg,
  deepDiveSvg,
  upAndAwaySvg,
  ringedGiantSvg,
  supergraphicNightSvg,
  supergraphicSvg,
  zincGridSvg,
} from './scenes/extra'

/** One theme: what the card and the list say, the glass over it, and its scene: a function that builds one SVG whose
 *  own CSS animates it. A scene says whether it is dark or light with its tint, picked from it. */
export type Theme = {
  id: string
  title: string
  blurb: string
  /** Which window the scene is made for: the app uses a theme's tint only where its own text reads on it. */
  window: 'light' | 'dark'
  /** The same scene made for the other kind of window, by its id, where there is one: the list and the card name it. */
  twin?: string
  /** Kept out of the card to keep it short; still applies by name and shows in the list. */
  shelved?: boolean
  glass: ThemeBackdropGlass
  scene: () => string
}

export const THEMES: readonly Theme[] = [
  {
    id: 'horizon',
    shelved: true,
    title: 'Horizon',
    blurb: 'The rim of a planet from orbit: a dawn drifts along it and the air above it shimmers.',
    window: 'dark',
    glass: { blur: 0, tint: '#09090b', opacity: 0.3 },
    scene: horizonSvg,
  },
  {
    id: 'horizon-emerald',
    shelved: true,
    title: 'Horizon, Emerald',
    blurb: 'Horizon lit in emerald.',
    window: 'dark',
    glass: { blur: 0, tint: '#09090b', opacity: 0.3 },
    scene: horizonEmeraldSvg,
  },
  {
    id: 'horizon-cyan',
    title: 'Horizon, Cyan',
    blurb: 'Horizon lit in cyan.',
    window: 'dark',
    glass: { blur: 0, tint: '#09090b', opacity: 0.3 },
    scene: horizonCyanSvg,
  },
  {
    id: 'horizon-violet',
    title: 'Horizon, Violet',
    blurb: 'Horizon lit in violet.',
    window: 'dark',
    glass: { blur: 0, tint: '#09090b', opacity: 0.3 },
    scene: horizonVioletSvg,
  },
  {
    id: 'horizon-rose',
    shelved: true,
    title: 'Horizon, Rose',
    blurb: 'Horizon lit in rose.',
    window: 'dark',
    glass: { blur: 0, tint: '#09090b', opacity: 0.3 },
    scene: horizonRoseSvg,
  },
  {
    id: 'horizon-amber',
    shelved: true,
    title: 'Horizon, Amber',
    blurb: 'Horizon lit in amber.',
    window: 'dark',
    glass: { blur: 0, tint: '#09090b', opacity: 0.3 },
    scene: horizonAmberSvg,
  },
  {
    id: 'horizon-mono',
    shelved: true,
    title: 'Horizon, Mono',
    blurb: 'Horizon lit in mono grey.',
    window: 'dark',
    glass: { blur: 0, tint: '#09090b', opacity: 0.3 },
    scene: horizonMonoSvg,
  },
  {
    id: 'snow-day',
    title: 'Snow Day',
    blurb: 'The little orange one snowboarding across a night hill: five different runs, flips and spins, in a one-minute loop.',
    window: 'dark',
    glass: { blur: 0, tint: '#1a1917', opacity: 0.34 },
    scene: snowDaySvg,
  },
  {
    id: 'orbit',
    title: 'Orbit',
    blurb: 'The little orange one out in space: a tumble, a rocket, an asteroid, a jetpack and a star, one pass at a time.',
    window: 'dark',
    glass: { blur: 0, tint: '#141312', opacity: 0.34 },
    scene: orbitSvg,
  },
  {
    id: 'deep-dive',
    title: 'Deep Dive',
    blurb: 'Under the sea at night: a snorkel swim, a submarine, a school of fish and a jellyfish ride.',
    window: 'dark',
    glass: { blur: 0, tint: '#0c1822', opacity: 0.34 },
    scene: deepDiveSvg,
  },
  {
    id: 'up-and-away',
    title: 'Up and Away',
    blurb: 'A warm dusk sky: a hot-air balloon, party balloons, a paper plane and an umbrella drift past.',
    window: 'dark',
    glass: { blur: 0, tint: '#1a1816', opacity: 0.34 },
    scene: upAndAwaySvg,
  },
  {
    id: 'pixel-christmas',
    title: 'Pixel Christmas',
    blurb: 'The status-bar mascot out in the snow: trimming the tree, building a snowman, and sledging past under a string of lights.',
    window: 'dark',
    glass: { blur: 0, tint: '#0c111e', opacity: 0.34 },
    scene: pixelChristmasSvg,
  },
  {
    id: 'christmas',
    title: 'Christmas Eve',
    blurb: 'A snowed-in night: pines, a lit tree, a cabin window, a string of lights, and snow coming down.',
    window: 'dark',
    glass: { blur: 0, tint: '#0a1624', opacity: 0.34 },
    scene: christmasSvg,
  },
  {
    id: 'zinc-grid',
    title: 'Zinc Grid',
    blurb: 'A hairline grid fading out from the top; thin lights run a few of its lines.',
    window: 'dark',
    glass: { blur: 0, tint: '#09090b', opacity: 0.28 },
    scene: zincGridSvg,
  },
  {
    id: 'dot-matrix',
    title: 'Dot Matrix',
    blurb: 'An even field of dots, quieter across the middle, a few lighting up at a time.',
    window: 'dark',
    glass: { blur: 0, tint: '#09090b', opacity: 0.28 },
    scene: dotMatrixSvg,
  },
  {
    id: 'ringed-giant',
    title: 'Ringed Giant',
    blurb: 'A banded gas giant rising from the corner, its rings tilted, one moon going round.',
    window: 'dark',
    glass: { blur: 8, tint: '#0a0d22', opacity: 0.36 },
    scene: ringedGiantSvg,
  },
  {
    id: 'night-city',
    title: 'Night City',
    blurb: 'Three depths of towers in haze, holo boards that falter, a train across the gap, rain.',
    window: 'dark',
    glass: { blur: 8, tint: '#120a24', opacity: 0.42 },
    scene: nightCitySvg,
  },
  {
    id: 'circuit',
    title: 'Circuit',
    blurb: 'A board from above: buses of traces ending in vias, pulses running a few of them.',
    window: 'dark',
    glass: { blur: 6, tint: '#06181a', opacity: 0.4 },
    scene: circuitSvg,
  },
  {
    id: 'laser-dusk',
    title: 'Laser Dusk',
    blurb: 'A banded sun going down behind a floor of light whose lines run toward you.',
    window: 'dark',
    glass: { blur: 8, tint: '#1c0a34', opacity: 0.46 },
    scene: laserDuskSvg,
  },
  {
    id: 'supergraphic',
    title: 'Supergraphic',
    blurb: 'Five seventies stripes run in along the foot, round a corner and leave by the top.',
    window: 'dark',
    glass: { blur: 8, tint: '#22150d', opacity: 0.45 },
    scene: supergraphicSvg,
  },
  {
    id: 'supergraphic-night',
    title: 'Supergraphic, Night',
    blurb: 'The same stripes with the lights down, so they sit behind the text.',
    window: 'dark',
    glass: { blur: 8, tint: '#0e0906', opacity: 0.4 },
    scene: supergraphicNightSvg,
  },
]

const built = new Map<string, string>()

/** A theme's SVG, built the first time it is asked for: a session pays only for the scenes it shows. */
export function sceneOf(theme: Theme): string {
  const ready = built.get(theme.id)
  if (ready !== undefined) return ready
  const source = theme.scene()
  built.set(theme.id, source)
  return source
}

/** Why a theme's scene cannot be drawn, in the fault's own words; nothing where it builds. */
export function sceneFault(theme: Theme): string | undefined {
  try {
    sceneOf(theme)

    return undefined
  } catch (error) {
    return error instanceof Error ? error.message : String(error)
  }
}
