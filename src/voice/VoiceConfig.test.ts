import { describe, expect, it } from 'vitest';
import { resolveVoiceConfig } from './VoiceConfig';

const ids = { en: 'asst_en', fr: 'asst_fr' };

describe('Voice config', () => {
  it('picks the assistant for the page language', () => {
    expect(resolveVoiceConfig({ locale: 'fr', publicKey: 'pk', assistantIds: ids })).toStrictEqual({
      publicKey: 'pk',
      assistantId: 'asst_fr',
    });
    expect(resolveVoiceConfig({ locale: 'en', publicKey: 'pk', assistantIds: ids })).toStrictEqual({
      publicKey: 'pk',
      assistantId: 'asst_en',
    });
  });

  it('returns nothing when the key or that language’s assistant is missing', () => {
    expect(resolveVoiceConfig({ locale: 'en', assistantIds: ids })).toBeUndefined();
    expect(
      resolveVoiceConfig({ locale: 'fr', publicKey: 'pk', assistantIds: { en: 'asst_en' } }),
    ).toBeUndefined();
    expect(
      resolveVoiceConfig({ locale: 'de', publicKey: 'pk', assistantIds: ids }),
    ).toBeUndefined();
  });
});
