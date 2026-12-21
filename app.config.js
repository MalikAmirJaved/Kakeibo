const appJson = require('./app.json');

/** @type {import('expo-build-properties').PluginConfigType['android']} */
const androidBuildProps = {
  enableMinifyInReleaseBuilds: true,
  enableShrinkResourcesInReleaseBuilds: true,
  // App uses PNG splash/icons only — skip GIF/WebP native decoders.
  gifEnabled: false,
  webpEnabled: false,
  // Newer CMake ships Ninja 1.12+ which supports Windows long paths.
  // Only set on Windows so EAS Linux builds keep the default CMake.
  ...(process.platform === 'win32' ? { cmakeVersion: '3.31.6' } : {}),
};

/** @type {import('expo/config').ExpoConfig} */
const config = {
  ...appJson.expo,
  plugins: [
    ...(appJson.expo.plugins ?? []),
    ['expo-build-properties', { android: androidBuildProps }],
  ],
};

module.exports = { expo: config };
