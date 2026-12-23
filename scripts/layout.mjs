// Pieces that repeat on every section: the signal wire and the 3D block label.
import { NIGHT, WHITE, ember, slate, steel } from './theme.mjs';

/** Pulses run along anything with class "pulse"; still pictures simply leave it out. */
export const PULSE_CSS = '.pulse{stroke-dasharray:5 200;stroke-linecap:round;animation:pulse 4s linear infinite}@keyframes pulse{from{stroke-dashoffset:5}to{stroke-dashoffset:-105}}';

/** The wire that carries the signal from the core down the whole page. */
export function wire(d, { still = false, delay = 0, width = 6 } = {}) {
  const pulse = `<path class="pulse" pathLength="100" style="animation-delay:-${delay}s" d="${d}" stroke="#ffb27a" stroke-width="${width / 2}"/>`;
  return `<g fill="none"><path d="${d}" stroke="#141c2a" stroke-width="${width + 3}"/><path d="${d}" stroke="#33435e" stroke-width="${width}"/><path d="${d}" stroke="#7088ad" stroke-width="1.4"/>${still ? '' : pulse}</g>`;
}

/** A solid block with a label, seen in perspective toward one vanishing point. */
export function block({ x, y, w, h, label, size, vanish, isHot = false, depth = 0.11 }) {
  const paint = isHot ? ember : steel;
  const front = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const back = front.map(([a, b]) => [a + (vanish[0] - a) * depth, b + (vanish[1] - b) * depth]);
  const side = (i, light) => {
    const j = (i + 1) % 4;
    return `<path fill="${paint(light)}" d="M${[front[i], front[j], back[j], back[i]].map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}z"/>`;
  };
  const faces = [
    vanish[1] < y && side(0, 0.42), vanish[0] > x + w && side(1, 0.3),
    vanish[1] > y + h && side(2, 0.04), vanish[0] < x && side(3, 0.22),
  ].filter(Boolean).join('');
  const face = isHot ? ember(0.62) : slate(0.42);
  return `${faces}<path fill="${face}" d="M${front.map((p) => p.join(' ')).join('L')}z"/><path fill="none" stroke="${paint(isHot ? 0.9 : 0.55)}" stroke-width="1.5" d="M${x} ${y}h${w}v${h}h${-w}z"/>
<text x="${x + w / 2}" y="${y + h / 2 + size * 0.35}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${isHot ? NIGHT : WHITE}">${label}</text>`;
}
