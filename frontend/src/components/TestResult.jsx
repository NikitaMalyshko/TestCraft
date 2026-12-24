// src/components/TestResult.jsx
import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getResultById, getResults, getTests, getQuestions, getAnswers, getCurrentUser } from '../utils/storage';

const TestResult = () => {
    const { resultId } = useParams();
    const navigate = useNavigate();
    const [result, setResult] = useState(null);
    const [test, setTest] = useState(null);
    const [questionsDetails, setQuestionsDetails] = useState([]);
    const [attemptNumber, setAttemptNumber] = useState(null);

    useEffect(() => {
        const res = getResultById(parseInt(resultId));
        if (!res) {
            navigate('/');
            return;
        }
        setResult(res);

        const tests = getTests();
        const foundTest = tests.find(t => t.id === res.testId);
        setTest(foundTest);

        const user = getCurrentUser();
        const allResults = getResults()
            .filter(r => r.userId === user?.id && r.testId === res.testId)
            .sort((a, b) => new Date(a.completedAt) - new Date(b.completedAt));
        const attempt = allResults.findIndex(r => r.id === res.id) + 1;
        setAttemptNumber(attempt);

        const questions = getQuestions(res.testId);
        const details = questions.map(q => {
            const answers = getAnswers(q.id);
            const correctAnswers = answers.filter(a => a.isCorrect);
            const userAnswer = res.details?.find(d => d.questionId === q.id)?.selected;

            let userSelectedAnswers = [];
            if (userAnswer) {
                if (q.type === 'single') {
                    userSelectedAnswers = answers.filter(a => a.id === userAnswer);
                } else {
                    userSelectedAnswers = answers.filter(a => userAnswer.includes(a.id));
                }
            }

            const isCorrect = q.type === 'single'
                ? userAnswer === correctAnswers[0]?.id
                : userAnswer && userAnswer.length === correctAnswers.length &&
                userAnswer.every(id => correctAnswers.some(ca => ca.id === id));

            return {
                question: q,
                userSelectedAnswers,
                correctAnswers,
                isCorrect,
            };
        });

        setQuestionsDetails(details);
    }, [resultId, navigate]);

    if (!result || !test) return <div className="page-empty">Загрузка...</div>;

    const percentage = Math.round((result.score / result.maxScore) * 100);

    return (
        <div className="page">
            <div className="page-header">
                <Link to="/" className="btn btn-ghost mb-4">
                    ← Назад к тестам
                </Link>
                <h1 className="page-title">{test.title}</h1>
                <p className="page-subtitle">
                    {test.description}
                    {attemptNumber && <span className="ml-3 badge badge-muted">Попытка {attemptNumber}</span>}
                </p>
            </div>

            <div className="card mb-6">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="text-2xl font-semibold mb-2">
                            {result.isPassed ? 'Тест пройден' : 'Тест не пройден'}
                        </h2>
                        <p className="text-muted">
                            Завершено: {new Date(result.completedAt).toLocaleString('ru-RU')}
                        </p>
                    </div>
                    <div className={`badge badge-lg ${result.isPassed ? 'badge-success' : 'badge-danger'}`}>
                        {result.isPassed ? 'Успешно' : 'Неудовлетворительно'}
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                        <div className="stat-value text-3xl font-bold text-success mb-1">{result.correctCount}</div>
                        <div className="text-sm text-muted">Правильных</div>
                    </div>
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                        <div className="stat-value text-3xl font-bold text-danger mb-1">{result.wrongCount}</div>
                        <div className="text-sm text-muted">Неправильных</div>
                    </div>
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                        <div className="stat-value text-3xl font-bold mb-1">{result.score} / {result.maxScore}</div>
                        <div className="text-sm text-muted">Баллов</div>
                    </div>
                </div>

                <div className="mb-6">
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Процент выполнения</span>
                        <span className="text-sm text-muted text-right">
                            {percentage}% (нужно {test.passThreshold ?? 60}%)
                        </span>
                    </div>
                    <div className="progress-bar">
                        <div
                            className="progress-fill"
                            style={{
                                width: `${percentage}%`,
                                background: result.isPassed ? 'var(--color-success)' : 'var(--color-danger)'
                            }}
                        />
                    </div>
                </div>

                <div className="flex gap-3">
                    {!result.isPassed && (
                        <Link to={`/test/${test.id}`} className="btn btn-primary">
                            Пройти ещё раз
                        </Link>
                    )}
                    <button onClick={() => navigate('/')} className="btn btn-secondary">
                        К списку тестов
                    </button>
                </div>
            </div>

            <div className="card">
                <h3 className="text-xl font-semibold mb-6">Детализация ответов</h3>

                <div className="space-y-3">
                    {questionsDetails.map((detail, index) => (
                        <div
                            key={detail.question.id}
                            className={`p-4 border rounded-lg ${detail.isCorrect ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}
                        >
                            <div className="flex items-start justify-between mb-2">
                                <div className="flex items-start gap-3 flex-1">
                                    <div className="flex items-center justify-center w-7 h-7 rounded-full bg-white text-sm font-semibold flex-shrink-0">
                                        {index + 1}
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-medium text-sm mb-1">{detail.question.text}</p>
                                        <div className="flex gap-2 text-xs text-muted">
                                            <span>{detail.question.type === 'single' ? 'Один ответ' : 'Несколько ответов'}</span>
                                            <span>•</span>
                                            <span>Вес: {detail.question.weight}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className={`badge ${detail.isCorrect ? 'badge-success' : 'badge-danger'} ml-3 flex-shrink-0`}>
                                    {detail.isCorrect ? '✓' : '✗'}
                                </div>
                            </div>

                            <div className="ml-8 detail-answers space-y-1">
                                {detail.question.type === 'single' ? (
                                    <>
                                        <div className={`text-sm ${detail.isCorrect ? 'text-success' : 'text-danger'}`}>
                                            <span className="font-medium">Ваш ответ:</span>{' '}
                                            <span className="overflow-wrap">{detail.userSelectedAnswers[0]?.text || 'Не выбрано'}</span>
                                        </div>
                                        {!detail.isCorrect && (
                                            <div className="text-sm text-success">
                                                <span className="font-medium">Правильный:</span>{' '}
                                                <span className="overflow-wrap">{detail.correctAnswers[0]?.text}</span>
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    <>
                                        <div className={`text-sm ${detail.isCorrect ? 'text-success' : 'text-danger'}`}>
                                            <span className="font-medium">Ваши ответы:</span>{' '}
                                            <span className="overflow-wrap">{detail.userSelectedAnswers.map(a => a.text).join(', ') || 'Не выбрано'}</span>
                                        </div>
                                        {!detail.isCorrect && (
                                            <div className="text-sm text-success">
                                                <span className="font-medium">Правильные:</span>{' '}
                                                <span className="overflow-wrap">{detail.correctAnswers.map(a => a.text).join(', ')}</span>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default TestResult;
