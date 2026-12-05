import { useFonts } from 'expo-font';
import { DarkTheme, Stack, ThemeProvider, useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { StatusBar } from 'react-native';
import 'react-native-reanimated';
import WebFrameWrapper from '../src/components/WebFrameWrapper';
import { isOnboardingComplete } from '../src/store/onboardingStore';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  initialRouteName: 'onboarding',
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

const MindPulseDarkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: '#00f2fe',
    background: '#07090e',
    card: '#0e121b',
    text: '#f8fafc',
    border: 'rgba(255,255,255,0.08)',
    notification: '#f43f5e',
  },
};

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return <RootLayoutNav />;
}

function RootLayoutNav() {
  const router = useRouter();

  useEffect(() => {
    // Always start at Onboarding Welcome Screen on every app reload/restart
    router.replace('/onboarding/WelcomeScreen');
  }, []);

  return (
    <WebFrameWrapper>
      <ThemeProvider value={MindPulseDarkTheme}>
        <StatusBar barStyle="light-content" backgroundColor="#07090e" />
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="onboarding" options={{ headerShown: false }} />
          <Stack.Screen
            name="modal"
            options={{
              presentation: 'modal',
              headerStyle: { backgroundColor: '#0e121b' },
              headerTintColor: '#f8fafc',
              title: 'เกี่ยวกับ Mind Heal JaI',
            }}
          />
        </Stack>
      </ThemeProvider>
    </WebFrameWrapper>
  );
}
