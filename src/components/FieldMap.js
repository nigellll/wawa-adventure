// ② 정선 필드맵: 그림 지도 위에 와꾸, 관광지 빛기둥, 정류장, 와와버스를 그려요
// 지도 전체(배경 + 표시)를 한 상자에 담고, 카메라는 그 상자를 옮기고 줄이는(transform) 방식이에요.
// 그래서 버스가 움직여도 배경은 다시 그리지 않아요.
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, Polyline, Rect, Stop, Text as SvgText } from 'react-native-svg';
import { MAP_W, MAP_H, PLACES, STOPS, STARTS, ROAD_LINES } from '../data/jeongseon.js';
import { sliceLine, toPoints } from '../utils/route.js';
import { F, FILL } from '../theme.js';
import MapTerrain from './MapTerrain.js';
import { PlaceIcon } from './PlaceIcon.js';
import Wakku from './Wakku.js';
import Bus from './Bus.js';

const VIEW_W = 430; // 따라가기 화면에서 가로로 보이는 지도 폭
// 전체 지도에서 꼭 보여야 하는 세로 범위 (맨 위 아우라지 추천 표시 ~ 맨 아래 민둥산역 이름표)
const SHOW_TOP = 20;
const SHOW_BOTTOM = 1380;
const FADE = 90; // 전체 지도일 때 가장자리가 배경으로 스며드는 폭
const LAND = '#CDEFD9';

