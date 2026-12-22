// 두 위치 사이 거리(m) - 하버사인 공식
export function distanceMeters(a, b) {
  const R = 6371000;
  const rad = (deg) => (deg * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// 걸어서 몇 분 (1분에 약 67m)
export function walkMinutes(a, b) {
  return Math.ceil(distanceMeters(a, b) / 67);
}
