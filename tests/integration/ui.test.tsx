import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import App from '@src/App';

describe('App UI integration', () => {
  it('renders Concept Card, StatusBar, 3D Quilo Bot, and interactive 3D array vault', async () => {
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
    expect(screen.getByRole('button', { name: /Interact with 3D Quilo AI Tutor/i })).toBeInTheDocument();
    expect(screen.getByText('Window: 9 elements')).toBeInTheDocument();

    // Clicking index 5 sets LOW to 5, narrowing the 3D window from 9 to 4 elements
    fireEvent.click(screen.getByRole('button', { name: /Index 5, value 31/i }));
    expect(screen.getByText('Window: 4 elements')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Submit' })).toBeEnabled();
    });

    // Switching Concept Card case triggers startNewRun with that caseId
    fireEvent.click(screen.getByRole('button', { name: 'Absent Target (6)' }));
    await waitFor(() => {
      expect(fetchMock).toHaveBeenLastCalledWith(
        '/api/new-run',
        expect.objectContaining({
          body: JSON.stringify({ caseId: 'absent-target' }),
        })
      );
    });

    vi.unstubAllGlobals();
  });
});
