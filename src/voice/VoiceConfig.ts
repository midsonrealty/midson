/**
 * Picks the Vapi key and assistant for a page language.
 *
 * @param props - The page locale, the public key and the assistant ids per language.
 * @returns The key and assistant id, or undefined when either is missing.
 */
export const resolveVoiceConfig = (props: {
  locale: string;
  publicKey?: string;
  assistantIds: { en?: string; fr?: string };
}) => {
  const assistantId =
    props.locale === 'en' || props.locale === 'fr' ? props.assistantIds[props.locale] : undefined;

  return props.publicKey && assistantId ? { publicKey: props.publicKey, assistantId } : undefined;
};
