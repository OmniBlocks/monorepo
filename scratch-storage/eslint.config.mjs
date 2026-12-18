import {defineConfig, globalIgnores} from 'eslint/config';
import js from '@eslint/js';
import globals from 'globals';

export default defineConfig(
    globalIgnores([
        'dist/'
    ]),

    {
        files: ['**/*.{js,mjs}'],
        extends: [js.configs.recommended],
        rules: {
            'no-unused-vars': ['error', {
                args: 'none',
                caughtErrors: 'none',
                varsIgnorePattern: '^_',
                ignoreRestSiblings: true
            }]
        }
    },

    {
        files: ['*.js', 'test/**'],
        languageOptions: {
            sourceType: 'commonjs',
            globals: globals.node
        }
    },
    {
        files: ['**/*.mjs'],
        languageOptions: {
            sourceType: 'module',
            globals: globals.nodeBuiltin
        }
    },

    // Also runs in Node.js, so browser globals must be declared with /* global */ where guarded
    {
        files: ['src/**/*.js'],
        ignores: ['src/**/*.worker.js'],
        languageOptions: {
            sourceType: 'commonjs',
            globals: globals.node
        }
    },
    {
        files: ['src/**/*.worker.js'],
        languageOptions: {
            sourceType: 'commonjs',
            globals: globals.worker
        }
    }
);
