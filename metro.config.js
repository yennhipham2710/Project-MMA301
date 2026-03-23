// Fix lỗi "Unable to resolve module" với Firebase Web SDK trong Expo
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// Firebase Web SDK dùng các file .cjs — cần thêm vào sourceExts
config.resolver.sourceExts.push("cjs");

// Tắt unstable_enablePackageExports để tránh lỗi với firebase modular
config.resolver.unstable_enablePackageExports = false;

module.exports = config;
