import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ButtonLink } from '@/components/ButtonLink';
import { FooterIntro } from '@/components/FooterIntro';
import { LocaleSwitcher } from '@/components/LocaleSwitcher';
import { NavLink } from '@/components/NavLink';
import { VoiceAssistant } from '@/components/VoiceAssistant';
import { Env } from '@/libs/Env';
import { BaseTemplate } from '@/templates/BaseTemplate';
import { resolveVoiceConfig } from '@/voice/VoiceConfig';

export default async function Layout(props: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  const t = await getTranslations({
    locale,
    namespace: 'RootLayout',
  });

  const voiceConfig = resolveVoiceConfig({
    locale,
    publicKey: Env.NEXT_PUBLIC_VAPI_PUBLIC_KEY,
    assistantIds: {
      en: Env.NEXT_PUBLIC_VAPI_ASSISTANT_ID_EN,
      hi: Env.NEXT_PUBLIC_VAPI_ASSISTANT_ID_HI,
    },
  });

  const page = (
    <BaseTemplate
      footerIntro={<FooterIntro />}
      inlineNav={
        <>
          <NavLink href="/#approach">{t('approach_link')}</NavLink>
          <NavLink href="/#services">{t('services_link')}</NavLink>
          <NavLink href="/#markets">{t('markets_link')}</NavLink>
          <NavLink href="/#group">{t('group_link')}</NavLink>
        </>
      }
      action={<ButtonLink href="/#contact">{t('contact_link')}</ButtonLink>}
      leftNav={
        <>
          <NavLink href="/">{t('home_link')}</NavLink>
          <NavLink href="/#approach">{t('approach_link')}</NavLink>
          <NavLink href="/#services">{t('services_link')}</NavLink>
          <NavLink href="/#markets">{t('markets_link')}</NavLink>
          <NavLink href="/#group">{t('group_link')}</NavLink>
          <NavLink href="/#contact">{t('contact_link')}</NavLink>
          <NavLink href="/about/">{t('about_link')}</NavLink>
        </>
      }
      rightNav={
        <li className="py-3">
          <LocaleSwitcher />
        </li>
      }
    >
      {props.children}
    </BaseTemplate>
  );

  // Without a voice configuration the call buttons inside the page render nothing.
  return voiceConfig ? (
    <VoiceAssistant publicKey={voiceConfig.publicKey} assistantId={voiceConfig.assistantId}>
      {page}
    </VoiceAssistant>
  ) : (
    page
  );
}
