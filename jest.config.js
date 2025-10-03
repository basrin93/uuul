const { pathsToModuleNameMapper } = require('ts-jest');
const { compilerOptions } = require('./tsconfig.json');

module.exports = {
    preset: 'ts-jest',
    testEnvironment: 'jsdom',
    globals: {
        'ts-jest': {
            isolatedModules: true,
            diagnostics: {
                ignoreCodes: [2307, 2345, 2564]
            }
        }
    },
    transform: {
        '^.+\\.vue$': '@vue/vue2-jest',
        '^.+\\.(ts|tsx)$': 'ts-jest',
        '^.+\\.(js|jsx)$': 'babel-jest'
    },
    moduleFileExtensions: ['vue', 'js', 'ts', 'json'],
    roots: ['<rootDir>'],
    modulePaths: [compilerOptions.baseUrl],
    moduleNameMapper: pathsToModuleNameMapper(compilerOptions.paths, { prefix: '<rootDir>/' }),
    transformIgnorePatterns: [
        'node_modules/(?!(vuetify)/)'
    ],
    testMatch: [
        '**/src/**/__tests__/**/*.(js|jsx|ts|tsx)',
        '**/src/**/*.(test|spec).(js|jsx|ts|tsx)'
    ],
    collectCoverageFrom: [
        'src/**/*.{js,ts,vue}',
        '!src/main.ts',
        '!**/node_modules/**'
    ]
};