import { createContext, useContext } from 'react';
import type { RoboContextValue } from './types';

export const ROBO_MUTE_STORAGE_KEY = 'robo-guide-muted';

export const RoboContext = createContext<RoboContextValue | null>(null);

/**
 * Access the active RoboGuide tour state and controls.
 * Must be called inside a `<RoboTourProvider>`.
 */
export function useRoboTour(): RoboContextValue {
  const ctx = useContext(RoboContext);
  if (!ctx) {
    throw new Error('useRoboTour must be used within a <RoboTourProvider>.');
  }
  return ctx;
}
