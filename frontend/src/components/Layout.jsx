// src/components/Layout.jsx
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

const Layout = ({ children }) => {
    const location = useLocation();
    const [theme, setTheme] = useState(() => {
        return localStorage.getItem('testcraft_theme') || 'light';
    });

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('testcraft_theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prev => prev === 'light' ? 'dark' : 'light');
    };

    return (
        <div className="app">
            <header className="app-header">
                <div className="app-header-inner">
                    <Link to="/" className="app-logo">TestCraft</Link>
                    <nav className="app-nav">
                        <Link
                            to="/"
                            className={`app-nav-link ${location.pathname === '/' ? 'active' : ''}`}
                        >
                            Тесты
                        </Link>
                        <Link
                            to="/admin"
                            className={`app-nav-link ${location.pathname.startsWith('/admin') ? 'active' : ''}`}
                        >
                            Админка
                        </Link>
                        <button
                            type="button"
                            onClick={toggleTheme}
                            className="theme-toggle"
                            title={theme === 'light' ? 'Тёмная тема' : 'Светлая тема'}
                        >
                            {theme === 'light' ? '🌙' : '☀️'}
                        </button>
                    </nav>
                </div>
            </header>
            <main className="app-main">
                {children}
            </main>
        </div>
    );
};

export default Layout;
