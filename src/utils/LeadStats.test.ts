import { describe, expect, it } from 'vitest';
import { callOutcome, callSeconds, promptReplyShare } from './LeadStats';

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000);
const call = {
  startedAt: '2026-12-17T10:00:00.000Z',
  endedAt: '2026-12-17T10:03:10.000Z',
  phone: null,
  email: null,
};

describe('Lead stats', () => {
  it('measures a call', () => {
    expect(callSeconds(call)).toBe(190);
    expect(callSeconds({ startedAt: null, endedAt: call.endedAt })).toBe(0);
  });

  it('tells what came out of a call', () => {
    expect(callOutcome({ ...call, phone: '514 555 0199' })).toBe('captured');
    expect(callOutcome(call)).toBe('missing');
    expect(callOutcome({ ...call, startedAt: null })).toBe('failed');
  });

  it('counts the replies sent within a day', () => {
    const share = promptReplyShare([
      { status: 'contacted', createdAt: hoursAgo(50), contactedAt: hoursAgo(40) },
      { status: 'contacted', createdAt: hoursAgo(50), contactedAt: hoursAgo(2) },
      { status: 'new', createdAt: hoursAgo(50), contactedAt: null },
      { status: 'closed', createdAt: hoursAgo(50), contactedAt: hoursAgo(49) },
      { status: 'closed', createdAt: hoursAgo(50), contactedAt: null },
      { status: 'new', createdAt: hoursAgo(2), contactedAt: null },
    ]);

    expect(share).toBe(0.5);
  });

  it('returns nothing without enquiries to count', () => {
    expect(promptReplyShare([])).toBeUndefined();
  });
});
