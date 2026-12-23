// The 3D scenes. Each is centred on 0,0; still = true gives one frame for
// people who have asked their computer for less motion.
import { box, boxEdges, gem, head, heart } from './shapes.mjs';
import { camera, spin, sway } from './space.mjs';
import { EMBER, ember, slate, steel } from './theme.mjs';

/** The neural core: a glowing gem inside a turning shell of connected nodes. */
export function neuralCore(still) {
  const [reach, count] = [178, 40];
  const nodes = Array.from({ length: count }, (_, i) => {
    const up = 1 - (2 * (i + 0.5)) / count;
    const a = i * Math.PI * (3 - Math.sqrt(5));
    const wide = Math.sqrt(1 - up * up);
    return [wide * Math.cos(a), up, wide * Math.sin(a)].map((v) => v * reach);
  });
  const gap = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
  const links = nodes.flatMap((node, i) => nodes
    .map((other, j) => [j, gap(node, other)])
    .sort((a, b) => a[1] - b[1]).slice(1, 5)
    .filter(([j]) => j > i).map(([j]) => [node, nodes[j]]));
  const isHot = (i) => i % 5 === 0;
  const shell = camera({ pose: spin(16), seconds: 36, frames: 28, still });
  const inner = camera({ pose: (t) => ({ yaw: -360 * t, pitch: 22 }), seconds: 20, frames: 28, still });
  const spokes = nodes.filter((_, i) => isHot(i)).map((node) => shell.fadingLine(node.map((v) => v * 0.36), node, reach, EMBER)).join('');
  return `<g fill="none" stroke-width="1.2">${links.map(([a, b]) => shell.fadingLine(a, b, reach, '#7f9cc4')).join('')}</g>
<g fill="none" stroke-width="1.8">${spokes}</g>
${inner.solid(gem({ radius: 74, material: ember }))}
${nodes.map((node, i) => shell.dot3d(node, isHot(i) ? 6.5 : 4, reach, isHot(i) ? '#ffb27a' : '#c9dbf5')).join('')}`;
}

/** Pages in a stack; the one that answers the question slides out. */
export function documentStack(still) {
  const view = camera({ pose: sway(-32, 14, 30), seconds: 10, still });
  const [wide, deep, picked] = [170, 120, 3];
  const slide = (t) => [Math.max(0, Math.sin(2 * Math.PI * t - 0.6)) * 78, 0, 0];
  return Array.from({ length: 6 }, (_, i) => {
    const y = -72 + i * 28;
    const isPicked = i === picked;
    const page = view.solid(box({ at: [0, y, 0], size: [wide, 9, deep], material: isPicked ? ember : steel, shift: isPicked ? slide : undefined }));
    if (i !== 5) return page;
    const rows = [0.1, -0.12, -0.34].map((z, row) => [[-70, y + 5, z * deep], [row === 2 ? 10 : 70, y + 5, z * deep]]);
    const heading = [[-70, y + 5, -0.36 * deep + 100], [40, y + 5, -0.36 * deep + 100]];
    return page + view.lines([...rows, heading], 'stroke="#1b2638" stroke-width="5" stroke-linecap="round"');
  }).join('');
}

/** Three people; those in the chosen shirt colour get a detection box. */
export function shirtDetector(still) {
  const view = camera({ pose: sway(-14, 20, 12), seconds: 11, still });
  const person = (x, z, isMatch) => view.solid([
    ...box({ at: [x - 11, -72, z], size: [17, 62, 20], material: slate }),
    ...box({ at: [x + 11, -72, z], size: [17, 62, 20], material: slate }),
    ...box({ at: [x, -5, z], size: [56, 74, 32], narrow: 0.78, material: isMatch ? ember : steel }),
    ...gem({ at: [x, 51, z], radius: 22, material: steel }),
  ]);
  const frame = (x, z) => view.lines(boxEdges({ at: [x, -12, z], size: [76, 196, 58] }), `stroke="${EMBER}" stroke-width="2"`);
  return person(-98, -30, true) + frame(-98, -30) + person(98, -30, false) + person(0, 30, true) + frame(0, 30);
}

/** A beating heart with its trace running behind it. */
export function beatingHeart(still) {
  const thump = (t, when, size) => size * Math.exp(-(((t % 0.25) - when) ** 2) / 0.0006);
  const beat = (t) => 1 + thump(t, 0.05, 0.1) + thump(t, 0.12, 0.05);
  const view = camera({ pose: sway(0, 30, 12), seconds: 6, frames: 40, still });
  const trace = 'M-190 0H-120l12-16 12 16h10l10 28 18-96 18 104 10-36H60l12-14 12 14H190';
  return `<g fill="none" stroke-width="3" stroke-linejoin="round"><path d="${trace}" stroke="#2a3a55"/><path class="trace" pathLength="100" d="${trace}" stroke="#9fc0ee"/></g>
${view.solid(heart({ size: 84, beat, material: ember }))}`;
}

/** A head with a band of blocks closing over the eyes and nose. */
export function maskedFace(still) {
  const view = camera({ pose: sway(8, 26, 8), seconds: 10, still });
  const blocks = [];
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      const order = (column * 3 + row * 5) % 7;
      const shift = (t) => [0, 0, 14 * Math.sin(2 * Math.PI * (t + order / 7))];
      blocks.push(...box({
        at: [-36 + column * 24, 34 - row * 24, 98], size: [21, 21, 12], shift, material: ember,
      }));
    }
  }
  return view.solid([
    ...box({ at: [0, -112, -8], size: [168, 34, 62], narrow: 1.1, material: slate }),
    ...box({ at: [0, -80, -8], size: [46, 40, 46], material: slate }),
    ...head({ material: steel }), ...blocks]);
}

export const TRACE_CSS = '.trace{stroke-dasharray:22 100;animation:trace 1.5s linear infinite}@keyframes trace{from{stroke-dashoffset:22}to{stroke-dashoffset:-100}}';
