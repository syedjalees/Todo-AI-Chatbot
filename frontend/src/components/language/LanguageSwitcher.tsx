'use client';

import { useTranslations } from 'next-intl';
import { useRouter, useParams } from 'next/navigation';
import { Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { toast } from 'sonner';

export function LanguageSwitcher() {
  const t = useTranslations('language');
  const router = useRouter();
  const params = useParams();
  const currentLocale = params.locale as string;
  const { setLanguage } = useLanguage();

  const toggleLanguage = async () => {
    const newLocale = currentLocale === 'en' ? 'ur' : 'en';

    // Persist language preference to backend
    try {
      const token = localStorage.getItem('token');
      if (token) {
        await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'}/api/language/preference`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ language_code: newLocale })
        });
      }
    } catch (error) {
      console.error('Failed to persist language preference:', error);
      // Continue with local switch even if backend fails
    }

    // Update local context
    await setLanguage(newLocale);

    // Navigate to new locale
    router.replace(`/${newLocale}/dashboard`);

    toast.success(t('changed'));
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggleLanguage}
      className="gap-2 hover:bg-indigo-100 dark:hover:bg-white/10 hover:text-indigo-600 dark:hover:text-indigo-300 transition-all duration-300"
    >
      <Globe className="h-4 w-4" />
      <span className="font-medium">
        {currentLocale === 'en' ? t('urdu') : t('english')}
      </span>
    </Button>
  );
}
