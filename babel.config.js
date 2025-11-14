module.exports = function (api) {
  api.cache(true);
    const plugins = [];

  try {
    // Only use the plugin if installed
    require.resolve('react-native-worklets/plugin');
    plugins.push('react-native-worklets/plugin');
  } catch {}

  return {
    presets: [
      ["babel-preset-expo", { jsxImportSource: "nativewind" }],
      "nativewind/babel",
    ],
  };
};