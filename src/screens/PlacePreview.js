// 빛기둥 미리보기: 지도에서 관광지를 누르면 아래에서 장소 카드가 올라와요
// 지금 갈 수 있는지, 다음 버스, 머물 수 있는 시간을 먼저 보여 주고 바로 예약하거나 걸어갈 수 있어요
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { POINTS, STOPS } from '../data/jeongseon.js';
import { busName } from '../utils/plan.js';
import { distanceMeters, walkMinutes } from '../utils/geo.js';
import { formatDuration, formatTime } from '../utils/time.js';
import { C, FILL } from '../theme.js';
import { Btn, Pill, T } from '../components/ui.js';
import { PlaceBadge } from '../components/PlaceIcon.js';
import { BusIcon, ClockIcon, WalkIcon } from '../components/Icons.js';

const short = (name) => name.split('(')[0];

const STATUS = {
  recommend: { text: '내 스타일 추천', bg: C.ink, color: C.sun },
  open: { text: '갈 수 있어요', bg: C.mintSoft, color: C.ink },
  far: { text: '오늘은 시간 부족', bg: '#E8EFEB', color: '#7D9289' },
  done: { text: '도장 받음', bg: C.coral, color: C.white },
};

function InfoRow({ icon, children, bg = C.bg }) {
  return (
    <View style={[st.info, { backgroundColor: bg }]}>
      <View style={st.infoIcon}>{icon}</View>
      <View style={{ flex: 1 }}>{children}</View>
    </View>
  );
}

export default function PlacePreview({ place, status, plan, here, position, stamp, onReserve, onWalk, onClose, onHeight }) {
  const insets = useSafeAreaInsets();
  const tag = STATUS[status];
  const first = plan?.go?.legs[0];
  const meters = distanceMeters(position, place);

  return (
    <View style={st.wrap}>
      {/* 빈 곳을 누르면 닫혀요 */}
      <Pressable style={FILL} onPress={onClose} accessibilityLabel="미리보기 닫기" />
      <View style={[st.sheet, { paddingBottom: insets.bottom + 16 }]} onLayout={(e) => onHeight?.(Math.round(e.nativeEvent.layout.height))}>
        <View style={st.handle} />
        <View style={st.head}>
          <PlaceBadge id={place.id} size={60} muted={status === 'far'} />
          <View style={{ flex: 1, gap: 4 }}>
            <T display size={23}>
              {place.name}
            </T>
            <Pill text={tag.text} bg={tag.bg} color={tag.color} size={12} />
          </View>
          {status !== 'done' && <Pill text={`+${POINTS.main}P`} bg={C.coral} color={C.white} />}
        </View>

        <T size={14} color={C.inkSoft} style={{ lineHeight: 21 }}>
          {place.summary}
        </T>

        {status === 'done' && (
          <InfoRow icon={<ClockIcon size={20} />}>
            <T size={14}>{stamp?.date ? `${stamp.date}에 도장을 받았어요` : '이미 도장을 받았어요'}</T>
          </InfoRow>
        )}

        {status !== 'done' && here && (
          <InfoRow icon={<WalkIcon size={20} />}>
            <T size={14}>
              지금 정류장에서 걸어서{' '}
              <T display size={15}>
                약 {walkMinutes(position, place)}분 ({Math.round(meters)}m)
              </T>
            </T>
          </InfoRow>
        )}

        {status !== 'done' && !here && plan?.go && (
          <InfoRow icon={<BusIcon size={20} />}>
            <T size={14}>
              다음 버스{' '}
              <T display size={15}>
                {formatTime(first.dep)} {busName(first)}
              </T>
              {plan.go.legs.length > 1 ? ' → 정선터미널 환승' : ''} → {formatTime(plan.go.arrive)} {short(STOPS[place.stop].name)} 도착
            </T>
          </InfoRow>
        )}

        {status !== 'done' && plan?.stay !== undefined && (
          <InfoRow icon={<ClockIcon size={20} />} bg={status === 'far' ? '#F3F5F3' : C.bg}>
            <T size={14}>
              머물 수 있는 시간{' '}
              <T display size={15} color={status === 'far' ? C.coralDeep : C.ink}>
                {plan.stay > 0 ? formatDuration(plan.stay) : '없음'}
              </T>{' '}
              · 둘러보기 {formatDuration(place.minStay)}
            </T>
          </InfoRow>
        )}

        {status === 'far' && (
          <T size={14} color={C.coralDeep}>
            {plan?.reason || '떠나는 시간 안에 다녀오기 어려워요'}
          </T>
        )}

        <View style={{ gap: 10, marginTop: 4 }}>
          {status !== 'done' && here && <Btn label="걸어서 찾아가기" onPress={onWalk} />}
          {status !== 'done' && status !== 'far' && !here && plan?.go && (
            <Btn label={`${formatTime(first.dep)} ${busName(first)} 예약하기`} onPress={() => onReserve(plan.go.legs)} />
          )}
          <Btn label="닫기" variant="line" small onPress={onClose} />
        </View>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { ...FILL, zIndex: 12, justifyContent: 'flex-end', backgroundColor: 'rgba(30,58,52,0.25)' },
  sheet: {
    paddingHorizontal: 20,
    paddingTop: 10,
    gap: 12,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderWidth: 3,
    borderBottomWidth: 0,
    borderColor: C.ink,
    backgroundColor: C.white,
  },
  handle: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: C.line, marginBottom: 2 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  info: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 16 },
  infoIcon: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
});
