// ③ 와와버스 정류장: 행선지 카드마다 출발·도착 시각, 머물 수 있는 시간, 돌아오는 버스를 보여 줘요
import { StyleSheet, View } from 'react-native';
import { HUB, PLACES, POINTS, STOPS } from '../data/jeongseon.js';
import { busName, earliestTrip, planPlace } from '../utils/plan.js';
import { walkMinutes } from '../utils/geo.js';
import { formatDuration, formatTime } from '../utils/time.js';
import { startOf } from '../utils/game.js';
import { C } from '../theme.js';
import { Btn, Panel, Pill, Sticker, T } from '../components/ui.js';
import { PlaceBadge } from '../components/PlaceIcon.js';
import { BusIcon, ClockIcon, WalkIcon } from '../components/Icons.js';

const short = (name) => name.split('(')[0];

export default function StopScreen({ trip, stamps, onReserve, onVerify, onClose }) {
  const { stopId, now, setup, position } = trip;
  const stop = STOPS[stopId];
  const start = startOf(setup);
  const ctx = { stopId, position, now, setup };

  const placeCards = PLACES.filter((p) => !stamps[p.id]).map((place) => ({ place, plan: planPlace(place, ctx) }));
  // 추천 → 갈 수 있음 → 시간 부족 순서
  const rank = ({ place, plan }) => (plan.ok ? 0 : 2) + (place.styles.includes(setup.style) ? 0 : 1);
  placeCards.sort((a, b) => rank(a) - rank(b));

  // 돌아가는 버스 (기차역 쪽 정류장 방향)
  const homeTrip = stopId !== start.stop ? earliestTrip(stopId, start.stop, now + walkMinutes(position, stop)) : null;
  // 환승하러 정선터미널로 가는 버스
  const hubTrip = stopId !== HUB && start.stop !== HUB ? earliestTrip(stopId, HUB, now) : null;

  return (
    <Panel kicker="와와버스 정류장" title={stop.name} onBack={onClose} right={<Pill text={formatTime(now)} bg={C.ink} color={C.sun} size={18} />}>
      <View style={st.note}>
        <T size={14}>
          {formatTime(setup.leave)}까지 {start.name}에 돌아오는 버스만 보여 줘요
        </T>
      </View>

      {placeCards.map(({ place, plan }) =>
        plan.ok || place.stop === stopId ? (
          <PlaceCard
            key={place.id}
            place={place}
            plan={plan}
            here={place.stop === stopId}
            recommended={place.styles.includes(setup.style)}
            onReserve={onReserve}
            onVerify={onVerify}
          />
        ) : (
          <View key={place.id} style={st.off}>
            <View style={st.offIcon}>
              <ClockIcon size={26} color={C.muted} />
            </View>
            <View style={{ flex: 1 }}>
              <T display size={17} color="#7D9289">
                {place.name}
              </T>
              <T size={13} color="#7D9289">
                {plan.reason || '오늘 일정으로는 시간이 모자라요'}
              </T>
            </View>
          </View>
        ),
      )}

      {homeTrip && <ReturnCard title={`${start.name} 쪽으로 돌아가기`} trip={homeTrip} onReserve={onReserve} />}
      {hubTrip && !homeTrip?.legs.some((l) => l.to === HUB) && <ReturnCard title="정선터미널로 가기" trip={hubTrip} onReserve={onReserve} />}
      <T size={12} color={C.inkSoft} style={{ marginTop: 4 }}>
        시간표: 정선·고한사북 공영버스터미널 와와버스 운행시간표(2026). 도착 시각과 예상 표시가 붙은 출발 시각은 추정값이에요.
      </T>
      {placeCards.length === 0 && (
        <T size={15} color={C.inkSoft} style={st.empty}>
          도장을 모두 모았어요. 도감에서 오늘 여행을 마무리해요.
        </T>
      )}
    </Panel>
  );
}

// 점선 (iOS에서 한쪽 테두리 점선이 안 그려져서 작은 점을 늘어놓아요)
function Dots() {
  return (
    <View style={st.dots}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <View key={i} style={st.dot} />
      ))}
    </View>
  );
}

