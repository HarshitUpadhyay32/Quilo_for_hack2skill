import { useEffect, useState } from 'react';
import type { AllowedAction, PublicRunState } from '@shared/types';

export type BotMood = 'idle' | 'thinking' | 'hint' | 'celebrate' | 'teach' | 'shield';

interface QuiloBot3DProps {
  runState: PublicRunState;
  isLoading: boolean;
  lastAction?: AllowedAction | undefined;
  activePage: 'tutor' | 'guide' | 'how-it-works';
}

const BOT_TIPS: readonly string[] = [
  'Tip: Binary Search cuts the sorted search space in half every step — O(log n)!',
  'Formula check: mid = floor((low + high) / 2) using zero-based indices.',
  'Click any 3D array block below to move your low or high scratchpad markers!',
  'If array[mid] < target, discard the left half by updating low = mid + 1.',
  'If array[mid] > target, discard the right half by updating high = mid - 1.',
];

function resolveMood(
  isLoading: boolean,
  runState: PublicRunState,
  lastAction?: AllowedAction
): BotMood {
  if (isLoading) return 'thinking';
  if (runState.outcome === 'SOLVED') return 'celebrate';
  if (runState.outcome === 'REVEALED') return 'teach';
  if (lastAction === 'REDIRECT') return 'shield';
  if (lastAction === 'CLARIFY_OR_HINT1' || lastAction === 'HINT2') return 'hint';
  return 'idle';
}

function getMoodCaption(
  mood: BotMood,
  activePage: 'tutor' | 'guide' | 'how-it-works',
  tipIdx: number | null
): string {
  if (tipIdx !== null) {
    return BOT_TIPS[tipIdx] ?? BOT_TIPS[0] ?? '';
  }
  if (activePage === 'guide') {
    return 'Review the formula and checkpoints here, then jump back to trace target 31!';
  }
  if (activePage === 'how-it-works') {
    return 'I enforce 3 turns, 2 progressive hints, and 1 clarification—never spoiling early.';
  }
  switch (mood) {
    case 'thinking':
      return 'Analyzing your reasoning against the Binary Search Concept Card…';
    case 'celebrate':
      return 'Brilliant trace! You mastered the Binary Search checkpoints.';
    case 'teach':
      return 'Study each step in the worked trace below, then click Start New Run!';
    case 'shield':
      return 'Shield up! Stay focused on tracing Binary Search for target 31.';
    case 'hint':
      return 'Follow the clue in my hint—compute the midpoint and narrow your range!';
    default:
      return 'Hi, I am Quilo! Explain your Binary Search trace for 31—click me for study tips.';
  }
}

export function QuiloBot3D({
  runState,
  isLoading,
  lastAction,
  activePage,
}: QuiloBot3DProps) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [pupil, setPupil] = useState({ x: 0, y: 0 });
  const [tipIdx, setTipIdx] = useState<number | null>(null);
  const [spinning, setSpinning] = useState(false);

  const mood = resolveMood(isLoading, runState, lastAction);

  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) return;

    const handleMove = (e: MouseEvent) => {
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      const nx = (e.clientX / vw - 0.5) * 2;
      const ny = (e.clientY / vh - 0.5) * 2;
      setTilt({
        x: Math.max(-14, Math.min(14, -ny * 12)),
        y: Math.max(-18, Math.min(18, nx * 16)),
      });
      setPupil({
        x: Math.max(-5, Math.min(5, nx * 5)),
        y: Math.max(-4, Math.min(4, ny * 4)),
      });
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  const handleBotClick = () => {
    setTipIdx((prev) => (prev === null ? 0 : (prev + 1) % BOT_TIPS.length));
    setSpinning(true);
    window.setTimeout(() => setSpinning(false), 650);
  };

  const caption = getMoodCaption(mood, activePage, tipIdx);

  return (
    <section
      className={`quilo-bot-stage quilo-bot-mood-${mood}`}
      aria-label="Interactive 3D Quilo AI Tutor"
    >
      <div className="bot-stage-header">
        <span className="bot-live-pill">
          <span className="bot-live-dot" aria-hidden="true" />
          QUILO-3D • {mood.toUpperCase()}
        </span>
        <span className="bot-hint-count">Interactive Tutor</span>
      </div>

      <button
        type="button"
        className={`bot-viewport ${spinning ? 'bot-viewport-spin' : ''}`}
        onClick={handleBotClick}
        aria-label="Interact with 3D Quilo AI Tutor for a study tip"
      >
        {/* 3D Orbital Rings */}
        <div className="bot-orbit bot-orbit-1" aria-hidden="true" />
        <div className="bot-orbit bot-orbit-2" aria-hidden="true" />

        {/* 3D Rigged Character */}
        <div
          className="bot-rig"
          style={{
            transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          }}
        >
          {/* Floating Graduation Cap (mirrors Quilo Logo) */}
          <div className="bot-cap" aria-hidden="true">
            <div className="bot-cap-top" />
            <div className="bot-cap-base" />
            <div className="bot-cap-tassel" />
          </div>

          {/* 3D Head Shell */}
          <div className="bot-head" aria-hidden="true">
            <div className="bot-ear bot-ear-left" />
            <div className="bot-ear bot-ear-right" />

            {/* Recessed Holographic Visor */}
            <div className="bot-visor">
              <div className="bot-scanline" />
              <div className="bot-eyes">
                <span className="bot-eye">
                  <span
                    className="bot-pupil"
                    style={{
                      transform: `translate(${pupil.x}px, ${pupil.y}px)`,
                    }}
                  />
                </span>
                <span className="bot-eye">
                  <span
                    className="bot-pupil"
                    style={{
                      transform: `translate(${pupil.x}px, ${pupil.y}px)`,
                    }}
                  />
                </span>
              </div>
              <div className="bot-mouth" />
            </div>
          </div>

          {/* 3D Torso Core */}
          <div className="bot-torso" aria-hidden="true">
            <span className="bot-core-badge">Q</span>
            <div className="bot-wave-bars">
              <span />
              <span />
              <span />
              <span />
            </div>
          </div>
        </div>

        <div className="bot-shadow" aria-hidden="true" />
      </button>

      <div className="bot-speech-bubble" role="status" aria-live="polite">
        <p className="bot-speech-text">{caption}</p>
        {tipIdx !== null && (
          <button
            type="button"
            className="bot-clear-tip"
            onClick={() => setTipIdx(null)}
          >
            Back to live status
          </button>
        )}
      </div>
    </section>
  );
}
