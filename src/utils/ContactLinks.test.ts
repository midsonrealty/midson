import { describe, expect, it } from 'vitest';
import { emailHref, phoneHref } from './ContactLinks';

describe('Contact links', () => {
  describe('phone', () => {
    it('links a valid number', () => {
      expect(phoneHref('+15145550199')).toBe('tel:+15145550199');
    });

    it('links a number with spaces, dashes and brackets', () => {
      expect(phoneHref('+1 (514) 555-0199')).toBe('tel:+15145550199');
      expect(phoneHref('514.555.0199')).toBe('tel:5145550199');
    });

    it('rejects words and injected parameters', () => {
      expect(phoneHref('call me after five')).toBeUndefined();
      expect(phoneHref('5145550199?x=1')).toBeUndefined();
      expect(phoneHref('123')).toBeUndefined();
    });
  });

  describe('email', () => {
    it('links a valid address', () => {
      expect(emailHref('jane@example.com')).toBe('mailto:jane@example.com');
    });

    it('rejects an address with extra parameters', () => {
      expect(emailHref('a@b.com?bcc=x')).toBeUndefined();
      expect(emailHref('a@b.com&cc=x')).toBeUndefined();
    });

    it('rejects words and spaced text', () => {
      expect(emailHref('no email given')).toBeUndefined();
      expect(emailHref('jane at example dot com')).toBeUndefined();
      expect(emailHref('jane @example.com')).toBeUndefined();
    });
  });
});
