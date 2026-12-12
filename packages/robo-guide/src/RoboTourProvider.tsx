import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { driver, type Driver } from 'driver.js';
import { ROBO_MUTE_STORAGE_KEY, RoboContext } from './RoboContext';
import { RoboAvatar } from './RoboAvatar';
import { SinhalaTyper } from './SinhalaTyper';
import {
  safeQuerySelector,
  sanitizeActionEvent,
  sanitizeAudioUrl,
  sanitizeThemeColor,
} from './security';
import type {
  RoboAvatarState,
  RoboContextValue,
  RoboPlacement,
  RoboTourProviderProps,
} from './types';

interface FloatingCoords {
  x: number;
  y: number;
  isMobile: boolean;
  pointing: 'left' | 'right' | 'center';
}

const CARD_WIDTH = 380;
const CARD_HEIGHT = 230;
const VIEWPORT_PADDING = 16;
const TARGET_GAP = 18;

function readInitialMuteState(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(ROBO_MUTE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(value, max));
}

function computeSmartPosition(
  targetEl: Element | null,
  preferred: RoboPlacement = 'auto',
): FloatingCoords {
  if (typeof window === 'undefined') {
    return { x: 24, y: 24, isMobile: false, pointing: 'center' };
  }

  const vw = window.innerWidth;
  const vh = window.innerHeight;

  if (vw < 640) {
    return { x: 0, y: 0, isMobile: true, pointing: 'center' };
  }

  if (!targetEl) {
    return {
      x: Math.max(VIEWPORT_PADDING, (vw - CARD_WIDTH) / 2),
      y: Math.max(VIEWPORT_PADDING, (vh - CARD_HEIGHT) / 2),
      isMobile: false,
      pointing: 'center',
    };
  }

  const rect = targetEl.getBoundingClientRect();
  const spaceRight = vw - rect.right - VIEWPORT_PADDING;
  const spaceLeft = rect.left - VIEWPORT_PADDING;
  const spaceBottom = vh - rect.bottom - VIEWPORT_PADDING;
  const spaceTop = rect.top - VIEWPORT_PADDING;

  let chosen: Exclude<RoboPlacement, 'auto'> = 'bottom';

  if (preferred !== 'auto') {
    chosen = preferred;
  } else if (spaceRight >= CARD_WIDTH + TARGET_GAP) {
    chosen = 'right';
  } else if (spaceLeft >= CARD_WIDTH + TARGET_GAP) {
    chosen = 'left';
  } else if (spaceBottom >= CARD_HEIGHT + TARGET_GAP) {
    chosen = 'bottom';
  } else if (spaceTop >= CARD_HEIGHT + TARGET_GAP) {
    chosen = 'top';
  } else {
    // Fallback to whichever vertical side has more room
    chosen = spaceBottom >= spaceTop ? 'bottom' : 'top';
  }

  let x = VIEWPORT_PADDING;
  let y = VIEWPORT_PADDING;
  let pointing: 'left' | 'right' | 'center' = 'center';

  switch (chosen) {
    case 'right':
      x = rect.right + TARGET_GAP;
      y = rect.top + rect.height / 2 - CARD_HEIGHT / 2;
      pointing = 'left';
      break;
    case 'left':
      x = rect.left - CARD_WIDTH - TARGET_GAP;
      y = rect.top + rect.height / 2 - CARD_HEIGHT / 2;
      pointing = 'right';
      break;
    case 'top':
      x = rect.left + rect.width / 2 - CARD_WIDTH / 2;
      y = rect.top - CARD_HEIGHT - TARGET_GAP;
      pointing = 'center';
      break;
    case 'bottom':
    default:
      x = rect.left + rect.width / 2 - CARD_WIDTH / 2;
      y = rect.bottom + TARGET_GAP;
      pointing = 'center';
      break;
  }

  return {
    x: clamp(x, VIEWPORT_PADDING, Math.max(VIEWPORT_PADDING, vw - CARD_WIDTH - VIEWPORT_PADDING)),
    y: clamp(y, VIEWPORT_PADDING, Math.max(VIEWPORT_PADDING, vh - CARD_HEIGHT - VIEWPORT_PADDING)),
    isMobile: false,
    pointing,
  };
}

