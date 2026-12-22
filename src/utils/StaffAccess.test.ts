import { describe, expect, it } from 'vitest';
import { isStaffEmail, isStaffUser } from './StaffAccess';

describe('Staff access', () => {
  it('accepts an email in the list regardless of case and spacing', () => {
    expect(isStaffEmail('Jane@Midson.ca', ' owner@midson.ca, jane@midson.ca ,')).toBeTruthy();
  });

  it('rejects an email that is not in the list', () => {
    expect(isStaffEmail('visitor@example.com', 'owner@midson.ca')).toBeFalsy();
    expect(isStaffEmail('owner@midson.ca.evil.com', 'owner@midson.ca')).toBeFalsy();
  });

  it('rejects everyone when the list or the email is missing', () => {
    const missing = [''].at(1);

    expect(isStaffEmail('owner@midson.ca', missing)).toBeFalsy();
    expect(isStaffEmail('owner@midson.ca', ' , ')).toBeFalsy();
    expect(isStaffEmail(missing, 'owner@midson.ca')).toBeFalsy();
    expect(isStaffEmail('', ',')).toBeFalsy();
  });
});

const buildUser = (emailAddress: string, status: string) => ({
  primaryEmailAddress: { emailAddress, verification: { status } },
});

describe('Staff user', () => {
  it('rejects a signed-out visitor', () => {
    expect(isStaffUser(null, 'owner@midson.ca')).toBeFalsy();
  });

  it('rejects a user with no primary email', () => {
    expect(isStaffUser({ primaryEmailAddress: null }, 'owner@midson.ca')).toBeFalsy();
  });

  it('rejects an unverified email in the list', () => {
    expect(isStaffUser(buildUser('owner@midson.ca', 'unverified'), 'owner@midson.ca')).toBeFalsy();
    expect(
      isStaffUser(
        { primaryEmailAddress: { emailAddress: 'owner@midson.ca', verification: null } },
        'owner@midson.ca',
      ),
    ).toBeFalsy();
  });

  it('rejects a verified email not in the list', () => {
    expect(
      isStaffUser(buildUser('visitor@example.com', 'verified'), 'owner@midson.ca'),
    ).toBeFalsy();
  });

  it('accepts a verified email in the list', () => {
    expect(isStaffUser(buildUser('owner@midson.ca', 'verified'), 'owner@midson.ca')).toBeTruthy();
  });

  it('rejects a verified email when no list is set', () => {
    const unset = [''].at(1);

    expect(isStaffUser(buildUser('owner@midson.ca', 'verified'), unset)).toBeFalsy();
  });
});
