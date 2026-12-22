import { describe, expect, it } from 'vitest';
import { readRecordingUrl, readTranscript } from './CallRecord';

describe('Call record', () => {
  describe('transcript', () => {
    it('keeps what the assistant and the caller said', () => {
      const artifact = {
        messages: [
          { role: 'system', message: 'Prompt' },
          { role: 'bot', message: ' Hello. ' },
          { role: 'user', message: 'I own a villa.' },
          { role: 'tool_calls', toolCalls: [] },
          { role: 'user', message: ' ' },
          null,
        ],
      };

      expect(readTranscript(artifact)).toStrictEqual([
        { speaker: 'assistant', text: 'Hello.' },
        { speaker: 'caller', text: 'I own a villa.' },
      ]);
    });

    it('returns null when nothing was said', () => {
      expect(readTranscript({ messages: [] })).toBeNull();
      expect(readTranscript({ messages: 'none' })).toBeNull();
      expect(readTranscript(null)).toBeNull();
    });
  });

  describe('recording', () => {
    it('reads the recording address', () => {
      expect(readRecordingUrl({ recordingUrl: 'https://example.com/a.wav' })).toBe(
        'https://example.com/a.wav',
      );
    });

    it('falls back to the mono recording', () => {
      const artifact = { recording: { mono: { combinedUrl: 'https://example.com/b.wav' } } };

      expect(readRecordingUrl(artifact)).toBe('https://example.com/b.wav');
    });

    it('returns null for an address that is not https', () => {
      expect(readRecordingUrl({ recordingUrl: 'http://example.com/a.wav' })).toBeNull();
      expect(readRecordingUrl({})).toBeNull();
    });
  });
});
