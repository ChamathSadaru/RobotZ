import { describe, expect, it } from 'vitest';
import {
  safeQuerySelector,
  sanitizeActionEvent,
  sanitizeAudioUrl,
  sanitizeThemeColor,
} from '../security';

describe('sanitizeAudioUrl', () => {
  it('allows https, http, single-slash relative paths, and data:audio/*', () => {
    expect(sanitizeAudioUrl('https://cdn.example.com/voice.mp3')).toBe(
      'https://cdn.example.com/voice.mp3',
    );
    expect(sanitizeAudioUrl('http://localhost:3000/step1.wav')).toBe(
      'http://localhost:3000/step1.wav',
    );
    expect(sanitizeAudioUrl('/audio/welcome.mp3')).toBe('/audio/welcome.mp3');
    expect(sanitizeAudioUrl('data:audio/wav;base64,UklGRigAAABXQVZF')).toBe(
      'data:audio/wav;base64,UklGRigAAABXQVZF',
    );
  });

  it('rejects javascript:, protocol-relative //, data:text/html, and file: URLs', () => {
    expect(sanitizeAudioUrl('javascript:alert(1)')).toBeUndefined();
    expect(sanitizeAudioUrl('//evil.example.com/audio.mp3')).toBeUndefined();
    expect(sanitizeAudioUrl('data:text/html,<script>alert(1)</script>')).toBeUndefined();
    expect(sanitizeAudioUrl('file:///etc/passwd')).toBeUndefined();
    expect(sanitizeAudioUrl('')).toBeUndefined();
  });
});

describe('sanitizeActionEvent', () => {
  it('allows safe user-interaction events and falls back to click', () => {
    expect(sanitizeActionEvent('click')).toBe('click');
    expect(sanitizeActionEvent('CHANGE')).toBe('change');
    expect(sanitizeActionEvent('submit')).toBe('submit');
    expect(sanitizeActionEvent('onerror')).toBe('click');
    expect(sanitizeActionEvent('onload')).toBe('click');
    expect(sanitizeActionEvent(undefined)).toBe('click');
  });
});

describe('sanitizeThemeColor', () => {
  it('allows hex, rgb/hsl, and named colors while blocking CSS injection', () => {
    expect(sanitizeThemeColor('#06b6d4')).toBe('#06b6d4');
    expect(sanitizeThemeColor('rgb(6, 182, 212)')).toBe('rgb(6, 182, 212)');
    expect(sanitizeThemeColor('cyan')).toBe('cyan');
    expect(sanitizeThemeColor('red; background-image: url(https://evil.test)')).toBe('#06b6d4');
    expect(sanitizeThemeColor('expression(alert(1))')).toBe('#06b6d4');
  });
});

describe('safeQuerySelector (SSR / malformed selector safety)', () => {
  it('returns null safely when document is undefined (SSR)', () => {
    expect(safeQuerySelector('#non-existent')).toBeNull();
    expect(safeQuerySelector('[[invalid-selector')).toBeNull();
    expect(safeQuerySelector('')).toBeNull();
  });
});
