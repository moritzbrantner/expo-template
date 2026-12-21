import { expect, test } from 'bun:test';

import { themeTokenNames, themeTokens, themeVariables, toRgbChannels } from '../core/theme/tokens';
import { checkDependencyContract } from '../scripts/dependency-contract';

const tailwindConfig = require('../tailwind.config.js') as {
  theme: { extend: { colors: Record<string, string> } };
};

test('every theme token exists in both schemes and as a NativeWind colour', () => {
  expect(Object.keys(themeTokens.dark).sort()).toEqual([...themeTokenNames].sort());
  expect(Object.keys(tailwindConfig.theme.extend.colors).sort()).toEqual([...themeTokenNames].sort());
  expect(themeVariables('dark')['--color-background']).toBe(toRgbChannels(themeTokens.dark.background));
  expect(toRgbChannels('#24765e')).toBe('36 118 94');
});

const bundled = {
  react: '19.2.3',
  'react-native': '0.86.3',
  'react-native-reanimated': '4.5.1',
  'expo-router': '~57.0.32',
};
const baseline = {
  dependencies: {
    nativewind: '^4.2.7',
    react: '19.2.3',
    'react-native': '0.86.3',
    'expo-router': '~57.0.16',
  },
  devDependencies: { tailwindcss: '^3.4.19' },
};
const installed = (versions: Record<string, string>) => (name: string) => versions[name];

test('dependency contract accepts the Expo-owned baseline', () => {
  expect(checkDependencyContract(baseline, bundled, installed({ react: '19.2.3', 'react-native': '0.86.3', 'expo-router': '57.0.33' }))).toEqual([]);
});

test('dependency contract rejects independent React Native pins and canary styling lines', () => {
  const drifted = {
    dependencies: { ...baseline.dependencies, 'react-native': '0.87.0', nativewind: '5.0.0-rc.2' },
    devDependencies: { tailwindcss: '^4.1.0' },
  };
  const violations = checkDependencyContract(drifted, bundled, installed({
    react: '19.2.3',
    'react-native': '0.87.0',
    'expo-router': '57.1.0',
  }));

  expect(violations.some((line) => line.startsWith('react-native must be declared exactly'))).toBe(true);
  expect(violations.some((line) => line.startsWith('react-native@0.87.0 is outside'))).toBe(true);
  expect(violations.some((line) => line.startsWith('expo-router@57.1.0 is outside'))).toBe(true);
  expect(violations.some((line) => line.startsWith('nativewind@5.0.0-rc.2'))).toBe(true);
  expect(violations.some((line) => line.startsWith('tailwindcss@^4.1.0'))).toBe(true);
});
