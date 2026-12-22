import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { NextIntlClientProvider } from 'next-intl';
import { useState } from 'react';
import messages from '@/locales/en.json';
import { ArrowLink } from './ArrowLink';
import { ButtonLink } from './ButtonLink';
import { GlassPanel } from './GlassPanel';
import { Pager } from './Pager';
import { SectionIntro } from './SectionIntro';
import { ServiceCard } from './ServiceCard';

// Flat colour standing in for a photograph, for stories only.
const placeholderImage =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3Crect width='100%25' height='100%25' fill='%23b79d89'/%3E%3C/svg%3E";

const PagerExample = () => {
  const [current, setCurrent] = useState(1);

  return <Pager current={current} total={4} onSelect={setCurrent} />;
};

const meta = {
  title: 'Design system/Components',
  parameters: {
    nextjs: {
      // WORKAROUND: incompatibility issue between Storybook 10.5.8 and Next.js 16.4
      appDirectory: false,
    },
  },
  decorators: [
    (Story) => (
      <NextIntlClientProvider locale="en" messages={messages}>
        <Story />
      </NextIntlClientProvider>
    ),
  ],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Buttons: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      <ButtonLink href="/about/">See the process</ButtonLink>
      <ButtonLink href="/about/" variant="solid">
        Know more
      </ButtonLink>
    </div>
  ),
};

export const Links: Story = {
  render: () => (
    <ArrowLink href="/about/" direction="up-right">
      Explore our approach
    </ArrowLink>
  ),
};

export const StoneSection: Story = {
  render: () => (
    <SectionIntro
      theme="stone"
      eyebrow="Our approach"
      title={'From insight\nto execution.'}
      description="A structured, end-to-end approach."
      action={<ButtonLink href="/about/">See the process</ButtonLink>}
    />
  ),
};

export const Glass: Story = {
  render: () => (
    <div className="bg-bronze p-12">
      <GlassPanel>Strategy</GlassPanel>
    </div>
  ),
};

export const Services: Story = {
  render: () => (
    <ServiceCard
      href="/about/"
      image={placeholderImage}
      imageAlt="Photograph"
      title="Property advisory"
      description="Objective guidance for buying, selling or investing."
    />
  ),
};

export const Slides: Story = {
  render: () => <PagerExample />,
};