export const RoboTourProvider: React.FC<RoboTourProviderProps> = ({
  steps,
  themeColor: rawThemeColor = '#06b6d4',
  overlayOpacity = 0.65,
  storageKey,
  autoStart = false,
  showFloatingTrigger = true,
  triggerLabel = 'උදව් ඕනද?',
  customAvatar,
  onComplete,
  onSkip,
  onStepChange,
  children,
}) => {
  const themeColor = sanitizeThemeColor(rawThemeColor);
  const [isTourActive, setIsTourActive] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isMuted, setIsMuted] = useState<boolean>(readInitialMuteState);
  const [isTyping, setIsTyping] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [isMoving, setIsMoving] = useState(false);
  const [coords, setCoords] = useState<FloatingCoords>({
    x: 32,
    y: 32,
    isMobile: false,
    pointing: 'center',
  });

  const driverRef = useRef<Driver | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const targetElementRef = useRef<Element | null>(null);

  const currentStep = isTourActive ? steps[currentStepIndex] : undefined;

  const markTourSeen = useCallback(() => {
    if (!storageKey || typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(storageKey, 'true');
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [storageKey]);

  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setIsAudioPlaying(false);
  }, []);

  const destroyDriver = useCallback(() => {
    if (driverRef.current) {
      driverRef.current.destroy();
      driverRef.current = null;
    }
  }, []);

  const stopTour = useCallback(
    (completed = false) => {
      stopAudio();
      destroyDriver();
      targetElementRef.current = null;
      setIsTourActive(false);
      setCurrentStepIndex(0);
      setIsTyping(false);
      setIsMoving(false);
      markTourSeen();

      if (completed) {
        onComplete?.();
      } else {
        onSkip?.();
      }
    },
    [destroyDriver, markTourSeen, onComplete, onSkip, stopAudio],
  );

  const startTour = useCallback(
    (startIndex = 0) => {
      if (!steps.length) return;
      const safeIndex = clamp(startIndex, 0, steps.length - 1);
      setCurrentStepIndex(safeIndex);
      setIsTourActive(true);
      onStepChange?.(safeIndex);
    },
    [onStepChange, steps.length],
  );

  const nextStep = useCallback(() => {
    if (!isTourActive) return;
    if (currentStepIndex >= steps.length - 1) {
      stopTour(true);
      return;
    }
    const nextIdx = currentStepIndex + 1;
    setCurrentStepIndex(nextIdx);
    onStepChange?.(nextIdx);
  }, [currentStepIndex, isTourActive, onStepChange, steps.length, stopTour]);

  const prevStep = useCallback(() => {
    if (!isTourActive || currentStepIndex <= 0) return;
    const prevIdx = currentStepIndex - 1;
    setCurrentStepIndex(prevIdx);
    onStepChange?.(prevIdx);
  }, [currentStepIndex, isTourActive, onStepChange]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(ROBO_MUTE_STORAGE_KEY, String(next));
        } catch {
          // Ignore storage errors
        }
      }
      if (next && audioRef.current) {
        audioRef.current.pause();
        setIsAudioPlaying(false);
      }
      return next;
    });
  }, []);

  // Auto-start once for first-time users
  useEffect(() => {
    if (!autoStart || !steps.length || typeof window === 'undefined') return;
    if (storageKey) {
      try {
        if (window.localStorage.getItem(storageKey) === 'true') {
          return;
        }
      } catch {
        // Proceed if storage is unavailable
      }
    }
    const timer = window.setTimeout(() => {
      startTour(0);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [autoStart, startTour, steps.length, storageKey]);

  // Play optional audio per step with graceful autoplay fallback & URL protocol validation
  const playStepAudio = useCallback(
    (rawUrl?: string) => {
      stopAudio();
      const safeUrl = sanitizeAudioUrl(rawUrl);
      if (!safeUrl || isMuted || typeof Audio === 'undefined') return;

      const audio = new Audio(safeUrl);
      audioRef.current = audio;

      audio.onended = () => setIsAudioPlaying(false);
      audio.onerror = () => setIsAudioPlaying(false);

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            setIsAudioPlaying(true);
          })
          .catch(() => {
            // Browser autoplay restriction or network error: fail silently without crashing
            setIsAudioPlaying(false);
          });
      } else {
        setIsAudioPlaying(true);
      }
    },
    [isMuted, stopAudio],
  );

  useEffect(() => {
    if (!isTourActive || !currentStep) {
      stopAudio();
      return;
    }
    playStepAudio(currentStep.audioUrl);
    return () => stopAudio();
  }, [currentStep, isTourActive, playStepAudio, stopAudio]);

  // Driver.js spotlight + smart coordinate tracking + waitForAction listener
  useEffect(() => {
    if (!isTourActive || !currentStep) {
      destroyDriver();
      return;
    }

    let cancelled = false;
    let actionTarget: Element | null = null;
    let actionTimer: number | undefined;

    const handleAction = () => {
      window.setTimeout(() => {
        if (!cancelled) {
          nextStep();
        }
      }, 90);
    };

    const updatePosition = () => {
      if (cancelled) return;
      setCoords(computeSmartPosition(targetElementRef.current, currentStep.placement));
    };

    const mountSpotlight = (attempt = 0) => {
      if (cancelled) return;
      const el = safeQuerySelector(currentStep.target);

      // Retry briefly in case consumer just injected mock data on isTourActive = true
      if (!el && attempt < 12) {
        actionTimer = window.setTimeout(() => mountSpotlight(attempt + 1), 50);
        return;
      }

      targetElementRef.current = el;

      if (!driverRef.current) {
        driverRef.current = driver({
          animate: true,
          overlayOpacity,
          allowClose: false,
          showProgress: false,
          stagePadding: 8,
          stageRadius: 12,
          popoverClass: 'robo-guide-hidden-popover',
        });
      }

      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
        driverRef.current.highlight({
          element: el,
          popover: { title: '', description: '' },
        });
      }

      setIsMoving(true);
      window.setTimeout(() => {
        if (!cancelled) setIsMoving(false);
      }, 480);

      updatePosition();
      window.setTimeout(updatePosition, 260);

      if (el && currentStep.waitForAction) {
        actionTarget = el;
        const eventName = sanitizeActionEvent(currentStep.actionEvent);
        actionTarget.addEventListener(eventName, handleAction, { once: true });
      }
    };

    mountSpotlight();

    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);

    return () => {
      cancelled = true;
      if (actionTimer) window.clearTimeout(actionTimer);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
      if (actionTarget && currentStep.waitForAction) {
        actionTarget.removeEventListener(sanitizeActionEvent(currentStep.actionEvent), handleAction);
      }
    };
  }, [currentStep, destroyDriver, isTourActive, nextStep, overlayOpacity]);

  // Clean up driver on unmount
  useEffect(() => () => destroyDriver(), [destroyDriver]);

  const avatarState: RoboAvatarState = isMoving
    ? 'moving'
    : isTyping || isAudioPlaying
      ? 'speaking'
      : 'idle';

  const contextValue = useMemo<RoboContextValue>(
    () => ({
      isTourActive,
      isMuted,
      toggleMute,
      startTour,
      stopTour: () => stopTour(false),
      nextStep,
      prevStep,
      currentStepIndex,
      totalSteps: steps.length,
    }),
    [
      currentStepIndex,
      isMuted,
      isTourActive,
      nextStep,
      prevStep,
      startTour,
      steps.length,
      stopTour,
      toggleMute,
    ],
  );

  return (
    <RoboContext.Provider value={contextValue}>
      {children}

      {/* Floating Help / Replay Trigger */}
      {!isTourActive && showFloatingTrigger && steps.length > 0 && (
        <motion.button
          type="button"
          className="robo-guide-floating-trigger"
          onClick={() => startTour(0)}
          style={{
            backgroundColor: themeColor,
            boxShadow: `0 10px 25px -5px ${themeColor}66`,
          }}
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.96 }}
          aria-label={triggerLabel}
        >
          <span className="robo-guide-trigger-dot" aria-hidden="true" />
          <span>{triggerLabel}</span>
        </motion.button>
      )}

      {/* Floating Robot + Speech Bubble */}
      <AnimatePresence>
        {isTourActive && currentStep && (
          <motion.div
            key="robo-guide-floating-root"
            className={`robo-guide-floating-root ${coords.isMobile ? 'robo-guide-mobile-dock' : ''}`}
            initial={{ opacity: 0, scale: 0.9, x: coords.isMobile ? 0 : coords.x, y: coords.isMobile ? 40 : coords.y }}
            animate={{
              opacity: 1,
              scale: 1,
              x: coords.isMobile ? 0 : coords.x,
              y: coords.isMobile ? 0 : coords.y,
            }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 120, damping: 18 }}
            role="dialog"
            aria-modal="false"
            aria-label={currentStep.title ?? 'Interactive guide'}
          >
            <div className="robo-guide-mascot-col">
              {customAvatar ?? (
                <RoboAvatar
                  state={avatarState}
                  themeColor={themeColor}
                  size={coords.isMobile ? 68 : 88}
                  pointingDirection={coords.pointing}
                />
              )}
            </div>

            <div
              className="robo-guide-bubble"
              style={{ borderColor: `${themeColor}55` }}
            >
              {/* Header */}
              <div className="robo-guide-bubble-header">
                <div className="robo-guide-title-group">
                  <span
                    className="robo-guide-step-pill"
                    style={{ backgroundColor: `${themeColor}22`, color: themeColor }}
                  >
                    {currentStepIndex + 1} / {steps.length}
                  </span>
                  {currentStep.title && (
                    <h4 className="robo-guide-step-title">{currentStep.title}</h4>
                  )}
                </div>

                <div className="robo-guide-header-actions">
                  {currentStep.audioUrl && (
                    <button
                      type="button"
                      className="robo-guide-icon-btn"
                      onClick={() => playStepAudio(currentStep.audioUrl)}
                      title="Replay audio"
                      aria-label="Replay audio"
                    >
                      ↺
                    </button>
                  )}
                  <button
                    type="button"
                    className="robo-guide-icon-btn"
                    onClick={toggleMute}
                    title={isMuted ? 'Unmute voice' : 'Mute voice'}
                    aria-label={isMuted ? 'Unmute voice' : 'Mute voice'}
                  >
                    {isMuted ? '🔇' : '🔊'}
                  </button>
                  <button
                    type="button"
                    className="robo-guide-icon-btn"
                    onClick={() => stopTour(false)}
                    title="Close guide"
                    aria-label="Close guide"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* Sinhala/Unicode Grapheme-Safe Typewriter */}
              <SinhalaTyper
                text={currentStep.text}
                speed={currentStep.typingSpeed ?? 28}
                stepKey={currentStepIndex}
                themeColor={themeColor}
                onTypingStateChange={setIsTyping}
              />

              {/* Footer Navigation */}
              <div className="robo-guide-bubble-footer">
                <div className="robo-guide-dots" aria-hidden="true">
                  {steps.map((_, idx) => (
                    <span
                      key={idx}
                      className="robo-guide-dot"
                      style={{
                        backgroundColor: idx === currentStepIndex ? themeColor : '#cbd5e1',
                        width: idx === currentStepIndex ? 16 : 6,
                      }}
                    />
                  ))}
                </div>

                <div className="robo-guide-nav-buttons">
                  {currentStepIndex > 0 && (
                    <button
                      type="button"
                      className="robo-guide-btn-secondary"
                      onClick={prevStep}
                    >
                      Back
                    </button>
                  )}

                  {currentStep.waitForAction ? (
                    <span
                      className="robo-guide-action-hint"
                      style={{ color: themeColor }}
                    >
                      👆 ඉදිරියට යාමට click කරන්න
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="robo-guide-btn-primary"
                      style={{ backgroundColor: themeColor }}
                      onClick={nextStep}
                    >
                      {currentStepIndex >= steps.length - 1 ? 'අවසන් ✓' : 'ඊළඟ →'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </RoboContext.Provider>
  );
};
