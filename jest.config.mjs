// Конфигурация Jest запускается самим Node как ESM-файл.
export default {
  // Корень исходного кода проекта.
  rootDir: 'src',

  // Jest ищет тесты с расширением .spec.ts.
  testRegex: '.*\\.spec\\.ts$',

  // Расширения файлов, которые Jest умеет загружать.
  moduleFileExtensions: ['js', 'json', 'ts'],

  // ts-jest компилирует TypeScript именно в ESM.
  transform: {
    '^.+\\.ts$': [
      'ts-jest',
      {
        useESM: true,
      },
    ],
  },

  // ESM-модули должны резолвиться с .js,
  // хотя исходники написаны на TypeScript.
  extensionsToTreatAsEsm: ['.ts'],

  // Говорим Jest, что импорт .js в исходном TypeScript-коде
  // должен искать соответствующий .ts-файл.
  moduleNameMapper: {
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },

  // Тесты работают в Node.js окружении.
  testEnvironment: 'node',

  // Показываем подробный результат каждого теста.
  verbose: true,

  // Сохраняем существующую директорию coverage.
  collectCoverageFrom: ['**/*.(t|j)s'],
  coverageDirectory: '../coverage',
};
