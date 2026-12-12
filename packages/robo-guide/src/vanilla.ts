import React, { useEffect } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import './styles.css';
import { RoboTourProvider } from './RoboTourProvider';
import { useRoboTour } from './RoboContext';
import type { RoboContextValue, RoboTourProviderProps } from './types';

export type MountRoboGuideOptions = Omit<RoboTourProviderProps, 'children'> & {
  /** Optional container element; defaults to a new div appended to document.body */
  container?: HTMLElement;
};

export interface RoboGuideController {
  start: (startIndex?: number) => void;
  stop: () => void;
  next: () => void;
  prev: () => void;
  destroy: () => void;
}

const ControllerBridge: React.FC<{
  onReady: (ctx: RoboContextValue) => void;
}> = ({ onReady }) => {
  const ctx = useRoboTour();
  useEffect(() => {
    onReady(ctx);
  }, [ctx, onReady]);
  return null;
};

/**
 * Mounts RobotZ onto any web page (Vue, Svelte, Angular, Astro, WordPress, plain HTML)
 * without requiring the host app to be written in React.
 */
export function mountRoboGuide(options: MountRoboGuideOptions): RoboGuideController {
  if (typeof document === 'undefined') {
    return {
      start: () => {},
      stop: () => {},
      next: () => {},
      prev: () => {},
      destroy: () => {},
    };
  }

  const { container, ...providerProps } = options;
  const host = container ?? document.createElement('div');
  const createdHost = !container;

  if (createdHost) {
    host.setAttribute('data-robotz-root', 'true');
    document.body.appendChild(host);
  }

  let latestCtx: RoboContextValue | null = null;
  let pendingStartIndex: number | null = null;
  const root: Root = createRoot(host);

  const handleReady = (ctx: RoboContextValue) => {
    latestCtx = ctx;
    if (pendingStartIndex !== null) {
      const idx = pendingStartIndex;
      pendingStartIndex = null;
      ctx.startTour(idx);
    }
  };

  root.render(
    React.createElement(RoboTourProvider, {
      ...providerProps,
      children: React.createElement(ControllerBridge, { onReady: handleReady }),
    }),
  );

  return {
    start: (startIndex = 0) => {
      if (latestCtx) {
        latestCtx.startTour(startIndex);
      } else {
        pendingStartIndex = startIndex;
      }
    },
    stop: () => latestCtx?.stopTour(),
    next: () => latestCtx?.nextStep(),
    prev: () => latestCtx?.prevStep(),
    destroy: () => {
      root.unmount();
      if (createdHost && host.parentNode) {
        host.parentNode.removeChild(host);
      }
    },
  };
}
