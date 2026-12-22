import * as z from 'zod';

/**
 * Builds the alert staff get by email for a new lead.
 * @param options - The content of the email.
 * @param options.subject - The subject, line breaks are removed.
 * @param options.rows - The labelled details, rows without a value are left out.
 * @param options.replyTo - The address the lead gave, used for replies only when it is valid.
 * @returns The fields of the email in the format of the Resend API.
 */
export const buildLeadEmail = (options: {
  subject: string;
  rows: { label: string; value: string | null | undefined }[];
  replyTo: string | null | undefined;
}) => {
  const replyTo = z.email().safeParse(options.replyTo);

  return {
    subject: options.subject.replaceAll(/\s+/gu, ' '),
    text: options.rows
      .filter((row) => row.value)
      .map((row) => `${row.label}: ${row.value}`)
      .join('\n'),
    // An address misheard on a call would make Resend reject the whole email.
    ...(replyTo.success && { reply_to: replyTo.data }),
  };
};
