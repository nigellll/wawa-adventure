// 시각 계산 도구
// 모든 시각은 '하루 중 몇 분째'인 숫자로 바꿔서 계산해요. 예: '10:45' → 645

export function toMin(text) {
  const [h, m] = text.split(':').map(Number);
  return h * 60 + m;
}

// 645 → '10:45'
export function formatTime(min) {
  const total = Math.floor(min);
  const h = Math.floor(total / 60) % 24;
  const m = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

// 95 → '1시간 35분'
export function formatDuration(min) {
  const total = Math.max(0, Math.round(min));
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h === 0) return `${m}분`;
  return m === 0 ? `${h}시간` : `${h}시간 ${m}분`;
}

// 지금 컴퓨터 시각을 분으로
export function currentMinutes() {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;
}

// 오늘 날짜 'YYYY-MM-DD'
export function todayText() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
