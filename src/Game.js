// 와꾸의 모험 화면 흐름과 여행 상태 (웹 버전 App.jsx를 React Native로 옮긴 것)
import { useEffect, useState } from 'react';
import { Alert, BackHandler, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BUS_TIPS, HUB, PLACES, POINTS, ROAD_LINES, STOPS } from './data/jeongseon.js';
import { easeInOut, pointAt } from './utils/route.js';
import { busName, earliestTrip, nextLeg, planPlace } from './utils/plan.js';
import { currentMinutes, formatDuration, formatTime, toMin, todayText } from './utils/time.js';
import { clearSave, levelInfo, pointOf, startOf, writeSave } from './utils/game.js';
import { distanceMeters, walkMinutes } from './utils/geo.js';
import { C } from './theme.js';
import { CircleBtn, Pill, Sticker, T } from './components/ui.js';
import { BookIcon, BusIcon, ForwardIcon, ListIcon, MapIcon, PinIcon, StopIcon } from './components/Icons.js';
import FieldMap from './components/FieldMap.js';
import StartScreen from './screens/StartScreen.js';
import SetupWizard from './screens/SetupWizard.js';
import MapLegend from './screens/MapLegend.js';
import StopScreen from './screens/StopScreen.js';
import BusAlert from './screens/BusAlert.js';
import VerifySheet from './screens/VerifySheet.js';
import ClearScreen from './screens/ClearScreen.js';
import Dex from './screens/Dex.js';
import QuestList from './screens/QuestList.js';
import PlacePreview from './screens/PlacePreview.js';
import WalkSheet from './screens/WalkSheet.js';
import DaySummary from './screens/DaySummary.js';

// 새 모험(오늘 여행) 상태 만들기
function newTrip(setup) {
  const start = startOf(setup);
  const now = setup.clockStart === 'real' ? currentMinutes() : toMin(setup.clockStart);
  return {
    setup, // 출발 지점, 떠나는 시간, 모험 스타일
    now, // 앱 시계 (하루 중 몇 분째)
    stopId: start.stop, // 지금 있는 곳의 정류장
    position: pointOf(start), // 와꾸 위치
    reservation: null, // 예약한 버스
    log: [{ t: now, type: 'start', text: `${start.name}에서 모험 시작` }],
    dayDone: false,
  };
}

// 버스 길 (정선터미널 → 정류장 방향으로 저장돼 있어서 반대 방향이면 뒤집어요)
function roadFor(leg) {
  const line = ROAD_LINES[leg.routeId];
  return leg.from === HUB ? line : [...line].reverse();
}

const short = (name) => name.split('(')[0];

