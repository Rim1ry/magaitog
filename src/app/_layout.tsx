import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  useFonts,
  GolosText_400Regular,
  GolosText_500Medium,
  GolosText_600SemiBold,
  GolosText_700Bold,
} from '@expo-google-fonts/golos-text';
import { JetBrainsMono_500Medium } from '@expo-google-fonts/jetbrains-mono';
import { useVisitStore } from '@/store/visit-store';

const CANVAS_BG = '#F4F0E6';
const READY_FALLBACK_MS = 400;

SplashScreen.preventAutoHideAsync().catch(() => {
  // На веб-платформе или в тестовых окружениях сплэш-экран может быть недоступен.
});

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    GolosText_400Regular,
    GolosText_500Medium,
    GolosText_600SemiBold,
    GolosText_700Bold,
    JetBrainsMono_500Medium,
  });

  const hydrate = useVisitStore((s) => s.hydrate);
  const hydrated = useVisitStore((s) => s.hydrated);
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setTimedOut(true);
    }, READY_FALLBACK_MS);

    return () => clearTimeout(timer);
  }, []);

  const fontsReady = fontsLoaded || Boolean(fontError);
  const isReady = (fontsReady && hydrated) || timedOut;

  useEffect(() => {
    if (isReady) {
      SplashScreen.hideAsync().catch(() => {
        // Игнорируем ошибку, если нативный сплэш уже скрыт.
      });
    }
  }, [isReady]);

  if (!isReady) {
    return <View style={styles.splashFallback} />;
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: CANVAS_BG },
            gestureEnabled: true,
            animation: 'default',
          }}
        />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: CANVAS_BG,
  },
  splashFallback: {
    flex: 1,
    backgroundColor: CANVAS_BG,
  },
});
