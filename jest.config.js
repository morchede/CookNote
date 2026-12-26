module.exports = {
  preset: '@react-native/jest-preset',
  testPathIgnorePatterns: ['/node_modules/', '/android/', '/ios/', '/test-branch/'],
  // Les bibliothèques React Navigation sont publiées en ES modules : Babel doit les transformer.
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|react-native-screens|react-native-safe-area-context|react-native-vector-icons)/)',
  ],
};
