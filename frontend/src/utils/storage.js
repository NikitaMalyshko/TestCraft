// src/utils/storage.js
export const STORAGE_KEYS = {
    POSITIONS: 'testcraft_positions',
    TESTS: 'testcraft_tests',
    QUESTIONS: 'testcraft_questions',
    ANSWERS: 'testcraft_answers',
    RESULTS: 'testcraft_results',
    USERS: 'testcraft_users',
    CURRENT_USER: 'testcraft_current_user',
};

let idCounter = Date.now();
export const generateId = () => {
    idCounter += 1;
    return idCounter;
};

export const getData = (key) => {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
};

export const setData = (key, value) => {
    localStorage.setItem(key, JSON.stringify(value));
};

export const initDemoData = () => {
    if (!getData(STORAGE_KEYS.POSITIONS)) {
        const positions = [
            { id: generateId(), title: 'Frontend Developer', description: 'React, Vue, JavaScript, HTML/CSS', icon: 'frontend' },
            { id: generateId(), title: 'Backend Developer', description: 'Node.js, Python, Java, базы данных', icon: 'backend' },
            { id: generateId(), title: 'QA Engineer', description: 'Тестирование, автоматизация, качество', icon: 'qa' },
            { id: generateId(), title: 'DevOps Engineer', description: 'CI/CD, Docker, Kubernetes, облака', icon: 'devops' },
            { id: generateId(), title: 'Data Scientist', description: 'Python, ML, анализ данных, статистика', icon: 'data' },
        ];
        setData(STORAGE_KEYS.POSITIONS, positions);

        const tests = [
            { id: generateId(), positionId: positions[0].id, level: 'Junior', title: 'Основы JavaScript и React', description: 'Базовые концепции JS, компоненты React, хуки', timeLimit: 15, passThreshold: 60, isActive: true },
            { id: generateId(), positionId: positions[0].id, level: 'Middle', title: 'Продвинутый React и оптимизация', description: 'Паттерны, производительность, state management', timeLimit: 20, passThreshold: 60, isActive: true },
            { id: generateId(), positionId: positions[1].id, level: 'Junior', title: 'Основы Node.js и Express', description: 'HTTP, REST API, работа с БД', timeLimit: 15, passThreshold: 60, isActive: true },
            { id: generateId(), positionId: positions[2].id, level: 'Junior', title: 'Основы тестирования', description: 'Виды тестов, тест-кейсы, баг-репорты', timeLimit: 10, passThreshold: 60, isActive: true },
            { id: generateId(), positionId: positions[3].id, level: 'Junior', title: 'Docker и основы CI/CD', description: 'Контейнеризация, пайплайны', timeLimit: 15, passThreshold: 60, isActive: true },
            { id: generateId(), positionId: positions[4].id, level: 'Junior', title: 'Python для анализа данных', description: 'Pandas, NumPy, визуализация', timeLimit: 20, passThreshold: 60, isActive: true },
        ];
        setData(STORAGE_KEYS.TESTS, tests);

        // Helper to create questions and answers
        const createQuestionsAndAnswers = (testId, questionsData) => {
            const questions = [];
            const answers = [];

            questionsData.forEach(qData => {
                const questionId = generateId();
                questions.push({
                    id: questionId,
                    testId,
                    text: qData.text,
                    type: qData.type,
                    weight: qData.weight || 1,
                    imageUrl: null,
                });

                qData.answers.forEach(aData => {
                    answers.push({
                        id: generateId(),
                        questionId,
                        text: aData.text,
                        isCorrect: aData.isCorrect,
                    });
                });
            });

            return { questions, answers };
        };

        // Frontend Junior
        const frontendJunior = tests[0];
        const feJuniorData = createQuestionsAndAnswers(frontendJunior.id, [
            {
                text: 'Что такое замыкание в JavaScript?',
                type: 'single',
                weight: 2,
                answers: [
                    { text: 'Функция внутри функции', isCorrect: false },
                    { text: 'Способность функции запоминать лексическое окружение', isCorrect: true },
                    { text: 'Это синтаксическая ошибка', isCorrect: false },
                ],
            },
            {
                text: 'Какие из перечисленных являются примитивными типами?',
                type: 'multiple',
                weight: 3,
                answers: [
                    { text: 'Number', isCorrect: true },
                    { text: 'String', isCorrect: true },
                    { text: 'Array', isCorrect: false },
                    { text: 'Object', isCorrect: false },
                ],
            },
            {
                text: 'Что вернёт typeof null?',
                type: 'single',
                weight: 1,
                answers: [
                    { text: '"null"', isCorrect: false },
                    { text: '"object"', isCorrect: true },
                    { text: '"undefined"', isCorrect: false },
                ],
            },
        ]);

        // Frontend Middle
        const frontendMiddle = tests[1];
        const feMiddleData = createQuestionsAndAnswers(frontendMiddle.id, [
            {
                text: 'Что такое Virtual DOM?',
                type: 'single',
                weight: 2,
                answers: [
                    { text: 'Это копия реального DOM для оптимизации', isCorrect: true },
                    { text: 'Это база данных', isCorrect: false },
                    { text: 'Это библиотека', isCorrect: false },
                ],
            },
            {
                text: 'Какие хуки React вы знаете?',
                type: 'multiple',
                weight: 3,
                answers: [
                    { text: 'useState', isCorrect: true },
                    { text: 'useEffect', isCorrect: true },
                    { text: 'useReducer', isCorrect: true },
                    { text: 'useClass', isCorrect: false },
                ],
            },
        ]);

        // Backend Junior
        const backendJunior = tests[2];
        const beJuniorData = createQuestionsAndAnswers(backendJunior.id, [
            {
                text: 'Что такое REST API?',
                type: 'single',
                weight: 2,
                answers: [
                    { text: 'Протокол передачи данных', isCorrect: false },
                    { text: 'Архитектурный стиль для веб-сервисов', isCorrect: true },
                    { text: 'Язык программирования', isCorrect: false },
                ],
            },
            {
                text: 'Какие методы HTTP вы знаете?',
                type: 'multiple',
                weight: 3,
                answers: [
                    { text: 'GET', isCorrect: true },
                    { text: 'POST', isCorrect: true },
                    { text: 'PUT', isCorrect: true },
                    { text: 'DELETE', isCorrect: true },
                ],
            },
        ]);

        // QA Junior
        const qaJunior = tests[3];
        const qaJuniorData = createQuestionsAndAnswers(qaJunior.id, [
            {
                text: 'Что такое тест-кейс?',
                type: 'single',
                weight: 2,
                answers: [
                    { text: 'Набор инструкций для проверки функционала', isCorrect: true },
                    { text: 'Ошибка в программе', isCorrect: false },
                    { text: 'Инструмент тестирования', isCorrect: false },
                ],
            },
            {
                text: 'Какие виды тестирования вы знаете?',
                type: 'multiple',
                weight: 3,
                answers: [
                    { text: 'Модульное', isCorrect: true },
                    { text: 'Интеграционное', isCorrect: true },
                    { text: 'Системное', isCorrect: true },
                ],
            },
        ]);

        // DevOps Junior
        const devopsJunior = tests[4];
        const devopsJuniorData = createQuestionsAndAnswers(devopsJunior.id, [
            {
                text: 'Что такое Docker?',
                type: 'single',
                weight: 2,
                answers: [
                    { text: 'Платформа для контейнеризации', isCorrect: true },
                    { text: 'Язык программирования', isCorrect: false },
                    { text: 'База данных', isCorrect: false },
                ],
            },
            {
                text: 'Что такое CI/CD?',
                type: 'multiple',
                weight: 3,
                answers: [
                    { text: 'Continuous Integration', isCorrect: true },
                    { text: 'Continuous Delivery', isCorrect: true },
                    { text: 'Code Debugging', isCorrect: false },
                ],
            },
        ]);

        // Data Science Junior
        const dataJunior = tests[5];
        const dataJuniorData = createQuestionsAndAnswers(dataJunior.id, [
            {
                text: 'Что такое Pandas?',
                type: 'single',
                weight: 2,
                answers: [
                    { text: 'Библиотека для анализа данных', isCorrect: true },
                    { text: 'Язык программирования', isCorrect: false },
                    { text: 'База данных', isCorrect: false },
                ],
            },
            {
                text: 'Какие структуры данных есть в Pandas?',
                type: 'multiple',
                weight: 3,
                answers: [
                    { text: 'Series', isCorrect: true },
                    { text: 'DataFrame', isCorrect: true },
                    { text: 'Panel', isCorrect: true },
                ],
            },
        ]);

        // Save all questions and answers
        const allQuestions = [
            ...feJuniorData.questions,
            ...feMiddleData.questions,
            ...beJuniorData.questions,
            ...qaJuniorData.questions,
            ...devopsJuniorData.questions,
            ...dataJuniorData.questions,
        ];
        const allAnswers = [
            ...feJuniorData.answers,
            ...feMiddleData.answers,
            ...beJuniorData.answers,
            ...qaJuniorData.answers,
            ...devopsJuniorData.answers,
            ...dataJuniorData.answers,
        ];

        setData(STORAGE_KEYS.QUESTIONS, allQuestions);
        setData(STORAGE_KEYS.ANSWERS, allAnswers);
        setData(STORAGE_KEYS.RESULTS, []);

        const users = [{ id: 1, name: 'Кандидат', email: 'candidate@test.com' }];
        setData(STORAGE_KEYS.USERS, users);
        setData(STORAGE_KEYS.CURRENT_USER, users[0]);
    }
};

