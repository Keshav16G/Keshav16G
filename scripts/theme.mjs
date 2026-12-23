// Colours, fonts and the page wrapper shared by every picture.
import { readFileSync } from 'node:fs';

export const NIGHT = '#07090d';
export const WHITE = '#f3f6fb';
export const STEEL = '#9fb0c8';
export const EMBER = '#ff7a2f';

const mixHex = (a, b, t) => `#${[1, 3, 5].map((i) => {
  const [from, to] = [a, b].map((hex) => parseInt(hex.slice(i, i + 2), 16));
  return Math.round(from + (to - from) * t).toString(16).padStart(2, '0');
}).join('')}`;

/** A material turns the amount of light on a face (0 to 1) into a colour. */
const material = (dark, middle, bright) => (light) => (
  light < 0.5 ? mixHex(dark, middle, light * 2) : mixHex(middle, bright, light * 2 - 1));

export const steel = material('#0e1420', '#4b6180', '#d5e3f7');
export const ember = material('#3b1006', '#f0601c', '#ffdcae');
export const slate = material('#0a0e16', '#222e42', '#5d7392');

const fontFace = (weight) => {
  const file = readFileSync(new URL(`fonts/figtree-latin-${weight}-normal.woff2`, import.meta.url));
  return `@font-face{font-family:Figtree;font-weight:${weight};src:url(data:font/woff2;base64,${file.toString('base64')})}`;
};
const FONTS = fontFace(400) + fontFace(700);

export function svgPage({ width, height, title, css = '', body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${title}">
<title>${title}</title>
<style>${FONTS}text{font-family:Figtree,'Segoe UI',sans-serif}${css}</style>
<rect width="${width}" height="${height}" fill="${NIGHT}"/>
${body}
</svg>
`;
}

export const text = (x, y, size, words, { fill = STEEL, bold = false, anchor = 'start' } = {}) => (
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="${bold ? 700 : 400}" text-anchor="${anchor}">${words}</text>`);
