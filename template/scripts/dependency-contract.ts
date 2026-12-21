/**
 * Supported platform baseline: the installed Expo SDK owns React, React DOM,
 * React Native, and every Expo-managed native module; NativeWind stays on its
 * stable v4 line with Tailwind CSS v3. Runs offline against the installed
 * `expo/bundledNativeModules.json`, so it works in CI without Expo's API.
 */
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

type PackageJson = {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
};

/** Packages whose versions must be exactly the ones the Expo SDK ships. */
export const sdkOwnedExact = ['react', 'react-dom', 'react-native'] as const;

/** Stable styling lines; prereleases (NativeWind 5 / Tailwind 4 canaries) stay off the default path. */
export const stylingLines = { nativewind: 4, tailwindcss: 3 } as const;

function baseVersion(range: string): string | null {
  const match = /^[\^~]?(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)$/.exec(range.trim());
  return match ? match[1] : null;
}

export function checkDependencyContract(
  packageJson: PackageJson,
  bundledNativeModules: Record<string, string>,
  installedVersion: (name: string) => string | undefined,
): string[] {
  const declared = { ...packageJson.devDependencies, ...packageJson.dependencies };
  const violations: string[] = [];

  for (const name of sdkOwnedExact) {
    const range = declared[name];
    if (range === undefined) continue;
    const expected = bundledNativeModules[name];
    if (range !== expected) {
      violations.push(`${name} must be declared exactly as ${expected} (Expo SDK owned), found ${range}`);
    }
  }

  for (const name of Object.keys(declared)) {
    const expected = bundledNativeModules[name];
    if (expected === undefined) continue;
    const installed = installedVersion(name);
    if (installed === undefined) {
      violations.push(`${name} is declared but not installed; run \`bun install\``);
    } else if (!Bun.semver.satisfies(installed, expected)) {
      violations.push(`${name}@${installed} is outside the Expo SDK range ${expected}; run \`bun run deps:fix\``);
    }
  }

  for (const [name, major] of Object.entries(stylingLines)) {
    const range = declared[name];
    if (range === undefined) {
      violations.push(`${name} is part of the styling baseline and must be declared`);
      continue;
    }
    const version = baseVersion(range);
    if (version === null || version.includes('-') || !Bun.semver.satisfies(version, `${major}.x`)) {
      violations.push(`${name}@${range} must stay on the stable ${major}.x line`);
    }
  }

  return violations;
}

if (import.meta.main) {
  const root = process.cwd();
  const require = createRequire(join(root, 'package.json'));
  const packageJson = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as PackageJson;
  const bundledNativeModules = require('expo/bundledNativeModules.json') as Record<string, string>;
  const violations = checkDependencyContract(packageJson, bundledNativeModules, (name) => {
    // Walk up like Node resolution so hoisted workspace installs are found too.
    for (let dir = root; ; dir = dirname(dir)) {
      const manifest = join(dir, 'node_modules', name, 'package.json');
      if (existsSync(manifest)) return (JSON.parse(readFileSync(manifest, 'utf8')) as { version: string }).version;
      if (dirname(dir) === dir) return undefined;
    }
  });

  if (violations.length > 0) {
    console.error(`Dependency contract failed:\n${violations.map((line) => `- ${line}`).join('\n')}`);
    process.exit(1);
  }
  console.log('Dependency contract satisfied for the installed Expo SDK.');
}