export const getPositions = () => getData(STORAGE_KEYS.POSITIONS) || [];

export const savePosition = (position) => {
    const positions = getData(STORAGE_KEYS.POSITIONS) || [];
    if (position.id) {
        const index = positions.findIndex(p => p.id === position.id);
        if (index !== -1) positions[index] = position;
    } else {
        position.id = generateId();
        positions.push(position);
    }
    setData(STORAGE_KEYS.POSITIONS, positions);
    return position;
};

export const deletePosition = (id) => {
    let positions = getData(STORAGE_KEYS.POSITIONS) || [];
    positions = positions.filter(p => p.id !== id);
    setData(STORAGE_KEYS.POSITIONS, positions);

    let tests = getData(STORAGE_KEYS.TESTS) || [];
    const positionTests = tests.filter(t => t.positionId === id);
    tests = tests.filter(t => t.positionId !== id);
    setData(STORAGE_KEYS.TESTS, tests);

    let questions = getData(STORAGE_KEYS.QUESTIONS) || [];
    const testIds = positionTests.map(t => t.id);
    const positionQuestions = questions.filter(q => testIds.includes(q.testId));
    questions = questions.filter(q => !testIds.includes(q.testId));
    setData(STORAGE_KEYS.QUESTIONS, questions);

    let answers = getData(STORAGE_KEYS.ANSWERS) || [];
    const questionIds = positionQuestions.map(q => q.id);
    answers = answers.filter(a => !questionIds.includes(a.questionId));
    setData(STORAGE_KEYS.ANSWERS, answers);
};