// 카메라가 목표 위치로 부드럽게 따라가게 하는 훅
function useSmoothCamera(target) {
  const [camera, setCamera] = useState(target);
  const cameraRef = useRef(target);

  useEffect(() => {
    const goal = { x: target.x, y: target.y, scale: target.scale };
    if (cameraRef.current.scale === 0) {
      cameraRef.current = goal;
      setCamera(goal);
      return;
    }
    let frameId;
    function step() {
      const c = cameraRef.current;
      const next = {
        x: c.x + (goal.x - c.x) * 0.15,
        y: c.y + (goal.y - c.y) * 0.15,
        scale: c.scale + (goal.scale - c.scale) * 0.15,
      };
      const done = Math.abs(goal.x - next.x) < 0.5 && Math.abs(goal.y - next.y) < 0.5 && Math.abs(goal.scale - next.scale) < 0.002;
      cameraRef.current = done ? goal : next;
      setCamera(cameraRef.current);
      if (!done) frameId = requestAnimationFrame(step);
    }
    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [target.x, target.y, target.scale]);

  return camera;
}

// 지도가 화면 밖으로 밀려나지 않게
// padStart, padEnd: 위쪽 퀘스트 카드와 아래 메뉴에 가려지는 만큼은 비워 두고, 남은 공간 가운데에 맞춰요
function clampOffset(viewSize, mapSize, center, scale, padStart = 0, padEnd = 0) {
  const scaled = mapSize * scale;
  const free = viewSize - padStart - padEnd;
  if (scaled <= free) return padStart + (free - scaled) / 2;
  const offset = padStart + free / 2 - center * scale;
  return Math.min(padStart, Math.max(viewSize - padEnd - scaled, offset));
}

function Label({ text, y = 24, bg = '#FFFFFF', color = '#1E3A34', border = '#1E3A34', x = 0, pad = 26 }) {
  const w = text.length * 13 + pad;
  return (
    <G transform={`translate(${x} ${y})`}>
      <Rect x={-w / 2} y="-13" width={w} height="26" rx="13" fill={bg} stroke={border} strokeWidth={border === 'none' ? 0 : 2.5} />
      <SvgText textAnchor="middle" y="5" fontSize="15" fill={color} fontFamily={F.display}>
        {text}
      </SvgText>
    </G>
  );
}

// 관광지 빛기둥
// status: recommend(내 스타일 추천), open(갈 수 있음), far(시간 부족), done(도장 받음)
function Pillar({ place, status, scale, onPress }) {
  const beam = status === 'recommend' ? 170 : status === 'open' ? 120 : 0;
  const far = status === 'far';
  const dim = far || status === 'done';
  return (
    <G transform={`translate(${place.x} ${place.y}) scale(${scale})`} onPress={onPress}>
      <Ellipse rx="30" ry="9" fill={dim ? '#1E3A34' : '#FFE98A'} opacity={dim ? 0.1 : 0.6} />
      {beam > 0 && (
        <G>
          <Rect x="-17" y={-beam} width="34" height={beam} rx="17" fill="url(#beam)" />
          <Rect x="-4" y={-beam + 10} width="8" height={beam - 10} rx="4" fill="url(#beamCore)" />
        </G>
      )}
      <G transform="translate(0 -34)">
        <Circle
          r="24"
          fill={far ? '#F3F5F3' : '#FFFFFF'}
          stroke={far ? '#B9CBC1' : status === 'recommend' ? '#FFB800' : '#1E3A34'}
          strokeWidth={status === 'recommend' ? 5 : 4}
        />
        <PlaceIcon id={place.id} muted={far} />
        {status === 'done' && (
          <G transform="translate(18 -18)">
            <Circle r="9" fill="#FF8A73" stroke="#FFFFFF" strokeWidth="2.5" />
            <Path d="M-4 0 L-1 3 L4 -3" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </G>
        )}
      </G>
      {status === 'recommend' && <Label text="추천" y={-72} bg="#1E3A34" color="#FFD23F" border="none" pad={22} />}
      <Label
        text={far ? `${place.name} 시간 부족` : place.name}
        bg={far ? '#F3F5F3' : '#FFFFFF'}
        color={far ? '#7D9289' : '#1E3A34'}
        border={far ? '#B9CBC1' : '#1E3A34'}
      />
      {/* 누르기 쉽게 투명한 넓은 영역 */}
      <Rect x="-34" y={-(beam || 64)} width="68" height={(beam || 64) + 40} fill="#000000" opacity={0.001} />
    </G>
  );
}

// 와와버스 정류장: 노란 동그라미 버스 표지 + 이름표
function StopMarker({ stop, current, scale, onPress }) {
  const w = stop.name.length * 13 + 22;
  return (
    <G transform={`translate(${stop.x} ${stop.y}) scale(${scale})`} onPress={onPress}>
      {current && <Circle r="36" fill="none" stroke="#FFB800" strokeWidth="4" opacity={0.7} />}
      <Circle r="30" fill="#FFD23F" opacity={0.35} />
      <Circle r="21" fill="#FFD23F" stroke="#1E3A34" strokeWidth="3.5" />
      <Rect x="-11" y="-10" width="22" height="15" rx="5" fill="none" stroke="#1E3A34" strokeWidth="2.5" />
      <Circle cx="-6" cy="9" r="2.6" fill="#1E3A34" />
      <Circle cx="6" cy="9" r="2.6" fill="#1E3A34" />
      <Label text={stop.name} x={26 + w / 2} y={0} bg="#1E3A34" color="#FFFFFF" border="none" pad={22} />
    </G>
  );
}

// 기차역 (출발 지점): 흰 이름표
function StationMarker({ station, scale }) {
  const w = station.name.length * 13 + 40;
  return (
    <G transform={`translate(${station.x} ${station.y + 26}) scale(${scale})`}>
      <Rect x={-w / 2} y="-13" width={w} height="26" rx="13" fill="#FFFFFF" opacity={0.92} />
      <G transform={`translate(${-w / 2 + 16} 0)`}>
        <Rect x="-6" y="-7" width="12" height="11" rx="3" fill="none" stroke="#1E3A34" strokeWidth="2" />
        <Path d="M-4 7 L-2 4 M4 7 L2 4" fill="none" stroke="#1E3A34" strokeWidth="2" strokeLinecap="round" />
      </G>
      <SvgText x="9" y="5" textAnchor="middle" fontSize="14" fill="#1E3A34" fontFamily={F.display}>
        {station.name}
      </SvgText>
    </G>
  );
}

function roadLine(from, to) {
  const id = from === 'terminal' ? to : from;
  const line = ROAD_LINES[id];
  return from === 'terminal' ? line : [...line].reverse();
}

const doneRoad = { fill: 'none', stroke: '#FFD23F', strokeWidth: 7, strokeLinecap: 'round', strokeLinejoin: 'round', strokeDasharray: '0.1 14' };

// padTop, padBottom: 위쪽 퀘스트 카드와 아래 메뉴가 가리는 높이 (Game.js에서 실제 크기를 재서 넘겨줘요)
export default function FieldMap({
  position,
  stopId,
  placeStatus,
  ride,
  riddenRoutes,
  walkTarget,
  walkPlace = null,
  focusPoint = null, // 미리보기 중인 관광지가 있으면 그쪽을 보여 줘요
  overview,
  padTop = 190,
  padBottom = 110,
  onStopPress,
  onPlacePress,
}) {
  const [size, setSize] = useState({ width: 0, height: 0 });

  const followScale = size.width / VIEW_W;
  const free = size.height - padTop - padBottom; // 카드와 메뉴 사이에 보이는 높이
  const overviewScale = Math.max(0, Math.min(size.width / (MAP_W + 20), free / (SHOW_BOTTOM - SHOW_TOP)));
  const focus = ride ? ride.bus : focusPoint ?? position;
  const target = overview
    ? { x: MAP_W / 2, y: (SHOW_TOP + SHOW_BOTTOM) / 2, scale: overviewScale }
    : { x: focus.x + 10, y: focus.y - 20, scale: followScale };
  const camera = useSmoothCamera(target);

  const offsetX = clampOffset(size.width, MAP_W, camera.x, camera.scale);
  const offsetY = clampOffset(size.height, MAP_H, camera.y, camera.scale, padTop, padBottom);
  const s = camera.scale > 0 ? Math.min(1.8, Math.max(1, followScale / camera.scale)) : 1;
  // 전체 지도로 줄어들수록 지도 가장자리를 배경색으로 부드럽게 지워요 (0 = 따라가기, 1 = 전체 지도)
  const fade = followScale > overviewScale ? Math.min(1, Math.max(0, (followScale - camera.scale) / (followScale - overviewScale))) : 0;

  // transform은 상자 가운데를 기준으로 줄어들어서, 왼쪽 위가 offset 자리에 오도록 맞춰요
  const tx = offsetX - MAP_W / 2 + (MAP_W * camera.scale) / 2;
  const ty = offsetY - MAP_H / 2 + (MAP_H * camera.scale) / 2;

  return (
    <View style={st.viewport} onLayout={(e) => setSize({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}>
      {size.width > 0 && (
        <View style={[st.world, { transform: [{ translateX: tx }, { translateY: ty }, { scale: camera.scale || 0.001 }] }]}>
          <MapTerrain />
          <Svg width={MAP_W} height={MAP_H} viewBox={`0 0 ${MAP_W} ${MAP_H}`} style={st.layer}>
            <Defs>
              <LinearGradient id="beam" x1="0" y1="1" x2="0" y2="0">
                <Stop offset="0" stopColor="#FFC23D" stopOpacity="1" />
                <Stop offset="0.65" stopColor="#FFD86B" stopOpacity="0.75" />
                <Stop offset="1" stopColor="#FFF6C9" stopOpacity="0" />
              </LinearGradient>
              <LinearGradient id="beamCore" x1="0" y1="1" x2="0" y2="0">
                <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
                <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
              </LinearGradient>
              <LinearGradient id="fadeL" x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor={LAND} stopOpacity="1" />
                <Stop offset="1" stopColor={LAND} stopOpacity="0" />
              </LinearGradient>
              <LinearGradient id="fadeR" x1="1" y1="0" x2="0" y2="0">
                <Stop offset="0" stopColor={LAND} stopOpacity="1" />
                <Stop offset="1" stopColor={LAND} stopOpacity="0" />
              </LinearGradient>
              <LinearGradient id="fadeT" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={LAND} stopOpacity="1" />
                <Stop offset="1" stopColor={LAND} stopOpacity="0" />
              </LinearGradient>
              <LinearGradient id="fadeB" x1="0" y1="1" x2="0" y2="0">
                <Stop offset="0" stopColor={LAND} stopOpacity="1" />
                <Stop offset="1" stopColor={LAND} stopOpacity="0" />
              </LinearGradient>
            </Defs>

            {/* 전체 지도일 때 네모난 지도 가장자리가 보이지 않게 배경색으로 흐려요 */}
            {fade > 0.01 && (
              <G opacity={fade}>
                <Rect x="0" y="0" width={FADE} height={MAP_H} fill="url(#fadeL)" />
                <Rect x={MAP_W - FADE} y="0" width={FADE} height={MAP_H} fill="url(#fadeR)" />
                <Rect x="0" y="0" width={MAP_W} height={FADE} fill="url(#fadeT)" />
                <Rect x="0" y={MAP_H - FADE} width={MAP_W} height={FADE} fill="url(#fadeB)" />
              </G>
            )}

            {/* 오늘 탄 길은 노란 점선 */}
            {Object.entries(ROAD_LINES).map(([id, line]) => (riddenRoutes.includes(id) ? <Polyline key={id} points={toPoints(line)} {...doneRoad} /> : null))}
            {ride && <Polyline points={toPoints(sliceLine(roadLine(ride.from, ride.to), ride.progress))} {...doneRoad} />}

            {/* 걸어갈 관광지 둘레: 도착 인증 반경(100m) */}
            {walkPlace && (
              <Circle
                cx={walkPlace.x}
                cy={walkPlace.y}
                r={44 * s}
                fill="#FFF3C2"
                fillOpacity={0.55}
                stroke="#FFB800"
                strokeWidth="4"
                strokeDasharray="10 8"
              />
            )}

            {/* 걸어갈 길 안내 */}
            {walkTarget && !ride && (
              <Line
                x1={position.x}
                y1={position.y}
                x2={walkTarget.x}
                y2={walkTarget.y}
                stroke="#1E3A34"
                strokeWidth="4"
                strokeDasharray="0.1 10"
                strokeLinecap="round"
              />
            )}

            {/* 기차역 이름표 (정류장과 같은 자리에 있는 역은 정류장 표지로 대신해요) */}
            {STARTS.filter((st2) => STOPS[st2.stop].x !== st2.x || STOPS[st2.stop].y !== st2.y).map((st2) => (
              <StationMarker key={st2.id} station={st2} scale={s} />
            ))}
            {Object.values(STOPS).map((stop) => (
              <StopMarker key={stop.id} stop={stop} current={stop.id === stopId && !ride} scale={s} onPress={() => onStopPress(stop.id)} />
            ))}
            {PLACES.map((p) => (
              <Pillar key={p.id} place={p} status={placeStatus[p.id]} scale={s} onPress={() => onPlacePress(p.id)} />
            ))}

            {ride ? <Bus x={ride.bus.x} y={ride.bus.y} dir={ride.bus.dir} scale={s * 0.95} /> : <Wakku x={position.x} y={position.y} scale={s} />}
          </Svg>
        </View>
      )}
    </View>
  );
}

const st = StyleSheet.create({
  viewport: { ...FILL, overflow: 'hidden', backgroundColor: LAND },
  world: { position: 'absolute', left: 0, top: 0, width: MAP_W, height: MAP_H },
  layer: { position: 'absolute', left: 0, top: 0 },
});
