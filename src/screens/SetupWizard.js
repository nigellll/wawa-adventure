// ① 모험 준비: 질문 세 개를 한 화면에 하나씩 물어요
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PLACES, STARTS, STYLES } from '../data/jeongseon.js';
import { countPlayable, planPlace } from '../utils/plan.js';
import { currentMinutes, formatTime, toMin } from '../utils/time.js';
import { C } from '../theme.js';
import { Btn, CircleBtn, Sticker, T } from '../components/ui.js';
import { BackIcon, CheckIcon, ClockIcon, StyleIcon, TrainIcon } from '../components/Icons.js';
import { WakkuPic } from '../components/Wakku.js';

const QUICK_TIMES = ['15:00', '17:00', '18:00', '20:00'];
const STYLE_COLORS = { nature: '#7ED6B5', story: '#FFD9CF', view: '#BDE6FF' };

function Check({ on }) {
  return <View style={[st.check, on && st.checkOn]}>{on && <CheckIcon color={C.sun} />}</View>;
}

// 와꾸 말풍선: big이면 말풍선 아래 큰 와꾸, 아니면 와꾸 옆 말풍선
function WakkuSay({ text, big = false }) {
  if (big) {
    return (
      <View style={{ alignItems: 'center', marginTop: 26, gap: 4 }}>
        <View style={st.bubble}>
          <T display size={27} style={{ textAlign: 'center', lineHeight: 36 }}>
            {text}
          </T>
        </View>
        <WakkuPic width={130} />
      </View>
    );
  }
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10, marginTop: 28 }}>
      <WakkuPic width={96} />
      <View style={[st.bubble, { flex: 1, marginBottom: 20, borderBottomLeftRadius: 8 }]}>
        <T display size={24} style={{ lineHeight: 32 }}>
          {text}
        </T>
      </View>
    </View>
  );
}

function ChoiceCard({ on, onPress, icon, iconBg, name, desc }) {
  const card = (
    <View style={[st.choice, on && st.choiceOn]}>
      <View style={[st.choiceIcon, { backgroundColor: iconBg }]}>{icon}</View>
      <View style={{ flex: 1, gap: 2 }}>
        <T display size={20}>
          {name}
        </T>
        <T size={14} color={C.inkSoft}>
          {desc}
        </T>
      </View>
      <Check on={on} />
    </View>
  );
  return (
    <Pressable onPress={onPress} accessibilityRole="radio" accessibilityState={{ selected: on }}>
      {on ? (
        <View style={{ backgroundColor: C.ink, borderRadius: 22, paddingBottom: 5 }}>{card}</View>
      ) : (
        <View style={{ paddingBottom: 5 }}>{card}</View>
      )}
    </Pressable>
  );
}

