import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    // The customer's page is its own bundle: it must stay free of the staff app (store, auth, the big translations, the
    // pages), or the customer downloads all of it again. Only the theme and the plain components it names are shared.
    files: ['src/public/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^\\.\\./(?!theme$|index\\.css$|components/LicensePlate$|api/publicClient$)',
              message: 'src/public is a separate entry: import only the theme, index.css, LicensePlate and api/publicClient from outside it.',
            },
          ],
        },
      ],
    },
  },
])
