module.exports = {
  env: { browser: true, es2020: true },
  extends: [
    'eslint:recommended',
    'plugin:react/recommended',
    'plugin:react/jsx-runtime',
    'plugin:react-hooks/recommended',
  ],
  parserOptions: { ecmaVersion: 'latest', sourceType: 'module' },
  settings: { react: { version: '18.2' } },
  plugins: ['react-refresh'],
  rules: {
    'react-refresh/only-export-components': 'warn',
    // The project doesn't use prop-types.
    'react/prop-types': 'off',
  },
  overrides: [
    {
      // React Three Fiber elements take three.js props (args, position, intensity...)
      files: ['src/portfolio-experience/**/*.jsx'],
      rules: { 'react/no-unknown-property': 'off' },
    },
    {
      files: ['tests/**/*.js', 'playwright.config.js', 'vite.config.js'],
      env: { node: true },
    },
  ],
}
