# TestCraft

Система подтверждения IT-компетенций — рабочий прототип.

## Стек

- React 18 + Create React App
- React Router 6
- CSS (кастомные утилити-классы)
- Данные: localStorage

## Запуск

```bash
npm install
npm start
```

Откроется на http://localhost:3000.

## Тесты

```bash
npm test
```

## Структура

```
src/
├── components/
│   ├── Layout.jsx              — шапка + навигация
│   ├── NotFound.jsx            — 404
│   ├── TestList.jsx            — каталог категорий и тестов
│   ├── TestPassing.jsx         — прохождение теста
│   ├── TestResult.jsx          — результат с детализацией
│   └── Admin/
│       ├── TestEditor.jsx      — CRUD тестов
│       ├── QuestionEditor.jsx  — CRUD вопросов и ответов
│       ├── PositionEditor.jsx  — CRUD категорий
│       └── ResultsList.jsx     — все результаты кандидатов
├── utils/
│   └── storage.js              — работа с localStorage + расчёт результатов
└── App.js                      — маршрутизация
```

## Роуты

| Путь | Страница |
|------|----------|
| `/` | Каталог категорий и тестов |
| `/test/:id` | Прохождение теста |
| `/result/:resultId` | Результат |
| `/admin` | Управление тестами |
| `/admin/positions` | Управление категориями |
| `/admin/results` | Все результаты |
| `/admin/questions/:testId` | Управление вопросами |
