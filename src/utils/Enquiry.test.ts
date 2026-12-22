import { describe, expect, it } from 'vitest';
import { parseEnquiry } from './Enquiry';

const buildForm = (changes: Record<string, string> = {}) => {
  const formData = new FormData();
  const fields = {
    locale: 'en',
    name: ' Asha Rao ',
    email: 'asha@example.com',
    phone: '',
    interest: 'owner',
    message: 'I own an office in Gurugram.',
    consent: 'on',
    ...changes,
  };

  for (const [name, value] of Object.entries(fields)) {
    formData.set(name, value);
  }

  return formData;
};

describe('Enquiry', () => {
  describe('Complete form', () => {
    it('maps the fields to a lead', () => {
      expect(parseEnquiry(buildForm())).toStrictEqual({
        locale: 'en',
        name: 'Asha Rao',
        email: 'asha@example.com',
        phone: null,
        interest: 'owner',
        summary: 'I own an office in Gurugram.',
      });
    });
  });

  describe('Incomplete form', () => {
    it.each([
      ['a blank name', { name: '  ' }],
      ['a malformed email', { email: 'asha' }],
      ['an unknown interest', { interest: 'rent' }],
      ['a short message', { message: 'Hello' }],
      ['no consent', { consent: '' }],
    ])('rejects %s', (_, changes) => {
      expect(parseEnquiry(buildForm(changes))).toBeUndefined();
    });
  });
});
