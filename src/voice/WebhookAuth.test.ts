import { describe, expect, it } from 'vitest';
import { isWebhookAuthorized } from './WebhookAuth';

describe('Webhook auth', () => {
  it('accepts the configured secret', () => {
    expect(
      isWebhookAuthorized('test-webhook-secret-0123', 'test-webhook-secret-0123'),
    ).toBeTruthy();
  });

  it('accepts the secret with a bearer prefix', () => {
    expect(
      isWebhookAuthorized('Bearer test-webhook-secret-0123', 'test-webhook-secret-0123'),
    ).toBeTruthy();
    expect(
      isWebhookAuthorized('Bearer test-webhook-secret-0124', 'test-webhook-secret-0123'),
    ).toBeFalsy();
    expect(
      isWebhookAuthorized('bearer test-webhook-secret-0123', 'test-webhook-secret-0123'),
    ).toBeFalsy();
    expect(
      isWebhookAuthorized('Bearer Bearer test-webhook-secret-0123', 'test-webhook-secret-0123'),
    ).toBeFalsy();
  });

  it('rejects a wrong, shorter, longer or missing header', () => {
    for (const header of [
      'test-webhook-secret-0124',
      'test',
      'test-webhook-secret-01234',
      '',
      null,
    ]) {
      expect(isWebhookAuthorized(header, 'test-webhook-secret-0123')).toBeFalsy();
    }
  });

  it('rejects everything when no secret is configured', () => {
    const unset = new Map<string, string>().get('secret');

    expect(isWebhookAuthorized('', unset)).toBeFalsy();
    expect(isWebhookAuthorized('anything', unset)).toBeFalsy();
  });
});
