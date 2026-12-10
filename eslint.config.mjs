import antfu from '@antfu/eslint-config'

export default antfu(
  {
    ignores: ['build/**', 'app/js/app.js',],
    vue: false,
    typescript: false,
    jsx: false,
    stylistic: {
      jsx: false,
      indent: 2,
      semi: false,
      quotes: 'single',
    },
  },
  {
    rules: {
      'eslint-comments/no-unlimited-disable': 'off',
      'no-alert': 'off',
      'no-console': 'off',
      'no-debugger': 'off',
      'style/brace-style': 'off',
      'style/comma-dangle': ['error', 'always',],
      'style/quote-props': ['error', 'consistent-as-needed',],
    },
  },
  {
    files: ['app/js/**/*.js',],
    languageOptions: { sourceType: 'script', },
  },
  {
    files: ['gulpfile.js',],
    languageOptions: { sourceType: 'commonjs', },
  },
)
