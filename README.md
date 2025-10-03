# test5

## Project setup
```
npm install
```

### Compiles and hot-reloads for development
```
npm run serve
```

### Compiles and minifies for production
```
npm run build
```

### Jest
```
See [jest](https://jestjs.io/)

# Структура папки __tests__ идентична с папкой проекта src

npm run test               # Запуск всех тестов
npm test -- --watch        # Watch режим для разработки (есть интерактивные команды в watch режиме)

#### Конкретные тесты
npm test Button.spec.ts    # Конкретный файл
npm test -- --testNamePattern="должен"  # По названию теста

#### Создает папку coverage/ с отчетами:
#### - coverage/lcov-report/index.html (HTML отчет)
#### - coverage/lcov.info (для CI/CD)
npm test -- --coverage     # Тесты с покрытием кода
npm test -- --coverage Button.spec.ts   # Покрытие для конкретного файла теста

#### Полезные опции
npm test -- --verbose      # Подробный вывод
npm test -- --bail         # Остановка на первой ошибке
npm test -- --clearCache   # Очистить кэш

```

### Customize configuration
See [Configuration Reference](https://cli.vuejs.org/config/).
