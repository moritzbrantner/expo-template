import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router/react-navigation';
import { colorScheme, vars } from 'nativewind';
import { type PropsWithChildren, useEffect, useMemo } from 'react';
import { View } from 'react-native';

import { themeTokens, themeVariables, type ThemeScheme } from './tokens';

/**
 * Applies the resolved light/dark tokens to everything below it: NativeWind
 * utilities through CSS variables and React Navigation chrome through its theme.
 */
export function ThemeRoot({ scheme, children }: PropsWithChildren<{ scheme: ThemeScheme }>) {
  const variables = useMemo(() => vars(themeVariables(scheme)), [scheme]);
  const navigationTheme = useMemo(() => {
    const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
    const tokens = themeTokens[scheme];
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: tokens.accent,
        background: tokens.background,
        card: tokens.surface,
        text: tokens.text,
        border: tokens.border,
      },
    };
  }, [scheme]);

  useEffect(() => {
    // Keeps `dark:` variants in step with the app-level theme preference.
    colorScheme.set(scheme);
  }, [scheme]);

  return (
    <ThemeProvider value={navigationTheme}>
      <View style={[{ flex: 1 }, variables]}>{children}</View>
    </ThemeProvider>
  );
}
