import { HUB, ROUTES, STOPS, PLACES, STARTS } from '../data/jeongseon.js';
import { toMin } from './time.js';
import { walkMinutes } from './geo.js';

const TRANSFER = 5; // 정선터미널에서 갈아타는 데 필요한 시간(분)

// from → to 노선 찾기 (forward: 정선터미널에서 나가는 방향인지)
export function findRoute(from, to) {
  for (const route of ROUTES) {
    if (route.a === from && route.b === to) return { route, forward: true };
    if (route.b === from && route.a === to) return { route, forward: false };
  }
  return null;
}

// from에서 to로 가는 버스 목록 [{ dep(분), no(노선번호), note(메모), est(추정 시각) }]
function departures(from, to) {
  const found = findRoute(from, to);
  if (!found) return [];
  const list = found.forward ? found.route.fromA : found.route.fromB;
  return list.map((b) => ({ dep: toMin(b.time), no: b.no, note: b.note, est: b.est }));
}

// 화면에 보여 줄 버스 이름: 10-1번, 셔틀버스
export function busName(leg) {
  if (!leg?.no) return '와와버스';
  return leg.no === '셔틀' ? '셔틀버스' : `${leg.no}번`;
}

// 버스 한 번 타는 구간 (leg)
function leg(from, to, bus) {
  const { route } = findRoute(from, to);
  return {
    from,
    to,
    dep: bus.dep,
    arrive: bus.dep + route.minutes,
    routeId: route.id,
    no: bus.no, // 노선번호 (예: 10-1)
    note: bus.note,
    est: bus.est, // 표에 없어서 추정한 출발 시각
    estArrive: route.estTravel, // 소요 시간이 추정값이라 도착 시각도 예상
  };
}

// after 시각 이후 가장 먼저 출발하는 버스
export function nextLeg(from, to, after) {
  const bus = departures(from, to).find((b) => b.dep >= after);
  return bus ? leg(from, to, bus) : null;
}

// arriveBy 시각까지 도착하는 버스 중 가장 늦게 출발하는 버스
function latestLeg(from, to, arriveBy) {
  const found = findRoute(from, to);
  if (!found) return null;
  const list = departures(from, to).filter((b) => b.dep + found.route.minutes <= arriveBy);
  return list.length ? leg(from, to, list[list.length - 1]) : null;
}

// 가장 빨리 가는 방법 (직행, 아니면 정선터미널에서 갈아타기)
export function earliestTrip(from, to, after) {
  if (from === to) return { legs: [], dep: after, arrive: after };
  if (findRoute(from, to)) {
    const l = nextLeg(from, to, after);
    return l && { legs: [l], dep: l.dep, arrive: l.arrive };
  }
  const first = nextLeg(from, HUB, after);
  const second = first && nextLeg(HUB, to, first.arrive + TRANSFER);
  return second ? { legs: [first, second], dep: first.dep, arrive: second.arrive } : null;
}

// arriveBy까지 돌아가려면 가장 늦게 타야 하는 버스
export function latestTrip(from, to, arriveBy) {
  if (from === to) return { legs: [], dep: arriveBy, arrive: arriveBy };
  if (findRoute(from, to)) {
    const l = latestLeg(from, to, arriveBy);
    return l && { legs: [l], dep: l.dep, arrive: l.arrive };
  }
  const second = latestLeg(HUB, to, arriveBy);
  const first = second && latestLeg(from, HUB, second.dep - TRANSFER);
  return first ? { legs: [first, second], dep: first.dep, arrive: second.arrive } : null;
}

// 관광지 퀘스트 계획: 지금 가면 몇 시에 도착하고, 얼마나 머물 수 있고, 어떤 버스로 돌아와야 하는지
export function planPlace(place, { stopId, position, now, setup }) {
  const start = STARTS.find((s) => s.id === setup.startId);
  const placeStop = STOPS[place.stop];
  const homeStop = STOPS[start.stop];
  const walkToBoard = position ? walkMinutes(position, STOPS[stopId]) : 0;
  const walkInside = walkMinutes(placeStop, place); // 정류장 ↔ 관광지
  const walkHome = walkMinutes(homeStop, start); // 정류장 → 기차역
  const deadline = setup.leave - walkHome;

  const go = earliestTrip(stopId, place.stop, now + (place.stop === stopId ? 0 : walkToBoard));
  if (!go) return { ok: false, reason: '오늘 가는 버스가 끝났어요' };

  const arriveAtPlace = place.stop === stopId ? now + walkToPlace(position, place, walkInside) : go.arrive + walkInside;
  const back = latestTrip(place.stop, start.stop, deadline);
  if (!back) return { ok: false, go, reason: '돌아오는 버스가 없어요' };

  const stay = back.dep - walkInside - arriveAtPlace;
  return {
    ok: stay >= place.minStay,
    reason: stay >= place.minStay ? '' : '떠나는 시간 안에 다녀오기 어려워요',
    go,
    back,
    stay,
    arriveAtPlace,
    walkInside,
  };
}

function walkToPlace(position, place, fallback) {
  return position ? walkMinutes(position, place) : fallback;
}

// 모험 준비 화면에서 고른 조건으로 할 수 있는 퀘스트 수
export function countPlayable(setup, now, stamps = {}) {
  const start = STARTS.find((s) => s.id === setup.startId);
  return PLACES.filter((p) => !stamps[p.id] && planPlace(p, { stopId: start.stop, position: start, now, setup }).ok).length;
}
