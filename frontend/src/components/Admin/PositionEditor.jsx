// src/components/Admin/PositionEditor.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getPositions, getTests, savePosition, deletePosition } from '../../utils/storage';

const PositionEditor = () => {
    const [positions, setPositions] = useState([]);
    const [editing, setEditing] = useState(null);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');

    useEffect(() => {
        setPositions(getPositions());
    }, []);

    const reload = () => setPositions(getPositions());

    const handleSave = () => {
        if (!title.trim()) {
            alert('Введите название категории');
            return;
        }
        savePosition({
            id: editing?.id,
            title: title.trim(),
            description: description.trim(),
            icon: editing?.icon || 'default',
        });
        resetForm();
        reload();
    };

    const handleEdit = (pos) => {
        setEditing(pos);
        setTitle(pos.title);
        setDescription(pos.description);
    };

    const handleDelete = (id) => {
        if (window.confirm('Удалить категорию и все связанные тесты?')) {
            deletePosition(id);
            reload();
        }
    };

    const resetForm = () => {
        setEditing(null);
        setTitle('');
        setDescription('');
    };

    return (
        <div className="page">
            <div className="page-header">
                <Link to="/admin" className="btn btn-ghost mb-4">
                    ← Назад к тестам
                </Link>
                <h1 className="page-title">Категории</h1>
                <p className="page-subtitle">Управление категориями (должностями)</p>
            </div>

            <div className="card mb-6">
                <h3 className="text-xl font-semibold mb-4">
                    {editing ? '✏️ Редактировать категорию' : '➕ Новая категория'}
                </h3>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-2">Название</label>
                        <input
                            className="input-field"
                            placeholder="Например: Frontend Developer"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">Описание</label>
                        <textarea
                            className="input-field"
                            placeholder="Описание категории"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={2}
                        />
                    </div>

                    <div className="flex gap-3">
                        <button type="button" onClick={handleSave} className="btn btn-primary">
                            {editing ? '💾 Сохранить' : '➕ Добавить'}
                        </button>
                        {editing && (
                            <button type="button" onClick={resetForm} className="btn btn-secondary">
                                Отмена
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <div className="space-y-4">
                <h3 className="text-lg font-semibold">Категории ({positions.length})</h3>

                {positions.length === 0 ? (
                    <div className="card text-center py-12 text-gray-500">
                        Нет категорий
                    </div>
                ) : (
                    positions.map(pos => {
                        const testsCount = getTests(pos.id).length;
                        return (
                            <div key={pos.id} className="card">
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <h4 className="font-semibold text-lg mb-1">{pos.title}</h4>
                                        <p className="text-sm text-gray-600 mb-2">{pos.description}</p>
                                        <span className="text-sm text-gray-500">Тестов: {testsCount}</span>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleEdit(pos)}
                                            className="btn btn-ghost p-2"
                                            title="Редактировать"
                                        >
                                            ✏️
                                        </button>
                                        <button
                                            onClick={() => handleDelete(pos.id)}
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

export default PositionEditor;
