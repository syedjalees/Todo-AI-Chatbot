'use client';

import { useTranslations, useLocale } from 'next-intl';

interface FloatingChatbotProps {
  onClick: () => void;
}

const FloatingChatbot = ({ onClick }: FloatingChatbotProps) => {
  const t = useTranslations('floatingBot');
  const locale = useLocale();

  return (
    <div className="fixed bottom-6 right-6 z-50 md:bottom-8 md:right-8">
      <div className="relative group">
        {/* Ping animation ring */}
        <span className="absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75 animate-ping"></span>

        {/* Main button */}
        <button
          onClick={onClick}
          className="relative inline-flex items-center justify-center w-14 h-14 md:w-16 md:h-16 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 text-white shadow-2xl hover:shadow-indigo-500/50 transition-all duration-300 hover:scale-110 active:scale-95 border-4 border-white dark:border-gray-800"
          aria-label={t('ariaLabel')}
        >
          {/* 3D Robot Icon SVG */}
          <svg
            className="w-7 h-7 md:w-8 md:h-8 animate-float"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Robot head */}
            <path
              d="M5 8C5 6.34315 6.34315 5 8 5H16C17.6569 5 19 6.34315 19 8V14C19 15.6569 17.6569 17 16 17H8C6.34315 17 5 15.6569 5 14V8Z"
              fill="currentColor"
              fillOpacity="0.9"
            />

            {/* Robot antenna */}
            <path
              d="M12 5V3M12 3C12.5523 3 13 2.55228 13 2C13 1.44772 12.5523 1 12 1C11.4477 1 11 1.44772 11 2C11 2.55228 11.4477 3 12 3Z"
              fill="currentColor"
            />

            {/* Eyes */}
            <circle cx="9" cy="11" r="2" fill="white" />
            <circle cx="15" cy="11" r="2" fill="white" />

            {/* Pupils with glow effect */}
            <circle cx="9.5" cy="11" r="1" fill="#4F46E5" />
            <circle cx="15.5" cy="11" r="1" fill="#4F46E5" />

            {/* Smile */}
            <path
              d="M9 14C9.5 14.5 10.5 15 12 15C13.5 15 14.5 14.5 15 14"
              stroke="white"
              strokeWidth="1.5"
              strokeLinecap="round"
            />

            {/* Ears/Side panels */}
            <rect x="3" y="9" width="2" height="4" rx="1" fill="currentColor" fillOpacity="0.7" />
            <rect x="19" y="9" width="2" height="4" rx="1" fill="currentColor" fillOpacity="0.7" />

            {/* Chest/body hint */}
            <path
              d="M8 17H16V19C16 19.5523 15.5523 20 15 20H9C8.44772 20 8 19.5523 8 19V17Z"
              fill="currentColor"
              fillOpacity="0.6"
            />
          </svg>
        </button>

        {/* Speech bubble */}
        <div className="absolute bottom-full right-0 mb-3 w-56 md:w-64 px-4 py-3 bg-white dark:bg-white/10 text-gray-800 dark:text-white rounded-xl shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none backdrop-blur-md">
          <div className="relative">
            {locale === 'en' ? t('greeting') : t('greeting_urdu')}
            {/* Arrow */}
            <div className="absolute top-full right-6 -mt-1 border-4 border-transparent border-t-white dark:border-t-white/10"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FloatingChatbot;
