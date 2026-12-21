const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

// Metro searches parent directories for this file, so workspace apps under
// apps/* without their own metro.config.js resolve here too. Only the root
// reference app opts into NativeWind; the others keep Expo's defaults.
const projectRoot = process.cwd();

module.exports =
  projectRoot === __dirname
    ? withNativeWind(getDefaultConfig(__dirname), { input: './global.css' })
    : getDefaultConfig(projectRoot);
