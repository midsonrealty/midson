export type CallStatus =
  | 'idle'
  | 'consent'
  | 'connecting'
  | 'listening'
  | 'speaking'
  | 'ended'
  | 'micBlocked'
  | 'failed';

export type CallEvent =
  | 'open'
  | 'close'
  | 'start'
  | 'connected'
  | 'speechStart'
  | 'speechEnd'
  | 'ended'
  | 'micDenied'
  | 'failed';

/**
 * Tells whether a call is in progress and may still be billing.
 *
 * @param status - The current call status.
 * @returns True while connecting, listening or speaking.
 */
export const isCallLive = (status: CallStatus) =>
  status === 'connecting' || status === 'listening' || status === 'speaking';

const transitions: Partial<Record<`${CallStatus}:${CallEvent}`, CallStatus>> = {
  'idle:open': 'consent',
  'consent:close': 'idle',
  'ended:close': 'idle',
  'micBlocked:close': 'idle',
  'failed:close': 'idle',
  'consent:start': 'connecting',
  'connecting:connected': 'listening',
  'listening:speechStart': 'speaking',
  'speaking:speechEnd': 'listening',
};

/**
 * Computes the next call status; events that do not apply leave it unchanged.
 *
 * @param status - The current call status.
 * @param event - The event that happened.
 * @returns The next call status.
 */
export const nextCallStatus = (status: CallStatus, event: CallEvent): CallStatus => {
  if (isCallLive(status)) {
    if (event === 'ended') {
      return 'ended';
    }
    if (event === 'micDenied') {
      return 'micBlocked';
    }
    if (event === 'failed') {
      return 'failed';
    }
  }

  return transitions[`${status}:${event}`] ?? status;
};
