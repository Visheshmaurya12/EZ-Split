import { DarkTheme, Tabs, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { BottomTabBar } from '@/components/BottomTabBar';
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
      <ThemeProvider value={EZSplitNavigationTheme}>
        <StatusBar style="light" />
        <Tabs
          tabBar={(props) => <BottomTabBar {...props} />}
          screenOptions={{
            headerShown: false,
            lazy: false,
          }}
        >
          <Tabs.Screen name="index" options={{ title: 'Home' }} />
          <Tabs.Screen name="groups" options={{ title: 'Groups' }} />
          <Tabs.Screen name="quick-split" options={{ title: 'Quick Split' }} />
          <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
        </Tabs>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
