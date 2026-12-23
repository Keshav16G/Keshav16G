// The 3D scenes. Each is centred on 0,0; still = true gives one frame for
// people who have asked their computer for less motion.
import { box, boxEdges, gem, head, heart, island } from './shapes.mjs';
import { camera, spin, sway } from './space.mjs';
import { LOOP_SECONDS, awake, whileAwake } from './story.mjs';
import { EMBER, ember, rock, slate, steel, turning } from './theme.mjs';

const levelCamera = (pose, still) => camera({ pose, seconds: LOOP_SECONDS, frames: 34, still });
const litWhenAwake = turning(steel, ember, awake);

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

/** Level 1. Bit asks a question and the page with the answer slides out. */
export function documentStack(still) {
  const view = levelCamera(sway(-30, 12, 28), still);
  const [wide, deep, picked] = [150, 104, 3];
  const slide = (t) => [awake(t) * 54, 0, 0];
  const pages = Array.from({ length: 6 }, (_, i) => {
    const y = -62 + i * 25;
    const isPicked = i === picked;
    const page = view.solid(box({ at: [0, y, 0], size: [wide, 8, deep], material: isPicked ? litWhenAwake : steel, shift: isPicked ? slide : undefined }));
    if (i !== 5) return page;
    const rows = [-0.3, -0.08, 0.14, 0.34].map((z, row) => [[-60, y + 5, z * deep], [row === 3 ? 8 : 60, y + 5, z * deep]]);
    return page + view.lines(rows, 'stroke="#1b2638" stroke-width="5" stroke-linecap="round"');
  }).join('');
  return view.solid(island({ top: -72, material: rock })) + pages;
}

/** Level 2. Bit scans the street; matching shirts light up and get a box. */
export function shirtDetector(still) {
  const view = levelCamera(sway(-12, 18, 14), still);
  const person = (x, z, isMatch) => view.solid([
    ...box({ at: [x - 9, -52, z], size: [14, 48, 16], material: slate }),
    ...box({ at: [x + 9, -52, z], size: [14, 48, 16], material: slate }),
    ...box({ at: [x, 0, z], size: [46, 58, 26], narrow: 0.78, material: isMatch ? litWhenAwake : steel }),
    ...gem({ at: [x, 44, z], radius: 18, material: steel }),
  ]);
  const frame = (x, z) => whileAwake(view.lines(boxEdges({ at: [x, -6, z], size: [64, 148, 46] }), `stroke="${EMBER}" stroke-width="2.2"`), still);
  return view.solid(island({ top: -76, material: rock }))
    + person(-82, -28, true) + frame(-82, -28) + person(82, -28, false) + person(0, 34, true) + frame(0, 34);
}

/** Level 3. The heart is cold and still until Bit brings the spark. */
export function beatingHeart(still) {
  const thump = (t, when, size) => size * Math.exp(-((((t * 9) % 1) - when) ** 2) / 0.012);
  const beat = (t) => 1 + awake(t) * (thump(t, 0.3, 0.13) + thump(t, 0.62, 0.06));
  const view = camera({ pose: sway(0, 28, 14), seconds: LOOP_SECONDS, frames: 54, still });
  const trace = 'M-150 0H-104l11-14 11 14h9l9 25 16-86 16 93 9-32H52l11-13 11 13H150';
  return `${view.solid(island({ top: -92, material: rock }))}
${whileAwake(`<path class="trace" pathLength="100" d="${trace}" fill="none" stroke="#9fc0ee" stroke-width="3" stroke-linejoin="round"/>`, still)}
${view.solid(heart({ size: 72, beat, material: litWhenAwake }))}`;
}

/** Level 4. Bit calls the blocks in from all sides to hide the face. */
export function maskedFace(still) {
  const view = levelCamera(sway(6, 22, 10), still);
  const blocks = [];
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      const [sideways, up] = [(column - 1.5) * 46, (1 - row) * 34 + 22];
      const shift = (t) => [sideways, up, 40].map((v) => v * (1 - awake(t)));
      blocks.push(...box({ at: [-36 + column * 24, 50 - row * 24, 84], size: [21, 21, 12], shift, material: ember }));
    }
  }
  const raised = head({ material: steel }).map((side) => ({ ...side, points: side.points.map(([x, y, z]) => [x * 0.86, y * 0.86 + 16, z * 0.86]), heart: [0, 16, 0] }));
  return view.solid([
    ...island({ top: -92, material: rock }),
    ...box({ at: [0, -80, -6], size: [138, 24, 52], narrow: 1.08, material: slate }),
    ...box({ at: [0, -56, -6], size: [40, 28, 40], material: slate }), ...raised, ...blocks]);
}

/** The sun at the end of the story: the core from the first picture, risen. */
export const risingSun = (still) => camera({ pose: spin(20), seconds: 40, frames: 28, still }).solid(gem({ radius: 128, material: ember }));

export const TRACE_CSS = '.trace{stroke-dasharray:22 100;animation:trace 1.2s linear infinite}@keyframes trace{from{stroke-dashoffset:22}to{stroke-dashoffset:-100}}';
