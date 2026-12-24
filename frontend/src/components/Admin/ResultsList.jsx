// src/components/Admin/ResultsList.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getResults, getTests, getPositions, getCurrentUser } from '../../utils/storage';

const ResultsList = () => {
    const [results, setResults] = useState([]);
    const [tests, setTests] = useState([]);
    const [positions, setPositions] = useState([]);
    const user = getCurrentUser();

    useEffect(() => {
        setResults(getResults());
        setTests(getTests());
        setPositions(getPositions());
    }, []);

    const getTestTitle = (testId) => {
        const test = tests.find(t => t.id === testId);
        return test ? test.title : 'Неизвестный тест';
    };

    const getPositionTitle = (testId) => {
        const test = tests.find(t => t.id === testId);
        if (!test) return '';
        const pos = positions.find(p => p.id === test.positionId);
        return pos ? pos.title : '';
    };

    const sortedResults = [...results].sort(
        (a, b) => new Date(b.completedAt) - new Date(a.completedAt)
    );

    return (
        <div className="page">
            <div className="page-header">
                <Link to="/admin" className="btn btn-ghost mb-4">
                    ← Назад к тестам
                </Link>
                <h1 className="page-title">Результаты</h1>
                <p className="page-subtitle">Все попытки прохождения тестов</p>
            </div>

            {sortedResults.length === 0 ? (
                <div className="card text-center py-12 text-gray-500">
                    Пока нет результатов
                </div>
            ) : (
                <div className="space-y-3">
                    {sortedResults.map(r => {
                        const percentage = r.maxScore > 0
                            ? Math.round((r.score / r.maxScore) * 100)
                            : 0;
                        return (
                            <div key={r.id} className="card">
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            <h4 className="font-semibold">{getTestTitle(r.testId)}</h4>
                                            <span className={`badge ${r.isPassed ? 'badge-success' : 'badge-danger'}`}>
                                                {r.isPassed ? 'Сдал' : 'Не сдал'}
                                            </span>
                                        </div>
                                        <div className="flex gap-4 text-sm text-muted">
                                            {getPositionTitle(r.testId) && (
                                                <span>{getPositionTitle(r.testId)}</span>
                                            )}
                                            <span>{percentage}%</span>
                                            <span>{r.correctCount} ✓ / {r.wrongCount} ✗</span>
                                            <span>{r.score} / {r.maxScore} баллов</span>
                                        </div>
                                        <div className="text-xs text-muted mt-1">
                                            {new Date(r.completedAt).toLocaleString('ru-RU')}
                                        </div>
                                    </div>
                                    <Link to={`/result/${r.id}`} className="btn btn-secondary text-sm">
                                        Подробнее
                                    </Link>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default ResultsList;
