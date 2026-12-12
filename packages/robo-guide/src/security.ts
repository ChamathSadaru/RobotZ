const ALLOWED_ACTION_EVENTS = new Set([
  'click',
  'dblclick',
  'change',
  'input',
  'submit',
  'focus',
  'blur',
  'keydown',
]);

const SAFE_HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const SAFE_FUNC_COLOR_RE = /^(?:rgb|rgba|hsl|hsla)\(\s*[\d.\s,%/-]+\)$/;
const SAFE_NAMED_COLOR_RE = /^[a-zA-Z]{3,20}$/;

/**
 * Validates an audio URL so only safe protocols (https:, http:, relative /path,
 * or data:audio/*) are ever passed to HTMLAudioElement.
 */
export function sanitizeAudioUrl(url?: string): string | undefined {
  if (!url || typeof url !== 'string') return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;

  // Allow safe single-slash relative paths (reject protocol-relative "//evil.com")
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }

  if (trimmed.toLowerCase().startsWith('data:audio/')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }

  return undefined;
}

/**
 * Safely queries a DOM element without throwing on malformed CSS selectors or SSR.
 */
export function safeQuerySelector(selector: string): Element | null {
  if (typeof document === 'undefined' || typeof selector !== 'string') {
    return null;
  }
  const trimmed = selector.trim();
  if (!trimmed) return null;

  try {
    return document.querySelector(trimmed);
  } catch {
    return null;
  }
}

/**
 * Restricts waitForAction DOM event names to a safe allowlist.
 */
export function sanitizeActionEvent(eventName?: string): string {
  if (!eventName || typeof eventName !== 'string') return 'click';
  const normalized = eventName.trim().toLowerCase();
  return ALLOWED_ACTION_EVENTS.has(normalized) ? normalized : 'click';
}

/**
 * Validates themeColor to prevent CSS/style injection when interpolated into inline styles.
 */
export function sanitizeThemeColor(color?: string, fallback = '#06b6d4'): string {
  if (!color || typeof color !== 'string') return fallback;
  const trimmed = color.trim();
  if (
    SAFE_HEX_COLOR_RE.test(trimmed) ||
    SAFE_FUNC_COLOR_RE.test(trimmed) ||
    SAFE_NAMED_COLOR_RE.test(trimmed)
  ) {
    return trimmed;
  }
  return fallback;
}
