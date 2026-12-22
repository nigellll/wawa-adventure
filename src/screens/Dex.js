// ⑦ 정선 도감: 관광지 도장 4칸, 와꾸 레벨, 오늘의 모험 기록, 하루 요약
import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { PLACES } from '../data/jeongseon.js';
import { levelInfo } from '../utils/game.js';
import { formatTime } from '../utils/time.js';
import { C } from '../theme.js';
import { Btn, Panel, Pill, Sticker, T } from '../components/ui.js';
import { PlaceBadge } from '../components/PlaceIcon.js';
import Stamp from '../components/Stamp.js';
import { WakkuPic } from '../components/Wakku.js';

const DOT = { start: C.white, bus: C.sun, arrive: C.white, visit: C.coral, end: C.mint };

export default function Dex({ stamps, points, log, dayDone, beforeTrip = false, onBack, onFinishDay, onNewAdventure }) {
  const [openId, setOpenId] = useState(null);
  const level = levelInfo(points);
  const stampCount = PLACES.filter((p) => stamps[p.id]).length;

  const todayRides = log.filter((e) => e.type === 'bus').length;
  const todayVisits = log.filter((e) => e.type === 'visit').length;
  const todayPoints = log.reduce((sum, e) => sum + (e.points ?? 0), 0);
  const opened = PLACES.find((p) => p.id === openId);

  return (
    <Panel
      kicker="와꾸의 여행 기록"
      title="정선 도감"
      onBack={onBack}
      backLabel={beforeTrip ? '시작 화면으로 돌아가기' : '필드맵으로 돌아가기'}
      right={<Pill text={`${stampCount}/${PLACES.length}`} bg={C.ink} color={C.sun} size={18} />}
    >
      <Sticker style={st.level}>
        <WakkuPic width={60} />
        <View style={{ flex: 1, gap: 6 }}>
          <T size={15}>
            와꾸{' '}
            <T display size={22}>
              Lv.{level.level}
            </T>
          </T>
          <View style={st.bar}>
            <View style={[st.fill, { width: `${Math.round(level.progress * 100)}%` }]} />
          </View>
          <T size={13} color={C.inkSoft}>
            {level.isMax ? `${points}P · 최고 레벨` : `${points} / ${level.to}P`}
          </T>
        </View>
      </Sticker>

      <T display size={19} style={{ marginTop: 6 }}>
        관광지 도장
      </T>
      <View style={st.grid}>
        {PLACES.map((place) => {
          const got = stamps[place.id];
          return (
            <Pressable
              key={place.id}
              style={[st.slot, got && st.slotGot]}
              onPress={() => setOpenId(openId === place.id ? null : place.id)}
              accessibilityRole="button"
              accessibilityState={{ expanded: openId === place.id }}
            >
              {got ? (
                <Stamp name={place.stampName} date={new Date(got.date)} size={84} />
              ) : (
                <View style={st.empty}>
                  <PlaceBadge id={place.id} size={44} muted />
                </View>
              )}
              <T display size={15}>
                {got ? place.name : '???'}
              </T>
            </Pressable>
          );
        })}
      </View>
      {opened && (
        <View style={st.detail}>
          <T display size={17}>
            {stamps[opened.id] ? opened.name : '아직 못 간 곳'}
          </T>
          <T size={14} style={{ marginTop: 4, lineHeight: 22 }}>
            {stamps[opened.id] ? `${opened.summary} ${opened.detail}` : '와와버스를 타고 찾아가면 도장과 이야기가 열려요.'}
          </T>
        </View>
      )}

      {beforeTrip ? (
        <Btn label="모험 떠나기" onPress={onNewAdventure} style={{ marginTop: 8 }} />
      ) : (
        <>
          <T display size={19} style={{ marginTop: 6 }}>
            오늘의 모험 기록
          </T>
          {log.length === 0 ? (
            <T size={15} color={C.inkSoft}>
              아직 기록이 없어요.
            </T>
          ) : (
            <View style={{ gap: 4 }}>
              {log.map((entry, i) => (
                <View key={i} style={st.item}>
                  <View style={[st.dot, { backgroundColor: DOT[entry.type] ?? C.white }]} />
                  <T display size={15} style={{ width: 52 }}>
                    {formatTime(entry.t)}
                  </T>
                  <View style={{ flex: 1, gap: 6 }}>
                    <T size={14}>
                      {entry.text}
                      {entry.points ? (
                        <T display size={14} color={C.coralDeep}>
                          {' '}+{entry.points}P
                        </T>
                      ) : null}
                    </T>
                    {entry.photo ? <Image source={{ uri: entry.photo }} style={st.photo} accessibilityLabel={`${entry.text} 기념 사진`} /> : null}
                  </View>
                </View>
              ))}
            </View>
          )}

          <T display size={19} style={{ marginTop: 6 }}>
            하루 요약
          </T>
          <View style={st.summary}>
            {[
              ['탄 와와버스', `${todayRides}번`],
              ['들른 관광지', `${todayVisits}곳`],
              ['오늘 얻은 포인트', `${todayPoints}P`],
            ].map(([k, v]) => (
              <View key={k} style={st.sumBox}>
                <T size={12} color={C.inkSoft} style={{ textAlign: 'center' }}>
                  {k}
                </T>
                <T display size={22}>
                  {v}
                </T>
              </View>
            ))}
          </View>

          {dayDone ? (
            <View style={{ gap: 10, marginTop: 8 }}>
              <View style={st.done}>
                <T size={14}>오늘 여행 기록을 저장했어요. 남은 도장은 다음 정선 여행에서 채워요.</T>
              </View>
              <Btn label="새 모험 준비하기" onPress={onNewAdventure} />
            </View>
          ) : (
            <View style={{ gap: 10, marginTop: 8 }}>
              {stampCount < PLACES.length && <Btn label="남은 도장 모으러 가기" onPress={onBack} />}
              <Btn label="오늘 여행 마치기" variant="line" onPress={onFinishDay} />
            </View>
          )}
        </>
      )}
    </Panel>
  );
}

const st = StyleSheet.create({
  level: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 14 },
  bar: { height: 16, borderWidth: 2.5, borderColor: C.ink, borderRadius: 999, backgroundColor: C.white, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: C.coral },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  slot: {
    width: '48%',
    alignItems: 'center',
    gap: 6,
    paddingTop: 14,
    paddingBottom: 12,
    borderWidth: 2.5,
    borderStyle: 'dashed',
    borderColor: C.dash,
    borderRadius: 22,
    backgroundColor: C.white,
  },
  slotGot: { borderStyle: 'solid', borderWidth: 3, borderColor: C.ink, backgroundColor: C.pickBg },
  empty: { width: 84, height: 84, borderRadius: 42, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' },
  detail: { paddingHorizontal: 16, paddingVertical: 14, borderRadius: 20, backgroundColor: C.mintSoft },
  item: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingVertical: 6 },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2.5, borderColor: C.ink, marginTop: 4 },
  photo: { width: '100%', height: 140, borderRadius: 14 },
  summary: { flexDirection: 'row', gap: 8 },
  sumBox: { flex: 1, alignItems: 'center', gap: 4, paddingVertical: 12, paddingHorizontal: 6, borderWidth: 2.5, borderColor: C.ink, borderRadius: 18, backgroundColor: C.white },
  done: { paddingHorizontal: 14, paddingVertical: 12, borderRadius: 16, backgroundColor: C.mintSoft },
});
