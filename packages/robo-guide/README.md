# `robotz`

> **by chamathZ** — AI-Ready, Security-Hardened, Universal Gamified Onboarding Walkthroughs

A gamified, interactive user-onboarding walkthrough library for **React 18/19, Next.js, and any Web App** (`robotz/vanilla`). Built with **Framer Motion**, **Driver.js**, and an **unbroken Sinhala/Unicode grapheme-safe typewriter** (`Intl.Segmenter`) paired with an animated SVG Robot Mascot and optional voice narration.

---

## 🤖 Copy & Paste Master Prompt for AI Tools

> **chamathZ** | Install `robotz`, then paste this prompt into **Antigravity, Cursor, Claude Code, or Copilot** — your AI tool will inspect your app and wire the entire walkthrough automatically:

```text
Integrate `robotz` into this project (read `node_modules/robotz/llms.txt` first):
1. Detect my framework (Next.js App Router/Pages, Vite/React, Vue, Svelte, or HTML):
   - React/Next.js: use `RoboTourProvider` & `useRoboTour` from `robotz` (add `'use client'` in Next.js App Router).
   - Non-React: use `mountRoboGuide` from `robotz/vanilla`.
   - Always import `robotz/styles.css` once in the client entry.
2. Inspect my key user flows and add stable `data-robo-id="..."` selectors to important buttons/cards without breaking existing logic.
3. Build `RoboStep[]` with friendly messages (supports unbroken Sinhala/Unicode & English), using `waitForAction: true` on interactive buttons and `isTourActive` mock data for empty states without mutating real database state.
4. Enable `storageKey` + `autoStart` for first-time users and keep the floating replay button enabled.
5. Verify TypeScript/build passes cleanly.
```

You can also print this prompt anytime in your terminal:
```bash
npx robotz prompt
# or generate ROBOTZ_AI_GUIDE.md in your repo:
npx robotz init
```

---

## Features

- **Driver.js Spotlight Engine**: Smooth `scrollIntoView`, dark backdrop cutout, and hidden default popover so the custom Robot UI floats cleanly above (`z-index: 100001`).
- **Animated SVG Robot Mascot**: Lightweight built-in SVG robot with `idle` (floating + blinking), `speaking` (audio wave mouth), and `moving` (spring physics) states, plus `customAvatar` support.
- **Unbroken Sinhala/Unicode Typewriter**: Uses `Intl.Segmenter('si', { granularity: 'grapheme' })` so Sinhala ligatures and vowel signs (`ක්‍ර`, `ස්ථා`, `කො`) never break mid-animation.
- **Optional Per-Step Voice**: Provide `audioUrl` on any step, with global `🔊 / 🔇` mute persistence in `localStorage`, replay button, and graceful autoplay error handling.
- **Action-Driven Steps (`waitForAction`)**: Pause on a step until the user actually clicks/interacts with the spotlighted element.
- **Universal Web Support (`robotz/vanilla`)**: Works in Vue, Svelte, Angular, Astro, WordPress, or plain HTML via `mountRoboGuide(...)`.
- **Security Hardened**: Zero `dangerouslySetInnerHTML`, zero telemetry/external requests, strict `audioUrl` protocol validation (`https:`, `http:`, `/path`, `data:audio/*`), `themeColor` sanitization, safe `querySelector` guards, and `actionEvent` allowlist.

## Installation

```bash
npm install robotz driver.js framer-motion
```

> Import the stylesheet once in your app entry:
> ```ts
> import 'robotz/styles.css';
> ```

## Usage (React / Vite)

```tsx
import { RoboTourProvider, useRoboTour, type RoboStep } from 'robotz';
import 'robotz/styles.css';

const steps: RoboStep[] = [
  {
    target: '#welcome-card',
    title: 'ආයුබෝවන්!',
    text: 'ඔබේ නව ඉගෙනුම් පද්ධතියට සාදරයෙන් පිළිගනිමු!',
  },
  {
    target: '#join-btn',
    title: 'පන්තියට එක්වන්න',
    text: 'පන්තියට සම්බන්ධ වීමට මෙම බොත්තම click කරන්න.',
    waitForAction: true,
  },
];

export function App() {
  return (
    <RoboTourProvider
      steps={steps}
      themeColor="#06b6d4"
      storageKey="lms_onboarding_done"
      autoStart
    >
      <Dashboard />
    </RoboTourProvider>
  );
}
```

## Usage (Next.js App Router)

`robotz` includes the `"use client"` directive in its bundle, and you can also wrap your client provider:

```tsx
'use client';

import { RoboTourProvider } from 'robotz';
import 'robotz/styles.css';

export function OnboardingWrapper({ children }: { children: React.ReactNode }) {
  return (
    <RoboTourProvider steps={steps} themeColor="#06b6d4">
      {children}
    </RoboTourProvider>
  );
}
```

## Usage (Vue / Svelte / Plain HTML — `robotz/vanilla`)

```ts
import { mountRoboGuide } from 'robotz/vanilla';
import 'robotz/styles.css';

const tour = mountRoboGuide({
  steps: [
    {
      target: '#signup-btn',
      title: 'Start Here',
      text: 'Click this button to create your account.',
      waitForAction: true,
    },
  ],
  themeColor: '#06b6d4',
  autoStart: true,
  storageKey: 'site_tour_v1',
});

// Optional programmatic controls:
// tour.start(0); tour.next(); tour.prev(); tour.stop(); tour.destroy();
```

## API Reference

### `RoboTourProvider` Props

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `steps` | `RoboStep[]` | **Required** | Ordered list of tour steps |
| `themeColor` | `string` | `'#06b6d4'` | Accent color for robot glow, pills, and buttons |
| `overlayOpacity` | `number` | `0.65` | Driver.js backdrop darkness (`0` to `1`) |
| `storageKey` | `string` | `undefined` | `localStorage` key to remember first-time completion |
| `autoStart` | `boolean` | `false` | Auto-start on mount if `storageKey` is not set |
| `showFloatingTrigger` | `boolean` | `true` | Show the floating replay button when inactive |
| `triggerLabel` | `string` | `'උදව් ඕනද?'` | Text for the floating replay button |
| `customAvatar` | `ReactNode` | `undefined` | Custom mascot component replacing `RoboAvatar` |
| `onComplete` | `() => void` | `undefined` | Callback when the final step finishes |
| `onSkip` | `() => void` | `undefined` | Callback when the tour is closed early |
| `onStepChange` | `(index: number) => void` | `undefined` | Callback when active step changes |

### `RoboStep` Object

| Field | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `target` | `string` | **Required** | CSS selector for the target DOM element |
| `title` | `string` | `undefined` | Short heading above the message |
| `text` | `string` | **Required** | Typewriter message text |
| `audioUrl` | `string` | `undefined` | Optional voice narration audio URL |
| `placement` | `'auto' \| 'top' \| 'bottom' \| 'left' \| 'right'` | `'auto'` | Preferred bubble position |
| `waitForAction` | `boolean` | `false` | Hide Next button and advance on target interaction |
| `actionEvent` | `string` | `'click'` | Safe DOM event name when `waitForAction` is true |
| `typingSpeed` | `number` | `28` | Milliseconds per grapheme cluster |

### `useRoboTour()` Hook

Returns `{ isTourActive, isMuted, toggleMute, startTour, stopTour, nextStep, prevStep, currentStepIndex, totalSteps }`.

## Publishing to npm

```bash
npm --workspace=robotz run build
npm --workspace=robotz publish --provenance --access public
```
