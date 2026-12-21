const appJson = require('./app.json');

/** @type {import('expo/config').ExpoConfig} */
const config = {
  ...appJson.expo,
  plugins: [
    ...(appJson.expo.plugins ?? []),
    // Newer CMake ships Ninja 1.12+ which supports Windows long paths.
    // Only set on Windows so EAS Linux builds keep the default CMake.
    ...(process.platform === 'win32'
      ? [['expo-build-properties', { android: { cmakeVersion: '3.31.6' } }]]
      : []),
  ],
};

module.exports = { expo: config };
