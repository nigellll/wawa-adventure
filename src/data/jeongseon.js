import { smoothLine } from '../utils/route.js';
import { SPOTS, STATIONS } from './timetable.js';

// 정선 필드맵 크기 (SVG 좌표 단위)
export const MAP_W = 1000;
export const MAP_H = 1420;

// 좌표 안내
// lat, lng: 실제 위치(대략값). 도착 인증 거리 계산에 써요. 실제로 쓰기 전에 지도에서 한 번 더 확인해 주세요.
// x, y: 그림 지도 위 자리. 게임 지도라 실제 위치를 비율로 옮긴 뒤 겹치지 않게 조금씩 떨어뜨렸어요.

// 환승 중심 정류장
export const HUB = 'terminal';

// 와와버스 정류장
export const STOPS = {
  terminal: { id: 'terminal', name: '정선터미널', lat: 37.3806, lng: 128.6616, x: 300, y: 610 },
  yeoryang: { id: 'yeoryang', name: '여량(아우라지)', lat: 37.4672, lng: 128.7177, x: 525, y: 215 },
  byeongbang: { id: 'byeongbang', name: '아리힐스(병방치)', lat: 37.3625, lng: 128.6468, x: 250, y: 800 },
  hwaam: { id: 'hwaam', name: '화암동굴', lat: 37.3445, lng: 128.7815, x: 760, y: 790 },
  mindung: { id: 'mindung', name: '민둥산역(증산)', lat: 37.2468, lng: 128.7562, x: 615, y: 1250 },
  // 정선역 앞 정류장: 정선터미널까지 버스로 약 10분
  station: { id: 'station', name: '정선역', lat: 37.3754, lng: 128.6595, x: 215, y: 665 },
};

// 출발 지점 (기차역)
export const STARTS = [
  {
    id: 'jeongseon-station',
    name: '정선역',
    stop: 'station',
    lat: 37.3754,
    lng: 128.6595,
    x: 215,
    y: 665,
    note: '역 앞에서 와와버스를 타고 정선터미널로 가요',
  },
  {
    id: 'mindung-station',
    name: '민둥산역',
    stop: 'mindung',
    lat: 37.2463,
    lng: 128.7552,
    x: 545,
    y: 1300,
    note: '민둥산역 앞에서 와와버스를 타요',
  },
];

// 모험 스타일: 고른 스타일에 맞는 관광지가 추천 퀘스트가 돼요
export const STYLES = [
  { id: 'nature', name: '느긋하게 걷기', desc: '강가와 산길을 천천히 걸어요' },
  { id: 'story', name: '이야기 따라가기', desc: '아리랑과 금광 이야기를 찾아가요' },
  { id: 'view', name: '탁 트인 전망 보기', desc: '높은 곳에서 정선을 내려다봐요' },
];

// 관광지 (메인 퀘스트)
// 장소 정보 출처: 한국관광공사·정선군 관광 안내 자료와 관련 기사 (2026년 11월 확인)
export const PLACES = [
  {
    id: 'auraji',
    name: '아우라지',
    stampName: '아우라지',
    stop: 'yeoryang',
    lat: 37.4699,
    lng: 128.7145,
    x: 450,
    y: 150,
    styles: ['nature', 'story'],
    minStay: 60,
    goal: '두 물줄기가 만나는 아우라지 강가에서 도착 인증하기',
    summary: '송천과 골지천, 두 물줄기가 만나 어우러지는 곳이에요.',
    detail: '정선아리랑의 발상지로 알려져 있어요. 옛날에는 남한강 물길로 목재를 나르던 뗏목이 이곳에서 출발했어요.',
  },
  {
    id: 'skywalk',
    name: '병방치 스카이워크',
    stampName: '스카이워크',
    stop: 'byeongbang',
    lat: 37.3567,
    lng: 128.6413,
    x: 160,
    y: 875,
    styles: ['view'],
    minStay: 60,
    goal: '유리 바닥 전망대에서 한반도 모양 밤섬을 보고 도착 인증하기',
    summary: '해발 583m 절벽 끝에 11m 튀어나온 U자형 유리 전망대예요.',
    detail: '발아래로 동강이 한반도 모양의 밤섬을 감싸 흐르는 풍경이 보여요. 근처에서 짚와이어도 탈 수 있어요.',
  },
  {
    id: 'cave',
    name: '화암동굴',
    stampName: '화암동굴',
    stop: 'hwaam',
    lat: 37.3425,
    lng: 128.7788,
    x: 850,
    y: 735,
    styles: ['story'],
    minStay: 90,
    goal: '옛 금광 동굴 입구에서 도착 인증하기',
    summary: '옛 금광과 석회동굴이 함께 있는 테마형 동굴이에요.',
    detail: '일제강점기에 금을 캐던 천포광산이었는데, 금을 캐다가 석회동굴이 발견됐어요. 동굴 길이는 1,803m예요.',
  },
  {
    id: 'mindung',
    name: '민둥산',
    stampName: '민둥산',
    stop: 'mindung',
    lat: 37.2496,
    lng: 128.7608,
    x: 715,
    y: 1170,
    styles: ['nature', 'view'],
    minStay: 120,
    goal: '억새 능선으로 오르는 등산로 입구에서 도착 인증하기',
    summary: '해발 1,119m, 가을이면 정상 능선이 억새로 덮이는 산이에요.',
    detail:
      '전국 5대 억새 군락지 가운데 하나로, 매년 가을 민둥산 은빛억새축제가 열려요. 정상 근처에서는 석회암 지대에 생긴 돌리네 지형도 볼 수 있어요.',
  },
];

