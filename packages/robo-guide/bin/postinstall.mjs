#!/usr/bin/env node

const BANNER = `
       _                           _   _     _____
   ___| |__   __ _ _ __ ___   __ _| |_| |__ |__  /
  / __| '_ \\ / _\` | '_ \` _ \\ / _\` | __| '_ \\  / / 
 | (__| | | | (_| | | | | | | (_| | |_| | | |/ /_ 
  \\___|_| |_|\\__,_|_| |_| |_|\\__,_|\\__|_| |_/____|

  Thank you for installing robotz! (by chamathZ)
  Run \`npx robotz prompt\` to copy the AI Master Prompt,
  or  \`npx robotz init\`   to create ROBOTZ_AI_GUIDE.md.
`;

try {
  console.log(BANNER);
} catch {
  // Never fail package installation if stdout is unavailable
}
