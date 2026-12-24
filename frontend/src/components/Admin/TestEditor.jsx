// src/components/Admin/TestEditor.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getTests, getQuestions, getPositions, saveTest, deleteTest } from '../../utils/storage';

const TestEditor = () => {
    const [tests, setTests] = useState([]);
    const [positions, setPositions] = useState([]);
    const [editingTest, setEditingTest] = useState(null);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [timeLimit, setTimeLimit] = useState('');
    const [selectedPosition, setSelectedPosition] = useState('');
    const [level, setLevel] = useState('Junior');
    const [passThreshold, setPassThreshold] = useState(60);

    useEffect(() => {
        setTests(getTests());
        setPositions(getPositions());
    }, []);

    const saveTestHandler = () => {
        if (!title.trim()) {
            alert('Введите название теста');
            return;
        }

        const test = {
            id: editingTest?.id,
            title,
            description,
            timeLimit: parseInt(timeLimit) || null,
            positionId: parseInt(selectedPosition) || null,
            level,
            passThreshold: parseInt(passThreshold) || 60,
            isActive: true,
        };

        saveTest(test);
        resetForm();
        setTests(getTests());
    };

    const resetForm = () => {
        setEditingTest(null);
        setTitle('');
        setDescription('');
        setTimeLimit('');
        setSelectedPosition('');
        setLevel('Junior');
        setPassThreshold(60);
    };

    const deleteTestHandler = (id) => {
        if (window.confirm('Удалить тест и все его вопросы?')) {
            deleteTest(id);
            setTests(getTests());
        }
    };

    const editTest = (test) => {
        setEditingTest(test);
        setTitle(test.title);
        setDescription(test.description);
        setTimeLimit(test.timeLimit || '');
        setSelectedPosition(test.positionId || '');
        setLevel(test.level || 'Junior');
        setPassThreshold(test.passThreshold ?? 60);
    };

    return (
        <div className="page">
            <div className="page-header">
                <h1 className="page-title">Администрирование</h1>
                <p className="page-subtitle">Управление тестами и вопросами</p>
                <div className="mt-3 flex gap-3">
                    <Link to="/admin/positions" className="btn btn-ghost text-sm">
                        📁 Категории
                    </Link>
                    <Link to="/admin/results" className="btn btn-ghost text-sm">
                        📊 Результаты
                    </Link>
                </div>
            </div>

            {/* Форма теста */}
            <div className="card mb-6">
                <h3 className="text-xl font-semibold mb-4">
                    {editingTest ? '️ Редактировать тест' : ' Создать новый тест'}
                </h3>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-2">Название теста</label>
                        <input
                            className="input-field"
                            placeholder="Название теста"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">Описание</label>
                        <textarea
                            className="input-field"
                            placeholder="Краткое описание теста"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={2}
                        />
                    </div>

                    <div className="grid grid-cols-4 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-2">Категория</label>
                            <select
                                className="input-field"
                                value={selectedPosition}
                                onChange={(e) => setSelectedPosition(e.target.value)}
                            >
                                <option value="">Не выбрана</option>
                                {positions.map(pos => (
                                    <option key={pos.id} value={pos.id}>{pos.title}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">Уровень</label>
                            <select
                                className="input-field"
                                value={level}
                                onChange={(e) => setLevel(e.target.value)}
                            >
                                <option value="Junior">Junior</option>
                                <option value="Middle">Middle</option>
                                <option value="Senior">Senior</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">Лимит времени (мин)</label>
                            <input
                                type="number"
                                className="input-field"
                                placeholder="15"
                                value={timeLimit}
                                onChange={(e) => setTimeLimit(e.target.value)}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">Проходной балл (%)</label>
                            <input
                                type="number"
                                className="input-field"
                                placeholder="60"
                                min={1}
                                max={100}
                                value={passThreshold}
                                onChange={(e) => setPassThreshold(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <button type="button" onClick={saveTestHandler} className="btn btn-primary">
                            {editingTest ? '💾 Сохранить' : '➕ Добавить тест'}
                        </button>
                        {editingTest && (
                            <button type="button" onClick={resetForm} className="btn btn-secondary">
                                Отмена
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Список тестов */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold">Существующие тесты ({tests.length})</h3>

                {tests.length === 0 ? (
                    <div className="card text-center py-12 text-gray-500">
                        Нет созданных тестов
                    </div>
                ) : (
                    tests.map(test => {
                        const position = positions.find(p => p.id === test.positionId);
                        const questionsCount = getQuestions(test.id).length;

                        return (
                            <div key={test.id} className="card">
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-2">
                                            <h4 className="font-semibold text-lg">{test.title}</h4>
                                            {test.level && (
                                                <span className="badge badge-primary text-xs">{test.level}</span>
                                            )}
                                        </div>
                                        <p className="text-sm text-gray-600 mb-2">{test.description}</p>
                                        <div className="flex gap-4 text-sm text-gray-500">
                                            {position && <span>📁 {position.title}</span>}
                                            {test.timeLimit && <span> {test.timeLimit} мин</span>}
                                            <span>❓ {questionsCount} вопросов</span>
                                        </div>
                                    </div>

                                    <div className="flex gap-2">
                                        <Link
                                            to={`/admin/questions/${test.id}`}
                                            className="btn btn-secondary text-sm"
                                        >
                                            Вопросы
                                        </Link>
                                        <button
                                            onClick={() => editTest(test)}
                                            className="btn btn-ghost p-2"
                                            title="Редактировать"
                                        >
                                            ✏️
                                        </button>
                                        <button
                                            onClick={() => deleteTestHandler(test.id)}
                                            className="btn btn-ghost p-2 text-red-500"
                                            title="Удалить"
                                        >
                                            🗑️
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default TestEditor;