// 노선은 정선터미널(a)과 각 정류장(b)을 오가요. fromA는 a에서, fromB는 b에서 출발하는 시각이에요.
// ---------- 노선과 시간표 ----------
// 시간표는 timetable.js (정선·고한사북 공영버스터미널 와와버스 운행시간표를 정리한 것)에서 가져와요.
// 모든 노선은 정선터미널(terminal)에서 각 정류장으로 오가요. 다른 관광지로 가려면 정선터미널에서 갈아타요.

// timetable.js의 관광지 id → 앱 정류장 id
const SPOT_STOP = { aura: 'yeoryang', hwaam: 'hwaam', mindungsan: 'mindung', byeongbangchi: 'byeongbang' };

// 지도에 그릴 버스 길 (정선터미널 → 정류장, 중간 지점만)
const ROADS = {
  yeoryang: [[335, 525], [385, 425], [445, 325], [495, 255]],
  byeongbang: [[310, 690], [280, 750]],
  hwaam: [[385, 640], [485, 665], [595, 715], [690, 765]],
  mindung: [[345, 720], [395, 880], [460, 1030], [545, 1160]],
  station: [[258, 632]],
};

// ['10-1', '10:45', '남평'] → { time, no, note, est }
// 메모가 est(추정)나 시연용이면 표에 없는 값이라 est: true로 표시해요
function bus([no, time, memo = '']) {
  const est = memo === 'est' || memo === '시연용';
  return { time, no, note: est ? '' : memo, est };
}

const byTime = (a, b) => (a.time < b.time ? -1 : a.time > b.time ? 1 : 0);

export const ROUTES = [
  ...SPOTS.map((spot) => {
    const stop = SPOT_STOP[spot.id];
    return {
      id: stop,
      a: 'terminal',
      b: stop,
      minutes: spot.travelMin,
      estTravel: spot.id !== 'mindungsan', // 민둥산만 표에서 계산한 소요 시간이고 나머지는 추정값
      fromA: spot.toSpot.map(bus).sort(byTime), // 정선터미널 → 정류장
      fromB: spot.fromSpot.map(bus).sort(byTime), // 정류장 → 정선터미널
      road: ROADS[stop],
    };
  }),
  {
    id: 'station',
    a: 'terminal',
    b: 'station',
    minutes: STATIONS.jeongseon.travelMin,
    estTravel: true,
    fromA: STATIONS.jeongseon.fromHub.map(bus).sort(byTime), // 정선터미널 → 정선역
    fromB: STATIONS.jeongseon.toHub.map(bus).sort(byTime), // 정선역 → 정선터미널
    road: ROADS.station,
  },
];

export const ROAD_LINES = Object.fromEntries(
  ROUTES.map((r) => {
    const a = STOPS[r.a];
    const b = STOPS[r.b];
    return [r.id, smoothLine([[a.x, a.y], ...r.road, [b.x, b.y]], 10)];
  }),
);

// 퀘스트 보상
export const POINTS = { main: 300, bus: 100 };

// 와꾸 레벨: 이 포인트를 넘으면 다음 레벨
export const LEVELS = [0, 300, 700, 1200, 1800, 2500];

// 버스를 타는 동안 보여 줄 와와버스 이야기
// 출처: 쿠키뉴스 2025.6.23, 2026.7.14
export const BUS_TIPS = [
  '2025년 7월부터 정선 군내 모든 와와버스 노선이 무료예요. 관광객도 무료로 탈 수 있어요.',
  '와와버스는 정선군이 직접 운영하는 공영버스예요.',
  '2025년 한 해 동안 약 98만 8천 명이 와와버스를 탔어요.',
];
