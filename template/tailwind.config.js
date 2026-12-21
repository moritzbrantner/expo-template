// Colours are theme tokens from core/theme/tokens.ts, exposed as CSS variables
// by core/theme/theme-root.tsx so one utility follows light and dark mode.
const tokenNames = ['background', 'surface', 'text', 'muted', 'subtle', 'accent', 'on-accent', 'border'];

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './core/**/*.{ts,tsx}', './features/**/*.{ts,tsx}'],
  darkMode: 'class',
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: Object.fromEntries(
        tokenNames.map((name) => [name, `rgb(var(--color-${name}) / <alpha-value>)`]),
      ),
    },
  },
  plugins: [],
};
