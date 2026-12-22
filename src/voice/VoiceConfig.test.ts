import { describe, expect, it } from 'vitest';
import { resolveVoiceConfig } from './VoiceConfig';

const ids = { en: 'asst_en', hi: 'asst_hi' };

describe('Voice config', () => {
  it('picks the assistant for the page language', () => {
    expect(resolveVoiceConfig({ locale: 'hi', publicKey: 'pk', assistantIds: ids })).toStrictEqual({
      publicKey: 'pk',
      assistantId: 'asst_hi',
    });
    expect(resolveVoiceConfig({ locale: 'en', publicKey: 'pk', assistantIds: ids })).toStrictEqual({
      publicKey: 'pk',
      assistantId: 'asst_en',
    });
  });

  it('returns nothing when the key or that language’s assistant is missing', () => {
    expect(resolveVoiceConfig({ locale: 'en', assistantIds: ids })).toBeUndefined();
    expect(
      resolveVoiceConfig({ locale: 'hi', publicKey: 'pk', assistantIds: { en: 'asst_en' } }),
    ).toBeUndefined();
    expect(
      resolveVoiceConfig({ locale: 'de', publicKey: 'pk', assistantIds: ids }),
    ).toBeUndefined();
  });
});
