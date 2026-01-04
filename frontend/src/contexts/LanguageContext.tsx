'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import api from '@/lib/api';
import { toast } from 'sonner';

interface LanguageContextType {
  language: string;
  setLanguage: (lang: string) => Promise<void>;
  isLoading: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<string>('en');
  const [isLoading, setIsLoading] = useState(false);

  // Load language preference on mount
  useEffect(() => {
    loadLanguagePreference();
  }, []);

  const loadLanguagePreference = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return; // Not logged in

      const response = await api.get('/language/preference');
      setLanguageState(response.data.language_code || 'en');
    } catch (error) {
      // Silently use default if fetch fails
      console.error('Failed to load language preference:', error);
    }
  };

  const setLanguage = async (lang: string) => {
    if (lang !== 'en' && lang !== 'ur') {
      console.error('Invalid language code:', lang);
      return;
    }

    setIsLoading(true);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        // Not logged in, just update local state
        setLanguageState(lang);
        return;
      }

      // Update on backend
      await api.put('/language/preference', { language_code: lang });
      setLanguageState(lang);
      toast.success('Language changed successfully');

    } catch (error) {
      toast.error('Failed to change language');
      console.error('Language update error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, isLoading }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
}
