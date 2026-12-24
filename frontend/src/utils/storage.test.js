// src/utils/storage.test.js
import {
    getData, setData, generateId,
    getPositions, getTests, getQuestions, getAnswers,
    getResults, getResultById, saveResult,
    saveTest, deleteTest,
    saveQuestion, deleteQuestion,
    saveAnswer, deleteAnswer,
    calculateResult,
} from './storage';

beforeEach(() => {
    localStorage.clear();
});

describe('generateId', () => {
    test('returns unique values', () => {
        const id1 = generateId();
        const id2 = generateId();
        expect(id1).not.toBe(id2);
    });
});

describe('getData / setData', () => {
    test('returns null for missing key', () => {
        expect(getData('nonexistent')).toBeNull();
    });

    test('stores and retrieves data', () => {
        setData('test_key', { foo: 'bar' });
        expect(getData('test_key')).toEqual({ foo: 'bar' });
    });

    test('overwrites existing data', () => {
        setData('test_key', 'first');
        setData('test_key', 'second');
        expect(getData('test_key')).toBe('second');
    });
});

describe('saveTest / getTests', () => {
    test('creates new test with id', () => {
        const test = { title: 'Test', positionId: 1, level: 'Junior', isActive: true };
        const saved = saveTest(test);
        expect(saved.id).toBeDefined();
        expect(saved.title).toBe('Test');
    });

    test('updates existing test', () => {
        const test = saveTest({ title: 'Original', isActive: true });
        saveTest({ ...test, title: 'Updated' });
        const all = getTests();
        expect(all.find(t => t.id === test.id).title).toBe('Updated');
    });

    test('returns only active tests', () => {
        saveTest({ title: 'Active', isActive: true });
        saveTest({ title: 'Inactive', isActive: false });
        expect(getTests().length).toBe(1);
    });

    test('filters by positionId', () => {
        saveTest({ title: 'FE', positionId: 1, isActive: true });
        saveTest({ title: 'BE', positionId: 2, isActive: true });
        expect(getTests(1).length).toBe(1);
    });
});

describe('deleteTest', () => {
    test('removes test and its questions/answers', () => {
        const test = saveTest({ title: 'To Delete', isActive: true });
        const question = saveQuestion({ testId: test.id, text: 'Q1', type: 'single', weight: 1 });
        saveAnswer({ questionId: question.id, text: 'A1', isCorrect: true });

        deleteTest(test.id);
        expect(getTests().find(t => t.id === test.id)).toBeUndefined();
        expect(getQuestions(test.id).length).toBe(0);
        expect(getAnswers(question.id).length).toBe(0);
    });
});

describe('saveQuestion / deleteQuestion', () => {
    test('creates and deletes question with answers', () => {
        const question = saveQuestion({ testId: 1, text: 'What?', type: 'single', weight: 2 });
        saveAnswer({ questionId: question.id, text: 'Yes', isCorrect: true });
        saveAnswer({ questionId: question.id, text: 'No', isCorrect: false });

        expect(getAnswers(question.id).length).toBe(2);
        deleteQuestion(question.id);
        expect(getAnswers(question.id).length).toBe(0);
    });
});

describe('saveAnswer / deleteAnswer', () => {
    test('creates answer with id', () => {
        const answer = saveAnswer({ questionId: 1, text: 'A', isCorrect: true });
        expect(answer.id).toBeDefined();
    });

    test('updates answer', () => {
        const answer = saveAnswer({ questionId: 1, text: 'A', isCorrect: false });
        saveAnswer({ ...answer, isCorrect: true });
        const all = getAnswers(answer.questionId);
        expect(all.find(a => a.id === answer.id).isCorrect).toBe(true);
    });

    test('deletes answer', () => {
        const answer = saveAnswer({ questionId: 1, text: 'A', isCorrect: true });
        deleteAnswer(answer.id);
        expect(getAnswers(answer.questionId).length).toBe(0);
    });
});

describe('saveResult / getResultById', () => {
    test('saves and retrieves result', () => {
        const result = saveResult({ id: 999, testId: 1, score: 5 });
        expect(getResultById(999)).toEqual(result);
    });

    test('returns undefined for missing result', () => {
        expect(getResultById(12345)).toBeUndefined();
    });
});

describe('calculateResult', () => {
    const singleQuestion = { id: 10, testId: 1, text: 'Q1', type: 'single', weight: 2 };
    const multiQuestion = { id: 20, testId: 1, text: 'Q2', type: 'multiple', weight: 3 };

    beforeEach(() => {
        saveAnswer({ id: 100, questionId: 10, text: 'Correct', isCorrect: true });
        saveAnswer({ id: 101, questionId: 10, text: 'Wrong', isCorrect: false });

        saveAnswer({ id: 200, questionId: 20, text: 'A', isCorrect: true });
        saveAnswer({ id: 201, questionId: 20, text: 'B', isCorrect: true });
        saveAnswer({ id: 202, questionId: 20, text: 'C', isCorrect: false });
    });

    test('single correct answer', () => {
        const result = calculateResult([singleQuestion], { 10: 100 });
        expect(result.correct).toBe(1);
        expect(result.wrong).toBe(0);
        expect(result.totalScore).toBe(2);
    });

    test('single wrong answer', () => {
        const result = calculateResult([singleQuestion], { 10: 101 });
        expect(result.correct).toBe(0);
        expect(result.wrong).toBe(1);
        expect(result.totalScore).toBe(0);
    });

    test('single no answer', () => {
        const result = calculateResult([singleQuestion], {});
        expect(result.correct).toBe(0);
        expect(result.wrong).toBe(1);
    });

    test('multiple all correct', () => {
        const result = calculateResult([multiQuestion], { 20: [200, 201] });
        expect(result.correct).toBe(1);
        expect(result.totalScore).toBe(3);
    });

    test('multiple partial wrong', () => {
        const result = calculateResult([multiQuestion], { 20: [200] });
        expect(result.wrong).toBe(1);
        expect(result.totalScore).toBe(0);
    });

    test('multiple extra wrong', () => {
        const result = calculateResult([multiQuestion], { 20: [200, 201, 202] });
        expect(result.wrong).toBe(1);
    });

    test('mixed questions', () => {
        const result = calculateResult(
            [singleQuestion, multiQuestion],
            { 10: 100, 20: [200, 201] }
        );
        expect(result.correct).toBe(2);
        expect(result.totalScore).toBe(5);
        expect(result.maxScore).toBe(5);
    });
});
