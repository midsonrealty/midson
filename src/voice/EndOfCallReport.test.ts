import { describe, expect, it } from 'vitest';
import { readReport } from './EndOfCallReport';

const report = {
  message: {
    type: 'end-of-call-report',
    endedReason: 'customer-ended-call',
    startedAt: '2026-12-17T10:00:00.000Z',
    endedAt: '2026-12-17T10:03:10.000Z',
    call: { id: 'call_123', assistantId: 'asst_en' },
    assistant: { name: 'Midson Realty en', metadata: { locale: 'hi' } },
    artifact: {
      structuredOutputs: {
        so_1: { name: 'something_else', result: { name: 'Wrong' } },
        so_2: {
          name: 'lead_details',
          result: { name: 'Jane Roy', phone: '514 555 0199', interest: 'buy' },
        },
      },
    },
  },
};

describe('End-of-call report', () => {
  it('maps a report to a lead', () => {
    expect(readReport(report)).toStrictEqual({
      kind: 'lead',
      lead: {
        callId: 'call_123',
        locale: 'hi',
        endedReason: 'customer-ended-call',
        startedAt: '2026-12-17T10:00:00.000Z',
        endedAt: '2026-12-17T10:03:10.000Z',
        transcript: null,
        recordingUrl: null,
        name: 'Jane Roy',
        phone: '514 555 0199',
        email: null,
        interest: 'buy',
        area: null,
        budget: null,
        timeline: null,
        summary: null,
      },
    });
  });

  it('keeps the lead when the output is missing', () => {
    const bare = { message: { type: 'end-of-call-report', call: { id: 'call_9' } } };

    expect(readReport(bare)).toMatchObject({
      kind: 'lead',
      lead: { callId: 'call_9', name: null, locale: null, endedReason: null },
    });
  });

  it('keeps the lead when the output result is null', () => {
    const failed = {
      message: {
        ...report.message,
        artifact: { structuredOutputs: { so_2: { name: 'lead_details', result: null } } },
      },
    };

    expect(readReport(failed)).toMatchObject({
      kind: 'lead',
      lead: { callId: 'call_123', name: null },
    });
  });

  it('keeps the lead when optional parts are null', () => {
    const nulls = {
      message: {
        type: 'end-of-call-report',
        call: { id: 'call_123' },
        artifact: null,
        assistant: null,
        endedReason: null,
        startedAt: null,
        endedAt: null,
      },
    };
    const nested = {
      message: {
        type: 'end-of-call-report',
        call: { id: 'call_123' },
        assistant: { metadata: null },
        artifact: { structuredOutputs: null },
      },
    };

    expect(readReport(nulls)).toMatchObject({
      kind: 'lead',
      lead: { callId: 'call_123', name: null, locale: null, endedReason: null },
    });
    expect(readReport(nested)).toMatchObject({ kind: 'lead', lead: { callId: 'call_123' } });
  });

  it('keeps the lead when optional parts are malformed', () => {
    const malformed = {
      message: {
        type: 'end-of-call-report',
        call: { id: 'call_123' },
        assistant: 'Midson Realty en',
        artifact: 42,
      },
    };
    const arrayOutputs = {
      message: {
        type: 'end-of-call-report',
        call: { id: 'call_123' },
        assistant: { metadata: 'hi' },
        artifact: {
          structuredOutputs: [{ name: 'lead_details', result: { name: 'Jane Roy' } }],
        },
      },
    };

    expect(readReport(malformed)).toMatchObject({
      kind: 'lead',
      lead: { callId: 'call_123', locale: null, name: null },
    });
    expect(readReport(arrayOutputs)).toMatchObject({
      kind: 'lead',
      lead: { callId: 'call_123', locale: null, name: null },
    });
  });

  it('caps a long ended reason', () => {
    const long = { message: { ...report.message, endedReason: `  ${'x'.repeat(300)}` } };

    expect(readReport(long)).toMatchObject({ lead: { endedReason: 'x'.repeat(200) } });
  });

  it('skips output entries that are not objects', () => {
    const junk = {
      message: {
        ...report.message,
        artifact: {
          structuredOutputs: {
            so_0: null,
            so_1: 'junk',
            so_2: { name: 'lead_details', result: { name: 'Jane Roy' } },
          },
        },
      },
    };

    expect(readReport(junk)).toMatchObject({ kind: 'lead', lead: { name: 'Jane Roy' } });
  });

  it('drops a locale the site does not have', () => {
    const other = { message: { ...report.message, assistant: { metadata: { locale: 'de' } } } };

    expect(readReport(other)).toMatchObject({ lead: { locale: null } });
  });

  it('ignores other message types', () => {
    expect(readReport({ message: { type: 'status-update', status: 'ended' } })).toStrictEqual({
      kind: 'ignored',
    });
  });

  it('rejects a body without a message type or a report without a call id', () => {
    expect(readReport({})).toStrictEqual({ kind: 'invalid' });
    expect(readReport('nope')).toStrictEqual({ kind: 'invalid' });
    expect(readReport({ message: { type: 'end-of-call-report', call: {} } })).toStrictEqual({
      kind: 'invalid',
    });
  });
});
