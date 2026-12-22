import {
  IBMPlexSans_400Regular,
  IBMPlexSans_500Medium,
  IBMPlexSans_600SemiBold,
} from '@expo-google-fonts/ibm-plex-sans';
import { Newsreader_400Regular, Newsreader_500Medium } from '@expo-google-fonts/newsreader';
import { useFonts } from 'expo-font';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';

import { useStoresHydrated } from '@/hooks/useStoresHydrated';
import { useUserStore } from '@/store/userStore';
import { isDarkColor } from '@/theme/color';
import { ThemeProvider, useThemeTokens } from '@/theme/ThemeProvider';

import '../global.css';

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const theme = useThemeTokens();
  const hydrated = useStoresHydrated();
  const name = useUserStore((state) => state.name);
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

  if (!hydrated) {
    return <View style={{ flex: 1, backgroundColor: theme.background }} />;
  }

  return (
    <>
      <StatusBar style={isDarkColor(theme.background) ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.background },
          animation: 'fade',
        }}
      >
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="(app)" />
      </Stack>
    </>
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
