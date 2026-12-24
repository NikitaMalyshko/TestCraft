// src/components/Admin/QuestionEditor.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    getTests, getQuestions, getAnswers,
    saveQuestion, deleteQuestion,
    saveAnswer, deleteAnswer
} from '../../utils/storage';

const QuestionEditor = () => {
    const { testId } = useParams();
    const navigate = useNavigate();
    const [test, setTest] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [editingQuestion, setEditingQuestion] = useState(null);
    const [questionText, setQuestionText] = useState('');
    const [questionType, setQuestionType] = useState('single');
    const [questionWeight, setQuestionWeight] = useState(1);
    const [answers, setAnswers] = useState([]);
    const [newAnswerText, setNewAnswerText] = useState('');
    const [correctAnswers, setCorrectAnswers] = useState([]);

    useEffect(() => {
        const tests = getTests();
        const foundTest = tests.find(t => t.id === parseInt(testId));
        if (!foundTest) {
            navigate('/admin');
            return;
        }
        setTest(foundTest);
        loadQuestions();
    }, [testId, navigate]);

    const loadQuestions = () => {
        const qs = getQuestions(parseInt(testId));
        setQuestions(qs);
    };

    const loadAnswers = (questionId) => {
        return getAnswers(questionId);
    };

    const handleSaveQuestion = () => {
        if (!questionText.trim()) {
            alert('Введите текст вопроса');
            return;
        }

        const question = {
            id: editingQuestion?.id,
            testId: parseInt(testId),
            text: questionText,
            type: questionType,
            weight: parseInt(questionWeight) || 1,
            imageUrl: null,
        };

        saveQuestion(question);
        resetQuestionForm();
        loadQuestions();
    };

    const handleEditQuestion = (q) => {
        setEditingQuestion(q);
        setQuestionText(q.text);
        setQuestionType(q.type);
        setQuestionWeight(q.weight);
        const qAnswers = loadAnswers(q.id);
        setAnswers(qAnswers);
        setCorrectAnswers(qAnswers.filter(a => a.isCorrect).map(a => a.id));
    };

    const persistAnswers = (updatedAnswers) => {
        updatedAnswers.forEach(a => saveAnswer({ ...a }));
        setAnswers(updatedAnswers);
    };

    const handleDeleteQuestion = (id) => {
        if (window.confirm('Удалить вопрос и все его ответы?')) {
            deleteQuestion(id);
            loadQuestions();
            if (editingQuestion?.id === id) resetQuestionForm();
        }
    };

    const resetQuestionForm = () => {
        setEditingQuestion(null);
        setQuestionText('');
        setQuestionType('single');
        setQuestionWeight(1);
        setAnswers([]);
        setCorrectAnswers([]);
        setNewAnswerText('');
    };

    const handleAddAnswer = () => {
        if (!newAnswerText.trim() || !editingQuestion) {
            alert('Сначала создайте вопрос');
            return;
        }

        const answer = {
            questionId: editingQuestion.id,
            text: newAnswerText.trim(),
            isCorrect: false,
        };

        const saved = saveAnswer(answer);
        const updated = [...answers, saved];
        setAnswers(updated);
        setNewAnswerText('');
    };

    const handleToggleCorrect = (answerId) => {
        let newCorrectAnswers;
        if (questionType === 'single') {
            newCorrectAnswers = [answerId];
        } else {
            newCorrectAnswers = correctAnswers.includes(answerId)
                ? correctAnswers.filter(id => id !== answerId)
                : [...correctAnswers, answerId];
        }
        setCorrectAnswers(newCorrectAnswers);

        const updated = answers.map(a => ({
            ...a,
            isCorrect: newCorrectAnswers.includes(a.id),
        }));
        persistAnswers(updated);
    };

    const handleDeleteAnswer = (answerId) => {
        if (window.confirm('Удалить вариант ответа?')) {
            deleteAnswer(answerId);
            const updated = answers.filter(a => a.id !== answerId);
            setAnswers(updated);
            setCorrectAnswers(prev => prev.filter(id => id !== answerId));
        }
    };

    if (!test) return <div className="page-empty">Загрузка...</div>;

    return (
        <div className="page">
            <div className="page-header">
                <button onClick={() => navigate('/admin')} className="btn btn-ghost mb-4">
                    ← Назад к тестам
                </button>
                <h1 className="page-title">{test.title}</h1>
                <p className="page-subtitle">Управление вопросами</p>
            </div>

            {/* Форма вопроса */}
            <div className="card mb-6">
                <h3 className="text-xl font-semibold mb-4">
                    {editingQuestion ? '✏️ Редактировать вопрос' : '📝 Новый вопрос'}
                </h3>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-2">Текст вопроса</label>
                        <textarea
                            className="input-field"
                            placeholder="Введите текст вопроса"
                            value={questionText}
                            onChange={(e) => setQuestionText(e.target.value)}
                            rows={3}
                        />
                    </div>

                    <div className="flex gap-4">
                        <div className="flex-1">
                            <label className="block text-sm font-medium mb-2">Тип вопроса</label>
                            <select
                                className="input-field"
                                value={questionType}
                                onChange={(e) => {
                                    const type = e.target.value;
                                    setQuestionType(type);
                                    if (type === 'single' && correctAnswers.length > 1) {
                                        const trimmed = [correctAnswers[0]];
                                        setCorrectAnswers(trimmed);
                                        persistAnswers(answers.map(a => ({
                                            ...a,
                                            isCorrect: trimmed.includes(a.id),
                                        })));
                                    }
                                }}
                            >
                                <option value="single">Один правильный ответ</option>
                                <option value="multiple">Несколько правильных ответов</option>
                            </select>
                        </div>

                        <div className="w-32">
                            <label className="block text-sm font-medium mb-2">Вес</label>
                            <input
                                type="number"
                                className="input-field"
                                value={questionWeight}
                                onChange={(e) => setQuestionWeight(e.target.value)}
                                min={1}
                            />
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <button type="button" onClick={handleSaveQuestion} className="btn btn-primary">
                            {editingQuestion ? '💾 Сохранить вопрос' : '➕ Добавить вопрос'}
                        </button>
                        {editingQuestion && (
                            <button type="button" onClick={resetQuestionForm} className="btn btn-secondary">
                                Отмена
                            </button>
                        )}
                    </div>
                </div>

                {/* Варианты ответов */}
                {editingQuestion && (
                    <div className="mt-6 pt-6 border-t">
                        <h4 className="font-semibold mb-3">Варианты ответов</h4>

                        <div className="flex gap-2 mb-4">
                            <input
                                className="input-field flex-1"
                                placeholder="Текст варианта ответа"
                                value={newAnswerText}
                                onChange={(e) => setNewAnswerText(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleAddAnswer()}
                            />
                            <button type="button" onClick={handleAddAnswer} className="btn btn-secondary">
                                Добавить
                            </button>
                        </div>

                        <div className="space-y-2">
                            {answers.map(answer => (
                                <div key={answer.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                    <input
                                        type={questionType === 'single' ? 'radio' : 'checkbox'}
                                        name="correct-answer"
                                        checked={correctAnswers.includes(answer.id)}
                                        onChange={() => handleToggleCorrect(answer.id)}
                                        className="w-4 h-4"
                                    />
                                    <span className="flex-1 overflow-wrap">{answer.text}</span>
                                    <span className={`text-xs px-2 py-1 rounded ${correctAnswers.includes(answer.id) ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}>
                                        {correctAnswers.includes(answer.id) ? 'Правильный' : 'Неправильный'}
                                    </span>
                                    <button
                                        onClick={() => handleDeleteAnswer(answer.id)}
                                        className="text-red-500 hover:text-red-700 text-sm"
                                    >
                                        🗑️
                                    </button>
                                </div>
                            ))}
                        </div>

                        {answers.length === 0 && (
                            <p className="text-sm text-gray-500 text-center py-4">
                                Добавьте варианты ответов выше
                            </p>
                        )}
                    </div>
                )}
            </div>

            {/* Список вопросов */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold">Вопросы теста ({questions.length})</h3>

                {questions.length === 0 ? (
                    <div className="card text-center py-8 text-gray-500">
                        Нет вопросов. Добавьте первый вопрос выше.
                    </div>
                ) : (
                    questions.map((q, index) => (
                        <div key={q.id} className="card">
                            <div className="flex items-start gap-4">
                                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center font-semibold">
                                    {index + 1}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium mb-2 break-words">{q.text}</p>
                                    <div className="flex gap-3 text-sm text-gray-500 flex-wrap">
                                        <span>{q.type === 'single' ? 'Один ответ' : 'Несколько ответов'}</span>
                                        <span>•</span>
                                        <span>Вес: {q.weight}</span>
                                        <span>•</span>
                                        <span>{loadAnswers(q.id).length} вариантов</span>
                                    </div>
                                </div>
                                <div className="flex-shrink-0 flex gap-2">
                                    <button
                                        onClick={() => handleEditQuestion(q)}
                                        className="btn-icon"
                                        title="Редактировать"
                                    >
                                        ✏️
                                    </button>
                                    <button
                                        onClick={() => handleDeleteQuestion(q.id)}
                                        className="btn-icon btn-icon-danger"
                                        title="Удалить"
                                    >
                                        🗑️
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            <div className="mt-8 text-center">
                <button onClick={() => navigate('/')} className="btn btn-primary">
                    Перейти к тестированию
                </button>
            </div>
        </div>
    );
};

export default QuestionEditor;
