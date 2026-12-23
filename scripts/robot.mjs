// Bit, the robot that travels down the page, and the path it follows.
import { box, gem } from './shapes.mjs';
import { camera, sway } from './space.mjs';
import { ARRIVES, LEAVES, LOOP_SECONDS, timed } from './story.mjs';
import { ember, slate, steel } from './theme.mjs';

export const ROBOT_CSS = '.hover{animation:hover 1.6s ease-in-out infinite alternate}@keyframes hover{from{transform:translateY(-4px)}to{transform:translateY(4px)}}.flame{animation:flame .22s ease-in-out infinite alternate}@keyframes flame{from{transform:scaleY(.7)}to{transform:scaleY(1.15)}}';

/** Bit, about 80 tall, centred on 0,0. */
export function robot(still) {
  const view = camera({ pose: sway(0, 34, 10), seconds: 5, frames: 16, still });
  const parts = [
    ...box({ at: [0, -17, 0], size: [30, 24, 24], narrow: 0.65, material: steel }),
    ...box({ at: [-22, -15, 0], size: [8, 18, 10], material: slate }),
    ...box({ at: [22, -15, 0], size: [8, 18, 10], material: slate }),
    ...box({ at: [0, 13, 0], size: [50, 34, 36], material: steel }),
    ...box({ at: [0, 13, 19], size: [40, 20, 3], material: () => '#0a0e16' }),
    ...box({ at: [-9, 13, 21.5], size: [7, 10, 2], material: () => '#ffb27a' }),
    ...box({ at: [9, 13, 21.5], size: [7, 10, 2], material: () => '#ffb27a' }),
    ...gem({ at: [0, 42, 0], radius: 7, material: ember }),
  ];
  const antenna = view.lines([[[0, 30, 0], [0, 38, 0]]], 'stroke="#8ea6c8" stroke-width="3"');
  const flame = '<g transform="translate(0 30)"><path class="flame" d="M-8 0Q0 34 8 0z" fill="#ff7a2f"/><path class="flame" d="M-4 0Q0 18 4 0z" fill="#ffdcae"/></g>';
  return `<g class="hover">${flame}${antenna}${view.solid(parts)}</g>`;
}

/** A smooth path through points, always leaving each point straight down. */
export function flow(points) {
  const curves = points.slice(1).map(([x2, y2], i) => {
    const [x1, y1] = points[i];
    const half = (y1 + y2) / 2;
    return [[x1, y1], [x1, half], [x2, half], [x2, y2]];
  });
  const lengths = curves.map(curveLength);
  const total = lengths.reduce((sum, length) => sum + length, 0);
  return {
    d: `M${points[0].join(' ')}${curves.map(([, b, c, e]) => `C${[b, c, e].map((p) => p.join(' ')).join(' ')}`).join('')}`,
    points,
    /** How far along the whole path point number i lies, 0 to 1. */
    reach: (i) => lengths.slice(0, i).reduce((sum, length) => sum + length, 0) / total,
  };
}

function curveLength([a, b, c, e]) {
  const at = (t) => [0, 1].map((i) => (1 - t) ** 3 * a[i] + 3 * (1 - t) ** 2 * t * b[i] + 3 * (1 - t) * t * t * c[i] + t ** 3 * e[i]);
  let sum = 0;
  for (let i = 0; i < 60; i += 1) sum += Math.hypot(...at((i + 1) / 60).map((v, k) => v - at(i / 60)[k]));
  return sum;
}

/**
 * Bit following a path that lights up behind it.
 * stopAt is the number of the point where Bit waits; leave it out to keep moving.
 */
export function journey(path, { still, scale = 0.85, stopAt }) {
  const { d, points } = path;
  const track = `<g fill="none" stroke-linecap="butt"><path d="${d}" stroke="#05070b" stroke-opacity=".55" stroke-width="13"/><path d="${d}" stroke="#3b4f70" stroke-width="8"/><path d="${d}" stroke="#7d97bf" stroke-width="1.6" stroke-dasharray="2 9"/></g>`;
  if (still) {
    // With no stop, Bit would stand on the section edge and be cut in half.
    if (stopAt === undefined) return { track, bit: '' };
    const [x, y] = points[stopAt];
    return { track, bit: `<g transform="translate(${x} ${y}) scale(${scale})">${robot(true)}</g>` };
  }
  const reach = stopAt === undefined ? null : +path.reach(stopAt).toFixed(4);
  const steps = reach === null ? [[0, 0], [1, 1]] : [[0, 0], [ARRIVES, reach], [LEAVES, reach], [1, 1]];
  const smooth = steps.slice(1).map(() => (reach === null ? '0 0 1 1' : '.4 0 .4 1')).join(';');
  const motion = `<animateMotion dur="${LOOP_SECONDS}s" repeatCount="indefinite" calcMode="spline" keySplines="${smooth}" keyTimes="${steps.map(([t]) => t).join(';')}" keyPoints="${steps.map(([, p]) => p).join(';')}" path="${d}"/>`;
  const lit = `<path d="${d}" fill="none" stroke="#ff8a42" stroke-width="4" pathLength="100" stroke-dasharray="100 100" stroke-dashoffset="100"><animate attributeName="stroke-dashoffset" dur="${LOOP_SECONDS}s" repeatCount="indefinite" calcMode="spline" keySplines="${smooth}" keyTimes="${steps.map(([t]) => t).join(';')}" values="${steps.map(([, p]) => +(100 - p * 100).toFixed(2)).join(';')}"/>${timed('opacity', [[0, 1], [0.93, 1], [1, 0.2]])}</path>`;
  return { track: track + lit, bit: `<g>${motion}<g transform="scale(${scale})">${robot(false)}</g></g>` };
}
