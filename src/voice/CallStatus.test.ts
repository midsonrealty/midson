import { describe, expect, it } from 'vitest';
import type { CallEvent, CallStatus } from './CallStatus';
import { isCallLive, nextCallStatus } from './CallStatus';

describe('Call status', () => {
  it.each<[CallStatus, CallEvent, CallStatus]>([
    ['idle', 'open', 'consent'],
    ['consent', 'close', 'idle'],
    ['ended', 'close', 'idle'],
    ['micBlocked', 'close', 'idle'],
    ['failed', 'close', 'idle'],
    ['consent', 'start', 'connecting'],
    ['connecting', 'connected', 'listening'],
    ['listening', 'speechStart', 'speaking'],
    ['speaking', 'speechEnd', 'listening'],
    ['connecting', 'ended', 'ended'],
    ['listening', 'ended', 'ended'],
    ['speaking', 'ended', 'ended'],
    ['connecting', 'micDenied', 'micBlocked'],
    ['listening', 'micDenied', 'micBlocked'],
    ['speaking', 'micDenied', 'micBlocked'],
    ['connecting', 'failed', 'failed'],
    ['listening', 'failed', 'failed'],
    ['speaking', 'failed', 'failed'],
  ])('moves %s to the next status on %s', (from, event, to) => {
    expect(nextCallStatus(from, event)).toBe(to);
  });

  it('stays connecting when start is pressed again', () => {
    expect(nextCallStatus('connecting', 'start')).toBe('connecting');
  });

  it('ignores close and open during a live call', () => {
    for (const status of ['connecting', 'listening', 'speaking'] as const) {
      expect(nextCallStatus(status, 'close')).toBe(status);
      expect(nextCallStatus(status, 'open')).toBe(status);
    }
  });

  it('ignores late call events after the call is over', () => {
    expect(nextCallStatus('ended', 'speechStart')).toBe('ended');
    expect(nextCallStatus('idle', 'ended')).toBe('idle');
  });

  it('reports only connecting, listening and speaking as live', () => {
    const statuses = [
      'idle',
      'consent',
      'connecting',
      'listening',
      'speaking',
      'ended',
      'micBlocked',
      'failed',
    ] as const;

    expect(statuses.filter(isCallLive)).toStrictEqual(['connecting', 'listening', 'speaking']);
  });
});
