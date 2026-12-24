// src/components/NotFound.jsx
import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => {
    return (
        <div className="page">
            <div className="page-empty">
                <h1 className="page-title mb-4">404</h1>
                <p className="text-muted mb-6">Страница не найдена</p>
                <Link to="/" className="btn btn-primary">На главную</Link>
            </div>
        </div>
    );
};

export default NotFound;
