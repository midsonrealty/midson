import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import type { VoiceClient } from '@/hooks/useVoiceCall';
import messages from '@/locales/en.json';
import { VoiceAssistant } from './VoiceAssistant';
import { VoiceCallButton } from './VoiceCallButton';

const createFake = () => {
  const listeners = new Map<string, (payload?: unknown) => void>();
  const fake = {
    createCalls: 0,
    stopCalls: 0,
    micBlocked: false,
    emit: (event: string, payload?: unknown) => {
      listeners.get(event)?.(payload);
    },
    client: {
      on: (event, listener) => {
        listeners.set(event, listener);
      },
      start: async () => {
        if (fake.micBlocked) {
          // The SDK's order on a refused microphone: call-start-failed, error, then null.
          fake.emit('call-start-failed', { stage: 'microphone-preflight', error: 'x' });
          fake.emit('error', { type: 'microphone-preflight-NotAllowedError' });
          return await Promise.resolve(null);
        }
        return await Promise.resolve({});
      },
      stop: () => {
        fake.stopCalls += 1;
      },
    } satisfies VoiceClient,
  };

  return fake;
};

const setup = async () => {
  const fake = createFake();
  await render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <VoiceAssistant
        publicKey="test-public-key"
        assistantId="test-assistant"
        createClient={async () => {
          fake.createCalls += 1;
          return await Promise.resolve(fake.client);
        }}
      >
        <VoiceCallButton variant="button" />
      </VoiceAssistant>
    </NextIntlClientProvider>,
  );

  return fake;
};

const startCall = async () => {
  await page.getByRole('button', { name: 'Talk to us' }).click();
  await page.getByRole('button', { name: 'Start call' }).click();
};

describe('Voice assistant', () => {
  it('shows no panel at first', async () => {
    await setup();

    await expect.element(page.getByRole('button', { name: 'Talk to us' })).toBeVisible();
    await expect.element(page.getByText(/talking to an AI assistant/u)).not.toBeInTheDocument();
  });

  it('shows the consent note before any call starts', async () => {
    const fake = await setup();

    await page.getByRole('button', { name: 'Talk to us' }).click();

    await expect.element(page.getByText(/talking to an AI assistant/u)).toBeVisible();
    await expect.element(page.getByRole('button', { name: 'Start call' })).toBeVisible();
    await expect.element(page.getByRole('button', { name: 'Cancel' })).toBeVisible();
    expect(fake.createCalls).toBe(0);
  });

  it('closes the panel on cancel', async () => {
    await setup();
    await page.getByRole('button', { name: 'Talk to us' }).click();

    await page.getByRole('button', { name: 'Cancel' }).click();

    await expect.element(page.getByText(/talking to an AI assistant/u)).not.toBeInTheDocument();
    await expect.element(page.getByRole('button', { name: 'Talk to us' })).toBeVisible();
  });

  it('shows the call state and an end control', async () => {
    const fake = await setup();

    await startCall();

    await expect.element(page.getByText('Connecting…')).toBeVisible();

    fake.emit('call-start');

    await expect.element(page.getByText('Listening')).toBeVisible();
    await expect.element(page.getByRole('button', { name: 'End call' })).toBeVisible();
    await expect.element(page.getByRole('button', { name: 'Cancel' })).not.toBeInTheDocument();
  });

  it('thanks the visitor when the call ends', async () => {
    const fake = await setup();
    await startCall();
    fake.emit('call-start');

    fake.emit('call-end');

    await expect.element(page.getByText(/Thanks for talking with us/u)).toBeVisible();
    await expect.element(page.getByRole('button', { name: 'Close' })).toBeVisible();
  });

  it('explains a blocked microphone', async () => {
    const fake = await setup();
    fake.micBlocked = true;

    await startCall();

    await expect.element(page.getByText('Microphone access is blocked')).toBeVisible();
    await expect.element(page.getByRole('button', { name: 'Close' })).toBeVisible();
  });

  it('moves focus into the panel when it opens', async () => {
    await setup();

    await page.getByRole('button', { name: 'Talk to us' }).click();

    await expect.element(page.getByRole('button', { name: 'Start call' })).toHaveFocus();
  });

  it('returns focus to the launcher when the panel closes', async () => {
    await setup();
    await page.getByRole('button', { name: 'Talk to us' }).click();

    await page.getByRole('button', { name: 'Cancel' }).click();

    await expect.element(page.getByRole('button', { name: 'Talk to us' })).toHaveFocus();
  });

  it('closes the panel on escape before a call starts', async () => {
    const fake = await setup();
    await page.getByRole('button', { name: 'Talk to us' }).click();

    await userEvent.keyboard('{Escape}');

    await expect.element(page.getByRole('button', { name: 'Talk to us' })).toHaveFocus();
    expect(fake.createCalls).toBe(0);
  });

  it('keeps the panel open on escape during a call', async () => {
    const fake = await setup();
    await startCall();
    fake.emit('call-start');
    await expect.element(page.getByRole('button', { name: 'End call' })).toHaveFocus();

    await userEvent.keyboard('{Escape}');

    await expect.element(page.getByRole('button', { name: 'End call' })).toBeVisible();
    expect(fake.stopCalls).toBe(0);
  });

  it('describes the panel with the consent note', async () => {
    await setup();

    await page.getByRole('button', { name: 'Talk to us' }).click();

    await expect
      .element(page.getByRole('dialog'))
      .toHaveAccessibleDescription(messages.VoiceAssistant.consent_note);
  });
});
