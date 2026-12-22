// 여러 화면에서 같이 쓰는 기본 부품: 글자, 버튼, 스티커 카드, 알약 표시, 노란 머리띠
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F, FILL } from '../theme.js';
import { BackIcon } from './Icons.js';

// 글자: display를 주면 제목 글꼴(Jua), 아니면 본문 글꼴(Gowun Dodum)
export function T({ display = false, size = 15, color = C.ink, style, children, ...rest }) {
  return (
    <Text
      style={[{ fontFamily: display ? F.display : F.body, fontSize: size, color, lineHeight: Math.round(size * 1.4) }, style]}
      {...rest}
    >
      {children}
    </Text>
  );
}

// 스티커 카드: 굵은 잉크색 테두리 + 아래로 떨어지는 단색 그림자
// (그림자 색 상자 위에 카드를 올려서 만들어요)
export function Sticker({ children, fill = C.white, radius = 24, drop = 5, border = 3, borderColor = C.ink, outerStyle, style }) {
  return (
    <View style={[{ backgroundColor: drop ? C.ink : 'transparent', borderRadius: radius, paddingBottom: drop }, outerStyle]}>
      <View style={[{ backgroundColor: fill, borderRadius: radius, borderWidth: border, borderColor }, style]}>{children}</View>
    </View>
  );
}

// 버튼: primary(노랑, 눌리는 그림자) / line(흰 바탕 테두리)
export function Btn({ label, onPress, variant = 'primary', big = false, disabled = false, icon = null, style, small = false }) {
  const primary = variant === 'primary';
  const height = big ? 62 : small ? 46 : 54;
  return (
    <View
      style={[
        { borderRadius: 999, backgroundColor: disabled || !primary ? 'transparent' : C.ink, paddingTop: primary ? 5 : 0 },
        style,
      ]}
    >
      <Pressable
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={({ pressed }) => [
          s.btn,
          { minHeight: height },
          primary ? { backgroundColor: C.sun, transform: [{ translateY: pressed && !disabled ? 0 : -5 }] } : { backgroundColor: pressed ? C.sunSoft : C.white },
          disabled && s.btnDisabled,
        ]}
      >
        {icon}
        <T display size={big ? 23 : small ? 16 : 19} color={disabled ? C.muted : C.ink}>
          {label}
        </T>
      </Pressable>
    </View>
  );
}

// 알약 모양 표시 (+300P, 시계, 레벨 등)
export function Pill({ text, bg = C.sun, color = C.ink, size = 14, border = false, style }) {
  return (
    <View
      style={[
        { paddingHorizontal: 11, paddingVertical: 4, borderRadius: 999, backgroundColor: bg, alignSelf: 'flex-start' },
        border && { borderWidth: 2.5, borderColor: C.ink },
        style,
      ]}
    >
      <T display size={size} color={color}>
        {text}
      </T>
    </View>
  );
}

// 둥근 버튼 (뒤로 가기, 지도 버튼)
export function CircleBtn({ onPress, label, children, size = 50, shadow = true, style }) {
  return (
    <View style={[{ borderRadius: size, backgroundColor: shadow ? C.ink : 'transparent', paddingBottom: shadow ? 4 : 0 }, style]}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={({ pressed }) => [
          s.circle,
          { width: size, height: size, borderRadius: size / 2 },
          pressed && shadow && { transform: [{ translateY: 3 }] },
        ]}
      >
        {children}
      </Pressable>
    </View>
  );
}

// 겹쳐 열리는 화면 (정류장, 도착 인증, 도감, 퀘스트 목록): 노란 네모 머리띠 + 스크롤 본문
export function Panel({ kicker, title, onBack, backLabel = '필드맵으로 돌아가기', right = null, children, bodyStyle }) {
  const insets = useSafeAreaInsets(); // 상태 표시줄, 홈 바 높이
  return (
    <View style={s.panel}>
      <View style={[s.header, { paddingTop: insets.top + 12 }]}>
        <CircleBtn onPress={onBack} label={backLabel} size={44} shadow={false}>
          <BackIcon size={22} />
        </CircleBtn>
        <View style={{ flex: 1 }}>
          {kicker ? (
            <T size={13} color={C.inkSoft}>
              {kicker}
            </T>
          ) : null}
          <T display size={25} numberOfLines={1}>
            {title}
          </T>
        </View>
        {right}
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={[s.body, { paddingBottom: insets.bottom + 36 }, bodyStyle]}>
        {children}
      </ScrollView>
    </View>
  );
}

export const s = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 3,
    borderColor: C.ink,
  },
  btnDisabled: { borderColor: '#B9CBC1', backgroundColor: '#EEF3F0', transform: [{ translateY: 0 }] },
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: C.ink,
    backgroundColor: C.white,
  },
  panel: { ...FILL, zIndex: 10, backgroundColor: C.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 18,
    paddingVertical: 16,
    backgroundColor: C.sun,
    borderBottomWidth: 3,
    borderBottomColor: C.ink,
  },
  body: { padding: 16, paddingBottom: 36, gap: 14 },
});
