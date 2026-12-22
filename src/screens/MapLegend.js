// 필드맵 첫 안내: 빛기둥과 표시의 뜻
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { C, FILL } from '../theme.js';
import { Btn, Sticker, T } from '../components/ui.js';
import { WakkuPic } from '../components/Wakku.js';

function LegendIcon({ kind }) {
  return (
    <Svg width={48} height={56} viewBox="-24 -60 48 64">
      <Defs>
        <LinearGradient id={`lg-${kind}`} x1="0" y1="1" x2="0" y2="0">
          <Stop offset="0" stopColor={kind === 'a' ? '#FFC23D' : '#FFE98A'} />
          <Stop offset="1" stopColor="#FFF6C9" stopOpacity="0" />
        </LinearGradient>
      </Defs>
      {kind === 'a' && (
        <>
          <Ellipse cx="0" cy="0" rx="20" ry="6" fill="#FFE98A" />
          <Rect x="-10" y="-58" width="20" height="58" rx="10" fill="url(#lg-a)" />
          <Circle cx="0" cy="-20" r="13" fill="#FFFFFF" stroke="#FFB800" strokeWidth="4" />
        </>
      )}
      {kind === 'b' && (
        <>
          <Ellipse cx="0" cy="0" rx="20" ry="6" fill="#FFF3C2" />
          <Rect x="-8" y="-42" width="16" height="42" rx="8" fill="url(#lg-b)" />
          <Circle cx="0" cy="-20" r="13" fill="#FFFFFF" stroke="#1E3A34" strokeWidth="4" />
        </>
      )}
      {kind === 'c' && (
        <>
          <Ellipse cx="0" cy="0" rx="20" ry="6" fill="#DCE9E1" />
          <Circle cx="0" cy="-20" r="13" fill="#F3F5F3" stroke="#B9CBC1" strokeWidth="4" />
          <Path d="M0 -26 V-20 L4 -17" fill="none" stroke="#8AA39A" strokeWidth="2.5" strokeLinecap="round" />
        </>
      )}
      {kind === 'd' && (
        <>
          <Circle cx="0" cy="-20" r="13" fill="#FFFFFF" stroke="#1E3A34" strokeWidth="4" />
          <Circle cx="10" cy="-30" r="8" fill="#FF8A73" stroke="#FFFFFF" strokeWidth="2" />
          <Path d="M6.5 -30 L9 -27.5 L13.5 -32.5" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {kind === 'e' && (
        <>
          <Circle cx="0" cy="-22" r="17" fill="#FFD23F" stroke="#1E3A34" strokeWidth="3.5" />
          <Rect x="-9" y="-30" width="18" height="13" rx="4" fill="none" stroke="#1E3A34" strokeWidth="2.4" />
          <Circle cx="-5" cy="-14" r="2" fill="#1E3A34" />
          <Circle cx="5" cy="-14" r="2" fill="#1E3A34" />
        </>
      )}
    </Svg>
  );
}

const ITEMS = [
  { kind: 'a', name: '노란 빛기둥', desc: '내 스타일에 딱 맞는 추천 장소' },
  { kind: 'b', name: '작은 빛기둥', desc: '오늘 시간 안에 갈 수 있는 곳' },
  { kind: 'c', name: '회색 동그라미', desc: '떠나는 시간까지 다녀오기 어려운 곳' },
  { kind: 'd', name: '빨간 체크', desc: '이미 도장을 받은 곳' },
  { kind: 'e', name: '노란 버스 표지', desc: '와와버스 정류장, 눌러서 버스를 골라요' },
];

export default function MapLegend({ onClose }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[st.backdrop, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }]}>
      <View style={{ width: '100%', paddingTop: 64 }}>
        <View style={st.wakku}>
          <WakkuPic width={104} wave />
        </View>
        <Sticker radius={30} drop={6} style={st.card}>
          <T display size={22} style={{ textAlign: 'center' }}>
            지도에서 이것만 알면 돼!
          </T>
          <View style={{ gap: 6 }}>
            {ITEMS.map((item) => (
              <View key={item.kind} style={st.row}>
                <LegendIcon kind={item.kind} />
                <View style={{ flex: 1 }}>
                  <T display size={16}>
                    {item.name}
                  </T>
                  <T size={13} color={C.inkSoft}>
                    {item.desc}
                  </T>
                </View>
              </View>
            ))}
          </View>
          <Btn label="알겠어!" onPress={onClose} />
          <T size={13} color={C.inkSoft} style={{ textAlign: 'center' }}>
            퀘스트 목록에서 언제든 다시 볼 수 있어요
          </T>
        </Sticker>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  backdrop: { ...FILL, zIndex: 20, alignItems: 'center', justifyContent: 'center', padding: 16, backgroundColor: 'rgba(30,58,52,0.55)' },
  wakku: { position: 'absolute', top: 0, alignSelf: 'center', zIndex: 1 },
  card: { paddingTop: 46, paddingHorizontal: 18, paddingBottom: 18, gap: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 16, backgroundColor: C.bg },
});
