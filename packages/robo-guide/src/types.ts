import type { ReactNode } from 'react';

export type RoboPlacement = 'auto' | 'top' | 'bottom' | 'left' | 'right';

export type RoboAvatarState = 'idle' | 'speaking' | 'moving';

export interface RoboStep {
  /** CSS selector for the DOM element to spotlight (e.g. "#join-class-btn") */
  target: string;
  /** Optional short heading shown above the typewriter message */
  title?: string;
  /** Message text (supports Sinhala/Unicode grapheme-safe typing) */
  text: string;
  /** Optional voice narration audio URL for this step */
  audioUrl?: string;
  /** Preferred placement relative to the spotlighted element */
  placement?: RoboPlacement;
  /** When true, hides the Next button and advances when the user interacts with the target element */
  waitForAction?: boolean;
  /** DOM event name to listen for when waitForAction is true (defaults to 'click') */
  actionEvent?: string;
  /** Typing interval in milliseconds per grapheme (defaults to 28) */
  typingSpeed?: number;
}

export interface RoboTourProviderProps {
  /** Ordered list of onboarding steps */
  steps: RoboStep[];
  /** Primary accent color for the robot glow, badges, and buttons (default: '#06b6d4') */
  themeColor?: string;
  /** Backdrop darkness opacity passed to Driver.js (default: 0.65) */
  overlayOpacity?: number;
  /** localStorage key used to remember if a first-time user completed/skipped the tour */
  storageKey?: string;
  /** Automatically start the tour on mount if storageKey has not been marked seen */
  autoStart?: boolean;
  /** Show the floating replay trigger button when the tour is inactive (default: true) */
  showFloatingTrigger?: boolean;
  /** Label for the floating trigger button (default: 'උදව් ඕනද?') */
  triggerLabel?: string;
  /** Optional custom ReactNode to replace the built-in SVG RoboAvatar */
  customAvatar?: ReactNode;
  /** Called when the user finishes the final step */
  onComplete?: () => void;
  /** Called when the user closes/skips the tour early */
  onSkip?: () => void;
  /** Called whenever the active step index changes */
  onStepChange?: (index: number) => void;
  children: ReactNode;
}

export interface RoboContextValue {
  /** True while the interactive walkthrough is running */
  isTourActive: boolean;
  /** True when voice narration is globally muted */
  isMuted: boolean;
  /** Toggle global mute state (persisted in localStorage) */
  toggleMute: () => void;
  /** Start or restart the tour (optionally from a specific step index) */
  startTour: (startIndex?: number) => void;
  /** Stop the tour immediately */
  stopTour: () => void;
  /** Advance to the next step, or complete the tour if on the last step */
  nextStep: () => void;
  /** Go back to the previous step */
  prevStep: () => void;
  /** Zero-based index of the current active step */
  currentStepIndex: number;
  /** Total number of configured steps */
  totalSteps: number;
}
