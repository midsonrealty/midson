import type { KnipConfig } from 'knip';

const config: KnipConfig = {
  // The OpenNext config is read by the Cloudflare adapter.
  // The logger has no consumer until a feature uses it.
  entry: ['open-next.config.ts', 'src/libs/Logger.ts'],
  // Files to exclude from Knip analysis
  ignore: ['src/libs/I18n.ts', 'src/types/I18n.ts'],
  // Dependencies to ignore during analysis
  ignoreDependencies: ['@clerk/shared'],
  // Include custom Playwright test file suffixes
  playwright: {
    entry: ['tests/**/*.@(integ|e2e).ts'],
  },
  compilers: {
    css: (text: string) => [...text.matchAll(/(?<=@)import[^;]+/gu)].join('\n'),
  },
  treatConfigHintsAsErrors: true,
};

export default config;
