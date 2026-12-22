import { useTranslations } from 'next-intl';
import { ServiceCard } from '@/components/ServiceCard';
import { HomeSection } from './HomeSection';
import { SectionHeading } from './SectionHeading';

export const ServicesSection = () => {
  const t = useTranslations('IndexPage');

  const services = [
    {
      image: '/assets/images/service-property.webp',
      title: t('property_title'),
      description: t('property_description'),
    },
    {
      image: '/assets/images/service-investment.webp',
      title: t('investment_title'),
      description: t('investment_description'),
    },
    {
      image: '/assets/images/service-distribution.webp',
      title: t('distribution_title'),
      description: t('distribution_description'),
    },
  ];

  return (
    <HomeSection id="services" labelledBy="services-title" theme="dusk">
      <SectionHeading
        id="services-title"
        eyebrow={t('services_eyebrow')}
        title={t('services_title')}
      />
      <ul data-motion="cards" className="mt-8 grid gap-3 lg:mt-12 lg:grid-cols-3 lg:gap-6">
        {services.map((service) => (
          <li key={service.image} className="grid">
            <ServiceCard href="#contact" imageAlt="" {...service} />
          </li>
        ))}
      </ul>
    </HomeSection>
  );
};