export default function SetupWizard({ stamps, clockStart, onStart, onBack }) {
  const [step, setStep] = useState(0);
  const [startId, setStartId] = useState(STARTS[0].id);
  const [leave, setLeave] = useState(toMin('18:00'));
  const [style, setStyle] = useState(STYLES[0].id);
  const [message, setMessage] = useState('');
  const insets = useSafeAreaInsets();

  const now = clockStart === 'real' ? currentMinutes() : toMin(clockStart);
  const setup = { startId, leave, style };
  const playable = countPlayable(setup, now, stamps);

  // 추천 코스: 고른 스타일에 맞고, 시간 안에 다녀올 수 있는 곳
  const start = STARTS.find((s) => s.id === startId);
  const openPlaces = PLACES.filter((p) => !stamps[p.id] && planPlace(p, { stopId: start.stop, position: start, now, setup }).ok);
  const recommended = openPlaces.filter((p) => p.styles.includes(style));
  const others = openPlaces.length - recommended.length;

  function changeLeave(diff) {
    setLeave((v) => Math.min(toMin('21:00'), Math.max(toMin('11:00'), v + diff)));
    setMessage('');
  }

  // 다음 버튼: 입력을 검사하고 다음 질문으로
  function next() {
    if (step === 1 && leave - now < 90) {
      setMessage(`지금(${formatTime(now)})보다 1시간 30분 이상 뒤로 정해 주세요.`);
      return;
    }
    if (step < 2) {
      setStep(step + 1);
      return;
    }
    onStart({ startId, leave, style, clockStart });
  }

  function goBack() {
    setMessage('');
    if (step === 0) onBack();
    else setStep(step - 1);
  }

  return (
    <View style={[st.screen, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 16 }]}>
      <View style={st.top}>
        <CircleBtn onPress={goBack} label={step === 0 ? '시작 화면으로' : '이전 질문으로'} size={40} shadow={false}>
          <BackIcon size={20} />
        </CircleBtn>
        <T display size={16}>
          모험 준비
        </T>
        <View style={st.steps}>
          {[0, 1, 2].map((i) => (
            <View key={i} style={[st.stepBar, i <= step && st.stepOn]} />
          ))}
        </View>
        <T display size={16}>
          {step + 1}/3
        </T>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, paddingBottom: 12 }}>
        {step === 0 && (
          <View>
            <WakkuSay big text={'정선 어느 역에\n내려요?'} />
            <View style={st.list}>
              {STARTS.map((s) => (
                <ChoiceCard
                  key={s.id}
                  on={startId === s.id}
                  onPress={() => setStartId(s.id)}
                  icon={<TrainIcon />}
                  iconBg={C.sun}
                  name={s.name}
                  desc={s.note}
                />
              ))}
            </View>
          </View>
        )}

        {step === 1 && (
          <View style={{ flex: 1 }}>
            <WakkuSay text={'몇 시 기차로\n돌아가요?'} />
            <View style={st.middle}>
              <Sticker radius={20} drop={6} style={st.timeBox}>
                <T display size={17}>
                  돌아가는 기차 시간
                </T>
                <View style={st.timeRow}>
                  <Pressable style={st.timeBtn} onPress={() => changeLeave(-30)} accessibilityLabel="30분 앞당기기">
                    <T display size={34}>
                      −
                    </T>
                  </Pressable>
                  <View style={st.timeValue}>
                    <T display size={54} style={{ lineHeight: 62 }} accessibilityLiveRegion="polite">
                      {formatTime(leave)}
                    </T>
                  </View>
                  <Pressable style={[st.timeBtn, { backgroundColor: C.sun }]} onPress={() => changeLeave(30)} accessibilityLabel="30분 늦추기">
                    <T display size={34}>
                      +
                    </T>
                  </Pressable>
                </View>
                <View style={st.quick}>
                  {QUICK_TIMES.map((t) => {
                    const on = leave === toMin(t);
                    return (
                      <Pressable
                        key={t}
                        style={[st.quickBtn, on && st.quickOn]}
                        onPress={() => {
                          setLeave(toMin(t));
                          setMessage('');
                        }}
                      >
                        <T display size={17}>
                          {t}
                        </T>
                      </Pressable>
                    );
                  })}
                </View>
              </Sticker>
              <View style={st.result}>
                <View style={st.resultIcon}>
                  <ClockIcon size={22} />
                </View>
                <T size={15} color={C.white} style={{ flex: 1 }}>
                  이 시간이면 버스로{' '}
                  <T display size={19} color={C.sun}>
                    {playable}곳
                  </T>
                  까지 다녀올 수 있어요
                </T>
              </View>
              {message ? (
                <View style={st.error}>
                  <T size={14} color="#B4321C">
                    {message}
                  </T>
                </View>
              ) : null}
            </View>
          </View>
        )}

        {step === 2 && (
          <View>
            <WakkuSay text={'어떤 여행이\n좋아요?'} />
            <View style={st.list}>
              {STYLES.map((s) => (
                <ChoiceCard
                  key={s.id}
                  on={style === s.id}
                  onPress={() => setStyle(s.id)}
                  icon={<StyleIcon id={s.id} />}
                  iconBg={STYLE_COLORS[s.id]}
                  name={s.name}
                  desc={s.desc}
                />
              ))}
            </View>
            <View style={st.course}>
              <T display size={16}>
                와꾸의 추천 코스
              </T>
              <View style={st.chips}>
                {recommended.map((p) => (
                  <View key={p.id} style={st.chip}>
                    <T display size={15}>
                      {p.name}
                    </T>
                  </View>
                ))}
                {others > 0 && (
                  <View style={[st.chip, st.chipMore]}>
                    <T display size={15} color={C.inkSoft}>
                      +{others}곳 더
                    </T>
                  </View>
                )}
                {openPlaces.length === 0 && (
                  <T size={14} color={C.inkSoft}>
                    이 조건으로는 갈 수 있는 곳이 없어요
                  </T>
                )}
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      <Btn label={step < 2 ? '다음' : '모험 시작!'} big onPress={next} style={{ marginTop: 12 }} />
    </View>
  );
}

const st = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 24 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  steps: { flex: 1, flexDirection: 'row', gap: 6 },
  stepBar: { flex: 1, height: 10, borderRadius: 999, backgroundColor: C.line, borderWidth: 2, borderColor: 'transparent' },
  stepOn: { backgroundColor: C.sun, borderColor: C.ink },
  bubble: { paddingHorizontal: 20, paddingVertical: 14, borderWidth: 3, borderColor: C.ink, borderRadius: 26, backgroundColor: C.white },
  list: { gap: 7, marginTop: 22 },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 80,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 3,
    borderColor: C.line,
    borderRadius: 22,
    backgroundColor: C.white,
  },
  choiceOn: { borderColor: C.ink, backgroundColor: C.sunSoft },
  choiceIcon: { width: 48, height: 48, borderRadius: 24, borderWidth: 2.5, borderColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  check: { width: 30, height: 30, borderRadius: 15, borderWidth: 2.5, borderColor: C.line, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  checkOn: { borderColor: C.ink, backgroundColor: C.ink },
  middle: { flex: 1, justifyContent: 'center', gap: 18, paddingVertical: 12 },
  timeBox: { padding: 18, paddingTop: 20, gap: 16, borderRadius: 20 },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  timeBtn: { width: 64, height: 64, borderRadius: 16, borderWidth: 3, borderColor: C.ink, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  timeValue: { flex: 1, height: 96, borderRadius: 14, borderWidth: 2.5, borderColor: C.line, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' },
  quick: { flexDirection: 'row', gap: 8 },
  quickBtn: { flex: 1, height: 46, borderRadius: 12, borderWidth: 2.5, borderColor: C.line, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  quickOn: { borderColor: C.ink, backgroundColor: C.sunSoft },
  result: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14, borderRadius: 24, backgroundColor: C.ink },
  resultIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.sun, alignItems: 'center', justifyContent: 'center' },
  error: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 14, backgroundColor: '#FFE7E1' },
  course: { marginTop: 18, padding: 16, borderWidth: 2.5, borderStyle: 'dashed', borderColor: C.dash, borderRadius: 20, backgroundColor: C.white, gap: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999, borderWidth: 2, borderColor: C.ink, backgroundColor: C.sunSoft },
  chipMore: { borderColor: C.line, backgroundColor: C.bg },
});
