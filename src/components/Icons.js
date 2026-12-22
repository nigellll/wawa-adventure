// 버튼에 쓰는 작은 아이콘들 (react-native-svg)
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { C } from '../theme.js';

const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };

function Icon({ size = 20, color = C.ink, children }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" color={color}>
      {children}
    </Svg>
  );
}

export function BookIcon(props) {
  return (
    <Icon {...props}>
      <Path d="M4 5 Q4 3 6 3 H19 V19 H6 Q4 19 4 21 Z" {...line} />
      <Path d="M4 21 Q4 19 6 19 H19 V21 Z" fill="currentColor" />
      <Circle cx="11.5" cy="10" r="3.2" {...line} />
    </Icon>
  );
}

export function MapIcon(props) {
  return (
    <Icon {...props}>
      <Path d="M3 6 L9 3.5 L15 6 L21 3.5 V18 L15 20.5 L9 18 L3 20.5 Z M9 3.5 V18 M15 6 V20.5" {...line} />
    </Icon>
  );
}

export function PinIcon(props) {
  return (
    <Icon {...props}>
      <Path d="M12 21 C12 21 5 14.5 5 9.5 A7 7 0 0 1 19 9.5 C19 14.5 12 21 12 21 Z" {...line} />
      <Circle cx="12" cy="9.5" r="2.5" fill="currentColor" />
    </Icon>
  );
}

export function BackIcon(props) {
  return (
    <Icon size={22} {...props}>
      <Path d="M15 4 L7 12 L15 20" {...line} strokeWidth="2.8" />
    </Icon>
  );
}

export function StopIcon(props) {
  return (
    <Icon {...props}>
      <Path d="M8 22 V12" {...line} />
      <Rect x="3" y="2" width="16" height="10" rx="2.5" {...line} />
      <Path d="M7 7 H15" {...line} />
    </Icon>
  );
}

export function ListIcon(props) {
  return (
    <Icon {...props}>
      <Path d="M9 6 H20 M9 12 H20 M9 18 H20" {...line} />
      <Circle cx="4.5" cy="6" r="1.4" fill="currentColor" />
      <Circle cx="4.5" cy="12" r="1.4" fill="currentColor" />
      <Circle cx="4.5" cy="18" r="1.4" fill="currentColor" />
    </Icon>
  );
}

export function ClockIcon(props) {
  return (
    <Icon {...props}>
      <Circle cx="12" cy="12" r="9" {...line} />
      <Path d="M12 7 V12 L15.5 14" {...line} />
    </Icon>
  );
}

export function WalkIcon(props) {
  return (
    <Icon {...props}>
      <Circle cx="13" cy="4" r="2" fill="currentColor" />
      <Path d="M11 8 L8 12 L10 14 M11 8 L14 10 L17 11 M11 8 L11 14 L9 21 M11 14 L14 17 L15 21" {...line} />
    </Icon>
  );
}

export function ForwardIcon(props) {
  return (
    <Icon {...props}>
      <Path d="M4 6 L11 12 L4 18 Z M12 6 L19 12 L12 18 Z" fill="currentColor" />
    </Icon>
  );
}

export function CameraIcon(props) {
  return (
    <Icon {...props}>
      <Path d="M4 7 H8 L10 4.5 H14 L16 7 H20 V19 H4 Z" {...line} />
      <Circle cx="12" cy="13" r="3.5" {...line} />
    </Icon>
  );
}

export function GearIcon(props) {
  return (
    <Icon {...props}>
      <Circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <Path
        d="M12 2.5 V5 M12 19 V21.5 M2.5 12 H5 M19 12 H21.5 M5.3 5.3 L7.1 7.1 M16.9 16.9 L18.7 18.7 M5.3 18.7 L7.1 16.9 M16.9 7.1 L18.7 5.3"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </Icon>
  );
}

export function TrainIcon(props) {
  return (
    <Icon size={26} {...props}>
      <Rect x="5" y="3" width="14" height="14" rx="4" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <Path d="M5 11 H19 M8 21 L10 17 M16 21 L14 17" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </Icon>
  );
}

export function CheckIcon(props) {
  return (
    <Icon size={16} {...props}>
      <Path d="M5 12 L10 17 L19 7" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </Icon>
  );
}

// 버스 아이콘
export function BusIcon(props) {
  return (
    <Icon size={22} {...props}>
      <Rect x="3" y="4" width="18" height="13" rx="3" fill="none" stroke="currentColor" strokeWidth="2" />
      <Path d="M3 11 H21 M8 4 V11 M15 4 V11" fill="none" stroke="currentColor" strokeWidth="2" />
      <Circle cx="7.5" cy="18.5" r="2" fill="currentColor" />
      <Circle cx="16.5" cy="18.5" r="2" fill="currentColor" />
    </Icon>
  );
}

// 여행 스타일 아이콘
export function StyleIcon({ id, size = 24 }) {
  const l = { fill: 'none', stroke: C.ink, strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {id === 'nature' && <Path d="M5 19 C5 10 11 5 19 5 C19 13 14 19 5 19 Z M5 19 L13 11" {...l} />}
      {id === 'story' && <Path d="M4 6 Q8 4 12 6 Q16 4 20 6 V19 Q16 17 12 19 Q8 17 4 19 Z M12 6 V19" {...l} />}
      {id === 'view' && <Path d="M3 19 L9 9 L13 14 L16 10 L21 19 Z" {...l} />}
      {id === 'view' && <Circle cx="17" cy="5" r="2" fill={C.ink} />}
    </Svg>
  );
}
