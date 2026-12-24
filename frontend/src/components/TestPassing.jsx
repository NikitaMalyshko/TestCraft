// src/components/TestPassing.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getTests, getQuestions, getAnswers, saveResult, getCurrentUser, generateId, calculateResult } from '../utils/storage';

const TestPassing = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [test, setTest] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState({});
    const [timeLeft, setTimeLeft] = useState(null);

    const submittedRef = useRef(false);
    const answersRef = useRef(answers);
    const testRef = useRef(test);
    const questionsRef = useRef(questions);

    useEffect(() => { answersRef.current = answers; }, [answers]);
    useEffect(() => { testRef.current = test; }, [test]);
    useEffect(() => { questionsRef.current = questions; }, [questions]);

    useEffect(() => {
        const tests = getTests();
        const found = tests.find(t => t.id === parseInt(id));
        if (found) {
            setTest(found);
            const qs = getQuestions(found.id);
            setQuestions(qs);
            if (found.timeLimit) {
                setTimeLeft(found.timeLimit * 60);
            }
        } else {
            navigate('/');
        }
    }, [id, navigate]);

    const handleSubmit = () => {
        if (submittedRef.current) return;
        submittedRef.current = true;

        const currentQuestions = questionsRef.current;
        const currentAnswers = answersRef.current;
        const currentTest = testRef.current;

        if (!currentTest || currentQuestions.length === 0) return;

        const { correct, wrong, totalScore, maxScore } = calculateResult(currentQuestions, currentAnswers);

        const user = getCurrentUser();
        const result = {
            id: generateId(),
            userId: user.id,
            testId: currentTest.id,
            correctCount: correct,
            wrongCount: wrong,
            score: totalScore,
            maxScore: maxScore,
            isPassed: maxScore > 0 && totalScore / maxScore >= (currentTest.passThreshold ?? 60) / 100,
            completedAt: new Date().toISOString(),
            details: currentQuestions.map(q => ({
                questionId: q.id,
                selected: currentAnswers[q.id] || null,
            })),
        };

        saveResult(result);
        navigate(`/result/${result.id}`);
    };

    useEffect(() => {
        if (timeLeft === null || timeLeft <= 0) return;
        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [timeLeft]);

    useEffect(() => {
        if (timeLeft === 0) handleSubmit();
    }, [timeLeft]);

    useEffect(() => {
        const handler = (e) => {
            if (submittedRef.current) return;
            e.preventDefault();
            e.returnValue = '';
        };
        window.addEventListener('beforeunload', handler);
        return () => window.removeEventListener('beforeunload', handler);
    }, []);

    const currentQuestion = questions[currentIndex];
    const currentAnswers = currentQuestion ? getAnswers(currentQuestion.id) : [];

    const handleAnswerSelect = (questionId, answerId, isMultiple) => {
        setAnswers(prev => {
            if (isMultiple) {
                const prevAnswers = prev[questionId] || [];
                const newAnswers = prevAnswers.includes(answerId)
                    ? prevAnswers.filter(id => id !== answerId)
                    : [...prevAnswers, answerId];
                return { ...prev, [questionId]: newAnswers };
            } else {
                return { ...prev, [questionId]: answerId };
            }
        });
    };

    const handleNext = () => {
        if (currentIndex < questions.length - 1) {
            setCurrentIndex(currentIndex + 1);
        } else {
            handleSubmit();
        }
    };

    if (!test || questions.length === 0) {
        return (
            <div className="page">
                <div className="page-empty">
                    <p>Загрузка...</p>
                </div>
            </div>
        );
    }

    const progress = ((currentIndex + 1) / questions.length) * 100;
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    return (
        <div className="page">
            <div className="mb-6">
                <h1 className="page-title mb-2">{test.title}</h1>
                <p className="text-muted">Вопрос {currentIndex + 1} из {questions.length}</p>
            </div>

            <div className="card mb-6">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                        {timeLeft !== null && (
                            <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${timeLeft < 60 ? 'bg-red-100 text-red-700' : 'bg-blue-50 text-blue-700'}`}>
                                <span className="text-2xl font-bold tabular-nums">
                                    {minutes}:{seconds.toString().padStart(2, '0')}
                                </span>
                            </div>
                        )}
                    </div>
                    <div className="text-sm text-muted">
                        Прогресс: {currentIndex + 1}/{questions.length}
                    </div>
                </div>

                <div className="progress-bar mb-4">
                    <div className="progress-fill" style={{ width: `${progress}%` }} />
                </div>
            </div>

            <div className="card">
                <div className="mb-6">
                    <h2 className="text-xl font-semibold mb-4">{currentQuestion.text}</h2>
                    {currentQuestion.imageUrl && (
                        <img src={currentQuestion.imageUrl} alt="Вопрос" className="max-w-md rounded-lg mb-4" />
                    )}
                </div>

                <div className="space-y-3 mb-6">
                    {currentAnswers.map(answer => {
                        const isSelected = currentQuestion.type === 'single'
                            ? answers[currentQuestion.id] === answer.id
                            : (answers[currentQuestion.id] || []).includes(answer.id);

                        return (
                            <label
                                key={answer.id}
                                className={`flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer transition-all ${isSelected
                                    ? 'border-primary bg-primary-light'
                                    : 'border-gray-200 hover:border-gray-300'
                                    }`}
                            >
                                <input
                                    type={currentQuestion.type === 'single' ? 'radio' : 'checkbox'}
                                    name={`question-${currentQuestion.id}`}
                                    checked={isSelected}
                                    onChange={() => handleAnswerSelect(currentQuestion.id, answer.id, currentQuestion.type === 'multiple')}
                                    className="w-5 h-5"
                                />
                                <span className="flex-1 overflow-wrap">{answer.text}</span>
                            </label>
                        );
                    })}
                </div>

                <div className="flex justify-between">
                    <button
                        onClick={() => setCurrentIndex(currentIndex - 1)}
                        disabled={currentIndex === 0}
                        className={`btn btn-secondary ${currentIndex === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        ← Назад
                    </button>
                    <button
                        onClick={handleNext}
                        className="btn btn-primary"
                    >
                        {currentIndex < questions.length - 1 ? 'Далее →' : 'Завершить ✓'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TestPassing;
