import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App.jsx';

describe('App', () => {
  it('renders the StagePass brand', () => {
    render(<App />);

    expect(screen.getAllByText('StagePass').length).toBeGreaterThan(0);
  });
});
