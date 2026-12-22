// 와꾸 걸어가기: 정류장에서 관광지 입구까지 지도 위를 걸어가요
// 반경 100m 안에 들어가면 도착 인증 버튼이 켜져요
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { POINTS } from '../data/jeongseon.js';
import { distanceMeters, walkMinutes } from '../utils/geo.js';
import { C } from '../theme.js';
import { Btn, Pill, T } from '../components/ui.js';
import { WalkIcon } from '../components/Icons.js';

export const RADIUS = 100; // 도착 인증 반경(m)

export default function WalkSheet({ place, position, walking, onWalk, onVerify, onClose, onHeight }) {
  const insets = useSafeAreaInsets();
  const meters = distanceMeters(position, place);
  const inside = meters <= RADIUS;
  const minutes = walkMinutes(position, place);

  return (
    <View style={[st.sheet, { paddingBottom: insets.bottom + 16 }]} onLayout={(e) => onHeight?.(Math.round(e.nativeEvent.layout.height))}>
      <View style={st.head}>
        <T display size={21} style={{ flex: 1 }}>
          {place.name}까지 걸어가기
        </T>
        <Pill text={`+${POINTS.main}P`} bg={C.coral} color={C.white} />
      </View>

      <View style={st.dist}>
        <View style={st.icon}>
          <WalkIcon size={22} />
        </View>
        <View style={{ flex: 1 }}>
          <T size={13} color={C.inkSoft}>
            {place.name}까지
          </T>
          <T display size={28} style={{ lineHeight: 34 }} accessibilityLiveRegion="polite">
            {inside ? '도착!' : `${Math.round(meters)}m`}
          </T>
        </View>
        <T size={14} color={inside ? '#2F9E74' : C.inkSoft}>
          {inside ? '인증 반경 안이에요' : `걸어서 약 ${minutes}분`}
        </T>
      </View>

      <T size={13} color={C.inkSoft}>
        노란 원 안(반경 100m)에 들어가면 도착 인증 버튼이 켜져요
      </T>

      {!inside && <Btn label={walking ? '걷는 중…' : '와꾸 걸어가기'} disabled={walking} onPress={onWalk} />}
      <Btn label={inside ? '도착 인증하기' : '도착 인증하기 (100m 안에서 켜져요)'} variant={inside ? 'primary' : 'line'} disabled={!inside} onPress={onVerify} />
      {!walking && <Btn label="지도로 돌아가기" variant="line" small onPress={onClose} />}
    </View>
  );
}

const st = StyleSheet.create({
  sheet: {
    position: 'absolute',
    zIndex: 12,
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 20,
    paddingTop: 18,
    gap: 12,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderWidth: 3,
    borderBottomWidth: 0,
    borderColor: C.ink,
    backgroundColor: C.white,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dist: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 18, backgroundColor: C.bg },
  icon: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.mint, alignItems: 'center', justifyContent: 'center' },
});
