import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ApproachScene } from '@/components/home/ApproachScene';
import { ApproachSection } from '@/components/home/ApproachSection';
import { ContactSection } from '@/components/home/ContactSection';
import { FaqSection } from '@/components/home/FaqSection';
import { GroupSection } from '@/components/home/GroupSection';
import { HeroSection } from '@/components/home/HeroSection';
import { HomeMotion } from '@/components/home/HomeMotion';
import { MarketsSection } from '@/components/home/MarketsSection';
import { ProcessSection } from '@/components/home/ProcessSection';
import { ServicesSection } from '@/components/home/ServicesSection';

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

  return (
    <HomeMotion>
      <HeroSection />
      <ApproachScene />
      <ApproachSection />
      <ProcessSection />
      <ServicesSection />
      <MarketsSection />
      <GroupSection />
      <ContactSection />
      <FaqSection />
    </HomeMotion>
  );
}
