// 색과 글꼴 (웹 버전 index.css의 색을 그대로 옮겼어요)
export const C = {
  ink: '#1E3A34', // 진한 초록 (글자, 테두리)
  inkSoft: '#4B6A62',
  sun: '#FFD23F', // 와와버스 노랑
  sunSoft: '#FFF3C2',
  sunDeep: '#FFB800',
  coral: '#FF8A73',
  coralDeep: '#E2563C',
  mint: '#7ED6B5',
  mintSoft: '#E3F5EC',
  sky: '#BDE6FF',
  bg: '#F3FBF6',
  line: '#DCE9E1',
  land: '#CDEFD9',
  river: '#8FD3FF',
  white: '#FFFFFF',
  muted: '#8EA59B',
  offBg: '#F6F9F7',
  pickBg: '#FFFBEA',
  dash: '#A9C9B8',
};

// App.js에서 useFonts로 불러와요
export const F = {
  display: 'Jua_400Regular', // 제목, 버튼
  body: 'GowunDodum_400Regular', // 본문
};

// 화면 전체를 덮는 위치 (최신 React Native에서 StyleSheet.absoluteFillObject가 없어져서 직접 만들어요)
export const FILL = { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 };
