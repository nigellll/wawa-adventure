// 하루 요약: 오늘 여행 마치기 전에 탄 버스, 들른 곳, 다닌 길을 한 번에 보여 줘요
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Polyline } from 'react-native-svg';
import { MAP_H, MAP_W, PLACES, ROAD_LINES, STOPS } from '../data/jeongseon.js';
import { toPoints } from '../utils/route.js';
import { formatTime } from '../utils/time.js';
import { C, FILL } from '../theme.js';
import { Btn, Sticker, T } from '../components/ui.js';
import { BusIcon } from '../components/Icons.js';
import { WakkuPic } from '../components/Wakku.js';

const short = (name) => name.split('(')[0];

// 오늘 기록에서 다닌 길 뽑기: 출발 → 들른 관광지 → 지금 있는 곳
function dayPath(log, position) {
  const steps = [];
  for (const e of log) {
    if (e.type === 'start') steps.push({ t: e.t, name: e.text.replace('에서 모험 시작', ''), kind: 'start' });
    if (e.type === 'visit') steps.push({ t: e.t, name: e.text.replace(' 도착 인증', ''), kind: 'visit' });
  }
  const last = log[log.length - 1];
  const here = short(position.label.replace(' 정류장', '').replace(' 입구', ''));
  if (steps.length && steps[steps.length - 1].name !== here) steps.push({ t: last.t, name: here, kind: 'now' });
  return steps;
}

export default function DaySummary({ log, stamps, position, onFinish, onBack }) {
  const insets = useSafeAreaInsets();
  const rides = log.filter((e) => e.type === 'bus');
  const visits = log.filter((e) => e.type === 'visit');
  const points = log.reduce((sum, e) => sum + (e.points ?? 0), 0);
  const riddenRoutes = rides.map((e) => e.routeId);
  const left = PLACES.filter((p) => !stamps[p.id]).length;
  const steps = dayPath(log, position);
  const today = new Date();

  return (
    <View style={[st.screen, { paddingTop: insets.top + 16 }]}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 24, gap: 16 }}>
        <View style={{ alignItems: 'center', gap: 2 }}>
          <T size={14} color={C.inkSoft}>
            {today.getMonth() + 1}월 {today.getDate()}일 정선 여행
          </T>
          <T display size={30}>
            오늘의 하루 요약
          </T>
        </View>

        <View style={st.hello}>
          <WakkuPic width={84} wave />
          <View style={st.bubble}>
            <T display size={19}>
              {visits.length > 0 ? '오늘 정말 잘 돌아다녔다!' : '다음엔 꼭 도장 받자!'}
            </T>
          </View>
        </View>

        <View style={st.stats}>
          {[
            ['탄 와와버스', rides.length, '번'],
            ['들른 관광지', visits.length, '곳'],
            ['얻은 포인트', points, 'P'],
          ].map(([k, v, unit]) => (
            <Sticker key={k} radius={20} drop={4} outerStyle={{ flex: 1 }} style={st.stat}>
              <T size={12} color={C.inkSoft}>
                {k}
              </T>
              <T display size={28} style={{ lineHeight: 34 }}>
                {v}
                <T display size={15}>
                  {unit}
                </T>
              </T>
            </Sticker>
          ))}
        </View>

        <Sticker radius={24} style={st.route}>
          <T display size={18}>
            오늘 다닌 길
          </T>
          <View style={{ flexDirection: 'row', gap: 14 }}>
            {/* 작은 지도: 탄 버스 길은 노랗게, 들른 곳은 빨갛게 */}
            <View style={st.mini}>
              <Svg width={110} height={156} viewBox={`0 0 ${MAP_W} ${MAP_H}`}>
                {Object.entries(ROAD_LINES).map(([id, line]) => (
                  <Polyline
                    key={id}
                    points={toPoints(line)}
                    fill="none"
                    stroke={riddenRoutes.includes(id) ? C.sun : '#FFFFFF'}
                    strokeWidth={riddenRoutes.includes(id) ? 40 : 26}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ))}
                {Object.values(STOPS).map((s) => (
                  <Circle key={s.id} cx={s.x} cy={s.y} r="26" fill={C.white} stroke={C.ink} strokeWidth="10" />
                ))}
                {PLACES.map((p) => (
                  <Circle key={p.id} cx={p.x} cy={p.y} r="40" fill={stamps[p.id] ? C.coral : '#B9CBC1'} stroke={C.ink} strokeWidth="10" />
                ))}
              </Svg>
            </View>
            {/* 시간순 목록 */}
            <View style={{ flex: 1, justifyContent: 'center' }}>
              {steps.map((step, i) => (
                <View key={i}>
                  {i > 0 && (
                    <View style={st.between}>
                      <View style={st.line} />
                      <BusIcon size={14} color={C.inkSoft} />
                    </View>
                  )}
                  <View style={st.step}>
                    <View style={[st.dot, step.kind === 'visit' && { backgroundColor: C.coral }, step.kind === 'start' && { backgroundColor: C.sun }]} />
                    <T display size={16} style={{ flex: 1 }}>
                      {step.name}
                    </T>
                    <T size={13} color={C.inkSoft}>
                      {formatTime(step.t)}
                    </T>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </Sticker>

        <View style={st.left}>
          <T size={15} style={{ textAlign: 'center' }}>
            {left > 0 ? (
              <>
                남은 도장{' '}
                <T display size={16} color={C.coralDeep}>
                  {left}곳
                </T>
                은 다음 정선 여행에서!
              </>
            ) : (
              '정선 도장을 모두 모았어요!'
            )}
          </T>
        </View>

        <Btn label="기록 저장하고 마치기" onPress={onFinish} />
        <Btn label="조금 더 여행하기" variant="line" onPress={onBack} />
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  screen: { ...FILL, zIndex: 15, backgroundColor: C.bg },
  hello: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 8 },
  bubble: { marginBottom: 26, paddingHorizontal: 16, paddingVertical: 10, borderWidth: 3, borderColor: C.ink, borderRadius: 22, borderBottomLeftRadius: 6, backgroundColor: C.white },
  stats: { flexDirection: 'row', gap: 8 },
  stat: { alignItems: 'center', paddingVertical: 12, gap: 2 },
  route: { padding: 16, gap: 12 },
  mini: { width: 110, height: 156, borderRadius: 16, overflow: 'hidden', backgroundColor: C.land },
  step: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2.5, borderColor: C.ink, backgroundColor: C.white },
  between: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 5, height: 22 },
  line: { width: 3, height: 22, borderRadius: 2, backgroundColor: C.line },
  left: { paddingHorizontal: 16, paddingVertical: 12, borderRadius: 18, backgroundColor: C.sunSoft },
});
