import React, { useEffect, useMemo, useState } from 'react';

export interface SinhalaTyperProps {
  /** Text to animate character-by-character using Unicode grapheme clusters */
  text: string;
  /** Milliseconds per grapheme cluster (default: 28) */
  speed?: number;
  /** Optional unique key to force re-typing when step changes even if text matches */
  stepKey?: string | number;
  /** Accent color for the blinking cursor and skip button */
  themeColor?: string;
  /** Callback fired when typing starts or finishes */
  onTypingStateChange?: (isTyping: boolean) => void;
  /** Callback fired once the full text is visible */
  onComplete?: () => void;
}

/**
 * Splits text into visual grapheme clusters so Sinhala ligatures and vowel signs
 * (e.g. ක්‍ර, ස්ථා, කො) never break mid-animation.
 */
function segmentGraphemes(text: string): string[] {
  if (!text) return [];
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter('si', { granularity: 'grapheme' });
    return Array.from(segmenter.segment(text), (item) => item.segment);
  }
  return Array.from(text);
}

export const SinhalaTyper: React.FC<SinhalaTyperProps> = ({
  text,
  speed = 28,
  stepKey,
  themeColor = '#06b6d4',
  onTypingStateChange,
  onComplete,
}) => {
  const graphemes = useMemo(() => segmentGraphemes(text), [text]);
  const [visibleCount, setVisibleCount] = useState(0);

  const isComplete = visibleCount >= graphemes.length;

  useEffect(() => {
    setVisibleCount(0);
  }, [text, stepKey]);

  useEffect(() => {
    onTypingStateChange?.(!isComplete);
  }, [isComplete, onTypingStateChange]);

  useEffect(() => {
    if (isComplete) {
      onComplete?.();
      return;
    }

    const timer = window.setTimeout(() => {
      setVisibleCount((prev) => Math.min(prev + 1, graphemes.length));
    }, speed);

    return () => window.clearTimeout(timer);
  }, [visibleCount, graphemes.length, isComplete, speed, onComplete]);

  const handleSkipTyping = () => {
    if (!isComplete) {
      setVisibleCount(graphemes.length);
    }
  };

  const displayedText = useMemo(
    () => graphemes.slice(0, visibleCount).join(''),
    [graphemes, visibleCount],
  );

  return (
    <div
      className="robo-guide-typer"
      onClick={handleSkipTyping}
      title={!isComplete ? 'Click to reveal full message' : undefined}
    >
      <p className="robo-guide-typer-text">
        {displayedText}
        {!isComplete && (
          <span
            className="robo-guide-cursor"
            style={{ backgroundColor: themeColor }}
            aria-hidden="true"
          />
        )}
      </p>
      {!isComplete && (
        <button
          type="button"
          className="robo-guide-skip-typing-btn"
          onClick={(e) => {
            e.stopPropagation();
            handleSkipTyping();
          }}
          style={{ color: themeColor }}
        >
          Skip typing ›
        </button>
      )}
    </div>
  );
};