function PlaceCard({ place, plan, here, recommended, onReserve, onVerify }) {
  const first = plan.go?.legs[0];
  const MAX = 360; // 막대 끝 = 6시간
  const stayWidth = plan.stay ? Math.min(100, Math.max(4, (plan.stay / MAX) * 100)) : 0;
  const minLeft = Math.min(96, (place.minStay / MAX) * 100);

  return (
    <Sticker fill={recommended ? C.pickBg : C.white} style={st.card}>
      <View style={st.head}>
        <PlaceBadge id={place.id} size={52} />
        <View style={{ flex: 1, gap: 4 }}>
          <T display size={21}>
            {place.name}
          </T>
          <Pill text={recommended ? '내 스타일 추천' : '메인 퀘스트'} bg={recommended ? C.ink : C.mintSoft} color={recommended ? C.sun : C.ink} size={12} />
        </View>
        <Pill text={`+${POINTS.main}P`} bg={C.coral} color={C.white} />
      </View>

      {here ? (
        <View style={st.walk}>
          <WalkIcon size={20} />
          <T size={15}>여기서 걸어서 약 {plan.walkInside}분</T>
        </View>
      ) : (
        plan.go && (
          <View style={st.ride}>
            <View style={st.rideTime}>
              <T display size={26} style={{ lineHeight: 30 }}>
                {formatTime(plan.go.dep)}
              </T>
              <T size={12} color={C.inkSoft}>
                {busName(first)} 출발{first.est ? '(예상)' : ''}
              </T>
            </View>
            <View style={st.rideLine}>
              <Dots />
              <View style={st.rideBus}>
                <BusIcon size={18} />
              </View>
              <Dots />
            </View>
            <View style={st.rideTime}>
              <T display size={26} style={{ lineHeight: 30 }}>
                {formatTime(plan.go.arrive)}
              </T>
              <T size={12} color={C.inkSoft}>
                {plan.go.legs.length > 1 ? '환승 후 도착' : `${short(STOPS[place.stop].name)} 도착`}
              </T>
            </View>
          </View>
        )
      )}

      {!here && plan.go?.legs.length > 1 && (
        <View style={[st.box, { backgroundColor: C.sky }]}>
          <T size={14}>
            정선터미널에서{' '}
            <T display size={15}>
              {formatTime(plan.go.legs[1].dep)} {busName(plan.go.legs[1])} {short(STOPS[plan.go.legs[1].to].name)}행
            </T>
            으로 갈아타요
          </T>
        </View>
      )}

      {plan.stay !== undefined && (
        <View style={{ gap: 6 }}>
          <View style={st.stayBar}>
            <View style={[st.stayFill, { width: `${stayWidth}%` }]} />
            <View style={[st.stayKnob, { left: `${minLeft}%` }]} />
          </View>
          <T size={13} color={C.inkSoft}>
            머물 수 있는 시간{' '}
            <T display size={16}>
              {formatDuration(plan.stay)}
            </T>{' '}
            · 둘러보기 {formatDuration(place.minStay)}
          </T>
        </View>
      )}

      {plan.back && plan.back.legs.length > 0 && (
        <View style={[st.box, { backgroundColor: '#FFF0EC' }]}>
          <T size={14}>
            돌아오는 버스{' '}
            <T display size={15} color={C.coralDeep}>
              {formatTime(plan.back.dep)} {busName(plan.back.legs[0])}({short(STOPS[plan.back.legs[0].from].name)} 출발)
            </T>
            은 꼭 타요
          </T>
        </View>
      )}

      {here ? (
        <Btn label="걸어서 찾아가기" onPress={() => onVerify(place.id)} />
      ) : (
        <Btn label={`${formatTime(first.dep)} 버스 탑승 예약`} onPress={() => onReserve(plan.go.legs, place.id)} />
      )}
    </Sticker>
  );
}

function ReturnCard({ title, trip, onReserve }) {
  if (!trip) return null;
  const first = trip.legs[0];
  return (
    <View style={[st.card, st.returnCard]}>
      <View style={st.head}>
        <View style={st.returnIcon}>
          <BusIcon size={24} />
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <T display size={19}>
            {title}
          </T>
          <Pill text="이동 퀘스트" bg={C.mintSoft} size={12} />
        </View>
        <Pill text={`+${POINTS.bus}P`} bg={C.coral} color={C.white} />
      </View>
      <View style={st.walk}>
        <T size={15}>
          {formatTime(first.dep)} {busName(first)} 출발, {formatTime(first.arrive)} {STOPS[first.to].name} 도착
        </T>
      </View>
      <Btn label="탑승 예약" variant="line" onPress={() => onReserve(trip.legs, null)} />
    </View>
  );
}

const st = StyleSheet.create({
  note: { alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, backgroundColor: C.mintSoft },
  card: { padding: 16, gap: 14 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  walk: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16, backgroundColor: C.bg },
  ride: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 18, backgroundColor: C.bg },
  rideTime: { alignItems: 'center', gap: 2 },
  rideLine: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  dots: { flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dot: { width: 3.5, height: 3.5, borderRadius: 2, backgroundColor: C.ink },
  rideBus: { width: 34, height: 34, borderRadius: 17, borderWidth: 2.5, borderColor: C.ink, backgroundColor: C.sun, alignItems: 'center', justifyContent: 'center' },
  box: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16 },
  stayBar: { height: 14, borderWidth: 2.5, borderColor: C.ink, borderRadius: 999, backgroundColor: C.white, justifyContent: 'center' },
  stayFill: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 999, backgroundColor: C.mint },
  stayKnob: { position: 'absolute', top: -6, width: 4, height: 21, marginLeft: -2, borderRadius: 2, backgroundColor: C.coralDeep },
  returnCard: { borderWidth: 3, borderStyle: 'dashed', borderColor: C.ink, borderRadius: 24, backgroundColor: C.white },
  returnIcon: { width: 52, height: 52, borderRadius: 26, borderWidth: 2.5, borderColor: C.ink, backgroundColor: C.sun, alignItems: 'center', justifyContent: 'center' },
  off: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12, borderWidth: 2.5, borderColor: C.line, borderRadius: 20, backgroundColor: C.offBg },
  offIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#E8EFEB', alignItems: 'center', justifyContent: 'center' },
  empty: { padding: 20, borderWidth: 2.5, borderStyle: 'dashed', borderColor: C.dash, borderRadius: 20, textAlign: 'center' },
});
