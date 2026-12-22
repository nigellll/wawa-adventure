// 퀘스트 목록: 지도 아이콘을 누르기 어려울 때 목록으로 봐요
import { Pressable, StyleSheet, View } from 'react-native';
import { PLACES, POINTS, STOPS } from '../data/jeongseon.js';
import { C } from '../theme.js';
import { Panel, Pill, T } from '../components/ui.js';
import { PlaceBadge } from '../components/PlaceIcon.js';

const STATUS_TEXT = {
  recommend: '내 스타일 추천',
  open: '갈 수 있어요',
  far: '떠나는 시간 안에 어려워요',
  done: '도장 받음',
};

export default function QuestList({ placeStatus, stopId, onPick, onLegend, onClose }) {
  return (
    <Panel kicker="메인 퀘스트" title="퀘스트 목록" onBack={onClose}>
      {PLACES.map((place) => {
        const status = placeStatus[place.id];
        const here = place.stop === stopId && status !== 'done';
        const dim = status === 'far' || status === 'done';
        return (
          <View key={place.id} style={status === 'recommend' ? st.drop : null}>
            <Pressable
              onPress={() => onPick(place.id)}
              style={[st.row, status === 'recommend' && { backgroundColor: C.pickBg }, dim && st.rowDim]}
              accessibilityRole="button"
            >
              <PlaceBadge id={place.id} size={48} muted={status === 'far'} />
              <View style={{ flex: 1, gap: 3 }}>
                <T display size={18}>
                  {place.name}
                </T>
                <T size={13} color={C.inkSoft}>
                  {here ? '지금 도착 인증할 수 있어요' : `${STATUS_TEXT[status]} · ${STOPS[place.stop].name} 정류장`}
                </T>
              </View>
              <Pill text={`+${POINTS.main}P`} bg={C.coral} color={C.white} />
            </Pressable>
          </View>
        );
      })}
      <Pressable onPress={onLegend} style={{ alignSelf: 'center', padding: 8 }}>
        <T size={14} color={C.inkSoft} style={{ textDecorationLine: 'underline' }}>
          지도 표시 뜻 다시 보기
        </T>
      </Pressable>
    </Panel>
  );
}

const st = StyleSheet.create({
  drop: { backgroundColor: C.ink, borderRadius: 22, paddingBottom: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12, borderWidth: 3, borderColor: C.ink, borderRadius: 22, backgroundColor: C.white },
  rowDim: { borderColor: C.line, backgroundColor: C.offBg },
});
