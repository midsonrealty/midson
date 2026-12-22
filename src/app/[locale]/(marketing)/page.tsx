import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowLink } from '@/components/ArrowLink';
import { SectionIntro } from '@/components/SectionIntro';

type IndexPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata(props: IndexPageProps): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({
    locale,
    namespace: 'IndexPage',
  });

  return {
    title: t('meta_title'),
    description: t('meta_description'),
  };
}

export default async function IndexPage(props: IndexPageProps) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  const t = await getTranslations({
    locale,
    namespace: 'IndexPage',
  });

  return (
    <SectionIntro
      isHero
      eyebrow={t('hero_eyebrow')}
      title={t('hero_title')}
      description={t('hero_description')}
      action={
        <ArrowLink href="/about/" direction="up-right">
          {t('hero_cta')}
        </ArrowLink>
      }
    />
  );
}
