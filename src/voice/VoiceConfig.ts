/** The `lead_details` structured output in Vapi that extracts the lead from each call. */
export const leadOutputId = '5918ab6c-3555-46ca-b768-f99bb5c12a91';

/**
 * Picks the Vapi key and assistant for a page language.
 *
 * @param props - The page locale, the public key and the assistant ids per language.
 * @returns The key and assistant id, or undefined when either is missing.
 */
export const resolveVoiceConfig = (props: {
  locale: string;
  publicKey?: string;
  assistantIds: { en?: string; hi?: string };
}) => {
  const assistantId =
    props.locale === 'en' || props.locale === 'hi' ? props.assistantIds[props.locale] : undefined;

  return props.publicKey && assistantId ? { publicKey: props.publicKey, assistantId } : undefined;
};
