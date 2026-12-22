import { useTranslations } from 'next-intl';
import { ServiceCard } from '@/components/ServiceCard';
import { HomeSection } from './HomeSection';
import { SectionHeading } from './SectionHeading';

export const ServicesSection = () => {
  const t = useTranslations('IndexPage');

  const services = [
    {
      image: '/assets/images/commercial-campus.webp',
      title: t('property_title'),
      description: t('property_description'),
    },
    {
      image: '/assets/images/hero-architecture.webp',
      title: t('investment_title'),
      description: t('investment_description'),
    },
    {
      image: '/assets/images/goa-residence.webp',
      title: t('brokerage_title'),
      description: t('brokerage_description'),
    },
  ];

  return (
    <HomeSection id="services" labelledBy="services-title" theme="dusk">
      <SectionHeading
        id="services-title"
        eyebrow={t('services_eyebrow')}
        title={t('services_title')}
      />
      <ul data-motion="cards" className="mt-8 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {services.map((service) => (
          <li key={service.image} className="grid">
            <ServiceCard href="#contact" imageAlt="" {...service} />
          </li>
        ))}
      </ul>
    </HomeSection>
  );
};
