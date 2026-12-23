// The solids used in the scenes. Each returns a list of faces.

const moved = (point, by) => point.map((value, i) => value + by[i]);

/** A box; narrow < 1 pinches the bottom. shift(t) slides it during the loop. */
export function box({ at, size: [w, h, d], material, narrow = 1, shift }) {
  const corner = (sx, sy, sz) => {
    const pinch = sy < 0 ? narrow : 1;
    return moved(at, [(sx * w * pinch) / 2, (sy * h) / 2, (sz * d * pinch) / 2]);
  };
  const sides = [
    [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1]], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]],
    [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]], [[1, -1, -1], [1, -1, 1], [1, 1, 1], [1, 1, -1]],
    [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]], [[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]],
  ];
  return sides.map((side) => {
    const points = side.map((signs) => corner(...signs));
    if (!shift) return { points, heart: at, material };
    return { points: (t) => points.map((p) => moved(p, shift(t))), heart: (t) => moved(at, shift(t)), material };
  });
}

export function boxEdges({ at, size }) {
  const signs = [-1, 1];
  const place = (s) => at.map((value, i) => value + (s[i] * size[i]) / 2);
  return [0, 1, 2].flatMap((axis) => signs.flatMap((a) => signs.map((b) => [-1, 1].map((end) => {
    const s = [a, b];
    s.splice(axis, 0, end);
    return place(s);
  }))));
}

/** A 20-sided gem; also a good low-detail ball. */
export function gem({ at = [0, 0, 0], radius, material }) {
  const g = (1 + Math.sqrt(5)) / 2;
  const size = radius / Math.hypot(1, g);
  const tips = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g],
    [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]].map((tip) => moved(tip.map((v) => v * size), at));
  return [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]]
    .map((trio) => ({ points: trio.map((i) => tips[i]), heart: at, material }));
}

/** Joins rings of points into faces, one band at a time. */
function skin(rings, material, scale) {
  const faces = [];
  for (let ring = 0; ring < rings.length - 1; ring += 1) {
    const [a, b] = [rings[ring], rings[ring + 1]];
    a.forEach((point, i) => {
      const next = (i + 1) % a.length;
      const points = [point, a[next], b[next], b[i]];
      faces.push({ points: scale ? (t) => points.map((p) => p.map((v) => v * scale(t))) : points, material });
    });
  }
  return faces;
}

/** The floating island a level stands on; top is the height of its surface. */
export function island({ top, material, size: [w, d] = [270, 170] }) {
  return [
    ...box({ at: [0, top - 40, 0], size: [w * 0.86, 52, d * 0.86], narrow: 0.3, material }),
    ...box({ at: [0, top - 7, 0], size: [w, 14, d], material }),
  ];
}

/** A puffed-up heart; beat(t) is its size during the loop. */
export function heart({ size, beat, material }) {
  const outline = Array.from({ length: 22 }, (_, i) => {
    const a = (2 * Math.PI * i) / 22;
    return [size * Math.sin(a) ** 3, (size / 16) * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))];
  });
  const half = (side) => [1, 0.82, 0.5, 0.002].map((s) => outline
    .map(([x, y]) => [x * s, y * s, side * size * 0.52 * Math.sqrt(1 - s * s)]));
  return [...skin(half(-1), material, beat), ...skin(half(1), material, beat)];
}

/** A low-detail human head looking at us. */
export function head({ material }) {
  const [bands, around] = [9, 14];
  const rings = Array.from({ length: bands + 1 }, (_, band) => {
    const up = Math.cos((Math.PI * (band + 0.12)) / (bands + 0.24));
    const wide = Math.sqrt(1 - up * up);
    const jaw = up < 0 ? 1 + up * 0.3 : 1;
    return Array.from({ length: around }, (_, i) => {
      const a = (2 * Math.PI * i) / around;
      const isNose = i === 0 && (band === 5 || band === 6);
      return [56 * wide * jaw * Math.sin(a), 76 * up, 62 * wide * jaw * Math.cos(a) + (isNose ? 16 : 0)];
    });
  });
  return skin(rings, material);
}
