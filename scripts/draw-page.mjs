// Draws the story: every section of the profile page except the nightly city.
// Run after changing words, projects or skills: node scripts/draw-page.mjs
import { writeFileSync } from 'node:fs';
import { DUST_CSS, block, dust, progress, unlocked } from './layout.mjs';
import { ROBOT_CSS, flow, journey } from './robot.mjs';
import { TRACE_CSS, beatingHeart, documentStack, maskedFace, neuralCore, risingSun, shirtDetector } from './scenes.mjs';
import { timed, whileAwake } from './story.mjs';
import { EMBER, NIGHT, SKY, STEEL, WHITE, ember, svgPage, text } from './theme.mjs';

const INTRO = ['I build LLM apps, RAG pipelines and', 'agents that people can use.'];
const INVITE = ['This is Bit. Scroll down and help it', 'learn four skills before sunrise.'];

const LEVELS = [
  { file: 'news-research', skill: 'Read', title: ['News Research', 'Tool'], scene: documentStack, tech: 'LangChain, OpenAI, FAISS',
    about: ['Paste in news links, ask a question,', 'get an answer with its sources.'] },
  { file: 'shirt-detector', skill: 'See', title: ['Shirt Colour', 'Detector'], scene: shirtDetector, tech: 'YOLOv8, OpenCV, Streamlit',
    about: ['Counts the people wearing a chosen', 'shirt colour in a photo or video.'] },
  { file: 'heart-check', skill: 'Predict', title: ['Heart Disease', 'Predictor'], scene: beatingHeart, tech: 'KNN, scikit-learn, Streamlit',
    about: ['Predicts heart disease risk from', 'a patient\'s readings.'] },
  { file: 'face-blur', skill: 'Protect', title: ['Face Blur'], scene: maskedFace, tech: 'OpenCV, Streamlit',
    about: ['Finds every face in a photo', 'and blurs it.'] },
];

const SKILLS = [
  ['Python', 'JavaScript', 'C++'],
  ['LangChain', 'OpenAI API', 'FAISS'],
  ['YOLOv8', 'OpenCV', 'scikit-learn', 'pandas'],
  ['Streamlit'],
];

const PHONE = { width: 420, lane: 24, margin: 56, robot: 0.5 };
const DESKTOP = { width: 846, lane: 423, margin: 44, robot: 0.85 };
const GROUND = '#0a0e16';

/** Each section is drawn three ways: desktop, phone, and desktop without motion. */
function save(file, draw) {
  const versions = { [file]: [false, false], [`${file}-phone`]: [true, false], [`${file}-still`]: [false, true] };
  for (const [name, [isPhone, still]] of Object.entries(versions)) {
    const page = draw(isPhone, still);
    const css = still ? '' : ROBOT_CSS + DUST_CSS + TRACE_CSS + (page.css ?? '');
    writeFileSync(new URL(`../art/${name}.svg`, import.meta.url), svgPage({ ...page, css }));
  }
}

/** The name as a thick 3D sign: the same letters stacked back toward the core. */
function sign(words, { x, y, size, line }) {
  const layers = 16;
  const letters = words.map((word, i) => `<tspan x="${x}" y="${y + i * line}">${word}</tspan>`).join('');
  const stack = Array.from({ length: layers }, (_, i) => {
    const back = layers - i;
    return `<text class="deep" style="--b:${back}" transform="translate(${back * 1.1} ${-back * 0.7})" fill="${ember(0.12 + (0.4 * i) / layers)}">${letters}</text>`;
  }).join('');
  return {
    css: '.deep{animation:lean 9s ease-in-out infinite alternate}@keyframes lean{from{transform:translate(calc(var(--b)*1.3px),calc(var(--b)*-.45px))}to{transform:translate(calc(var(--b)*.35px),calc(var(--b)*-1.2px))}}',
    svg: `<g font-size="${size}" font-weight="700" letter-spacing="-1">${stack}<text fill="${WHITE}">${letters}</text></g>`,
  };
}