export default function Game({ saved }) {
  const [trip, setTrip] = useState(saved.trip ?? null);
  const [stamps, setStamps] = useState(saved.stamps ?? {}); // 모은 도장 { placeId: { date, time } }
  const [points, setPoints] = useState(saved.points ?? 0);
  const [history, setHistory] = useState(saved.history ?? []); // 지난 여행 요약
  // 화면: start(시작) → setup(질문 3개) → map(필드맵) 위에 stop, alert, verify, clear, dex, quests가 겹쳐 열려요
  const [screen, setScreen] = useState(saved.trip && !saved.trip.dayDone ? 'map' : 'start');
  const [clockStart, setClockStart] = useState(saved.clockStart ?? '10:00'); // 시연용 앱 시계 시작 시각
  const [showLegend, setShowLegend] = useState(false); // 필드맵 첫 안내
  const [verifyId, setVerifyId] = useState(null);
  const [clearId, setClearId] = useState(null);
  const [ride, setRide] = useState(null); // 달리는 버스 { leg, progress, bus }
  const [overview, setOverview] = useState(false);
  const [toast, setToast] = useState(null);
  const [previewId, setPreviewId] = useState(null); // 빛기둥 미리보기 카드
  const [walkId, setWalkId] = useState(null); // 걸어가는 관광지
  const [walking, setWalking] = useState(null); // 걷는 중 { from, to, minutes, startNow }
  const [sheetHeight, setSheetHeight] = useState(0); // 아래에서 올라온 카드 높이 (지도를 그 위로 맞춰요)
  const [hudHeight, setHudHeight] = useState(176); // 위쪽 퀘스트 카드 높이 (그려진 뒤 실제 크기로 바뀌어요)

  // 상태 표시줄과 홈 바 높이: 지도는 화면 끝까지, 카드와 메뉴는 그 안쪽에 둬요
  const insets = useSafeAreaInsets();
  const hudTop = insets.top + 8;
  const dockBottom = insets.bottom + 8;

  function showToast(text) {
    setToast({ id: Date.now(), text });
  }

  function updateTrip(changes) {
    setTrip((t) => ({ ...t, ...changes }));
  }

  function addLog(entry) {
    setTrip((t) => ({ ...t, log: [...t.log, entry] }));
  }

  // 기록 저장 (휴대폰 저장소). 버스가 달리는 동안은 너무 자주 저장하지 않게 멈춰요
  useEffect(() => {
    if (ride || walking) return;
    const timer = setTimeout(() => writeSave({ trip, stamps, points, history, clockStart }), 400);
    return () => clearTimeout(timer);
  }, [trip, stamps, points, history, clockStart, ride, walking]);

  // 앱 시계: 1초마다 1초씩 흘러가요 (버스를 타는 동안은 버스 애니메이션이 시계를 움직여요)
  const clockOn = trip && !trip.dayDone && !ride && !walking;
  useEffect(() => {
    if (!clockOn) return;
    const timer = setInterval(() => setTrip((t) => ({ ...t, now: t.now + 1 / 60 })), 1000);
    return () => clearInterval(timer);
  }, [clockOn]);

  // 예약한 버스 출발 10분 전이 되면 ④ 버스 접근 알림
  const reservation = trip?.reservation;
  useEffect(() => {
    if (reservation && !reservation.alerted && trip.now >= reservation.dep - 10) {
      updateTrip({ reservation: { ...reservation, alerted: true } });
      setScreen('alert');
    }
  }, [reservation, trip?.now]);

  // 와꾸 걸어가기 (시연): 정류장에서 관광지 입구까지 와꾸를 옮기고, 걷는 시간만큼 시계도 흘러가요
  useEffect(() => {
    if (!walking) return;
    const { from, to, minutes, startNow } = walking;
    const duration = Math.min(4000, 1500 + minutes * 200);
    let startTime = null;
    let frameId;
    function step(time) {
      if (startTime === null) startTime = time;
      const p = Math.min((time - startTime) / duration, 1);
      const e = easeInOut(p);
      const mix = (a, b) => a + (b - a) * e;
      setTrip((t) => ({
        ...t,
        now: startNow + minutes * e,
        position: {
          x: mix(from.x, to.x),
          y: mix(from.y, to.y),
          lat: mix(from.lat, to.lat),
          lng: mix(from.lng, to.lng),
          label: p < 1 ? '걷는 중' : to.label,
        },
      }));
      if (p < 1) frameId = requestAnimationFrame(step);
      else setWalking(null);
    }
    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [walking]);

  // 와와버스 이동 (시연): 노선 좌표를 따라 버스를 옮기고, 시계도 도착 시각까지 함께 흘러가요
  const rideLeg = ride?.leg;
  useEffect(() => {
    if (!rideLeg) return;
    const line = roadFor(rideLeg);
    const duration = 3500 + (rideLeg.arrive - rideLeg.dep) * 40;
    let dir = line[4][0] >= line[0][0] ? 1 : -1;
    let prevX = line[0][0];
    let startTime = null;
    let frameId;

    function step(time) {
      if (startTime === null) startTime = time;
      const progress = easeInOut(Math.min((time - startTime) / duration, 1));
      const { x, y } = pointAt(line, progress);
      if (x - prevX > 0.3) dir = 1;
      else if (x - prevX < -0.3) dir = -1;
      prevX = x;
      setRide({ leg: rideLeg, progress, bus: { x, y, dir } });
      updateTrip({ now: rideLeg.dep + (rideLeg.arrive - rideLeg.dep) * progress });

      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      } else {
        const stop = STOPS[rideLeg.to];
        const rest = rideLeg.next ?? [];
        // 갈아타는 버스가 남아 있으면 그 버스를 바로 예약해 둬요
        const transfer = rest.length ? { ...rest[0], next: rest.slice(1), placeId: rideLeg.placeId, alerted: false } : null;
        setRide(null);
        setTrip((t) => ({
          ...t,
          now: rideLeg.arrive,
          stopId: stop.id,
          position: pointOf(stop, `${stop.name} 정류장`),
          reservation: transfer,
          log: [...t.log, { t: rideLeg.arrive, type: 'arrive', text: `${stop.name} 정류장 도착` }],
        }));
        const place = PLACES.find((p) => p.stop === stop.id);
        if (transfer) {
          showToast(`${short(stop.name)}에서 갈아타요! ${formatTime(transfer.dep)} ${busName(transfer)} ${short(STOPS[transfer.to].name)}행`);
        } else {
          showToast(place ? `${stop.name} 도착! ${place.name} 빛기둥을 눌러 보세요` : `${stop.name}에 도착했어요`);
        }
      }
    }
    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [rideLeg]);

  // 알림은 잠시 뒤 사라져요
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  // 안드로이드 뒤로 가기 버튼: 겹쳐 열린 화면을 닫아요
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (previewId) {
        setPreviewId(null);
        return true;
      }
      if (screen === 'summary') {
        setScreen('dex');
        return true;
      }
      if (['stop', 'quests', 'verify', 'clear', 'walk'].includes(screen)) {
        if (walking) return true;
        setScreen('map');
        return true;
      }
      if (screen === 'dex') {
        setScreen(trip ? 'map' : 'start');
        return true;
      }
      if (screen === 'setup') {
        setScreen('start');
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [screen, trip, previewId, walking]);

  function resetAll() {
    Alert.alert('기록 지우기', '모은 도장과 기록을 모두 지울까요?', [
      { text: '취소', style: 'cancel' },
      {
        text: '지우기',
        style: 'destructive',
        onPress: () => {
          clearSave();
          setStamps({});
          setPoints(0);
          setHistory([]);
          setTrip(null);
        },
      },
    ]);
  }

  // ---------- 0 시작 화면 ----------
  if (screen === 'start' || (!trip && screen !== 'setup' && screen !== 'dex')) {
    return (
      <StartScreen
        clockStart={clockStart}
        onClockChange={setClockStart}
        hasRecord={Object.keys(stamps).length > 0 || points > 0}
        onStart={() => setScreen('setup')}
        onOpenDex={() => setScreen('dex')}
        onReset={resetAll}
      />
    );
  }

  // ---------- ① 모험 준비 (질문 3개) ----------
  if (screen === 'setup') {
    return (
      <SetupWizard
        stamps={stamps}
        clockStart={clockStart}
        onBack={() => setScreen('start')}
        onStart={(setup) => {
          setTrip(newTrip(setup));
          setScreen('map');
          setOverview(true); // 처음에는 전체 지도로 오늘 갈 수 있는 퀘스트를 보여 줘요
          setShowLegend(true);
        }}
      />
    );
  }

  // ---------- 시작 화면에서 연 정선 도감 (여행 전) ----------
  if (!trip) {
    return (
      <Dex
        stamps={stamps}
        points={points}
        log={[]}
        dayDone={false}
        beforeTrip
        onBack={() => setScreen('start')}
        onFinishDay={() => {}}
        onNewAdventure={() => setScreen('setup')}
      />
    );
  }

  // ---------- 지금 상태 계산 ----------
  const { now, setup, stopId, position, log } = trip;
  const placeStatus = {};
  for (const place of PLACES) {
    if (stamps[place.id]) placeStatus[place.id] = 'done';
    else if (!planPlace(place, { stopId, position, now, setup }).ok) placeStatus[place.id] = 'far';
    else placeStatus[place.id] = place.styles.includes(setup.style) ? 'recommend' : 'open';
  }
  const herePlace = PLACES.find((p) => p.stop === stopId && placeStatus[p.id] !== 'done');
  const riddenRoutes = log.filter((e) => e.type === 'bus').map((e) => e.routeId);
  const leftToLeave = setup.leave - now;
  const allDone = PLACES.every((p) => stamps[p.id]);
  const walkPlace = screen === 'walk' && walkId ? PLACES.find((p) => p.id === walkId) : null;
  const previewPlace = previewId && screen === 'map' ? PLACES.find((p) => p.id === previewId) : null;
  const sheetOpen = !!walkPlace || (!!previewPlace && !overview);
  const walkTarget = walkPlace ?? (reservation ? STOPS[reservation.from] : herePlace && placeStatus[herePlace.id] !== 'far' ? herePlace : null);

  // ---------- 버튼 동작 ----------
  // legs: 목적지까지 타야 하는 버스 목록 (정선터미널에서 갈아타면 2개)
  function reserve(legs, placeId) {
    setPreviewId(null);
    const [first, ...rest] = legs;
    updateTrip({ reservation: { ...first, next: rest, placeId, alerted: false } });
    setScreen('map');
    const last = legs[legs.length - 1];
    showToast(
      rest.length
        ? `${formatTime(first.dep)} ${busName(first)} 예약! 정선터미널에서 갈아타고 ${short(STOPS[last.to].name)}까지 가요`
        : `${formatTime(first.dep)} ${busName(first)} ${short(STOPS[first.to].name)}행 예약! 출발 10분 전에 알려 줄게요`,
    );
  }

  function board() {
    const leg = reservation;
    setPoints((p) => p + POINTS.bus);
    const boardAt = Math.max(now, leg.dep);
    setTrip((t) => ({
      ...t,
      now: boardAt,
      position: pointOf(STOPS[leg.from]),
      log: [
        ...t.log,
        {
          t: boardAt,
          type: 'bus',
          routeId: leg.routeId,
          text: `와와버스 ${busName(leg)} 탑승 ${STOPS[leg.from].name} → ${STOPS[leg.to].name}`,
          points: POINTS.bus,
        },
      ],
    }));
    setScreen('map');
    setOverview(false);
    setRide({ leg, progress: 0, bus: { x: STOPS[leg.from].x, y: STOPS[leg.from].y, dir: 1 } });
  }

  function postpone() {
    // 갈아타는 버스까지 다시 맞춰서 다음 버스를 찾아요
    const finalTo = reservation.next?.length ? reservation.next[reservation.next.length - 1].to : reservation.to;
    const later = earliestTrip(reservation.from, finalTo, reservation.dep + 1);
    if (later && later.legs.length) {
      const [first, ...rest] = later.legs;
      updateTrip({ reservation: { ...first, next: rest, placeId: reservation.placeId, alerted: false } });
      showToast(`${formatTime(first.dep)} 버스로 미뤘어요`);
    } else {
      updateTrip({ reservation: null });
      showToast('오늘은 이 노선 버스가 더 없어요. 예약을 취소했어요');
    }
    setScreen('map');
  }

  // 빛기둥을 누르면 장소 미리보기 카드
  function openPlace(placeId) {
    if (ride || walking) return;
    setScreen('map');
    setPreviewId(placeId);
  }

  // 정류장에서 관광지까지 걸어가기 화면
  function startWalkScreen(placeId) {
    setPreviewId(null);
    setWalkId(placeId);
    setOverview(false);
    setScreen('walk');
  }

  function walkToPlace() {
    const place = PLACES.find((p) => p.id === walkId);
    const to = pointOf(place, `${place.name} 입구`);
    setWalking({ from: position, to, minutes: walkMinutes(position, place), startNow: now });
  }

  function openVerify() {
    setVerifyId(walkId);
    setScreen('verify');
  }

  function openStop(id) {
    if (ride) return;
    if (id === stopId) setScreen('stop');
    else showToast(`지금은 ${STOPS[stopId].name} 정류장 근처에 있어요`);
  }

  function verify(photo) {
    const place = PLACES.find((p) => p.id === verifyId);
    setStamps((s) => ({ ...s, [place.id]: { date: todayText(), time: now } }));
    setPoints((p) => p + POINTS.main);
    addLog({ t: now, type: 'visit', text: `${place.name} 도착 인증`, points: POINTS.main, photo });
    setClearId(place.id);
    setScreen('clear');
  }

  function finishDay() {
    const summary = {
      date: todayText(),
      rides: log.filter((e) => e.type === 'bus').length,
      visits: log.filter((e) => e.type === 'visit').length,
      points: log.reduce((sum, e) => sum + (e.points ?? 0), 0),
    };
    setHistory((h) => [...h, summary]);
    setTrip((t) => ({ ...t, dayDone: true, log: [...t.log, { t: now, type: 'end', text: '오늘 여행 마침' }] }));
    showToast('오늘 여행을 저장했어요');
  }

  // 진행 중인 퀘스트 안내 (필드맵 위쪽 카드)
  let quest;
  if (ride) {
    quest = { icon: 'bus', title: `${busName(ride.leg)} ${short(STOPS[ride.leg.to].name)}행 타는 중`, sub: null };
  } else if (reservation) {
    const walk = walkMinutes(position, STOPS[reservation.from]);
    quest = {
      icon: 'bus',
      title: `${formatTime(reservation.dep)} ${busName(reservation)} ${short(STOPS[reservation.to].name)}행 타기`,
      // 갈아타야 하면 최종 목적지도 알려 줘요
      sub: reservation.next?.length
        ? `정선터미널에서 갈아타고 ${short(STOPS[reservation.next[reservation.next.length - 1].to].name)}까지`
        : `${STOPS[reservation.from].name}까지 걸어서 ${walk === 0 ? '바로 앞' : `${walk}분`}`,
      reward: POINTS.bus,
      action: { label: '출발 10분 전으로', run: () => updateTrip({ now: Math.max(now, reservation.dep - 10) }) },
    };
  } else if (allDone) {
    quest = { icon: 'star', title: '도장을 모두 모았어요!', sub: '도감에서 오늘 여행을 마무리해요' };
  } else if (herePlace && placeStatus[herePlace.id] !== 'far' && distanceMeters(position, herePlace) <= 100) {
    // 관광지 입구에 도착하면 바로 인증할 수 있게
    quest = {
      icon: 'pin',
      title: `${herePlace.name} 도착 인증하기`,
      sub: '인증 반경 안이에요',
      reward: POINTS.main,
      action: {
        label: '도착 인증하기',
        run: () => {
          setVerifyId(herePlace.id);
          setScreen('verify');
        },
      },
    };
  } else if (herePlace && placeStatus[herePlace.id] !== 'far') {
    quest = {
      icon: 'pin',
      title: `${herePlace.name} 도착 인증하기`,
      sub: '빛기둥을 눌러 찾아가요',
      reward: POINTS.main,
      action: { label: '걸어서 찾아가기', run: () => startWalkScreen(herePlace.id) },
    };
  } else {
    quest = {
      icon: 'stop',
      title: '정류장에서 와와버스를 골라요',
      sub: `지금 ${STOPS[stopId].name} 근처예요`,
      action: { label: '정류장 보기', run: () => setScreen('stop') },
    };
  }
  const QUEST_ICONS = { bus: <BusIcon size={24} />, pin: <PinIcon size={24} />, stop: <StopIcon size={24} />, star: <BookIcon size={24} /> };
  const tip = BUS_TIPS[riddenRoutes.length % BUS_TIPS.length];

  return (
    <View style={{ flex: 1 }}>
      <FieldMap
        position={position}
        stopId={stopId}
        placeStatus={placeStatus}
        ride={ride && { from: ride.leg.from, to: ride.leg.to, progress: ride.progress, bus: ride.bus }}
        riddenRoutes={riddenRoutes}
        walkTarget={walkTarget}
        walkPlace={walkPlace}
        focusPoint={previewPlace && !overview ? previewPlace : null}
        overview={overview}
        padTop={hudTop + hudHeight + 8}
        padBottom={sheetOpen && sheetHeight ? sheetHeight + 8 : dockBottom + 100}
        onStopPress={openStop}
        onPlacePress={openPlace}
      />

      {/* ② 위쪽: 시계, 떠나기까지 남은 시간, 진행 중인 퀘스트 */}
      <View style={[st.hud, { top: hudTop }]} pointerEvents="box-none">
        <View onLayout={(e) => setHudHeight(Math.round(e.nativeEvent.layout.height))}>
          <Sticker radius={30} style={st.hudCard}>
            <View style={st.row}>
              <Pill text={formatTime(now)} bg={C.ink} color={C.sun} size={18} />
              <T size={14} color={leftToLeave < 60 ? C.coralDeep : C.inkSoft} style={{ flex: 1 }} numberOfLines={1}>
                {leftToLeave > 0 ? `떠나기까지 ${formatDuration(leftToLeave)}` : '떠날 시간이에요'}
              </T>
              <Pill text={`Lv.${levelInfo(points).level}`} size={14} />
            </View>
            <View style={st.row}>
              <View style={st.questIcon}>{QUEST_ICONS[quest.icon]}</View>
              <View style={{ flex: 1 }}>
                <T display size={17}>
                  {quest.title}
                </T>
                {quest.sub ? (
                  <T size={13} color={C.inkSoft}>
                    {quest.sub}
                  </T>
                ) : null}
              </View>
              {quest.reward ? <Pill text={`+${quest.reward}P`} bg={C.coral} color={C.white} /> : null}
            </View>
            {quest.action && (
              <Pressable onPress={quest.action.run} style={({ pressed }) => [st.mini, pressed && { backgroundColor: C.sunDeep }]}>
                {quest.action.label === '출발 10분 전으로' && <ForwardIcon size={14} />}
                <T display size={15}>
                  {quest.action.label}
                </T>
              </Pressable>
            )}
            {ride && (
              <View style={st.tip}>
                <T size={13}>{tip}</T>
              </View>
            )}
          </Sticker>
        </View>
        <View style={st.tools}>
          <CircleBtn onPress={() => setOverview((v) => !v)} label={overview ? '와꾸 보기' : '전체 지도'}>
            {overview ? <PinIcon size={24} /> : <MapIcon size={24} />}
          </CircleBtn>
          {!ride && (
            <CircleBtn onPress={() => updateTrip({ now: now + 10 })} label="시간 10분 뒤로 (시연)">
              <ForwardIcon size={22} />
            </CircleBtn>
          )}
        </View>
      </View>

      {toast && (
        <View style={[st.toastWrap, { bottom: dockBottom + 116 }]} pointerEvents="none">
          <View style={st.toast}>
            <T display size={15} color={C.white} style={{ textAlign: 'center' }}>
              {toast.text}
            </T>
          </View>
        </View>
      )}

      {/* ② 아래쪽: 퀘스트 목록, 정류장(가운데 큰 버튼), 도감 */}
      <View style={[st.dockWrap, { bottom: dockBottom }]}>
        <View style={st.dock}>
          <Pressable style={st.dockBtn} onPress={() => setScreen('quests')} accessibilityRole="button">
            <ListIcon size={26} />
            <T display size={14}>
              퀘스트
            </T>
          </Pressable>
          <View style={{ width: 86 }} />
          <Pressable style={st.dockBtn} onPress={() => setScreen('dex')} accessibilityRole="button">
            <BookIcon size={26} />
            <T display size={14}>
              도감 {Object.keys(stamps).length}/{PLACES.length}
            </T>
          </Pressable>
        </View>
      </View>
      {/* 가운데 큰 정류장 버튼 (안드로이드에서도 위쪽까지 눌리게 메뉴 밖에 따로 둬요) */}
      <View style={[st.fabWrap, { bottom: dockBottom + 14 }]}>
        <Pressable
          style={({ pressed }) => [st.dockMain, ride && { opacity: 0.45 }, pressed && { transform: [{ translateY: 3 }] }]}
          onPress={() => setScreen('stop')}
          disabled={!!ride}
          accessibilityRole="button"
          accessibilityLabel="정류장"
        >
          <StopIcon size={30} />
          <T display size={15}>
            정류장
          </T>
        </Pressable>
      </View>

      {showLegend && screen === 'map' && <MapLegend onClose={() => setShowLegend(false)} />}
      {screen === 'stop' && (
        <StopScreen trip={trip} stamps={stamps} onReserve={reserve} onVerify={startWalkScreen} onClose={() => setScreen('map')} />
      )}
      {screen === 'quests' && (
        <QuestList
          placeStatus={placeStatus}
          stopId={stopId}
          onPick={openPlace}
          onLegend={() => {
            setScreen('map');
            setShowLegend(true);
          }}
          onClose={() => setScreen('map')}
        />
      )}
      {screen === 'alert' && reservation && (
        <BusAlert
          reservation={reservation}
          now={now}
          position={position}
          hasLater={!!nextLeg(reservation.from, reservation.to, reservation.dep + 1)}
          onBoard={board}
          onGuide={() => {
            setScreen('map');
            setOverview(false);
            showToast('점선을 따라 정류장으로 가요');
          }}
          onPostpone={postpone}
        />
      )}
      {screen === 'verify' && verifyId && (
        <VerifySheet
          place={PLACES.find((p) => p.id === verifyId)}
          position={position}
          onLocate={(pos) => updateTrip({ position: pos })}
          onVerify={verify}
          onClose={() => setScreen('map')}
        />
      )}
      {screen === 'clear' && clearId && (
        <ClearScreen
          place={PLACES.find((p) => p.id === clearId)}
          points={points}
          stampCount={Object.keys(stamps).length}
          onNext={() => setScreen('map')}
          onDex={() => setScreen('dex')}
        />
      )}
      {previewId && screen === 'map' && (() => {
        const place = PLACES.find((p) => p.id === previewId);
        return (
          <PlacePreview
            place={place}
            status={placeStatus[place.id]}
            plan={placeStatus[place.id] === 'done' ? null : planPlace(place, { stopId, position, now, setup })}
            here={place.stop === stopId}
            position={position}
            stamp={stamps[place.id]}
            onReserve={(legs) => reserve(legs, place.id)}
            onWalk={() => startWalkScreen(place.id)}
            onClose={() => setPreviewId(null)}
            onHeight={setSheetHeight}
          />
        );
      })()}
      {screen === 'walk' && walkPlace && (
        <WalkSheet
          place={walkPlace}
          position={position}
          walking={!!walking}
          onWalk={walkToPlace}
          onVerify={openVerify}
          onClose={() => setScreen('map')}
          onHeight={setSheetHeight}
        />
      )}
      {screen === 'summary' && (
        <DaySummary
          log={log}
          stamps={stamps}
          position={position}
          onFinish={() => {
            finishDay();
            setScreen('dex');
          }}
          onBack={() => setScreen('map')}
        />
      )}
      {screen === 'dex' && (
        <Dex
          stamps={stamps}
          points={points}
          log={log}
          dayDone={trip.dayDone}
          onBack={() => setScreen('map')}
          onFinishDay={() => setScreen('summary')}
          onNewAdventure={() => {
            setTrip(null);
            setScreen('start');
          }}
        />
      )}
    </View>
  );
}

const st = StyleSheet.create({
  hud: { position: 'absolute', zIndex: 3, left: 12, right: 12 },
  hudCard: { paddingHorizontal: 16, paddingVertical: 14, gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  questIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.sunSoft, alignItems: 'center', justifyContent: 'center' },
  mini: {
    alignSelf: 'flex-end',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 40,
    paddingHorizontal: 14,
    borderWidth: 2.5,
    borderColor: C.ink,
    borderRadius: 999,
    backgroundColor: C.sun,
  },
  tip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 14, backgroundColor: C.mintSoft },
  tools: { alignSelf: 'flex-end', marginTop: 14, gap: 10 },
  toastWrap: { position: 'absolute', zIndex: 6, left: 20, right: 20, alignItems: 'center' },
  toast: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 999, backgroundColor: C.ink },
  dockWrap: { position: 'absolute', zIndex: 3, left: 16, right: 16, backgroundColor: C.ink, borderRadius: 999, paddingBottom: 5 },
  dock: {
    height: 74,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderWidth: 3,
    borderColor: C.ink,
    borderRadius: 999,
    backgroundColor: C.white,
  },
  dockBtn: { width: 86, alignItems: 'center', gap: 2 },
  fabWrap: { position: 'absolute', zIndex: 4, left: '50%', marginLeft: -43, borderRadius: 43, backgroundColor: C.ink, paddingBottom: 5 },
  dockMain: {
    width: 86,
    height: 86,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: C.ink,
    borderRadius: 43,
    backgroundColor: C.sun,
  },
});
