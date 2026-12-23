// Draws every section of the profile page except the nightly activity picture.
// Run after changing words, projects or skills: node scripts/draw-page.mjs
import { writeFileSync } from 'node:fs';
import { PULSE_CSS, block, wire } from './layout.mjs';
import { TRACE_CSS, beatingHeart, documentStack, maskedFace, neuralCore, shirtDetector } from './scenes.mjs';
import { EMBER, NIGHT, STEEL, WHITE, ember, svgPage, text } from './theme.mjs';

const INTRO = ['I build LLM apps, RAG pipelines and', 'agents that people can use.'];

const PROJECTS = [
  { file: 'news-research', title: ['News Research', 'Tool'], scene: documentStack, tech: 'LangChain, OpenAI, FAISS',
    about: ['Paste in news links, ask a question,', 'get an answer with its sources.'] },
  { file: 'shirt-detector', title: ['Shirt Colour', 'Detector'], scene: shirtDetector, tech: 'YOLOv8, OpenCV, Streamlit',
    about: ['Counts the people wearing a chosen', 'shirt colour in a photo or video.'] },
  { file: 'heart-check', title: ['Heart Disease', 'Predictor'], scene: beatingHeart, tech: 'KNN, scikit-learn, Streamlit',
    about: ['Predicts heart disease risk from', 'a patient\'s readings.'] },
  { file: 'face-blur', title: ['Face Blur'], scene: maskedFace, tech: 'OpenCV, Streamlit',
    about: ['Finds every face in a photo', 'and blurs it.'] },
];

const SKILLS = [
  ['Python', 'JavaScript', 'C++'],
  ['LangChain', 'OpenAI API', 'FAISS'],
  ['YOLOv8', 'OpenCV', 'scikit-learn', 'pandas'],
  ['Streamlit'],
];

