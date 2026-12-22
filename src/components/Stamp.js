// 도감 도장 (react-native-svg). 장소 이름과 모은 날짜가 찍혀요.
import Svg, { Circle, G, Text as SvgText } from 'react-native-svg';
import { F } from '../theme.js';

const RED = '#E2563C';

export default function Stamp({ name, date, size = 84 }) {
  const day = date ? `${date.getMonth() + 1}.${date.getDate()}` : '';
  return (
    <Svg width={size} height={size} viewBox="-50 -50 100 100">
      <G transform="rotate(-8)">
        <Circle r="44" fill="none" stroke={RED} strokeWidth="5" />
        <Circle r="36" fill="none" stroke={RED} strokeWidth="1.5" />
        <SvgText y="-15" textAnchor="middle" fill={RED} fontSize="9" fontFamily={F.body}>
          정선 도감
        </SvgText>
        <SvgText y="7" textAnchor="middle" fill={RED} fontSize={name.length > 4 ? 15 : 18} fontFamily={F.display}>
          {name}
        </SvgText>
        <SvgText y="26" textAnchor="middle" fill={RED} fontSize="9" fontFamily={F.body}>
          {day}
        </SvgText>
      </G>
    </Svg>
  );
}
