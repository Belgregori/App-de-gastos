import {
  IBMPlexSans_400Regular,
  IBMPlexSans_500Medium,
  IBMPlexSans_600SemiBold,
} from '@expo-google-fonts/ibm-plex-sans';
import { Newsreader_400Regular, Newsreader_500Medium } from '@expo-google-fonts/newsreader';
import { useFonts } from 'expo-font';
import { DefaultTheme, Stack, ThemeProvider as NavigationThemeProvider, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AppState, View } from 'react-native';

import { AtmosphericBackdrop } from '@/components/AtmosphericBackdrop';
import { LockScreen } from '@/components/LockScreen';
import { useStoresHydrated } from '@/hooks/useStoresHydrated';
import { useLockStore } from '@/store/lockStore';
import { useUserStore } from '@/store/userStore';
import { isDarkColor } from '@/theme/color';
import { ThemeProvider, useThemeTokens } from '@/theme/ThemeProvider';

import '../global.css';

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const theme = useThemeTokens();
  const hydrated = useStoresHydrated();
  const name = useUserStore((state) => state.name);
  const lockEnabled = useUserStore((state) => state.lockEnabled);
  const unlocked = useLockStore((state) => state.unlocked);
  const setUnlocked = useLockStore((state) => state.setUnlocked);
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    const onOnboarding = segments[0] === 'onboarding';
    if (!name && !onOnboarding) {
      router.replace('/onboarding');
      return;
    }
    if (name && onOnboarding) {
      router.replace('/');
    }
  }, [hydrated, name, router, segments]);

  useEffect(() => {
    if (hydrated) {
      void SplashScreen.hideAsync();
    }
  }, [hydrated]);

  useEffect(() => {
    if (!lockEnabled) {
      setUnlocked(true);
    }
  }, [lockEnabled, setUnlocked]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (status) => {
      if (lockEnabled && status !== 'active') {
        setUnlocked(false);
      }
    });
    return () => subscription.remove();
  }, [lockEnabled, setUnlocked]);

  if (!hydrated) {
    return <View style={{ flex: 1, backgroundColor: theme.background }} />;
  }

  if (lockEnabled && !unlocked) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.background }}>
        <AtmosphericBackdrop />
        <StatusBar style={isDarkColor(theme.background) ? 'light' : 'dark'} />
        <LockScreen />
      </View>
    );
  }

  const navigationTheme = {
    ...DefaultTheme,
    dark: isDarkColor(theme.background),
    colors: {
      ...DefaultTheme.colors,
      primary: theme.accent,
      background: 'transparent',
      card: 'transparent',
      text: theme.text,
      border: theme.line,
      notification: theme.accent,
    },
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <AtmosphericBackdrop />
      <StatusBar style={isDarkColor(theme.background) ? 'light' : 'dark'} />
      <NavigationThemeProvider value={navigationTheme}>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: 'transparent' },
            animation: 'fade',
          }}
        >
          <Stack.Screen name="onboarding" />
          <Stack.Screen name="(app)" />
        </Stack>
      </NavigationThemeProvider>
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Newsreader_400Regular,
    Newsreader_500Medium,
    IBMPlexSans_400Regular,
    IBMPlexSans_500Medium,
    IBMPlexSans_600SemiBold,
  });
  const hydrated = useStoresHydrated();

  if (!fontsLoaded || !hydrated) {
    return <View style={{ flex: 1, backgroundColor: '#F6F3EC' }} />;
  }

  return (
    <ThemeProvider>
      <RootNavigator />
    </ThemeProvider>
  );
}
