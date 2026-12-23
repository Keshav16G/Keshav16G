// A small 3D renderer. GitHub allows no scripts in a README, so every frame is
// worked out here (camera, light, hidden faces) and saved inside the SVG.

import { STILL_MOMENT } from './story.mjs';

const LENS = 900;
const LAMP = unit([-0.45, 0.75, 0.6]);

const round = (value) => Math.round(value * 10) / 10;
const minus = (a, b) => a.map((value, i) => value - b[i]);
const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);
const cross = ([a, b, c], [d, e, f]) => [b * f - c * e, c * d - a * f, a * e - b * d];
const middle = (points) => [0, 1, 2].map((i) => points.reduce((sum, p) => sum + p[i], 0) / points.length);
function unit(v) { const size = Math.hypot(...v) || 1; return v.map((value) => value / size); }

/** Turns a world point (x right, y up, z toward us) to face the camera. Angles in degrees. */
function turn([x, y, z], { yaw, pitch }) {
  const [a, b] = [yaw, pitch].map((deg) => (deg * Math.PI) / 180);
  const across = x * Math.cos(a) + z * Math.sin(a);
  const toward = -x * Math.sin(a) + z * Math.cos(a);
  return [across, y * Math.cos(b) - toward * Math.sin(b), y * Math.sin(b) + toward * Math.cos(b)];
}

const flatten = ([x, y, z]) => { const near = LENS / (LENS - z); return [round(x * near), round(-y * near)]; };

/** Camera moves: t runs from 0 to 1 over one loop. */
export const spin = (pitch) => (t) => ({ yaw: 360 * t, pitch });
export const sway = (yaw, reach, pitch) => (t) => ({ yaw: yaw + reach * Math.sin(2 * Math.PI * t), pitch });

export function camera({ pose, seconds, frames = 20, still = false }) {
  const times = still ? [STILL_MOMENT] : Array.from({ length: frames + 1 }, (_, i) => i / frames);
  const at = (points, t) => (typeof points === 'function' ? points(t) : points);

  function animate(attribute, values, isStep = false) {
    if (values.every((value) => value === values[0])) return '';
    const steps = isStep ? values.slice(0, -1) : values;
    return `<animate attributeName="${attribute}" dur="${seconds}s" repeatCount="indefinite"${isStep ? ' calcMode="discrete"' : ''} values="${steps.join(';')}"/>`;
  }

  /** One flat side of a solid. heart is the middle of the solid, so we know which way is out. */
  function face({ points, heart = [0, 0, 0], material }) {
    const looks = times.map((t) => {
      const corners = at(points, t).map((p) => turn(p, pose(t)));
      const centre = middle(corners);
      let normal = unit(cross(minus(corners[1], corners[0]), minus(corners[2], corners[0])));
      if (dot(normal, minus(centre, turn(at(heart, t), pose(t)))) < 0) normal = normal.map((value) => -value);
      const light = Math.max(0, dot(normal, LAMP)) * 0.85 + 0.12;
      return {
        path: corners.map((corner) => flatten(corner).join()).join(' '),
        fill: material(Math.min(1, light), t),
        isSeen: dot(normal, minus([0, 0, LENS], centre)) > 0,
      };
    });
    if (looks.every((look) => !look.isSeen)) return '';
    const shown = looks.map((look, i) => (look.isSeen || looks[i + 1]?.isSeen ? 1 : 0));
    return `<polygon points="${looks[0].path}" fill="${looks[0].fill}" opacity="${shown[0]}">${animate('points', looks.map((l) => l.path))}${animate('fill', looks.map((l) => l.fill))}${animate('opacity', shown, true)}</polygon>`;
  }

  /** Straight lines between pairs of points, drawn as one path. */
  function lines(pairs, style) {
    const drawn = times.map((t) => pairs.map((pair) => {
      const [a, b] = at(pair, t).map((p) => flatten(turn(p, pose(t))).join(' '));
      return `M${a}L${b}`;
    }).join(''));
    return `<path d="${drawn[0]}" fill="none" ${style}>${animate('d', drawn)}</path>`;
  }

  /** A line or dot that fades as it moves to the far side. */
  const fade = (depth, reach) => round(Math.max(0.08, 0.5 + (0.5 * depth) / reach) * 10) / 10;

  function fadingLine(a, b, reach, colour) {
    const drawn = times.map((t) => {
      const ends = [a, b].map((p) => turn(p, pose(t)));
      return { d: `M${ends.map((end) => flatten(end).join(' ')).join('L')}`, o: fade((ends[0][2] + ends[1][2]) / 2, reach) };
    });
    return `<path d="${drawn[0].d}" stroke="${colour}" stroke-opacity="${drawn[0].o}">${animate('d', drawn.map((v) => v.d))}${animate('stroke-opacity', drawn.map((v) => v.o))}</path>`;
  }

  function dot3d(point, size, reach, colour) {
    const drawn = times.map((t) => {
      const p = turn(point, pose(t));
      const [x, y] = flatten(p);
      return { x, y, r: round(size * (1 + (0.55 * p[2]) / reach)), o: fade(p[2], reach) };
    });
    const [first] = drawn;
    return `<circle cx="${first.x}" cy="${first.y}" r="${first.r}" opacity="${first.o}" fill="${colour}">${animate('cx', drawn.map((v) => v.x))}${animate('cy', drawn.map((v) => v.y))}${animate('r', drawn.map((v) => v.r))}${animate('opacity', drawn.map((v) => v.o))}</circle>`;
  }

  const solid = (faces) => faces.map(face).join('');
  return { solid, lines, fadingLine, dot3d };
}
