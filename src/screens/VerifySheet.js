// ⑤ 도착 인증: 관광지 반경 100m 안에 들어오면 인증 버튼이 켜져요
// 시연 모드라서 GPS 대신 와꾸 위치를 직접 골라요
import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Text as SvgText } from 'react-native-svg';
import * as ImagePicker from 'expo-image-picker';
import { POINTS, STOPS, STARTS } from '../data/jeongseon.js';
import { distanceMeters } from '../utils/geo.js';
import { pointOf } from '../utils/game.js';
import { C, F } from '../theme.js';
import { Btn, Panel, Pill, Sticker, T } from '../components/ui.js';
import { PlaceBadge } from '../components/PlaceIcon.js';
import { CameraIcon } from '../components/Icons.js';

const RADIUS = 100; // 도착 인증 반경(m)

function formatMeters(m) {
  return m >= 1000 ? `${(m / 1000).toFixed(1)}km` : `${Math.round(m)}m`;
}

export default function VerifySheet({ place, position, onLocate, onVerify, onClose }) {
  const [photo, setPhoto] = useState(null);
  const distance = distanceMeters(position, place);
  const inside = distance <= RADIUS;

  // 와꾸 위치 고르기(시연 모드): 이 관광지 근처 지점들
  const spots = [
    pointOf(STOPS[place.stop], `${STOPS[place.stop].name} 정류장`),
    pointOf(place, `${place.name} 입구`),
    ...STARTS.filter((s) => s.stop === place.stop).map((s) => pointOf(s)),
  ];

  // 기념 사진: 휴대폰 사진첩에서 하나 골라요
  async function choosePhoto() {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6 });
      if (!result.canceled && result.assets?.[0]) setPhoto(result.assets[0].uri);
    } catch {
      // 사진첩을 열 수 없으면 사진 없이 인증해요
    }
  }

  // 반경 그림: 거리를 0~300m 범위로 표시
  const dotX = Math.min(285, 90 + Math.min(distance, 300) * (70 / 300) * 1.7);

  return (
    <Panel kicker="도착 인증" title={place.name} onBack={onClose} right={<Pill text={`+${POINTS.main}P`} bg={C.coral} color={C.white} />}>
      <View style={st.goal}>
        <PlaceBadge id={place.id} size={52} />
        <T size={15} style={{ flex: 1 }}>
          {place.goal}
        </T>
      </View>

      <Sticker style={st.radar}>
        <Svg width="100%" height={110} viewBox="0 28 300 120">
          <Line x1="90" y1="75" x2="290" y2="75" stroke={C.line} strokeWidth="3" strokeDasharray="2 8" strokeLinecap="round" />
          <Circle
            cx="90"
            cy="75"
            r="40"
            fill={inside ? '#DFF6EA' : C.sunSoft}
            stroke={inside ? '#2F9E74' : C.sunDeep}
            strokeWidth="3"
            strokeDasharray="6 6"
          />
          <Circle cx="90" cy="75" r="6" fill={C.ink} />
          <SvgText x="90" y="138" textAnchor="middle" fontSize="13" fill={C.inkSoft} fontFamily={F.body}>
            인증 반경 100m
          </SvgText>
          <Circle cx={dotX} cy="75" r="9" fill={C.sun} stroke={C.ink} strokeWidth="3" />
        </Svg>
        <T size={15} style={{ textAlign: 'center' }}>
          목적지까지{' '}
          <T display size={26}>
            {formatMeters(distance)}
          </T>
        </T>
        <T display size={16} color={inside ? '#2F9E74' : C.coralDeep} style={{ textAlign: 'center' }}>
          {inside ? '인증 반경 안이에요' : `${formatMeters(distance - RADIUS)} 더 가까이 가야 해요`}
        </T>
        <T size={13} color={C.inkSoft} style={{ textAlign: 'center' }}>
          기준 위치: {position.label}
        </T>
      </Sticker>

      <View style={{ gap: 8 }}>
        <T display size={16}>
          와꾸 위치 고르기 (시연 모드)
        </T>
        <View style={st.spots}>
          {spots.map((spot) => {
            const on = spot.label === position.label;
            return (
              <Pressable
                key={spot.label}
                onPress={() => onLocate(spot)}
                style={[st.spot, on && st.spotOn]}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
              >
                <T display size={15}>
                  {spot.label}
                </T>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Pressable style={st.photo} onPress={choosePhoto}>
        <CameraIcon size={20} />
        <T size={15}>{photo ? '기념 사진을 골랐어요' : '기념 사진 남기기 (선택)'}</T>
      </Pressable>
      {photo && <Image source={{ uri: photo }} style={st.preview} accessibilityLabel="고른 기념 사진" />}

      <Btn label="도착 인증하기" disabled={!inside} onPress={() => onVerify(photo)} />
    </Panel>
  );
}

const st = StyleSheet.create({
  goal: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderWidth: 3, borderColor: C.ink, borderRadius: 22, backgroundColor: C.white },
  radar: { paddingHorizontal: 14, paddingTop: 10, paddingBottom: 16, gap: 2 },
  spots: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  spot: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 14, borderWidth: 2.5, borderColor: C.line, backgroundColor: C.white },
  spotOn: { borderColor: C.ink, backgroundColor: C.sunSoft },
  photo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 52,
    borderWidth: 2.5,
    borderStyle: 'dashed',
    borderColor: C.dash,
    borderRadius: 18,
    backgroundColor: C.white,
  },
  preview: { width: '100%', height: 180, borderRadius: 18, borderWidth: 3, borderColor: C.ink },
});
