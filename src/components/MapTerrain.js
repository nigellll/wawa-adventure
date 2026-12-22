// 지도 배경: 땅, 강, 나무, 산, 마을 (react-native-svg)
// 한 번만 그리고 다시 그리지 않도록 memo로 감싸요 (버스가 움직일 때 배경은 그대로)
import { memo } from 'react';
import Svg, { Circle, Ellipse, G, Path, Polyline, Rect } from 'react-native-svg';
import { MAP_W, MAP_H, PLACES, STOPS, STARTS, ROAD_LINES } from '../data/jeongseon.js';
import { smoothLine, distanceToLine, toPoints } from '../utils/route.js';

// 강: 송천과 골지천이 아우라지에서 만나 조양강·동강이 되어 정선읍과 병방치 아래를 지나요
const SONGCHEON = smoothLine([[360, -30], [390, 60], [425, 130], [455, 185]], 8);
const GOLJICHEON = smoothLine([[610, -30], [565, 60], [505, 130], [455, 185]], 8);
const MAIN_RIVER = smoothLine(
  [
    [455, 185], [430, 280], [395, 380], [335, 470], [262, 560], [228, 625], [205, 705], [190, 790],
    [205, 870], [165, 935], [105, 925], [92, 862], [52, 832], [0, 870], [-40, 950],
  ],
  8,
);
const RIVERS = [
  { line: SONGCHEON, width: 26 },
  { line: GOLJICHEON, width: 26 },
  { line: MAIN_RIVER, width: 40 },
];

// 같은 지도가 매번 똑같이 나오도록 씨앗값을 정해 둔 난수
function seededRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// 길, 강, 정류장 근처는 비워 두기
const AVOID_LINES = [...Object.values(ROAD_LINES), SONGCHEON, GOLJICHEON, MAIN_RIVER];
const PLACE_POINTS = [...PLACES, ...Object.values(STOPS), ...STARTS].map((p) => [p.x, p.y]);

function isClear(x, y, gap) {
  if (distanceToLine([x, y], PLACE_POINTS) < gap + 60) return false;
  return AVOID_LINES.every((line) => distanceToLine([x, y], line) > gap);
}

const random = seededRandom(20261126);

// 산: 격자 위에 조금씩 흩어 놓아요
const MOUNTAINS = [];
for (let y = 40; y < MAP_H + 90; y += 88) {
  for (let x = 0; x < MAP_W + 70; x += 100) {
    const size = 70 + random() * 70;
    const mx = x + (random() - 0.5) * 60;
    const my = y + (random() - 0.5) * 50;
    if (isClear(mx, my - size * 0.35, size * 0.5 + 16)) {
      MOUNTAINS.push({ x: mx, y: my, size, tone: Math.floor(random() * 3) });
    }
  }
}
MOUNTAINS.sort((a, b) => a.y - b.y); // 아래쪽 산이 앞에 오도록

// 나무: 산 사이사이를 채워요
const TREES = [];
for (let y = 20; y < MAP_H; y += 44) {
  for (let x = 10; x < MAP_W; x += 42) {
    if (random() < 0.4) continue;
    const tx = x + (random() - 0.5) * 30;
    const ty = y + (random() - 0.5) * 30;
    if (isClear(tx, ty, 24)) TREES.push({ x: tx, y: ty, size: 8 + random() * 6 });
  }
}

// 마을 집 (정선읍과 여량 쪽)
const HOUSES = [
  [355, 585], [385, 600], [368, 560], [342, 545],
  [580, 200], [600, 230], [560, 170],
];

// 들판 색 얼룩
const MEADOWS = [
  [180, 330, 210, 150], [820, 450, 190, 140], [430, 1060, 220, 150],
  [860, 1180, 170, 130], [140, 1260, 170, 120], [690, 610, 160, 110],
];

const TONES = [
  { fill: '#8ED9BC', stroke: '#5DBE97' },
  { fill: '#7ED6B5', stroke: '#5DBE97' },
  { fill: '#6CCBA6', stroke: '#4FAF88' },
];

// 동글동글한 산 하나 (둥근 꼭대기)
function hill(x, y, w, h) {
  return `M${x - w / 2} ${y} Q${x - w * 0.05} ${y - h * 2} ${x + w / 2} ${y} Z`;
}

function Mountain({ x, y, size, tone }) {
  const c = TONES[tone];
  const w = size * 0.9;
  const h = size * 0.62;
  return (
    <G>
      <Path d={hill(x + w * 0.42, y + 2, w * 0.8, h * 0.8)} fill={c.fill} stroke={c.stroke} strokeWidth="3" strokeLinejoin="round" />
      <Path d={hill(x, y, w, h)} fill={c.fill} stroke={c.stroke} strokeWidth="3" strokeLinejoin="round" />
      <Path
        d={`M${x - w * 0.22} ${y - h * 0.55} Q${x - w * 0.12} ${y - h * 0.82} ${x} ${y - h * 0.9}`}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinecap="round"
        opacity={0.55}
      />
    </G>
  );
}

// 와와버스 길도 배경에 함께 그려요 (변하지 않으니까)
function MapTerrain() {
  return (
    <Svg width={MAP_W} height={MAP_H} viewBox={`0 0 ${MAP_W} ${MAP_H}`} style={{ position: 'absolute', left: 0, top: 0 }}>
      <Rect width={MAP_W} height={MAP_H} fill="#CDEFD9" />
      {MEADOWS.map(([cx, cy, rx, ry], i) => (
        <Ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} fill={i % 2 ? '#E4F6DE' : '#B4E3C4'} />
      ))}

      {/* 강: 밝은 테두리 위에 물길 */}
      {RIVERS.map(({ line, width }, i) => (
        <Polyline
          key={`bank-${i}`}
          points={toPoints(line)}
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity={0.7}
          strokeWidth={width + 14}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
      {RIVERS.map(({ line, width }, i) => (
        <Polyline key={`water-${i}`} points={toPoints(line)} fill="none" stroke="#8FD3FF" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
      ))}

      {TREES.map((t, i) => (
        <Circle key={i} cx={t.x} cy={t.y - t.size * 0.6} r={t.size * 0.95} fill="#5DBE97" />
      ))}

      {MOUNTAINS.map((m, i) => (
        <Mountain key={i} {...m} />
      ))}

      {HOUSES.map(([x, y], i) => (
        <G key={i} transform={`translate(${x} ${y})`}>
          <Rect x="-11" y="-12" width="22" height="16" rx="4" fill="#FFFFFF" stroke="#1E3A34" strokeWidth="2.5" />
          <Path d="M-15 -10 Q0 -30 15 -10 Z" fill="#FF8A73" stroke="#1E3A34" strokeWidth="2.5" strokeLinejoin="round" />
        </G>
      ))}

      {/* 와와버스 길 */}
      {Object.entries(ROAD_LINES).map(([id, line]) => (
        <Polyline key={`c-${id}`} points={toPoints(line)} fill="none" stroke="#1E3A34" strokeOpacity={0.12} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {Object.entries(ROAD_LINES).map(([id, line]) => (
        <Polyline key={`r-${id}`} points={toPoints(line)} fill="none" stroke="#FFF7E0" strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </Svg>
  );
}

export default memo(MapTerrain);
