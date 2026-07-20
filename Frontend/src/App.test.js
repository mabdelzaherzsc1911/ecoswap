import { render, screen } from '@testing-library/react';
import App from './App';

test('renders home hero title', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: 'EcoSwap', level: 2 })).toBeInTheDocument();
});
