const { getDefaultConfig } = require('expo/metro-config');
const { withUniwindConfig } = require('uniwind/metro');

const config = getDefaultConfig(__dirname);

// Keep Ionicons only — barrel @expo/vector-icons otherwise ships ~19 font families.
const unusedVectorIconFonts =
  /[\\/]@expo[\\/]vector-icons[\\/]build[\\/]vendor[\\/]react-native-vector-icons[\\/]Fonts[\\/](?!Ionicons\.ttf$).+/;

config.resolver.blockList = [unusedVectorIconFonts].concat(
  config.resolver.blockList ?? [],
);

module.exports = withUniwindConfig(config, {
  cssEntryFile: './src/global.css',
  dtsFile: './src/uniwind-types.d.ts',
});
