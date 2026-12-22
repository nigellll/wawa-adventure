// 경로(점 배열) 계산 도구
// 점 하나는 [x, y] 형태의 배열이에요. 좌표 단위는 지도 SVG 좌표예요.

// 꺾인 점 몇 개를 부드러운 곡선 위의 촘촘한 점들로 바꿔요 (Catmull-Rom 곡선)
export function smoothLine(points, steps = 10) {
  const result = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? points[i + 1];
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      result.push([
        catmullRom(p0[0], p1[0], p2[0], p3[0], t),
        catmullRom(p0[1], p1[1], p2[1], p3[1], t),
      ]);
    }
  }
  result.push(points[points.length - 1]);
  return result;
}

function catmullRom(a, b, c, d, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
}

// 두 점 사이 거리
function distance(a, b) {
  return Math.hypot(b[0] - a[0], b[1] - a[1]);
}

// 경로 전체 길이
export function lineLength(line) {
  let total = 0;
  for (let i = 1; i < line.length; i++) {
    total += distance(line[i - 1], line[i]);
  }
  return total;
}

// 출발점부터 t 지점(0 = 출발, 1 = 도착)까지의 경로만 잘라서 돌려줘요
// 버스가 지나온 길을 색칠할 때 사용해요
export function sliceLine(line, t) {
  const target = lineLength(line) * Math.min(Math.max(t, 0), 1);
  const result = [line[0]];
  let walked = 0;

  for (let i = 1; i < line.length; i++) {
    const step = distance(line[i - 1], line[i]);
    if (walked + step >= target) {
      const ratio = step === 0 ? 0 : (target - walked) / step;
      result.push([
        line[i - 1][0] + (line[i][0] - line[i - 1][0]) * ratio,
        line[i - 1][1] + (line[i][1] - line[i - 1][1]) * ratio,
      ]);
      return result;
    }
    walked += step;
    result.push(line[i]);
  }
  return result;
}

// 경로의 t 지점 좌표 (버스 위치)
export function pointAt(line, t) {
  const sliced = sliceLine(line, t);
  const [x, y] = sliced[sliced.length - 1];
  return { x, y };
}

// 천천히 출발해서 천천히 멈추는 움직임 (0~1 → 0~1)
export function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

// SVG <polyline>의 points 속성 문자열로 바꾸기
export function toPoints(line) {
  return line.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

// 점 p가 경로에서 얼마나 떨어져 있는지 (경로 점이 촘촘하다고 보고 가장 가까운 점까지 거리)
export function distanceToLine(p, line) {
  let min = Infinity;
  for (const q of line) {
    min = Math.min(min, distance(p, q));
  }
  return min;
}
