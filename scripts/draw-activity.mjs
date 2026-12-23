// Draws recent GitHub activity as 3D towers into art/activity*.svg.
// GitHub runs this every night. If GitHub does not answer it stops with an
// error and yesterday's picture stays on the page.
import { writeFileSync } from 'node:fs';
import { DUST_CSS, dust } from './layout.mjs';
import { ROBOT_CSS, flow, journey } from './robot.mjs';
import { box } from './shapes.mjs';
import { camera } from './space.mjs';
import { SKY, WHITE, ember, slate, steel, svgPage, text } from './theme.mjs';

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
    return `<g class="wave" style="animation-delay:${i * 130 - 9000}ms">${towers}</g>`;
  }).join('');
}

function drawActivity({ totalContributions, weeks }, isPhone, still) {
  const days = weeks.flatMap((week) => week.contributionDays);
  const busiest = Math.max(1, ...days.map((day) => day.contributionCount));
  const figures = [[totalContributions, 'contributions this past year'], [longestStreak(days), 'days, longest streak'], [busiest, 'on the busiest day']];
  const [width, height] = isPhone ? [420, 640] : [846, 480];
  const figure = ([value, label], i) => {
    const [x, y] = isPhone ? [56, 444 + i * 62] : [44, 196 + i * 92];
    const size = isPhone ? 42 : 54;
    const besideNumber = x + String(value).length * size * 0.6 + 12;
    return text(x, y, size, value, { fill: WHITE, bold: true })
      + (isPhone ? text(besideNumber, y - 4, 18, label) : text(x, y + 27, 18, label));
  };
  const path = isPhone ? flow([[24, 0], [24, height]]) : flow([[423, 0], [306, 200], [306, 330], [423, height]]);
  const { track, bit } = journey(path, { still, scale: isPhone ? 0.5 : 0.85 });
  const margin = isPhone ? 56 : 44;
  return svgPage({
    width, height, sky: SKY.slice(6, 8), title: `The city wakes up. GitHub activity: ${figures.map((f) => f.join(' ')).join(', ')}`,
    css: still ? '' : `${ROBOT_CSS}${DUST_CSS}.wave{animation:wave 9s ease-in-out infinite}@keyframes wave{0%,14%,100%{transform:translateY(0)}7%{transform:translateY(-22px)}}`,
    body: `${still ? '' : dust(width, height, 8)}${track}${text(margin, 52, isPhone ? 26 : 32, 'The city wakes up', { fill: WHITE, bold: true })}${text(margin, isPhone ? 80 : 84, 18, 'Each tower is one day on GitHub')}${figures.map(figure).join('')}
<g transform="translate(${isPhone ? '236 260) scale(.78' : '600 285) scale(.98'})">${drawTowers(weeks.slice(-WEEKS_SHOWN), busiest)}</g>
${text(isPhone ? margin : 802, isPhone ? 610 : 456, 16, `The last ${WEEKS_SHOWN} weeks`, { anchor: isPhone ? 'start' : 'end' })}${bit}`,
  });
}

const calendar = await readCalendar();
for (const [name, isPhone, still] of [['activity', false, false], ['activity-phone', true, false], ['activity-still', false, true]]) {
  writeFileSync(new URL(`../art/${name}.svg`, import.meta.url), drawActivity(calendar, isPhone, still));
}
