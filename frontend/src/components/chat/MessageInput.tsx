'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Send, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface MessageInputProps {
  onSendMessage: (message: string) => Promise<void>;
  isLoading: boolean;
}

export function MessageInput({ onSendMessage, isLoading }: MessageInputProps) {
  const t = useTranslations('chat');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!message.trim() || isLoading) {
      return;
    }

    const messageToSend = message;
    setMessage(''); // Clear input immediately

    try {
      await onSendMessage(messageToSend);
    } catch (error) {
      // Error handling done in parent component
      setMessage(messageToSend); // Restore message on error
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 border-t border-slate-700 dark:border-white/20">
      <div className="flex gap-2">
        <Input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={t('placeholder')}
          disabled={isLoading}
          className="flex-1 bg-slate-800 border-slate-700 dark:bg-white/10 dark:border-white/20 text-white placeholder:text-slate-400 dark:text-white/50 dark:placeholder:text-white/40 transition-colors duration-300"
        />
        <Button
          type="submit"
          disabled={isLoading || !message.trim()}
          className="bg-purple-600 hover:bg-purple-700 dark:bg-purple-500 dark:hover:bg-purple-600 transition-colors duration-300"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <Send className="w-4 h-4 mr-2" />
              {t('send')}
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
