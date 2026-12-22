import { describe, expect, it } from 'vitest';
import { buildLeadEmail } from './LeadEmail';

describe('Lead email', () => {
  it('lists the details that have a value', () => {
    const rows = [
      { label: 'Name', value: 'Asha Rao' },
      { label: 'Phone', value: null },
      { label: 'Interest', value: 'Investing' },
    ];

    expect(
      buildLeadEmail({ subject: 'New lead', rows, replyTo: 'asha@example.com' }),
    ).toStrictEqual({
      subject: 'New lead',
      text: 'Name: Asha Rao\nInterest: Investing',
      reply_to: 'asha@example.com',
    });
  });

  it('keeps the subject on one line', () => {
    const email = buildLeadEmail({ subject: 'New lead: Asha\r\nRao', rows: [], replyTo: null });

    expect(email.subject).toBe('New lead: Asha Rao');
  });

  it.each([
    ['missing', null],
    ['malformed', 'asha at example dot com'],
  ])('omits a %s reply address', (_, replyTo) => {
    expect(buildLeadEmail({ subject: 'New lead', rows: [], replyTo })).not.toHaveProperty(
      'reply_to',
    );
  });
});
