// 장소마다 다른 그림 (react-native-svg). 지도 위 표시와 도감에서 같이 써요.
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

const INK = '#17392D';

export function PlaceIcon({ id, muted = false }) {
  const o = muted ? 0.35 : 1;
  switch (id) {
    case 'skywalk': // 절벽 끝 유리 전망대와 동강
      return (
        <G opacity={o}>
          <Path d="M-17 15 V-3 L-9 -10 L-5 -7 V15 Z" fill="#8C6F4E" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <Path d="M-5 -9 H12 A5 5 0 0 1 12 1 H-5" fill="#BFE6E2" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <Path d="M-3 9 Q2 5 7 9 T17 9" fill="none" stroke="#3E9F98" strokeWidth="3" strokeLinecap="round" />
        </G>
      );
    case 'auraji': // 두 물줄기가 만나는 곳과 뗏목
      return (
        <G opacity={o}>
          <Path d="M-14 -16 C-12 -6 -5 -1 0 3 M14 -16 C12 -6 5 -1 0 3 M0 3 V16" fill="none" stroke="#3E9F98" strokeWidth="5" strokeLinecap="round" />
          <Rect x="3" y="5" width="12" height="6" rx="1" fill="#8C6F4E" stroke={INK} strokeWidth="2" transform="rotate(-12 9 8)" />
        </G>
      );
    case 'cave': // 산 속 동굴 입구와 금
      return (
        <G opacity={o}>
          <Path d="M-18 14 L-7 -12 L1 -3 L8 -14 L18 14 Z" fill="#7C8C7A" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <Path d="M-7 14 V7 A7 7 0 0 1 7 7 V14 Z" fill={INK} />
          <Path d="M8 -3 L13 -1 L12 4 L7 5 L4 1 Z" fill="#FFC23D" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        </G>
      );
    case 'mindung': // 억새 덮인 산
      return (
        <G opacity={o}>
          <Path d="M-18 14 Q0 -20 18 14 Z" fill="#EADBA8" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <Path d="M-7 9 Q-8 0 -13 -5 M0 8 Q0 -4 -3 -11 M7 9 Q8 0 13 -5" fill="none" stroke="#A88A3D" strokeWidth="2.2" strokeLinecap="round" />
        </G>
      );
    default:
      return null;
  }
}

// 화면에서 쓰는 동그란 배지
export function PlaceBadge({ id, size = 56, muted = false }) {
  return (
    <Svg width={size} height={size} viewBox="-30 -30 60 60">
      <Circle r="27" fill="#FFFFFF" stroke={muted ? '#A9B8A4' : INK} strokeWidth="3" />
      <PlaceIcon id={id} muted={muted} />
    </Svg>
  );
}
