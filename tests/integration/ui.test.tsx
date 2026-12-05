import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import App from '@src/App';

describe('App UI integration', () => {
  it('renders Concept Card, StatusBar, and Composer after initializing a run', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        stateToken: 'signed.token',
        state: {
          turnsUsed: 0,
          maxTurns: 3,
          hintsGiven: 0,
          maxHints: 2,
          clarificationUsed: false,
          completed: false,
          label: null,
          outcome: 'IN_PROGRESS',
        },
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    expect(screen.getByText(/Concept Card: Binary Search/i)).toBeInTheDocument();
    expect(screen.getByText(/Target: 31/i)).toBeInTheDocument();
    expect(screen.getByText('Turn 0/3')).toBeInTheDocument();
    expect(screen.getByText('Hints 0/2')).toBeInTheDocument();
    expect(screen.getByText('Clarification unused')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Submit' })).toBeEnabled();
    });

    vi.unstubAllGlobals();
  });
});
