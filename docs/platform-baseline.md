# Platform and styling baseline

Generated apps and the root reference app share one deliberately supported baseline so no app has to rediscover a compatible Expo, React, React Native, and NativeWind combination.

## Supported-version policy

| Layer | Supported line | Owner |
| --- | --- | --- |
| Expo SDK | the single SDK declared by `template/package.json.jinja` (currently 57) | this repository |
| React, React DOM, React Native | exactly the versions in the installed `expo/bundledNativeModules.json` | the Expo SDK |
| Expo-managed native modules (`expo-*`, Reanimated, Worklets, Screens, ...) | inside the SDK's `bundledNativeModules.json` range | the Expo SDK |
| NativeWind | stable `4.x` (`^4.2.7`) | this repository |
| Tailwind CSS | `3.x` (`^3.4.19`), the line NativeWind 4 compiles | this repository |

- Apps never pin React or React Native independently. They declare the SDK's exact versions and `deps:check` fails if a declaration or installed version drifts.
- Prereleases (NativeWind 5 / `react-native-css`, Tailwind CSS 4) stay off the default path. Trial them in a throwaway generated app or a separate branch; promoting one means changing this table, the template, and the contract together.
- Generated apps use Bun's hoisted linker (`bunfig.toml`) because Metro, the Babel presets, and Expo Doctor expect a flat `node_modules`.

## Styling and theme tokens

- NativeWind is the default styling system for generated screens: `babel.config.js`, `metro.config.js`, `tailwind.config.js`, `global.css`, and `nativewind-env.d.ts` are generated with every app.
- `core/theme/tokens.ts` is the only place colours live. `ThemeRoot` (in `core/theme/theme-root.tsx`) resolves the light/dark preference, publishes the tokens as CSS variables through NativeWind's `vars()`, and derives the React Navigation theme from the same tokens.
- Screens use semantic utilities (`bg-background`, `bg-surface`, `text-text`, `text-muted`, `text-subtle`, `bg-accent`, `text-on-accent`, `border-border`), never raw colours, so a later NativeWind or styling-system migration only touches the token module and Tailwind config.
- Adding a token means adding it to both schemes in `tokens.ts` and to `tokenNames` in `tailwind.config.js`; the generated `tests/platform-baseline.test.ts` fails if they diverge.
- The root reference app maps `constants/theme.ts` to the same kind of variables in `app/_layout.tsx`; `SectionCard` in `components/social/ui.tsx` is the NativeWind-styled primitive.

## Contract checks

| Where | Check |
| --- | --- |
| Generated app | `bun run deps:check` (also part of `bun run verify`) runs `scripts/dependency-contract.ts` offline against the installed SDK |
| Root | `bun run deps:check` runs the same script against the root manifest; `validate` runs it |
| Template Contract workflow | every profile renders with the NativeWind files, passes lint, typecheck, tests, `deps:check`, Expo Doctor, and a web export |
| Create App Contract workflow | both presets run `deps:check` next to lint, typecheck, tests, Expo Doctor, and web export with network access disabled |

## Expo SDK upgrade procedure

An SDK upgrade is one coordinated change covering the template, the root reference app, and the workspace apps:

1. On a branch, install the new SDK at the root: `bun add expo@^<sdk>`.
2. Let Expo align every SDK-owned dependency: `bun run deps:fix` (`expo install --fix`). Repeat inside any workspace app that declares its own Expo dependencies.
3. Copy the resulting versions into `template/package.json.jinja` (`expo`, `expo-*`, `react`, `react-dom`, `react-native`, Reanimated, Worklets, Screens, Safe Area, Web, `babel-preset-expo`, `eslint-config-expo`), and update the SDK line in `template/README.md.jinja` and this document.
4. Check NativeWind's release notes for the new React Native version; bump within `4.x` if needed. Changing the NativeWind or Tailwind major is a separate, explicit policy change.
5. Run `bun run deps:check`, `bunx expo-doctor`, `bun run lint`, `bunx tsc --noEmit`, `bun test`, and `bun run build` at the root, then render a fixture with Copier (or `bun run create-app`) and run `bun run verify` and `bun run build` inside it.
6. Land everything in one pull request so the Template Contract and Create App Contract workflows prove the new baseline together.
