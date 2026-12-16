const expoConfig = require('eslint-config-expo/flat');

module.exports = [
  { ignores: ['node_modules/', 'android/', 'ios/', '.expo/', 'dist/'] }, ...expoConfig,
  { files: ['jest.setup.js'], languageOptions: { globals: { jest: 'readonly' } } },
];
