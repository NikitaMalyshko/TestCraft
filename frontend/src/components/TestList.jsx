// src/components/TestList.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getPositions, getTests, getResults, getCurrentUser } from '../utils/storage';

const TestList = () => {
    const [positions, setPositions] = useState([]);
    const [selectedPosition, setSelectedPosition] = useState(null);
    const [tests, setTests] = useState([]);
    const [results, setResults] = useState([]);
    const user = getCurrentUser();

    useEffect(() => {
        setPositions(getPositions());
        setResults(getResults());
    }, []);

    useEffect(() => {
        if (selectedPosition) {
            setTests(getTests(selectedPosition.id));
        } else {
            setTests([]);
        }
    }, [selectedPosition]);

    const getTestResults = (testId) => {
        return results
            .filter(r => r.userId === user?.id && r.testId === testId)
            .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));
    };

    const handlePositionClick = (position) => {
        setSelectedPosition(position);
    };

    const handleBack = () => {
        setSelectedPosition(null);
    };

    // Если выбрана должность — показываем тесты
    if (selectedPosition) {
        return (
            <div className="page">
                <div className="page-header">
                    <button onClick={handleBack} className="btn btn-ghost mb-4">
                        ← Назад к категориям
                    </button>
                    <h1 className="page-title">{selectedPosition.title}</h1>
                    <p className="page-subtitle">{selectedPosition.description}</p>
                </div>

                {tests.length === 0 ? (
                    <div className="page-empty">
                        <p>Тесты для этой категории пока не добавлены</p>
                    </div>
                ) : (
                    <div className="tests-list">
                        {tests.map(test => {
                            const testResults = getTestResults(test.id);
                            const latestResult = testResults[0];
                            return (
                                <div key={test.id} className="test-row">
                                    <div className="test-row-info">
                                        <div className="flex items-center gap-2 mb-1">
                                            <h4>{test.title}</h4>
                                            <span className="badge badge-primary">{test.level}</span>
                                        </div>
                                        <p>{test.description}</p>
                                        <div className="flex gap-4 mt-2 text-sm text-muted">
                                            <span>⏱ {test.timeLimit} мин</span>
                                            <span>Проходной: {test.passThreshold ?? 60}%</span>
                                            {latestResult && (
                                                <span className={latestResult.isPassed ? 'text-success' : 'text-danger'}>
                                                    {latestResult.isPassed ? '✓ Пройден' : '✗ Не пройден'}
                                                </span>
                                            )}
                                            {testResults.length > 1 && (
                                                <span>Попыток: {testResults.length}</span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <Link to={`/test/${test.id}`} className="btn btn-primary">
                                            {latestResult ? 'Пройти ещё раз' : 'Начать тест'}
                                        </Link>
                                        {latestResult && (
                                            <Link to={`/result/${latestResult.id}`} className="btn btn-secondary">
                                                Подробнее
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        );
    }

    // Главная страница — категории
    return (
        <div className="page">
            <div className="page-header text-center">
                <h1 className="page-title">TestCraft</h1>
                <p className="page-subtitle">Система подтверждения IT-компетенций</p>
            </div>

            <div className="positions-grid">
                {positions.map(position => (
                    <div
                        key={position.id}
                        className="position-card"
                        onClick={() => handlePositionClick(position)}
                    >
                        <h3 className="position-title">{position.title}</h3>
                        <p className="position-description">{position.description}</p>
                        <div className="position-meta">
                            <span>Тестов: {getTests(position.id).length}</span>
                            <span>Уровни: {[...new Set(getTests(position.id).map(t => t.level))].join(', ') || 'Любой'}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default TestList;