function drawHero(isPhone, still) {
  const at = isPhone
    ? { ...PHONE, height: 800, core: [210, 205], scale: 0.92, name: { x: 56, y: 470, size: 78, line: 72 }, role: 594 }
    : { ...DESKTOP, height: 640, core: [606, 238], scale: 1, name: { x: 44, y: 196, size: 112, line: 100 }, role: 356 };
  const [cx, cy] = at.core;
  const { x } = at.name;
  const name = sign(['Keshav', 'Gupta'], at.name);
  const path = isPhone ? flow([[cx, cy], [cx, 330], [24, 440], [24, 800]]) : flow([[cx, cy], [cx, 470], [423, 640]]);
  const { track, bit } = journey(path, { still, scale: at.robot, stopAt: isPhone ? undefined : 1 });
  const wordSize = isPhone ? 18 : 20;
  const gap = wordSize + 9;
  const invite = at.role + 3 * gap + 28;
  return {
    width: at.width, height: at.height, css: name.css, sky: SKY.slice(0, 2),
    title: `Keshav Gupta, AI engineer in Jaipur. ${INTRO.join(' ')} ${INVITE.join(' ')}`,
    body: `<defs><radialGradient id="glow"><stop offset="0" stop-color="${EMBER}" stop-opacity=".34"/><stop offset=".45" stop-color="#2a4a7a" stop-opacity=".2"/><stop offset="1" stop-color="${NIGHT}" stop-opacity="0"/></radialGradient></defs>
${still ? '' : dust(at.width, at.height, 1)}<circle cx="${cx}" cy="${cy}" r="${isPhone ? 205 : 235}" fill="url(#glow)"/>${track}
<g transform="translate(${cx} ${cy}) scale(${at.scale})">${neuralCore(still)}</g>
${name.svg}
${text(x + 3, at.role, isPhone ? 24 : 28, 'AI engineer, Jaipur', { fill: WHITE, bold: true })}
${INTRO.map((line, i) => text(x + 3, at.role + (i + 1) * gap + 3, wordSize, line)).join('')}
${INVITE.map((line, i) => text(x + 3, invite + i * gap, wordSize, line, { fill: '#ffb27a', bold: true })).join('')}${bit}`,
  };
}

function drawLevel(level, order) {
  const isArtLeft = order % 2 === 0;
  return (isPhone, still) => {
    const at = isPhone
      ? { ...PHONE, height: 610, art: [234, 186], scale: 0.9, words: 56, top: 374, title: 30, about: 18 }
      : { ...DESKTOP, height: 430, art: [isArtLeft ? 196 : 650, 200], scale: 1, words: isArtLeft ? 490 : 44, top: 118, title: 36, about: 18.5 };
    const [artX, artY] = at.art;
    const stopX = isPhone ? 62 : (isArtLeft ? 372 : 474);
    const path = flow([[at.lane, 0], [stopX, artY], [at.lane, isPhone ? 330 : at.height], ...(isPhone ? [[at.lane, at.height]] : [])]);
    const { track, bit } = journey(path, { still, scale: at.robot, stopAt: 1 });
    let y = at.top;
    const line = (words, size, gap, style) => { y += gap; return text(at.words, y, size, words, style); };
    const label = `Level ${order + 1}: ${level.skill}`;
    const words = [
      line(label, 18, 0, { fill: '#ffb27a', bold: true }),
      ...level.title.map((part, i) => line(part, at.title, i ? at.title * 1.08 : 42, { fill: WHITE, bold: true })),
      ...level.about.map((part, i) => line(part, at.about, i ? 27 : 36, {})),
      line(level.tech, 16, 32, { fill: '#c9d8ee', bold: true }),
      line('See the code', 16, 34, { fill: EMBER, bold: true }),
    ].join('');
    const beamEnd = artX + (isPhone || !isArtLeft ? -30 : 30);
    return {
      width: at.width, height: at.height, sky: SKY.slice(order + 1, order + 3),
      title: `${label}. ${level.title.join(' ')}: ${level.about.join(' ')} ${level.tech}.`,
      body: `<defs><radialGradient id="heat"><stop offset="0" stop-color="${EMBER}" stop-opacity=".38"/><stop offset="1" stop-color="${EMBER}" stop-opacity="0"/></radialGradient></defs>
${still ? '' : dust(at.width, at.height, order + 2)}${whileAwake(`<ellipse cx="${artX}" cy="${artY}" rx="190" ry="165" fill="url(#heat)"/>`, still)}${track}
<g transform="translate(${artX} ${artY + 14}) scale(${at.scale})">${level.scene(still)}</g>
${whileAwake(`<path d="M${stopX} ${artY - 10}L${beamEnd} ${artY - 70}V${artY + 60}z" fill="#ffb27a" opacity=".16"/>`, still)}
${progress(at.words + 150, at.top - 6, order + 1, LEVELS.length)}${words}${unlocked(artX, isPhone ? 30 : 34, level.skill, still)}${bit}`,
    };
  };
}

