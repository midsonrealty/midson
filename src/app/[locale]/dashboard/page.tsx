import { redirect } from '@/libs/I18nNavigation';

export default async function DashboardIndexPage(props: { params: Promise<{ locale: string }> }) {
  const { locale } = await props.params;

  redirect({ href: '/dashboard/leads', locale });
}
