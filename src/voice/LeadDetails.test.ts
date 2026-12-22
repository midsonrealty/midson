import { describe, expect, it } from 'vitest';
import { cleanText, parseLeadDetails } from './LeadDetails';

const empty = {
  name: null,
  phone: null,
  email: null,
  interest: null,
  area: null,
  budget: null,
  timeline: null,
  summary: null,
};

describe('Lead details', () => {
  it('returns empty details when the result is not an object', () => {
    expect(parseLeadDetails(null)).toStrictEqual(empty);
    expect(parseLeadDetails('Jane')).toStrictEqual(empty);
  });

  it('trims text and turns blank text into null', () => {
    expect(parseLeadDetails({ name: '  Jane Roy ', area: '   ' })).toStrictEqual({
      ...empty,
      name: 'Jane Roy',
    });
  });

  it('drops values that are not text', () => {
    expect(parseLeadDetails({ phone: 5_145_550_199, email: ['a@b.co'] })).toStrictEqual(empty);
  });

  it('lowercases a known interest and drops an unknown one', () => {
    expect(parseLeadDetails({ interest: 'Invest' }).interest).toBe('invest');
    expect(parseLeadDetails({ interest: 'rent' }).interest).toBeNull();
  });

  it('caps text at 200 characters and the summary at 1000', () => {
    const details = parseLeadDetails({ name: 'a'.repeat(300), summary: 'b'.repeat(1500) });

    expect(details.name).toHaveLength(200);
    expect(details.summary).toHaveLength(1000);
  });

  it('leaves no trailing space where the cap cuts the text', () => {
    const details = parseLeadDetails({ name: `${'a'.repeat(199)} b` });

    expect(details.name).toBe('a'.repeat(199));
  });
});

describe('Clean text', () => {
  it('trims, caps and turns blank or non-text into null', () => {
    expect(cleanText('  hi  ')).toBe('hi');
    expect(cleanText('abc def', 4)).toBe('abc');
    expect(cleanText('   ')).toBeNull();
    expect(cleanText(42)).toBeNull();
  });
});
