import { getFormatter, getTranslations } from 'next-intl/server';

// Staff work from India, the server runs on UTC.
const timeZone = 'Asia/Kolkata';

/**
 * Loads the functions that turn a lead's stored values into text for staff.
 * @returns The labels for interests and languages, and the date formats.
 */
export const getLeadLabels = async () => {
  const t = await getTranslations('LeadsPage');
  const format = await getFormatter();

  const interests: Record<string, string> = {
    buy: t('interest_buy'),
    sell: t('interest_sell'),
    invest: t('interest_invest'),
    owner: t('interest_owner'),
    developer: t('interest_developer'),
    nri: t('interest_nri'),
    other: t('interest_other'),
  };
  const languages: Record<string, string> = {
    en: t('language_en'),
    hi: t('language_hi'),
  };

  return {
    interest: (value: string | null) => value && (interests[value] ?? value),
    language: (value: string | null) => value && (languages[value] ?? value),
    statuses: {
      new: t('status_new'),
      contacted: t('status_contacted'),
      closed: t('status_closed'),
    },
    shortDate: (date: Date) =>
      format.dateTime(date, {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
        timeZone,
      }),
    fullDate: (date: Date) =>
      format.dateTime(date, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
        timeZone,
        timeZoneName: 'short',
      }),
    length: (seconds: number) =>
      t('call_length', { minutes: Math.floor(seconds / 60), seconds: seconds % 60 }),
  };
};
