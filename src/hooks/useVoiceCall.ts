import * as React from 'react';
import type { CallEvent } from '@/voice/CallStatus';
import { nextCallStatus } from '@/voice/CallStatus';
import { leadOutputId } from '@/voice/VoiceConfig';

export type VoiceClient = {
  on: (event: string, listener: (payload?: unknown) => void) => void;
  start: (assistantId: string) => Promise<unknown>;
  stop: () => Promise<void> | void;
};

export type CreateVoiceClient = (publicKey: string) => Promise<VoiceClient>;

const clientEvents = ['call-start', 'call-end', 'speech-start', 'speech-end', 'error'] as const;

/**
 * Creates a Vapi client, loading the SDK only when a call is requested.
 *
 * @param publicKey - The Vapi public key.
 * @returns A client limited to the calls the hook needs.
 */
const createVapiClient: CreateVoiceClient = async (publicKey) => {
  const { default: Vapi } = await import('@vapi-ai/web');
  const vapi = new Vapi(publicKey);

  return {
    on: (event, listener) => {
      const name = clientEvents.find((item) => item === event);
      if (name) {
        vapi.on(name, listener);
      }
    },
    // Set on each call because saving the assistant in the Vapi dashboard drops its structured outputs.
    start: async (assistantId) =>
      await vapi.start(assistantId, { artifactPlan: { structuredOutputIds: [leadOutputId] } }),
    stop: async () => {
      try {
        await vapi.stop();
      } catch {
        // A rejected stop has nothing left to clean up; swallowing it keeps every `void stop()` safe.
      }
    },
  };
};

const errorType = (payload: unknown) =>
  typeof payload === 'object' && payload !== null && 'type' in payload ? payload.type : undefined;

/** Error types the SDK emits when the call cannot go on; it emits others while the call continues. */
const fatalErrorTypes = new Set([
  'daily-error',
  'daily-call-join-error',
  'daily-call-object-creation-error',
  'start-method-error',
]);

/** Prefix of the SDK's microphone preflight error types, followed by the DOMException name. */
const micPreflightPrefix = 'microphone-preflight-';

/**
 * Maps a client error payload to a call event, or nothing for an error the call survives.
 *
 * @param payload - The payload of the client's error event.
 * @returns The call event, or undefined when the error should be ignored.
 */
const eventForError = (payload: unknown): CallEvent | undefined => {
  const type = errorType(payload);
  if (typeof type !== 'string') {
    return undefined;
  }
  if (type === `${micPreflightPrefix}NotAllowedError`) {
    return 'micDenied';
  }
  if (type === `${micPreflightPrefix}AbortError`) {
    return undefined;
  }
  if (type.startsWith(micPreflightPrefix) || fatalErrorTypes.has(type)) {
    return 'failed';
  }

  return undefined;
};

/**
 * Drives a Vapi browser call and exposes its status and actions.
 *
 * @param props - The Vapi public key, the assistant to call and an optional client factory.
 * @returns The call status and the actions to open, close, start and end a call.
 */
export const useVoiceCall = (props: {
  publicKey: string;
  assistantId: string;
  createClient?: CreateVoiceClient;
}) => {
  const [status, dispatch] = React.useReducer(nextCallStatus, 'idle');
  const callRef = React.useRef<{ client?: VoiceClient } | null>(null);

  React.useEffect(
    () => () => {
      const call = callRef.current;
      callRef.current = null;
      void call?.client?.stop();
    },
    [],
  );

  const start = async () => {
    if (callRef.current) {
      return;
    }
    const call: { client?: VoiceClient } = {};
    callRef.current = call;
    dispatch('start');

    const finish = (event: CallEvent) => {
      if (callRef.current === call) {
        callRef.current = null;
        dispatch(event);
        if (event !== 'ended') {
          void call.client?.stop();
        }
      }
    };
    const track = (event: CallEvent) => {
      if (callRef.current === call) {
        dispatch(event);
      }
    };

    try {
      const client = await (props.createClient ?? createVapiClient)(props.publicKey);
      if (callRef.current !== call) {
        return;
      }
      call.client = client;
      client.on('call-start', () => {
        track('connected');
      });
      client.on('speech-start', () => {
        track('speechStart');
      });
      client.on('speech-end', () => {
        track('speechEnd');
      });
      client.on('call-end', () => {
        finish('ended');
      });
      client.on('error', (payload) => {
        const event = eventForError(payload);
        if (event) {
          finish(event);
        }
      });

      const started = await client.start(props.assistantId);
      if (callRef.current !== call) {
        // Ended or unmounted while connecting: the SDK's stop could not cancel the call request.
        if (started !== null) {
          void client.stop();
        }
        return;
      }
      if (started === null) {
        finish('failed');
      }
    } catch {
      finish('failed');
    }
  };

  const end = () => {
    const call = callRef.current;
    callRef.current = null;
    if (call) {
      dispatch('ended');
      void call.client?.stop();
    }
  };

  return {
    status,
    open: () => {
      dispatch('open');
    },
    close: () => {
      dispatch('close');
    },
    start,
    end,
  };
};
