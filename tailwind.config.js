// Colours are the theme tokens from constants/theme.ts, exposed as CSS variables
// by the root layout so one utility follows the active light/dark theme.
const tokenNames = [
  'text',
  'muted-text',
  'background',
  'surface',
  'tint',
  'accent',
  'accent-surface',
  'border',
  'icon',
];

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  darkMode: 'class',
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: Object.fromEntries(tokenNames.map((name) => [name, `var(--color-${name})`])),
    },
  },
  plugins: [],
};
