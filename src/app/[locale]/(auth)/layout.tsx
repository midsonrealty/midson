import { ClerkProvider } from '@clerk/nextjs';
import { setRequestLocale } from 'next-intl/server';
import { ClerkLocalizations } from '@/utils/AppConfig';

export default async function AuthLayout(props: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await props.params;
  setRequestLocale(locale);

  const clerkLocale =
    ClerkLocalizations.supportedLocales[locale] ?? ClerkLocalizations.defaultLocale;

  return (
    <ClerkProvider
      appearance={{
        cssLayerName: 'clerk', // Ensure Clerk is compatible with Tailwind CSS v4
        variables: {
          colorBackground: 'var(--surface)',
          colorForeground: 'var(--ink)',
          colorMuted: 'var(--surface-raised)',
          colorMutedForeground: 'var(--ink-muted)',
          colorNeutral: 'var(--ink)',
          colorPrimary: 'var(--inverse)',
          colorPrimaryForeground: 'var(--on-inverse)',
          colorDanger: 'var(--danger)',
          colorInput: 'var(--surface-raised)',
          colorInputForeground: 'var(--ink)',
          colorBorder: 'var(--line-strong)',
          colorRing: 'var(--accent)',
          borderRadius: 'var(--radius-sm)',
          fontFamily: 'var(--font-sans)',
        },
      }}
      localization={clerkLocale}
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      signInFallbackRedirectUrl="/dashboard"
      signUpFallbackRedirectUrl="/dashboard"
      afterSignOutUrl="/"
    >
      {props.children}
    </ClerkProvider>
  );
}
