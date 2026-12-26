import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppProvider } from '@/context/AppContext';
import { Colors } from '@/constants/theme';

SplashScreen.preventAutoHideAsync();

const EZSplitNavigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: Colors.primaryAccent,
    background: Colors.background,
    card: Colors.surface,
    text: Colors.primaryText,
    border: Colors.border,
    notification: Colors.primaryAccent,
  },
};

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {
      // Ignore if splash screen was already hidden
    });
  }, []);

  return (
    <SafeAreaProvider>
      <AppProvider>
        <ThemeProvider value={EZSplitNavigationTheme}>
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: Colors.background },
              animation: 'slide_from_right',
            }}
          >
            <Stack.Screen name="(tabs)" options={{ animation: 'none' }} />
            <Stack.Screen name="group/[id]" />
            <Stack.Screen name="create-group" />
            <Stack.Screen name="add-expense" />
            <Stack.Screen name="settlement-plan" />
            <Stack.Screen name="members" />
          </Stack>
        </ThemeProvider>
      </AppProvider>
    </SafeAreaProvider>
  );
}
