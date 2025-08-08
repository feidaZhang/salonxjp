/**
 * Babel Configuration for SalonX Tablet App
 * 
 * Provides proper transformation for:
 * - React Native JSX components
 * - TypeScript compilation 
 * - Jest test execution
 * - Expo platform features
 * 
 * CRITICAL: This configuration fixes Jest integration issues
 * preventing automated test execution in BSM scenarios
 */

module.exports = function (api) {
  api.cache(true);

  return {
    presets: [
      // Expo preset handles React Native, JSX, and TypeScript transformation
      ['babel-preset-expo', {
        jsxImportSource: undefined,
        jsxRuntime: 'classic'
      }]
    ],
    plugins: [],
    
    // Environment-specific configurations
    env: {
      // Test environment configuration for Jest
      test: {
        presets: [
          // jest-expo preset provides optimized test transformation
          ['babel-preset-expo', {
            jsxImportSource: undefined,
            jsxRuntime: 'classic'
          }]
        ]
      }
    }
  };
};