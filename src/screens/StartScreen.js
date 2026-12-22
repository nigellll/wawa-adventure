// 0 시작 화면: 모험 떠나기, 내 정선 도감 보기, 시연 설정(톱니 버튼)
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { C, FILL } from '../theme.js';
import { Btn, CircleBtn, Pill, Sticker, T } from '../components/ui.js';
import { GearIcon } from '../components/Icons.js';
import Wakku from '../components/Wakku.js';
import Bus from '../components/Bus.js';

const CLOCK_OPTIONS = ['09:00', '10:00', '11:00', '13:00', '15:00', 'real'];

export default function StartScreen({ clockStart, onClockChange, hasRecord, onStart, onOpenDex, onReset }) {
  const [showSettings, setShowSettings] = useState(false);
  const insets = useSafeAreaInsets();

  return (
    <View style={st.screen}>
      {/* 풍경 그림: 화면 아래쪽에 맞춰 채워요 */}
      <Svg style={FILL} viewBox="0 0 390 844" preserveAspectRatio="xMidYMax slice">
        <Circle cx="318" cy="96" r="34" fill="#FFE98A" />
        <G fill="#FFFFFF">
          <Rect x="24" y="330" width="96" height="30" rx="15" />
          <Circle cx="56" cy="330" r="20" />
          <Circle cx="86" cy="326" r="16" />
          <Rect x="256" y="370" width="110" height="32" rx="16" />
          <Circle cx="292" cy="368" r="22" />
          <Circle cx="328" cy="370" r="15" />
        </G>
        <Ellipse cx="80" cy="560" rx="200" ry="120" fill="#9ED9B8" />
        <Ellipse cx="330" cy="540" rx="190" ry="130" fill="#7ED6B5" />
        <Path d="M210 450 C 190 500, 250 530, 220 580 S 170 640, 200 700" fill="none" stroke="#8FD3FF" strokeWidth="26" strokeLinecap="round" />
        <Ellipse cx="195" cy="760" rx="300" ry="170" fill="#5DBE97" />
        <Path d="M-20 700 C 80 660, 180 690, 260 670 S 380 640, 420 650" fill="none" stroke="#FFF7E0" strokeWidth="22" strokeLinecap="round" />
        <Path d="M-20 700 C 80 660, 180 690, 260 670 S 380 640, 420 650" fill="none" stroke="#FFD23F" strokeWidth="5" strokeLinecap="round" strokeDasharray="0.1 13" />
        <Bus x={300} y={664} dir={-1} scale={0.95} />
        <Wakku x={150} y={650} scale={2.6} wave />
      </Svg>

      <CircleBtn onPress={() => setShowSettings(true)} label="시연 설정" size={46} style={[st.gear, { top: insets.top + 12 }]}>
        <GearIcon size={24} />
      </CircleBtn>

      <View style={[st.title, { top: insets.top + 44 }]}>
        <Pill text="와와버스 타고 떠나는 정선 여행" bg={C.white} border size={16} style={{ alignSelf: 'center', paddingHorizontal: 16, paddingVertical: 6 }} />
        <T display size={64} style={{ lineHeight: 68, textAlign: 'center' }}>
          {'와꾸의\n모험'}
        </T>
      </View>

      <View style={[st.actions, { bottom: insets.bottom + 20 }]}>
        <Btn label="모험 떠나기" big onPress={onStart} />
        <Btn label="내 정선 도감 보기" variant="line" onPress={onOpenDex} />
      </View>

      {showSettings && (
        <Pressable style={[st.backdrop, { paddingBottom: insets.bottom + 16 }]} onPress={() => setShowSettings(false)}>
          <Pressable onPress={() => {}} style={{ width: '100%' }}>
            <Sticker radius={28} drop={6} style={st.sheet}>
              <T display size={22}>
                시연 설정
              </T>
              <T display size={16}>
                앱 시계 시작 시각
              </T>
              <View style={st.options}>
                {CLOCK_OPTIONS.map((t) => (
                  <Pressable
                    key={t}
                    onPress={() => onClockChange(t)}
                    style={[st.option, clockStart === t && st.optionOn]}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: clockStart === t }}
                  >
                    <T display size={16}>
                      {t === 'real' ? '지금 시각' : t}
                    </T>
                  </Pressable>
                ))}
              </View>
              <T size={13} color={C.inkSoft}>
                교실 시각과 버스 시간표가 맞지 않아서, 앱 안 시계를 따로 둬요.
              </T>
              {hasRecord && (
                <Pressable onPress={onReset} style={{ alignSelf: 'center', padding: 6 }}>
                  <T size={14} color={C.inkSoft} style={{ textDecorationLine: 'underline' }}>
                    모은 도장과 기록 모두 지우기
                  </T>
                </Pressable>
              )}
              <Btn label="닫기" onPress={() => setShowSettings(false)} />
            </Sticker>
          </Pressable>
        </Pressable>
      )}
    </View>
  );
}

const st = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.sky },
  gear: { position: 'absolute', top: 16, right: 16, zIndex: 2 },
  title: { position: 'absolute', left: 0, right: 0, alignItems: 'center', gap: 10 },
  actions: { position: 'absolute', left: 20, right: 20, bottom: 30, gap: 10 },
  backdrop: { ...FILL, zIndex: 20, justifyContent: 'flex-end', padding: 16, backgroundColor: 'rgba(30,58,52,0.55)' },
  sheet: { padding: 20, paddingTop: 22, gap: 12 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 12, borderWidth: 2.5, borderColor: C.line, backgroundColor: C.white },
  optionOn: { borderColor: C.ink, backgroundColor: C.sunSoft },
});
