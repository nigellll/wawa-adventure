import AsyncStorage from '@react-native-async-storage/async-storage';
import { LEVELS, STARTS } from '../data/jeongseon.js';

// 와꾸 레벨 계산
export function levelInfo(points) {
  let level = 1;
  for (let i = 0; i < LEVELS.length; i++) {
    if (points >= LEVELS[i]) level = i + 1;
  }
  const from = LEVELS[level - 1];
  const to = LEVELS[level] ?? from;
  const progress = to === from ? 1 : (points - from) / (to - from);
  return { level, from, to, progress, isMax: to === from };
}

// 정류장·관광지·기차역을 와꾸 위치로 쓰기 좋은 모양으로
export function pointOf(spot, label = spot.name) {
  return { lat: spot.lat, lng: spot.lng, x: spot.x, y: spot.y, label };
}

export function startOf(setup) {
  return STARTS.find((s) => s.id === setup.startId);
}

// 휴대폰 저장소(AsyncStorage)에 기록 저장하고 불러오기
// 웹 버전의 localStorage 대신 써요. 저장과 불러오기가 비동기(await)예요.
const SAVE_KEY = 'wakku-adventure';

export async function loadSave() {
  try {
    const text = await AsyncStorage.getItem(SAVE_KEY);
    return text ? JSON.parse(text) : {};
  } catch {
    return {};
  }
}

export async function writeSave(data) {
  try {
    await AsyncStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // 저장할 수 없으면 그냥 넘어가요
  }
}

export async function clearSave() {
  try {
    await AsyncStorage.removeItem(SAVE_KEY);
  } catch {
    // 무시
  }
}
