import { execFileSync } from 'node:child_process';
import { expect, test } from '@playwright/test';

const url = '/api/vapi/webhook';
const headers = { 'x-vapi-secret': 'test-webhook-secret-0123' };

const buildReport = () => ({
  message: {
    type: 'end-of-call-report',
    endedReason: 'customer-ended-call',
    call: { id: crypto.randomUUID() },
    artifact: {
      structuredOutputs: { so_1: { name: 'lead_details', result: { name: 'Test Caller' } } },
    },
  },
});

/**
 * Reads the leads saved for a call from the local D1 database the dev server writes to.
 *
 * @param callId - A call id the test generated with `crypto.randomUUID()`, safe to inline.
 * @returns The names of the saved leads for that call.
 */
const readSavedLeads = (callId: string) => {
  const output = execFileSync(
    './node_modules/.bin/wrangler',
    [
      'd1',
      'execute',
      'DB',
      '--local',
      '--json',
      '--command',
      `select name from lead where call_id = '${callId}'`,
    ],
    { encoding: 'utf-8' },
  );
  const statements: { results: { name: string | null }[] }[] = JSON.parse(output);

  return statements[0]?.results;
};

test.describe('Vapi webhook', () => {
  test('rejects a request without the secret', async ({ request }) => {
    const response = await request.post(url, { data: buildReport() });

    expect(response.status()).toBe(401);
    expect(await response.json()).toEqual({ error: 'Unauthorized' });
  });

  test('rejects a body that is not a report', async ({ request }) => {
    const response = await request.post(url, { headers, data: { hello: 'world' } });

    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ error: 'Invalid report' });
  });

  test('rejects a body that is not JSON', async ({ request }) => {
    const response = await request.post(url, { headers, data: 'not json' });

    expect(response.status()).toBe(400);
  });

  test('acknowledges other message types', async ({ request }) => {
    const response = await request.post(url, {
      headers,
      data: { message: { type: 'status-update' } },
    });

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ received: true });
  });

  test('saves a report', async ({ request }) => {
    const data = buildReport();

    const response = await request.post(url, { headers, data });

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ received: true });
    expect(readSavedLeads(data.message.call.id)).toEqual([{ name: 'Test Caller' }]);
  });

  test('accepts a repeated report', async ({ request }) => {
    const data = buildReport();

    const first = await request.post(url, { headers, data });
    const second = await request.post(url, { headers, data });

    expect(first.status()).toBe(200);
    expect(second.status()).toBe(200);
    expect(readSavedLeads(data.message.call.id)).toHaveLength(1);
  });
});
