import { describe, expect, it, vi } from 'vitest';
import { renderHook } from 'vitest-browser-react';
import type { VoiceClient } from './useVoiceCall';
import { useVoiceCall } from './useVoiceCall';

type StartScript = (emit: (event: string, payload?: unknown) => void) => Promise<unknown>;

const createFake = (startResult: unknown = {}) => {
  const listeners = new Map<string, (payload?: unknown) => void>();
  const emit = (event: string, payload?: unknown) => {
    listeners.get(event)?.(payload);
  };
  const fake = {
    startCalls: [] as string[],
    stopCalls: 0,
    createCalls: 0,
    createFails: false,
    startFails: false,
    startScript: undefined as StartScript | undefined,
    emit,
    client: {
      on: (event, listener) => {
        listeners.set(event, listener);
      },
      start: async (assistantId): Promise<unknown> => {
        fake.startCalls.push(assistantId);
        if (fake.startFails) {
          throw new Error('start failed');
        }
        if (fake.startScript) {
          return await fake.startScript(emit);
        }
        return await Promise.resolve(startResult);
      },
      stop: () => {
        fake.stopCalls += 1;
      },
    } satisfies VoiceClient,
  };

  return fake;
};

/**
 * Replays the SDK's failed start: call-start-failed, then error, then start resolving null.
 *
 * @param type - The error type the SDK reports.
 * @returns A start script for the fake client.
 */
const failedStart =
  (type: string): StartScript =>
  async (emit) => {
    emit('call-start-failed', { stage: 'microphone-preflight', error: 'x' });
    emit('error', { type });
    return await Promise.resolve(null);
  };

/**
 * Holds the fake's start open until the test resolves it, like the SDK awaiting the call request.
 *
 * @param fake - The fake client.
 * @returns A function that resolves the pending start.
 */
const deferStart = (fake: ReturnType<typeof createFake>) => {
  const pending = Promise.withResolvers<unknown>();
  let isPending = false;
  fake.startScript = async () => {
    isPending = true;
    return await pending.promise;
  };

  return {
    resolve: (value: unknown) => {
      pending.resolve(value);
    },
    isPending: () => isPending,
  };
};

const setup = async (startResult?: unknown) => {
  const fake = createFake(startResult);
  const hook = await renderHook(() =>
    useVoiceCall({
      publicKey: 'test-public-key',
      assistantId: 'test-assistant',
      createClient: async () => {
        fake.createCalls += 1;
        if (fake.createFails) {
          throw new Error('create failed');
        }
        return await Promise.resolve(fake.client);
      },
    }),
  );

  return { fake, hook };
};

const startCall = async (hook: Awaited<ReturnType<typeof setup>>['hook']) => {
  await hook.act(() => {
    hook.result.current.open();
  });
  await hook.act(async () => {
    await hook.result.current.start();
  });
};

