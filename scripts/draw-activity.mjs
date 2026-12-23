// Draws recent GitHub activity as 3D towers into art/activity*.svg.
// GitHub runs this every night. If GitHub does not answer it stops with an
// error and yesterday's picture stays on the page.
import { writeFileSync } from 'node:fs';
import { PULSE_CSS, wire } from './layout.mjs';
import { box } from './shapes.mjs';
import { camera } from './space.mjs';
import { WHITE, ember, slate, steel, svgPage, text } from './theme.mjs';

const USER = process.env.PROFILE_USER ?? 'Keshav16G';
const TIME_LIMIT_MS = 20_000;
const WEEKS_SHOWN = 16;
const CELL = 25;
const TALLEST = 130;
const PAINT = { NONE: slate, FIRST_QUARTILE: steel, SECOND_QUARTILE: steel, THIRD_QUARTILE: ember, FOURTH_QUARTILE: ember };

async function readCalendar() {
  const query = `query($user:String!){user(login:$user){contributionsCollection{contributionCalendar{
    totalContributions weeks{contributionDays{weekday contributionCount contributionLevel}}}}}}`;
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${process.env.GITHUB_TOKEN}` },
    body: JSON.stringify({ query, variables: { user: USER } }),
    signal: AbortSignal.timeout(TIME_LIMIT_MS),
  });
  const answer = await response.json();
  const calendar = answer.data?.user?.contributionsCollection.contributionCalendar;
  if (!calendar) throw new Error(`No contributions for ${USER}: ${JSON.stringify(answer.errors ?? answer.message)}`);
  return calendar;
}

function longestStreak(days) {
  let [longest, running] = [0, 0];
  for (const day of days) {
    running = day.contributionCount > 0 ? running + 1 : 0;
    longest = Math.max(longest, running);
  }
  return longest;
}

function drawTowers(weeks, busiest) {
  const view = camera({ pose: () => ({ yaw: -28, pitch: 34 }), seconds: 1, still: true });
  return weeks.map((week, i) => {
    const towers = week.contributionDays.map(({ weekday, contributionCount: count, contributionLevel: level }) => {
      const tall = count ? 10 + TALLEST * Math.sqrt(count / busiest) : 4;
      const at = [(i - (WEEKS_SHOWN - 1) / 2) * CELL, tall / 2, (weekday - 3) * CELL];
      return view.solid(box({ at, size: [CELL - 4, tall, CELL - 4], material: PAINT[level] }));
    }).join('');
    return `<g class="rise" style="animation-delay:${i * 60}ms">${towers}</g>`;
  }).join('');
}

function drawActivity({ totalContributions, weeks }, isPhone, still) {
  const days = weeks.flatMap((week) => week.contributionDays);
  const busiest = Math.max(1, ...days.map((day) => day.contributionCount));
  const figures = [[totalContributions, 'contributions this past year'], [longestStreak(days), 'days, longest streak'], [busiest, 'on the busiest day']];
  const [width, height] = isPhone ? [420, 560] : [846, 430];
  const figure = ([value, label], i) => {
    const [x, y] = isPhone ? [44, 372 + i * 66] : [44, 138 + i * 96];
    const size = isPhone ? 42 : 54;
    const besideNumber = x + String(value).length * size * 0.6 + 12;
    return text(x, y, size, value, { fill: WHITE, bold: true })
      + (isPhone ? text(besideNumber, y - 4, 18, label) : text(x, y + 27, 18, label));
  };
  const spine = isPhone ? 'M14 0V560' : 'M423 0V22Q423 46 399 46H42Q18 46 18 70V360Q18 384 42 384H399Q423 384 423 408V430';
  return svgPage({
    width, height, title: `GitHub activity: ${figures.map((f) => f.join(' ')).join(', ')}`,
    css: still ? '' : `${PULSE_CSS}.rise{animation:rise .8s cubic-bezier(.2,.8,.2,1) backwards}@keyframes rise{from{opacity:0;transform:translateY(-70px)}}`,
    body: `${wire(spine, { still })}${figures.map(figure).join('')}
<g transform="translate(${isPhone ? '222 200) scale(.82' : '586 245) scale(1.08'})">${drawTowers(weeks.slice(-WEEKS_SHOWN), busiest)}</g>
${text(isPhone ? 44 : 802, isPhone ? 534 : 412, isPhone ? 16 : 16, `The last ${WEEKS_SHOWN} weeks, one tower per day`, { anchor: isPhone ? 'start' : 'end' })}`,
  });
}

const calendar = await readCalendar();
for (const [name, isPhone, still] of [['activity', false, false], ['activity-phone', true, false], ['activity-still', false, true]]) {
  writeFileSync(new URL(`../art/${name}.svg`, import.meta.url), drawActivity(calendar, isPhone, still));
}
