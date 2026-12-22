// 와꾸 캐릭터 (react-native-svg): 노란 동그라미 몸에 선글라스
// <G> 안에 그려서 지도 Svg 안에서도, 혼자 Svg로도 쓸 수 있어요. x, y는 발끝 위치예요.
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

const INK = '#1E3A34';
const BODY = '#FFD23F';
const CHEEK = '#FF8A73';

export default function Wakku({ x = 0, y = 0, scale = 1, wave = false }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${scale})`}>
      <Ellipse cx="0" cy="1" rx="19" ry="5" fill={INK} opacity={0.25} />
      {/* 발 */}
      <Ellipse cx="-9" cy="-2.5" rx="7" ry="4.5" fill={INK} />
      <Ellipse cx="9" cy="-2.5" rx="7" ry="4.5" fill={INK} />
      {/* 손 흔들기 */}
      {wave && <Path d="M22 -30 L30 -45" stroke={INK} strokeWidth="4" strokeLinecap="round" />}
      {/* 동그란 몸 */}
      <Circle cx="0" cy="-28" r="25" fill={BODY} stroke={INK} strokeWidth="3.5" />
      <Path d="M-17 -39 Q-12 -47 -3 -49" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity={0.7} />
      {/* 볼 */}
      <Ellipse cx="-14" cy="-20" rx="4" ry="2.6" fill={CHEEK} opacity={0.8} />
      <Ellipse cx="14" cy="-20" rx="4" ry="2.6" fill={CHEEK} opacity={0.8} />
      {/* 선글라스 */}
      <Path d="M-24 -35 L-20 -34 M24 -35 L20 -34" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      <Path d="M-3 -33 Q0 -35.5 3 -33" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      <Path
        d="M-21 -36 H-3 Q-2 -36 -2.6 -34 L-4.2 -28.5 Q-5.2 -25.5 -9 -25.5 H-14 Q-19 -25.5 -20.2 -29.5 Z"
        fill={INK}
        stroke={INK}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <Path
        d="M21 -36 H3 Q2 -36 2.6 -34 L4.2 -28.5 Q5.2 -25.5 9 -25.5 H14 Q19 -25.5 20.2 -29.5 Z"
        fill={INK}
        stroke={INK}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* 렌즈 반짝임 */}
      <Path d="M-15 -33.5 L-11.5 -30 M11 -33.5 L14.5 -30" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity={0.85} />
      {/* 씩 웃는 입 */}
      <Path d="M-5 -16.5 Q1 -12 7 -17" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
    </G>
  );
}

// 혼자 쓰는 와꾸 그림 (말풍선 옆, 도감, 안내 창)
export function WakkuPic({ width = 96, wave = false }) {
  return (
    <Svg width={width} height={width * (62 / 60)} viewBox="-30 -58 60 62">
      <Wakku wave={wave} />
    </Svg>
  );
}

// 버스 창문 안에 보이는 작은 와꾸 얼굴
export function WakkuFace({ x = 0, y = 0, r = 6 }) {
  const s = r / 25;
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <Circle r="25" fill={BODY} stroke={INK} strokeWidth="4.5" />
      <Path d="M-21 -8 H-3 L-5 2 Q-6 5 -10 5 H-14 Q-19 5 -20 1 Z M21 -8 H3 L5 2 Q6 5 10 5 H14 Q19 5 20 1 Z" fill={INK} stroke={INK} strokeWidth="3" />
      <Path d="M-4 12 Q1 16 6 11" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
    </G>
  );
}
