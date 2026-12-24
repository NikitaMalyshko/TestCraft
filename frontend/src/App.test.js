import { render, screen } from '@testing-library/react';
import App from './App';

beforeEach(() => {
    localStorage.clear();
});

test('renders layout with navigation', () => {
    render(<App />);
    expect(screen.getAllByText('TestCraft').length).toBeGreaterThan(0);
    expect(screen.getByText('Тесты')).toBeInTheDocument();
    expect(screen.getByText('Админка')).toBeInTheDocument();
});
