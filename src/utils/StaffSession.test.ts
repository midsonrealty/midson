import { describe, expect, it } from 'vitest';
import {
  createStaffSession,
  isSameSecret,
  isStaffSessionValid,
  usableStaffPassword,
} from './StaffSession';

const password = 'test-staff-password';
const inAnHour = () => new Date(Date.now() + 3_600_000);

describe('Staff session', () => {
  it('accepts a session signed with the current password', () => {
    expect(isStaffSessionValid(createStaffSession(inAnHour(), password), password)).toBeTruthy();
  });

  it('rejects a session signed with another password', () => {
    const token = createStaffSession(inAnHour(), 'previous-password');

    expect(isStaffSessionValid(token, password)).toBeFalsy();
  });

  it('rejects an expired session', () => {
    const token = createStaffSession(new Date(Date.now() - 1000), password);

    expect(isStaffSessionValid(token, password)).toBeFalsy();
  });

  it('rejects a session with a changed expiry', () => {
    const [, signature] = createStaffSession(new Date(Date.now() - 1000), password).split('.');

    expect(isStaffSessionValid(`${inAnHour().getTime()}.${signature}`, password)).toBeFalsy();
  });

  it('rejects everything when no password is set', () => {
    expect(isStaffSessionValid(createStaffSession(inAnHour(), 'any-password'))).toBeFalsy();
    expect(isStaffSessionValid(undefined, password)).toBeFalsy();
    expect(isStaffSessionValid('nonsense', password)).toBeFalsy();
  });

  it('treats a short password as not set', () => {
    expect(usableStaffPassword('elevenchars')).toBeUndefined();
    expect(usableStaffPassword()).toBeUndefined();
    expect(usableStaffPassword('twelve-chars')).toBe('twelve-chars');
  });

  it('compares secrets of different lengths', () => {
    expect(isSameSecret('short', password)).toBeFalsy();
    expect(isSameSecret(password, password)).toBeTruthy();
  });
});
