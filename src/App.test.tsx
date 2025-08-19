import { render, screen } from '@testing-library/react';
import App from './App';

test('renders application title', () => {
  render(<App />);
  const titleElement = screen.getByText(
    /React TypeScript App with Tailwind CSS/i,
  );
  expect(titleElement).toBeInTheDocument();
});