export const getTests = (positionId = null) => {
    const all = getData(STORAGE_KEYS.TESTS) || [];
    return positionId ? all.filter(t => t.positionId === positionId && t.isActive) : all.filter(t => t.isActive);
};

export const getQuestions = (testId) => {
    const all = getData(STORAGE_KEYS.QUESTIONS) || [];
    return all.filter(q => q.testId === testId);
};

export const getAnswers = (questionId) => {
    const all = getData(STORAGE_KEYS.ANSWERS) || [];
    return all.filter(a => a.questionId === questionId);
};

export const getResults = () => getData(STORAGE_KEYS.RESULTS) || [];

export const getResultById = (id) => {
    const results = getResults();
    return results.find(r => r.id === id);
};

export const saveResult = (result) => {
    const results = getResults();
    results.push(result);
    setData(STORAGE_KEYS.RESULTS, results);
    return result;
};

export const getCurrentUser = () => getData(STORAGE_KEYS.CURRENT_USER);

export const saveTest = (test) => {
    const tests = getData(STORAGE_KEYS.TESTS) || [];
    if (test.id) {
        const index = tests.findIndex(t => t.id === test.id);
        if (index !== -1) tests[index] = test;
    } else {
        test.id = generateId();
        tests.push(test);
    }
    setData(STORAGE_KEYS.TESTS, tests);
    return test;
};

