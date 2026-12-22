import { currentUser } from '@clerk/nextjs/server';
import { getTranslations } from 'next-intl/server';

export const Hello = async () => {
  const t = await getTranslations('Dashboard');
  const user = await currentUser();

  return (
    <h1 className="font-display text-display-md wrap-break-word">
      {t('hello_message', {
        email: user?.primaryEmailAddress?.emailAddress ?? '',
      })}
    </h1>
  );
};
