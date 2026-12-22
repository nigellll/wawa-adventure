// 와와버스 (react-native-svg). x, y는 바퀴가 닿는 위치, dir은 1이면 오른쪽, -1이면 왼쪽을 봐요.
import { Circle, Ellipse, G, Rect } from 'react-native-svg';
import { WakkuFace } from './Wakku.js';

const INK = '#1E3A34';

export default function Bus({ x = 0, y = 0, dir = 1, scale = 1 }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${dir * scale} ${scale})`}>
      <Ellipse cx="0" cy="1" rx="42" ry="6" fill={INK} opacity={0.28} />
      {/* 차체 */}
      <Rect x="-41" y="-48" width="82" height="40" rx="14" fill="#FFD23F" stroke={INK} strokeWidth="3" />
      <Rect x="-39.5" y="-23" width="79" height="6" fill={INK} />
      {/* 창문 */}
      <Rect x="-33" y="-40" width="15" height="12" rx="4" fill="#E4F3F0" stroke={INK} strokeWidth="2" />
      <Rect x="-14" y="-40" width="15" height="12" rx="4" fill="#E4F3F0" stroke={INK} strokeWidth="2" />
      <Rect x="5" y="-40" width="28" height="14" rx="4" fill="#E4F3F0" stroke={INK} strokeWidth="2" />
      {/* 운전석 창으로 보이는 와꾸 */}
      <WakkuFace x={19} y={-31.5} r={6.5} />
      {/* 전조등 */}
      <Rect x="35" y="-17" width="5" height="5" rx="1.5" fill="#FFF3C4" stroke={INK} strokeWidth="1.5" />
      {/* 바퀴 */}
      <Circle cx="-23" cy="-8" r="8" fill={INK} />
      <Circle cx="-23" cy="-8" r="3" fill="#E4F3F0" />
      <Circle cx="23" cy="-8" r="8" fill={INK} />
      <Circle cx="23" cy="-8" r="3" fill="#E4F3F0" />
    </G>
  );
}
