/**
 * The single theme-token boundary for generated screens and primitives.
 *
 * Screens style through NativeWind utilities such as `bg-background` or
 * `text-muted`; those utilities resolve to CSS variables that `ThemeRoot`
 * fills from this table. Changing a colour, adding a scheme, or replacing the
 * styling system later only touches this module and `tailwind.config.js`.
 */
export const themeTokens = {
  light: {
    background: '#f7f7f2',
    surface: '#ffffff',
    text: '#14231f',
    muted: '#41504b',
    subtle: '#6a7772',
    accent: '#24765e',
    'on-accent': '#ffffff',
    border: '#d5ddd9',
  },
  dark: {
    background: '#101614',
    surface: '#18211e',
    text: '#e8efec',
    muted: '#b4c2bd',
    subtle: '#8a9893',
    accent: '#5cc7a3',
    'on-accent': '#0b1a15',
    border: '#2c3a35',
  },
} as const;

export type ThemeScheme = keyof typeof themeTokens;
export type ThemeToken = keyof (typeof themeTokens)['light'];

export const themeTokenNames = Object.keys(themeTokens.light) as ThemeToken[];

/** `#rrggbb` → `r g b`, the channel form Tailwind needs for `<alpha-value>` support. */
export function toRgbChannels(hex: string): string {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!match) throw new Error(`Theme tokens must be #rrggbb colours, received ${hex}`);
  return match
    .slice(1)
    .map((channel) => Number.parseInt(channel, 16))
    .join(' ');
}

export function themeVariables(scheme: ThemeScheme): Record<`--color-${ThemeToken}`, string> {
  const variables = {} as Record<`--color-${ThemeToken}`, string>;
  for (const name of themeTokenNames) {
    variables[`--color-${name}`] = toRgbChannels(themeTokens[scheme][name]);
  }
  return variables;
}
