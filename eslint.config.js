const { defineConfig } = require('eslint/config');
const expo = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expo,
  { ignores: ['.cache/**', 'artifacts/**', 'verification/**', 'dist/**', 'android/**', 'ios/**'] },
]);