export const deleteTest = (id) => {
    let tests = getData(STORAGE_KEYS.TESTS) || [];
    tests = tests.filter(t => t.id !== id);
    setData(STORAGE_KEYS.TESTS, tests);

    let questions = getData(STORAGE_KEYS.QUESTIONS) || [];
    const testQuestions = questions.filter(q => q.testId === id);
    questions = questions.filter(q => q.testId !== id);
    setData(STORAGE_KEYS.QUESTIONS, questions);

    let answers = getData(STORAGE_KEYS.ANSWERS) || [];
    const questionIds = testQuestions.map(q => q.id);
    answers = answers.filter(a => !questionIds.includes(a.questionId));
    setData(STORAGE_KEYS.ANSWERS, answers);
};

export const saveQuestion = (question) => {
    const questions = getData(STORAGE_KEYS.QUESTIONS) || [];
    if (question.id) {
        const index = questions.findIndex(q => q.id === question.id);
        if (index !== -1) questions[index] = question;
    } else {
        question.id = generateId();
        questions.push(question);
    }
    setData(STORAGE_KEYS.QUESTIONS, questions);
    return question;
};

export const deleteQuestion = (id) => {
    let questions = getData(STORAGE_KEYS.QUESTIONS) || [];
    questions = questions.filter(q => q.id !== id);
    setData(STORAGE_KEYS.QUESTIONS, questions);

    let answers = getData(STORAGE_KEYS.ANSWERS) || [];
    answers = answers.filter(a => a.questionId !== id);
    setData(STORAGE_KEYS.ANSWERS, answers);
};

export const saveAnswer = (answer) => {
    const answers = getData(STORAGE_KEYS.ANSWERS) || [];
    if (answer.id) {
        const index = answers.findIndex(a => a.id === answer.id);
        if (index !== -1) {
            answers[index] = answer;
        } else {
            answers.push(answer);
        }
    } else {
        answer.id = generateId();
        answers.push(answer);
    }
    setData(STORAGE_KEYS.ANSWERS, answers);
    return answer;
};

export const deleteAnswer = (id) => {
    const answers = getData(STORAGE_KEYS.ANSWERS) || [];
    const updated = answers.filter(a => a.id !== id);
    setData(STORAGE_KEYS.ANSWERS, updated);
};

export const calculateResult = (questions, userAnswers) => {
    let correct = 0;
    let wrong = 0;
    let totalScore = 0;
    let maxScore = 0;

    questions.forEach(q => {
        const userAnswer = userAnswers[q.id];
        const allAnswers = getAnswers(q.id);
        const correctAnswerIds = allAnswers.filter(a => a.isCorrect).map(a => a.id);
        maxScore += q.weight;

        if (q.type === 'single') {
            if (userAnswer === correctAnswerIds[0]) {
                correct++;
                totalScore += q.weight;
            } else {
                wrong++;
            }
        } else if (q.type === 'multiple') {
            const selected = userAnswer || [];
            if (
                selected.length === correctAnswerIds.length &&
                selected.every(id => correctAnswerIds.includes(id))
            ) {
                correct++;
                totalScore += q.weight;
            } else {
                wrong++;
            }
        }
    });

    return { correct, wrong, totalScore, maxScore };
};
