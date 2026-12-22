import { getLocale } from 'next-intl/server';
import { cookies } from 'next/headers';
import { isStaffSessionValid, usableStaffPassword } from '@/utils/StaffSession';
import { Env } from './Env';
import { redirect } from './I18nNavigation';

export const staffCookie = 'staff_session';

export const staffPassword = usableStaffPassword(Env.STAFF_PASSWORD);

/**
 * Checks whether the visitor signed in with the staff password, so may read the leads.
 * @returns False for everyone while no usable password is set.
 */
export const isCurrentUserStaff = async () => {
  // Reading the cookie also keeps the answer from being prerendered.
  const store = await cookies();

  return isStaffSessionValid(store.get(staffCookie)?.value, staffPassword);
};

/**
 * Sends anyone who is not staff to the sign-in page.
 * Call it in every staff page: a layout is not rendered again when moving between its pages.
 */
export const requireStaff = async () => {
  if (!(await isCurrentUserStaff())) {
    redirect({ href: '/dashboard/sign-in', locale: await getLocale() });
  }
};
