'use client';

import { useTranslations } from 'next-intl';
import { Bot, User } from 'lucide-react';

interface Message {
  id: number;
  sender_type: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

interface MessageListProps {
  messages: Message[];
}

export function MessageList({ messages }: MessageListProps) {
  const t = useTranslations('chat');

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-slate-400 dark:text-white/40">
        <p>{t('placeholder')}</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.map((message) => (
        <div
          key={message.id}
          className={`flex gap-3 ${
            message.sender_type === 'user' ? 'justify-end' : 'justify-start'
          }`}
        >
          {message.sender_type === 'assistant' && (
            <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center flex-shrink-0">
              <Bot className="w-5 h-5 text-white" />
            </div>
          )}

          <div
            className={`max-w-[70%] rounded-lg p-3 transition-colors duration-300 ${
              message.sender_type === 'user'
                ? 'bg-purple-600 text-white'
                : 'bg-slate-800 dark:bg-white/10 text-slate-100 dark:text-white'
            }`}
          >
            <p className="text-sm whitespace-pre-wrap">{message.content}</p>
            <span className="text-xs opacity-70 dark:opacity-50 mt-1 block">
              {new Date(message.timestamp).toLocaleTimeString()}
            </span>
          </div>

          {message.sender_type === 'user' && (
            <div className="w-8 h-8 rounded-full bg-slate-700 dark:bg-white/20 flex items-center justify-center flex-shrink-0">
              <User className="w-5 h-5 text-slate-300 dark:text-white/70" />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
