import { describe, expect, it } from 'vitest';

describe('Sinhala Unicode grapheme segmentation', () => {
  it('keeps Sinhala vowel signs and virama+ZWJ sequences attached without isolated combining marks', () => {
    const segmenter = new Intl.Segmenter('si', { granularity: 'grapheme' });
    const text = 'ක්‍රමවත් ස්ථානය කොටස්';
    const graphemes = Array.from(segmenter.segment(text), (s) => s.segment);

    // Combining vowel signs and virama+ZWJ remain attached to their base consonant
    expect(graphemes[0]).toBe('ක්\u200d');
    expect(graphemes).toContain('ථා');
    expect(graphemes).toContain('කො');
    // No isolated combining marks
    expect(graphemes).not.toContain('්');
    expect(graphemes).not.toContain('ා');
    expect(graphemes).not.toContain('ො');
    expect(graphemes.join('')).toBe(text);
  });
});
