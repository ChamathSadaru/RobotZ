#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const pkgRoot = path.resolve(__dirname, '..');

const ASCII_BANNER = `
       _                           _   _     _____
   ___| |__   __ _ _ __ ___   __ _| |_| |__ |__  /
  / __| '_ \\ / _\` | '_ \` _ \\ / _\` | __| '_ \\  / / 
 | (__| | | | (_| | | | | | | (_| | |_| | | |/ /_ 
  \\___|_| |_|\\__,_|_| |_| |_|\\__,_|\\__|_| |_/____|
          robotz — AI-Ready Onboarding Guide
`;

const MASTER_PROMPT = `${ASCII_BANNER}
====================================================================
  chamathZ  |  robotz — AI Coding Tool Master Prompt
====================================================================

Read \`node_modules/robotz/llms.txt\` (if present) and integrate the \`robotz\` onboarding walkthrough into this project:

1. Detect the framework (Next.js App Router/Pages, Vite/React, Vue, Svelte, Angular, Astro, or plain HTML).
   - For React/Next.js: use \`RoboTourProvider\` and \`useRoboTour\` from \`robotz\` (with \`'use client'\` in Next.js App Router).
   - For non-React apps: use \`mountRoboGuide\` from \`robotz/vanilla\`.
   - Always import \`robotz/styles.css\` once in the client entry.
2. Scan the main user journey (onboarding, key buttons, forms, checkout/upload flows) and add stable \`data-robo-id="..."\` attributes to target elements without altering existing business logic or styling.
3. Create a clean \`steps: RoboStep[]\` configuration:
   - Write clear, friendly onboarding messages in the app's language (supports unbroken Sinhala/Unicode via \`Intl.Segmenter\` or English).
   - Use \`waitForAction: true\` on interactive buttons so the user learns by clicking.
   - If the dashboard can be empty for new users, use \`isTourActive\` from \`useRoboTour()\` to inject temporary mock data during the tour without touching real database state.
4. Configure \`storageKey\` and \`autoStart\` for first-time users, keeping the floating help trigger (\`"උදව් ඕනද?"\` or localized label) enabled for manual replay.
5. Security check: never pass unsanitized HTML into steps, only use safe \`https:\` or \`/path\` \`audioUrl\` values if voice is added, and verify typecheck + build pass.`;

const args = process.argv.slice(2);
const command = args[0] ?? 'prompt';

if (command === 'prompt') {
  console.log(MASTER_PROMPT);
  process.exit(0);
}

if (command === 'init') {
  const force = args.includes('--force');
  const llmsPath = path.join(pkgRoot, 'llms.txt');
  const targetPath = path.resolve(process.cwd(), 'ROBOTZ_AI_GUIDE.md');

  if (fs.existsSync(targetPath) && !force) {
    console.log('ROBOTZ_AI_GUIDE.md already exists. Pass --force to overwrite.');
    process.exit(0);
  }

  const llmsContent = fs.existsSync(llmsPath)
    ? fs.readFileSync(llmsPath, 'utf8')
    : '';

  const output = `# ROBOTZ AI Integration Guide (chamathZ)\n\n${MASTER_PROMPT}\n\n---\n\n${llmsContent}`;
  fs.writeFileSync(targetPath, output, 'utf8');
  console.log('Created ROBOTZ_AI_GUIDE.md — point your AI coding tool to this file!');
  process.exit(0);
}

console.log('Usage: npx robotz <prompt|init> [--force]');
process.exit(0);
