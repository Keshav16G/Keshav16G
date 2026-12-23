// The timing every level shares: Bit arrives, the level reacts, Bit moves on.
// One clock drives the robot, the path and the 3D scene, so they stay in step.
export const LOOP_SECONDS = 11;
export const ARRIVES = 0.3;
export const LEAVES = 0.74;
export const STILL_MOMENT = 0.6;

const ease = (t, from, to) => {
  const x = Math.min(1, Math.max(0, (t - from) / (to - from)));
  return x * x * (3 - 2 * x);
};

/** 0 before Bit arrives, 1 while the level is active, back to 0 before the loop restarts. */
export const awake = (t) => ease(t, ARRIVES, ARRIVES + 0.13) * (1 - ease(t, 0.86, 0.98));

/** An SVG animation on the shared clock: pairs of [moment, value]. */
export const timed = (attribute, steps, { seconds = LOOP_SECONDS } = {}) => (
  `<animate attributeName="${attribute}" dur="${seconds}s" repeatCount="indefinite" keyTimes="${steps.map(([t]) => t).join(';')}" values="${steps.map(([, v]) => v).join(';')}"/>`);

export const whileAwake = (body, still) => (still ? `<g>${body}</g>` : `<g opacity="0">${body}${timed('opacity', [[0, 0], [ARRIVES, 0], [ARRIVES + 0.08, 1], [0.86, 1], [0.94, 0], [1, 0]])}</g>`);