function drawSkills(isPhone, still) {
  const at = isPhone
    ? { ...PHONE, height: 560, w: 79, wide: 104, h: 46, gap: 7, first: 116, step: 106, size: 13.5, middle: 231 }
    : { ...DESKTOP, height: 590, w: 142, wide: 142, h: 56, gap: 26, first: 124, step: 104, size: 19, middle: 372 };
  const vanish = [at.middle, at.height / 2];
  const rows = SKILLS.map((labels, row) => {
    const w = labels.length < 4 ? at.wide : at.w;
    const total = labels.length * w + (labels.length - 1) * at.gap;
    return labels.map((label, i) => ({ label, x: at.middle - total / 2 + i * (w + at.gap), y: at.first + row * at.step, w, h: at.h }));
  });
  const centre = (b) => [b.x + b.w / 2, b.y + b.h / 2];
  const strand = ([x1, y1], [x2, y2]) => `M${x1} ${y1}C${x1} ${(y1 + y2) / 2} ${x2} ${(y1 + y2) / 2} ${x2} ${y2}`;
  const strands = rows.slice(1).map((row, i) => rows[i].flatMap((from) => row.map((to) => strand(centre(from), centre(to)))).join(''));
  const path = isPhone ? flow([[24, 0], [24, at.height]]) : flow([[423, 0], [774, 130], [774, 470], [423, at.height]]);
  const { track, bit } = journey(path, { still, scale: at.robot });

  /** Each row wakes as Bit flies past it and stays lit until the loop ends. */
  const passedAt = (row) => +(isPhone ? (at.first + row * at.step) / at.height : 0.38 + row * 0.1).toFixed(2);
  const lit = (row, body) => (still ? body : `<g opacity="0">${body}${timed('opacity', [[0, 0], [passedAt(row), 0], [passedAt(row) + 0.05, 1], [0.95, 1], [1, 0]])}</g>`);
  const drawRow = (row, r) => row.map((b) => block({ ...b, size: at.size, vanish })).join('')
    + lit(r, row.map((b) => block({ ...b, size: at.size, vanish, isHot: true })).join(''));
  return {
    width: at.width, height: at.height, sky: SKY.slice(5, 7), title: `Bit's backpack, the tools I build with: ${SKILLS.flat().join(', ')}`,
    body: `${still ? '' : dust(at.width, at.height, 7)}${track}
<path d="${strands.join('')}" fill="none" stroke="#4a6188" stroke-width="1.8"/>${strands.map((d, i) => lit(i + 1, `<path d="${d}" fill="none" stroke="#ff8a42" stroke-width="1.8"/>`)).join('')}
${text(at.margin, 46, isPhone ? 26 : 32, 'Bit\'s backpack', { fill: WHITE, bold: true })}${text(at.margin, isPhone ? 74 : 78, 18, 'The tools I build with')}
${rows.map(drawRow).join('')}${bit}`,
  };
}

function drawFinish(isPhone, still) {
  const at = isPhone
    ? { ...PHONE, height: 400, sun: 236, head: 62, path: [[24, 0], [24, 220], [84, 330]] }
    : { ...DESKTOP, height: 490, sun: 423, head: 156, path: [[423, 0], [110, 116], [110, 280], [238, 410]] };
  const anchor = isPhone ? 'start' : 'middle';
  const x = isPhone ? at.margin : 423;
  const { track, bit } = journey(flow(at.path), { still, scale: at.robot, stopAt: at.path.length - 1 });
  const sparks = Array.from({ length: 14 }, (_, i) => {
    const a = Math.PI * (1.08 + (0.84 * i) / 13);
    const at2 = (r) => `${(at.sun + r * Math.cos(a)).toFixed(0)} ${(at.height + r * Math.sin(a)).toFixed(0)}`;
    return `M${at2(150)}L${at2(i % 2 ? 176 : 196)}`;
  }).join('');
  return {
    width: at.width, height: at.height, sky: SKY.slice(7, 9), title: 'Sunrise. All four levels complete. Open to jobs and collaborations.',
    css: '.rays{animation:rays 3s ease-in-out infinite alternate}@keyframes rays{from{opacity:.35}to{opacity:1}}',
    body: `<defs><radialGradient id="dawn"><stop offset="0" stop-color="#ffb27a" stop-opacity=".7"/><stop offset="1" stop-color="#ff7a2f" stop-opacity="0"/></radialGradient></defs>
${still ? '' : dust(at.width, at.height, 9)}<circle cx="${at.sun}" cy="${at.height}" r="290" fill="url(#dawn)"/><path class="rays" d="${sparks}" stroke="#ffdcae" stroke-width="5" stroke-linecap="round"/>
<g transform="translate(${at.sun} ${at.height})">${risingSun(still)}</g>${track}
${text(x, at.head, isPhone ? 24 : 34, 'Level 5: let\'s build something', { fill: WHITE, bold: true, anchor })}
${text(x, at.head + 34, 18, 'Open to jobs and collaborations.', { fill: '#e6edf8', anchor })}${bit}`,
  };
}

function drawContact(label, isLeft) {
  return (isPhone) => {
    const [width, height] = isPhone ? [210, 130] : [423, 160];
    const [w, h] = isPhone ? [160, 58] : [280, 74];
    const inset = isPhone ? 14 : 30;
    return {
      width, height, title: label, sky: [GROUND, NIGHT],
      body: block({ x: isLeft ? width - w - inset : inset, y: 32, w, h, label, size: isPhone ? 21 : 26, vanish: [isLeft ? width : 0, height * 1.4], isHot: isLeft, depth: 0.16 }),
    };
  };
}

save('hero', drawHero);
LEVELS.forEach((level, i) => save(level.file, drawLevel(level, i)));
save('skills', drawSkills);
save('closing', drawFinish);
save('linkedin', drawContact('LinkedIn', true));
save('email', drawContact('Email me', false));
