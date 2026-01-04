'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';

const withAuth = <P extends object>(WrappedComponent: React.ComponentType<P>) => {
  const Wrapper = (props: P) => {
    const { isAuthenticated, loading } = useAuth();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
      if (!loading && !isAuthenticated) {
        // Extract locale from current path or default to 'en'
        const localeMatch = pathname.match(/^\/(en|ur)/);
        const locale = localeMatch ? localeMatch[1] : 'en';
        router.push(`/${locale}`);
      }
    }, [isAuthenticated, loading, router, pathname]);

    if (loading || !isAuthenticated) {
      // You can return a loading spinner here
      return <p>Loading...</p>;
    }

    return <WrappedComponent {...props} />;
  };

  return Wrapper;
};

export default withAuth;
