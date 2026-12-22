// ⑥ 퀘스트 클리어: 도장 메달, 포인트와 경험치, 도감 진행도
import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PLACES, POINTS } from '../data/jeongseon.js';
import { levelInfo } from '../utils/game.js';
import { C, FILL } from '../theme.js';
import { Btn, Pill, T } from '../components/ui.js';
import Stamp from '../components/Stamp.js';

export default function ClearScreen({ place, points, stampCount, onNext, onDex }) {
  const before = levelInfo(points - POINTS.main);
  const now = levelInfo(points);
  const levelUp = now.level > before.level;
  const insets = useSafeAreaInsets();

  // 도장이 쾅 찍히는 움직임
  const pop = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(pop, { toValue: 1, friction: 5, tension: 90, useNativeDriver: true }).start();
  }, [pop]);
  const scale = pop.interpolate({ inputRange: [0, 1], outputRange: [1.8, 1] });

  return (
    <View style={[st.screen, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}>
      <Pill text="퀘스트 클리어" bg={C.white} border size={16} style={{ alignSelf: 'center', paddingHorizontal: 16 }} />
      <T display size={34} style={{ textAlign: 'center', lineHeight: 42 }}>
        {place.name}
      </T>

      <View style={st.medal}>
        <Animated.View style={{ opacity: pop, transform: [{ scale }] }}>
          <Stamp name={place.stampName} date={new Date()} size={150} />
        </Animated.View>
      </View>

      <T display size={34} color={C.coralDeep}>
        +{POINTS.main}P
      </T>
      <View style={st.xp}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <T display size={17}>와꾸 Lv.{now.level}</T>
          {levelUp && <Pill text="레벨 업!" bg={C.ink} color={C.sun} size={14} />}
        </View>
        <View style={st.bar}>
          <View style={[st.fill, { width: `${Math.round(now.progress * 100)}%` }]} />
        </View>
        <T size={13} color={C.inkSoft}>
          {now.isMax ? '최고 레벨이에요' : `${points} / ${now.to}P`}
        </T>
      </View>

      <T size={15}>
        정선 도감 {stampCount}/{PLACES.length}
      </T>

      <View style={st.actions}>
        <Btn label="다음 퀘스트 찾기" onPress={onNext} />
        <Btn label="도감 보러 가기" variant="line" onPress={onDex} />
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  screen: { ...FILL, zIndex: 15, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24, backgroundColor: C.sun },
  medal: { width: 196, height: 196, borderRadius: 98, borderWidth: 3, borderColor: C.ink, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  xp: { width: '100%', maxWidth: 300, gap: 6 },
  bar: { height: 16, borderWidth: 2.5, borderColor: C.ink, borderRadius: 999, backgroundColor: C.white, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: C.coral },
  actions: { alignSelf: 'stretch', gap: 10, marginTop: 8 },
});
