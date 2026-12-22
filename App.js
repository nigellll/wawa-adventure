// 와꾸의 모험 (React Native, Expo)
// 글꼴과 저장된 기록을 불러온 다음 게임 화면을 보여 줘요.
// 화면은 상태 표시줄 아래까지 꽉 채우고, 글자와 버튼만 안전 영역(useSafeAreaInsets) 안쪽에 둬요.
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, Jua_400Regular } from '@expo-google-fonts/jua';
import { GowunDodum_400Regular } from '@expo-google-fonts/gowun-dodum';
import Game from './src/Game.js';
import { loadSave } from './src/utils/game.js';
import { C } from './src/theme.js';

export default function App() {
  const [fontsLoaded, fontError] = useFonts({ Jua_400Regular, GowunDodum_400Regular });
  const [saved, setSaved] = useState(null);

  // 휴대폰에 저장해 둔 도장과 기록 불러오기
  useEffect(() => {
    loadSave().then(setSaved);
  }, []);

  const ready = (fontsLoaded || fontError) && saved;

  return (
    <SafeAreaProvider>
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        <StatusBar style="dark" />
        {ready ? (
          <Game saved={saved} />
        ) : (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <ActivityIndicator size="large" color={C.ink} />
          </View>
        )}
      </View>
    </SafeAreaProvider>
  );
}
