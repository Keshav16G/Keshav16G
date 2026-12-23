// Pieces that repeat across the story: 3D blocks, level labels, drifting dust.
import { whileAwake } from './story.mjs';
import { NIGHT, WHITE, ember, slate, steel, text } from './theme.mjs';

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

const crystal = (x, y, r, isFull) => {
  const half = (dx, light) => `<path fill="${isFull ? ember(light) : slate(light * 0.8)}" d="M${x} ${y - r}L${x + dx} ${y}L${x} ${y + r}z"/>`;
  return half(-r * 0.72, 0.8) + half(r * 0.72, 0.42);
};

/** One crystal per level, filled up to the level you are on. */
export const progress = (x, y, level, levels) => Array.from({ length: levels }, (_, i) => crystal(x + i * 24, y, 10, i < level)).join('');

/** The sign that pops up when Bit learns something. */
export function unlocked(x, y, skill, still) {
  const words = `${skill} unlocked`;
  const wide = words.length * 9.2 + 58;
  return whileAwake(`<rect x="${x - wide / 2}" y="${y - 19}" width="${wide}" height="38" rx="8" fill="#0a0e16" fill-opacity=".86" stroke="${ember(0.6)}" stroke-width="1.5"/>${crystal(x - wide / 2 + 22, y, 10, true)}${text(x - wide / 2 + 40, y + 6, 17, words, { fill: WHITE, bold: true })}`, still);
}

export const DUST_CSS = '.dust{animation:dust 14s linear infinite}@keyframes dust{0%{transform:translateY(30px);opacity:0}20%,80%{opacity:1}100%{transform:translateY(-50px);opacity:0}}';

/** Small crystals drifting upward. A fixed recipe, so a redraw gives the same sky. */
export function dust(width, height, seed) {
  const scatter = (n) => Math.abs(Math.sin((n + seed * 31) * 127.1) * 43758.5) % 1;
  return Array.from({ length: 16 }, (_, i) => {
    const [x, y, r] = [scatter(i) * width, scatter(i + 0.4) * height, 1.5 + scatter(i + 0.7) * 3.5];
    const colour = i % 5 === 0 ? ember(0.55) : steel(0.45);
    return `<path class="dust" style="animation-delay:-${(scatter(i + 0.9) * 14).toFixed(1)}s" fill="${colour}" d="M${x.toFixed(0)} ${(y - r).toFixed(1)}l${(r * 0.7).toFixed(1)} ${r.toFixed(1)}l${(-r * 0.7).toFixed(1)} ${r.toFixed(1)}l${(-r * 0.7).toFixed(1)} ${(-r).toFixed(1)}z"/>`;
  }).join('');
}