/** Each section is drawn three ways: desktop, phone, and desktop without motion. */
function save(file, draw) {
  const versions = { [file]: [false, false], [`${file}-phone`]: [true, false], [`${file}-still`]: [false, true] };
  for (const [name, [isPhone, still]] of Object.entries(versions)) {
    const page = draw(isPhone, still);
    const css = still ? '' : PULSE_CSS + TRACE_CSS + (page.css ?? '');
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
    ? { width: 420, height: 690, core: [210, 205], scale: 0.92, name: { x: 32, y: 470, size: 84, line: 76 }, role: 596 }
    : { width: 846, height: 560, core: [606, 238], scale: 1, name: { x: 44, y: 214, size: 112, line: 100 }, role: 376 };
  const [cx, cy] = at.core;
  const name = sign(['Keshav', 'Gupta'], at.name);
  const { x } = at.name;
  const route = isPhone ? `M${cx} ${cy}V358Q${cx} 380 188 380H36Q14 380 14 402V690` : `M${cx} ${cy}V470Q${cx} 494 582 494H447Q423 494 423 518V560`;
  const wordSize = isPhone ? 18 : 20;
  return {
    width: at.width, height: at.height, css: name.css,
    title: 'Keshav Gupta, AI engineer in Jaipur, India. I build LLM apps, RAG pipelines and agents that people can use.',
    body: `<defs><radialGradient id="glow"><stop offset="0" stop-color="${EMBER}" stop-opacity=".34"/><stop offset=".45" stop-color="#2a4a7a" stop-opacity=".2"/><stop offset="1" stop-color="${NIGHT}" stop-opacity="0"/></radialGradient></defs>
<circle cx="${cx}" cy="${cy}" r="${isPhone ? 205 : 235}" fill="url(#glow)"/>${wire(route, { still })}
<g transform="translate(${cx} ${cy}) scale(${at.scale})">${neuralCore(still)}</g>
${name.svg}
${text(x + 3, at.role, isPhone ? 24 : 28, 'AI engineer, Jaipur', { fill: WHITE, bold: true })}
${INTRO.map((line, i) => text(x + 3, at.role + (i + 1) * (wordSize + 9) + 3, wordSize, line)).join('')}`,
  };
}

function drawProject(project, order) {
  const isArtLeft = order % 2 === 0;
  return (isPhone, still) => {
    const size = isPhone ? { title: 30, about: 18, tech: 16 } : { title: 36, about: 18.5, tech: 16 };
    const [width, height] = isPhone ? [420, 500] : [846, 350];
    const artAt = isPhone ? [222, 140] : [isArtLeft ? 212 : 634, 175];
    const x = isPhone ? 44 : (isArtLeft ? 476 : 44);
    const lines = [
      ...project.title.map((words) => [words, size.title, size.title * 1.08, { fill: WHITE, bold: true }]),
      ...project.about.map((words, i) => [words, size.about, i ? 27 : 38, {}]),
      [project.tech, size.tech, 32, { fill: '#c9d8ee', bold: true }],
      ['See the code', size.tech, 34, { fill: EMBER, bold: true }],
    ];
    const tall = lines.slice(1).reduce((sum, [, , gap]) => sum + gap, 0);
    let y = isPhone ? 316 : (height - tall) / 2 + 12;
    const words = lines.map(([line, fontSize, gap, style], i) => {
      y += i ? gap : 0;
      return text(x, y, fontSize, line, style);
    }).join('');
    const spine = isPhone ? 14 : 423;
    const joint = artAt[1];
    const branch = isPhone ? `M14 ${joint}H70` : `M423 ${joint}H${isArtLeft ? 350 : 496}`;
    return {
      width, height, title: `${project.title.join(' ')}: ${project.about.join(' ')} ${project.tech}.`,
      body: `<defs><radialGradient id="pool"><stop offset="0" stop-color="#2b4368" stop-opacity=".5"/><stop offset="1" stop-color="${NIGHT}" stop-opacity="0"/></radialGradient></defs>
<ellipse cx="${artAt[0]}" cy="${artAt[1] + 20}" rx="${isPhone ? 190 : 200}" ry="145" fill="url(#pool)"/>
${wire(branch, { still, delay: 2, width: 4 })}${wire(`M${spine} 0V${height}`, { still, delay: order })}
<circle cx="${spine}" cy="${joint}" r="9" fill="${EMBER}"/><circle cx="${spine - 2.5}" cy="${joint - 2.5}" r="4" fill="#ffdcae"/>
<g transform="translate(${artAt.join(' ')})">${project.scene(still)}</g>
${words}`,
    };
  };
}

function drawSkills(isPhone, still) {
  const at = isPhone
    ? { width: 420, height: 500, w: 88, h: 46, gap: 10, first: 96, step: 104, size: 14, spine: 14 }
    : { width: 846, height: 520, w: 156, h: 56, gap: 34, first: 84, step: 116, size: 20, spine: 423 };
  const middle = isPhone ? 217 : 423;
  const vanish = [middle, at.height / 2];
  const rows = SKILLS.map((labels, row) => {
    const wide = isPhone && labels.length < 4 ? 112 : at.w;
    const total = labels.length * wide + (labels.length - 1) * at.gap;
    return labels.map((label, i) => ({ label, x: middle - total / 2 + i * (wide + at.gap), y: at.first + row * at.step, w: wide, h: at.h }));
  });
  const centre = (b) => [b.x + b.w / 2, b.y + b.h / 2];
  const strand = ([x1, y1], [x2, y2]) => `M${x1} ${y1}C${x1} ${(y1 + y2) / 2} ${x2} ${(y1 + y2) / 2} ${x2} ${y2}`;
  const strands = rows.slice(1).flatMap((row, i) => rows[i].flatMap((from) => row.map((to) => strand(centre(from), centre(to)))));
  const entry = isPhone ? `M14 0V30Q14 52 36 52H${middle - 22}Q${middle} 52 ${middle} 74V110` : `M423 0V${at.first + 10}`;
  const exitFrom = centre(rows.at(-1)[0]);
  const exit = isPhone ? `M${exitFrom.join(' ')}V466Q${middle} 482 ${middle - 22} 482H28Q14 482 14 500` : `M${exitFrom.join(' ')}V${at.height}`;
  const pulses = still ? '' : strands.filter((_, i) => i % 3 === 0).map((d, i) => `<path class="pulse" pathLength="100" style="animation-delay:-${(i * 0.7).toFixed(1)}s" d="${d}" stroke="#ffb27a" stroke-width="3"/>`).join('');
  return {
    width: at.width, height: at.height, title: `Skills: ${SKILLS.flat().join(', ')}`,
    body: `${wire(entry, { still })}${wire(exit, { still, delay: 2 })}
<g fill="none"><path d="${strands.join('')}" stroke="#2c3b55" stroke-width="1.8"/>${pulses}</g>
${text(isPhone ? 44 : 44, isPhone ? 36 : 44, isPhone ? 26 : 30, 'What I build with', { fill: WHITE, bold: true })}
${rows.flatMap((row, r) => row.map((b) => block({ ...b, size: at.size, vanish, isHot: r === 1 }))).join('')}`,
  };
}

function drawClosing(isPhone, still) {
  const [width, height, x, y, size] = isPhone ? [420, 150, 44, 66, 25] : [846, 150, 423, 88, 32];
  const route = isPhone ? 'M14 0V58' : 'M423 0V34';
  const anchor = isPhone ? 'start' : 'middle';
  return {
    width, height, title: 'Open to jobs and collaborations',
    body: `${wire(route, { still })}<circle cx="${isPhone ? 14 : 423}" cy="${isPhone ? 58 : 34}" r="9" fill="${EMBER}"/>
${text(x, y, size, 'Open to jobs and collaborations', { fill: WHITE, bold: true, anchor })}
${text(x, y + 34, 18, 'LLM apps, RAG and agents especially.', { fill: STEEL, anchor })}`,
  };
}

function drawContact(label, isLeft) {
  return (isPhone) => {
    const [width, height] = isPhone ? [210, 120] : [423, 150];
    const [w, h] = isPhone ? [160, 58] : [280, 74];
    const x = isLeft ? width - w - (isPhone ? 14 : 30) : (isPhone ? 14 : 30);
    return {
      width, height, title: label,
      body: block({ x, y: 14, w, h, label, size: isPhone ? 21 : 26, vanish: [isLeft ? width : 0, height * 1.4], isHot: isLeft, depth: 0.16 }),
    };
  };
}

save('hero', drawHero);
PROJECTS.forEach((project, i) => save(project.file, drawProject(project, i)));
save('skills', drawSkills);
save('closing', drawClosing);
save('linkedin', drawContact('LinkedIn', true));
save('email', drawContact('Email me', false));
