// ④ 버스 접근 알림: 출발 10분 전에 떠요. 남은 시간은 1초마다 다시 계산돼요
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { POINTS, STOPS } from '../data/jeongseon.js';
import { walkMinutes } from '../utils/geo.js';
import { busName } from '../utils/plan.js';
import { formatTime } from '../utils/time.js';
import { C, FILL } from '../theme.js';
import { Btn, Sticker, T } from '../components/ui.js';
import { BusIcon, WalkIcon } from '../components/Icons.js';

export default function BusAlert({ reservation, now, position, hasLater, onBoard, onGuide, onPostpone }) {
  const from = STOPS[reservation.from];
  const to = STOPS[reservation.to];
  const leftSec = Math.max(0, Math.round((reservation.dep - now) * 60));
  const gone = now > reservation.dep + 1;
  const walk = walkMinutes(position, from);
  const ratio = Math.min(1, leftSec / 600);
  const R = 80;
  const circle = 2 * Math.PI * R;
  const insets = useSafeAreaInsets();

  return (
    <View style={[st.backdrop, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }]}>
      <Sticker radius={32} drop={6} outerStyle={{ width: '100%' }} style={st.card}>
        <View style={st.tag}>
          <BusIcon size={18} />
          <T display size={15}>
            {formatTime(reservation.dep)} {busName(reservation)} {to.name}행
          </T>
        </View>
        <T display size={28} style={{ textAlign: 'center', lineHeight: 36 }}>
          {gone ? '버스가 떠났어요' : '와와버스가 곧 와요!'}
        </T>

        {/* 남은 시간 링 */}
        <View style={st.ring}>
          <Svg width={196} height={196} viewBox="0 0 196 196">
            <Circle cx="98" cy="98" r={R} fill={C.sunSoft} stroke={C.line} strokeWidth="20" />
            <Circle
              cx="98"
              cy="98"
              r={R}
              fill="none"
              stroke={C.sun}
              strokeWidth="20"
              strokeLinecap="round"
              strokeDasharray={`${circle} ${circle}`}
              strokeDashoffset={circle * (1 - ratio)}
              transform="rotate(-90 98 98)"
            />
            <Circle cx="98" cy="98" r="91" fill="none" stroke={C.ink} strokeWidth="3" />
            <Circle cx="98" cy="98" r="69" fill="none" stroke={C.ink} strokeWidth="3" />
          </Svg>
          <View style={st.ringText}>
            <T display size={46} style={{ lineHeight: 52 }}>
              {Math.floor(leftSec / 60)}:{String(leftSec % 60).padStart(2, '0')}
            </T>
            <T size={14} color={C.inkSoft}>
              출발까지
            </T>
          </View>
        </View>

        <View style={st.walk}>
          <View style={st.walkIcon}>
            <WalkIcon size={22} />
          </View>
          <View style={{ flex: 1 }}>
            <T size={15}>
              {from.name}까지 걸어서 {walk === 0 ? '바로 앞' : `${walk}분`}
            </T>
            {!gone && walk * 60 > leftSec && (
              <T display size={15} color={C.coralDeep}>
                지금 출발해야 해요
              </T>
            )}
          </View>
        </View>

        {!gone && <Btn label={`탔어요! +${POINTS.bus}P`} big onPress={onBoard} style={{ alignSelf: 'stretch' }} />}
        <View style={st.row}>
          {!gone && <Btn label="길 안내" variant="line" small onPress={onGuide} style={{ flex: 1 }} />}
          <Btn label={hasLater ? '다음 버스로 미루기' : '예약 취소'} variant="line" small onPress={onPostpone} style={{ flex: 1.4 }} />
        </View>
      </Sticker>
    </View>
  );
}

const st = StyleSheet.create({
  backdrop: { ...FILL, zIndex: 20, justifyContent: 'flex-end', padding: 16, backgroundColor: 'rgba(30,58,52,0.55)' },
  card: { paddingHorizontal: 18, paddingTop: 22, paddingBottom: 20, gap: 14, alignItems: 'center' },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 5, borderRadius: 999, borderWidth: 2.5, borderColor: C.ink, backgroundColor: C.sun },
  ring: { width: 196, height: 196 },
  ringText: { ...FILL, alignItems: 'center', justifyContent: 'center' },
  walk: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 18, backgroundColor: C.bg },
  walkIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.mint, alignItems: 'center', justifyContent: 'center' },
  row: { alignSelf: 'stretch', flexDirection: 'row', gap: 10 },
});
