import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router/react-navigation';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { colorScheme, vars } from 'nativewind';
import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import 'react-native-reanimated';

import '@/global.css';
import { themeVariables } from '@/constants/theme';
import { ThemeModeProvider, useThemeMode } from '@/hooks/theme-mode';
import { AuthProvider } from '@/providers/auth-provider';

function AppNavigator() {
  const { activeTheme } = useThemeMode();
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: false,
            staleTime: 30_000,
          },
        },
      }),
  );

  const tokenVariables = useMemo(() => vars(themeVariables(activeTheme)), [activeTheme]);

  useEffect(() => {
    colorScheme.set(activeTheme);
  }, [activeTheme]);

  return (
    <ThemeProvider value={activeTheme === 'dark' ? DarkTheme : DefaultTheme}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <View style={[{ flex: 1 }, tokenVariables]}>
            <Stack>
              <Stack.Screen name="(public)" options={{ headerShown: false }} />
              <Stack.Screen name="(app)" options={{ headerShown: false }} />
            </Stack>
          </View>
        </AuthProvider>
      </QueryClientProvider>
      <StatusBar style={activeTheme === 'dark' ? 'light' : 'dark'} />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeModeProvider>
        <AppNavigator />
      </ThemeModeProvider>
    </GestureHandlerRootView>
  );
}