describe('Voice call hook', () => {
  it('reaches listening after the call starts', async () => {
    const { fake, hook } = await setup();

    await startCall(hook);

    expect(hook.result.current.status).toBe('connecting');
    expect(fake.stopCalls).toBe(0);

    await hook.act(() => {
      fake.emit('call-start');
    });

    expect(hook.result.current.status).toBe('listening');
    expect(fake.startCalls).toStrictEqual(['test-assistant']);
  });

  it('follows the assistant speaking', async () => {
    const { fake, hook } = await setup();
    await startCall(hook);
    await hook.act(() => {
      fake.emit('call-start');
    });

    await hook.act(() => {
      fake.emit('speech-start');
    });

    expect(hook.result.current.status).toBe('speaking');

    await hook.act(() => {
      fake.emit('speech-end');
    });

    expect(hook.result.current.status).toBe('listening');
  });

  it('ends when the call ends', async () => {
    const { fake, hook } = await setup();
    await startCall(hook);
    await hook.act(() => {
      fake.emit('call-start');
    });

    await hook.act(() => {
      fake.emit('call-end');
    });

    expect(hook.result.current.status).toBe('ended');
  });

  it('stops the call when end is called', async () => {
    const { fake, hook } = await setup();
    await startCall(hook);
    await hook.act(() => {
      fake.emit('call-start');
    });

    await hook.act(() => {
      hook.result.current.end();
    });

    expect(fake.stopCalls).toBe(1);
    expect(hook.result.current.status).toBe('ended');

    await hook.act(() => {
      fake.emit('call-end');
    });

    expect(hook.result.current.status).toBe('ended');
  });

  it('reports a blocked microphone', async () => {
    const { fake, hook } = await setup();
    fake.startScript = failedStart('microphone-preflight-NotAllowedError');

    await startCall(hook);

    expect(hook.result.current.status).toBe('micBlocked');
  });

  it('stops the client when the microphone is blocked', async () => {
    const { fake, hook } = await setup();
    fake.startScript = failedStart('microphone-preflight-NotAllowedError');

    await startCall(hook);

    expect(hook.result.current.status).toBe('micBlocked');
    expect(fake.stopCalls).toBe(1);
  });

  it('ignores the abort error raised by stopping early', async () => {
    const { fake, hook } = await setup();
    await startCall(hook);

    await hook.act(() => {
      fake.emit('error', { type: 'microphone-preflight-AbortError' });
    });

    expect(hook.result.current.status).toBe('connecting');
    expect(fake.stopCalls).toBe(0);
  });

  it('fails when the call cannot start', async () => {
    const { fake, hook } = await setup();
    fake.startScript = failedStart('start-method-error');

    await startCall(hook);

    expect(hook.result.current.status).toBe('failed');
  });

  it('fails when the microphone preflight fails otherwise', async () => {
    const { fake, hook } = await setup();
    fake.startScript = failedStart('microphone-preflight-NotFoundError');

    await startCall(hook);

    expect(hook.result.current.status).toBe('failed');
  });

  it('fails when the client resolves no call', async () => {
    const { hook } = await setup(null);

    await startCall(hook);

    expect(hook.result.current.status).toBe('failed');
  });

  it('fails on any other error', async () => {
    const { fake, hook } = await setup();
    await startCall(hook);

    await hook.act(() => {
      fake.emit('error', { type: 'start-method-error' });
    });

    expect(hook.result.current.status).toBe('failed');
  });

  it('starts one call when start is pressed twice', async () => {
    const { fake, hook } = await setup();
    await hook.act(() => {
      hook.result.current.open();
    });

    await hook.act(async () => {
      await Promise.all([hook.result.current.start(), hook.result.current.start()]);
    });

    expect(fake.createCalls).toBe(1);
    expect(fake.startCalls).toHaveLength(1);
  });

  it('stops the call on unmount', async () => {
    const { fake, hook } = await setup();
    await startCall(hook);
    await hook.act(() => {
      fake.emit('call-start');
    });

    await hook.unmount();

    expect(fake.stopCalls).toBe(1);
  });

  it('does not stop anything on unmount when no call is live', async () => {
    const { fake, hook } = await setup();
    await startCall(hook);
    await hook.act(() => {
      fake.emit('call-start');
    });
    await hook.act(() => {
      fake.emit('call-end');
    });

    await hook.unmount();

    expect(fake.stopCalls).toBe(0);
  });

  it('fails when the client cannot be created', async () => {
    const { fake, hook } = await setup();
    fake.createFails = true;

    await startCall(hook);

    expect(hook.result.current.status).toBe('failed');
  });

  it('fails when starting the call throws', async () => {
    const { fake, hook } = await setup();
    fake.startFails = true;

    await startCall(hook);

    expect(hook.result.current.status).toBe('failed');
    expect(fake.stopCalls).toBe(1);
  });

  it('allows a new call after a failure', async () => {
    const { fake, hook } = await setup();
    fake.createFails = true;
    await startCall(hook);
    fake.createFails = false;

    await hook.act(() => {
      hook.result.current.close();
    });
    await startCall(hook);

    expect(fake.createCalls).toBe(2);
    expect(hook.result.current.status).toBe('connecting');
  });

  it('stops the call when it fails mid-call', async () => {
    const { fake, hook } = await setup();
    await startCall(hook);
    await hook.act(() => {
      fake.emit('call-start');
    });

    await hook.act(() => {
      fake.emit('error', { type: 'daily-error' });
    });

    expect(hook.result.current.status).toBe('failed');
    expect(fake.stopCalls).toBe(1);
  });

  it('keeps the call when a non-critical error arrives', async () => {
    const { fake, hook } = await setup();
    await startCall(hook);
    await hook.act(() => {
      fake.emit('call-start');
    });

    await hook.act(() => {
      fake.emit('error', { type: 'audio-processing-setup-error' });
    });

    expect(hook.result.current.status).toBe('listening');
    expect(fake.stopCalls).toBe(0);
  });

  it('stops the call when ended while connecting', async () => {
    const { fake, hook } = await setup();
    const pendingStart = deferStart(fake);
    await hook.act(() => {
      hook.result.current.open();
    });
    let started: Promise<void> | undefined;
    await hook.act(() => {
      started = hook.result.current.start();
    });
    await vi.waitFor(() => {
      expect(pendingStart.isPending()).toBeTruthy();
    });

    await hook.act(() => {
      hook.result.current.end();
    });
    const stopsBeforeStartResolved = fake.stopCalls;
    await hook.act(async () => {
      pendingStart.resolve({});
      await started;
    });

    expect(fake.stopCalls).toBeGreaterThan(stopsBeforeStartResolved);
    expect(hook.result.current.status).toBe('ended');
  });

  it('stops the call when unmounted while connecting', async () => {
    const { fake, hook } = await setup();
    const pendingStart = deferStart(fake);
    await hook.act(() => {
      hook.result.current.open();
    });
    let started: Promise<void> | undefined;
    await hook.act(() => {
      started = hook.result.current.start();
    });
    await vi.waitFor(() => {
      expect(pendingStart.isPending()).toBeTruthy();
    });

    await hook.unmount();
    const stopsBeforeStartResolved = fake.stopCalls;
    pendingStart.resolve({});
    await started;

    expect(fake.stopCalls).toBeGreaterThan(stopsBeforeStartResolved);
  });
});
