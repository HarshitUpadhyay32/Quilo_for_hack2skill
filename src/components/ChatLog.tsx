import { useEffect, useRef } from 'react';
import type { ChatEntry } from '@src/hooks/useRun';

interface ChatLogProps {
  messages: ChatEntry[];
  isLoading: boolean;
  isSummaryVisible: boolean;
}

export function ChatLog({ messages, isLoading, isSummaryVisible }: ChatLogProps) {
  const latestTutorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isSummaryVisible) return;
    const last = messages[messages.length - 1];
    if (last && last.role === 'tutor' && latestTutorRef.current) {
      latestTutorRef.current.focus();
    }
  }, [messages, isSummaryVisible]);

  return (
    <section
      className="card chat-log"
      aria-label="Tutoring conversation"
      aria-live="polite"
      aria-busy={isLoading}
    >
      {messages.length === 0 ? (
        <p className="app-subtitle">
          Share your step-by-step binary search trace below to begin.
        </p>
      ) : (
        messages.map((entry, idx) => {
          const isLatestTutor =
            entry.role === 'tutor' && idx === messages.length - 1;
          return (
            <div
              key={entry.id}
              ref={isLatestTutor ? latestTutorRef : undefined}
              tabIndex={isLatestTutor ? -1 : undefined}
              className={`chat-message ${
                entry.role === 'learner' ? 'chat-learner' : 'chat-tutor'
              }`}
            >
              <div className="chat-meta">
                {entry.role === 'learner' ? `You (Turn ${entry.turn})` : 'AI Tutor'}
              </div>
              <div>{entry.text}</div>
            </div>
          );
        })
      )}
      {isLoading && <p className="app-subtitle">Tutor is reviewing your response…</p>}
    </section>
  );
}
