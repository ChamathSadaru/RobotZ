# `robotz`

> **by chamathZ** — Gamified, AI-Ready, Security-Hardened Onboarding Walkthroughs for React, Next.js, and Any Web App.

Instead of static tooltips, **RobotZ** animates a lightweight SVG Robot Mascot across the screen to spotlighted UI elements (`driver.js`), explains steps using an **unbroken Sinhala/Unicode grapheme-safe typewriter** (`Intl.Segmenter`), plays optional voice narration, and supports action-driven tutorials (`waitForAction`) plus empty-state mock data sandboxing.

---

## 🤖 AI-Tool-First Integration (`chamathZ` Master Prompt)

Install `robotz` in any project and paste this prompt into **Antigravity, Cursor, Claude Code, or GitHub Copilot** so your AI tool wires the walkthrough automatically:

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

Or run the built-in CLI after installing:

```bash
npx robotz prompt   # Prints the chamathZ AI Master Prompt
npx robotz init     # Creates ROBOTZ_AI_GUIDE.md in your project root
```

---

## ✨ Key Features

- **Driver.js Spotlight Engine**: Smooth `scrollIntoView`, dark backdrop cutout, and hidden default popover so the custom Robot UI floats cleanly above (`z-index: 100001`).
- **Animated SVG Robot Mascot (`RoboAvatar`)**: Built-in SVG + Framer Motion robot with `idle`, `speaking`, and `moving` states, blinking eyes, smart viewport positioning (mobile bottom-dock `< 640px`), and `customAvatar` support.
- **Unbroken Sinhala/Unicode Typewriter (`SinhalaTyper`)**: Uses `Intl.Segmenter('si', { granularity: 'grapheme' })` so Sinhala ligatures and vowel signs (`ක්‍ර`, `ස්ථා`, `කො`) never break mid-animation, with click-to-skip.
- **Optional Voice Narration**: Per-step `audioUrl` with global `🔊 / 🔇` mute persistence in `localStorage`, replay button, and graceful autoplay error handling.
- **Action-Driven Steps (`waitForAction`)**: Hides the Next button and advances automatically when the user interacts with the target element.
- **Universal Web Support (`robotz/vanilla`)**: Works in Vue, Svelte, Angular, Astro, WordPress, or plain HTML via `mountRoboGuide(...)`.
- **Security Hardened & SSR Safe**: Zero `dangerouslySetInnerHTML`, zero telemetry/external requests, strict `audioUrl` protocol validation (`https:`, `http:`, `/path`, `data:audio/*`), `themeColor` sanitization, safe `querySelector` guards, and `actionEvent` allowlist.

---

## 📦 Monorepo Structure

```text
RobotZ/
├── packages/
│   └── robo-guide/       # Publishable npm package (`robotz`)
│       ├── bin/          # CLI (`npx robotz prompt` / `init`)
│       ├── src/          # Library source, security guards, vanilla adapter & Vitest tests
│       ├── llms.txt      # AI-readable integration specification
│       └── README.md     # Package documentation
└── apps/
    └── demo/             # Interactive Sinhala/English LMS Student Dashboard playground
```

---

## 🚀 Quick Start (Consumer Apps)

```bash
npm install robotz driver.js framer-motion
```

### React / Next.js

```tsx
'use client';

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
    <RoboTourProvider steps={steps} storageKey="lms_tour_v1" autoStart>
      <Dashboard />
    </RoboTourProvider>
  );
}
```

### Non-React Apps (`robotz/vanilla`)

```ts
import { mountRoboGuide } from 'robotz/vanilla';
import 'robotz/styles.css';

const tour = mountRoboGuide({
  steps: [
    { target: '#hero-cta', title: 'Start Here', text: 'Click to begin!', waitForAction: true },
  ],
  autoStart: true,
  storageKey: 'site_tour_v1',
});
```

---

## 🛠️ Local Development & Testing

```bash
# 1. Install workspace dependencies
npm install

# 2. Build the `robotz` library (ESM + CJS + .d.ts + CSS)
npm run build:lib

# 3. Run Vitest unit & security tests
npm test

# 4. Typecheck library and demo app
npm run typecheck

# 5. Start the interactive LMS demo playground
npm run dev:demo
```

---

## 📤 Publishing to npm

```bash
npm --workspace=robotz run build
npm --workspace=robotz publish --provenance --access public
```

---

## 📄 License

MIT © [chamathZ](https://github.com/chamathZ)
