// metro.config.js
const { getDefaultConfig } = require('expo/metro-config');
const config = getDefaultConfig(__dirname);
const { assetExts } = config.resolver;
config.resolver.assetExts = [...assetExts, 'wasm', 'html', 'txt'];
module.exports = config;
