'use client';

import { useTranslations } from 'next-intl';
import { MessageSquare, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Conversation {
  id: number;
  title?: string;
  preview?: string;
  updated_at: string;
  message_count: number;
}

interface ChatSidebarProps {
  conversations: Conversation[];
  currentConversationId?: number;
  onSelectConversation: (conversationId: number) => void;
  onNewConversation: () => void;
}

export function ChatSidebar({
  conversations,
  currentConversationId,
  onSelectConversation,
  onNewConversation
}: ChatSidebarProps) {
  const t = useTranslations('chat');

  return (
    <div className="w-64 bg-slate-900 dark:bg-black/95 border-r border-slate-700 dark:border-white/20 flex flex-col transition-colors duration-300">
      {/* Header */}
      <div className="p-4 border-b border-slate-700 dark:border-white/20">
        <Button
          onClick={onNewConversation}
          className="w-full bg-purple-600 hover:bg-purple-700 dark:bg-purple-500 dark:hover:bg-purple-600"
        >
          <Plus className="w-4 h-4 mr-2" />
          {t('newConversation')}
        </Button>
      </div>

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-2">
          <h3 className="text-xs font-semibold text-slate-400 dark:text-white/60 uppercase px-2 mb-2">
            {t('history')}
          </h3>
          {conversations.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-white/50 px-2 py-4">No conversations yet</p>
          ) : (
            <div className="space-y-1">
              {conversations.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => onSelectConversation(conv.id)}
                  className={`w-full text-left p-3 rounded-lg transition-colors duration-300 ${
                    currentConversationId === conv.id
                      ? 'bg-purple-600 text-white'
                      : 'hover:bg-slate-800 dark:hover:bg-white/10 text-slate-300 dark:text-white/70'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <MessageSquare className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {conv.title || `Conversation ${conv.id}`}
                      </p>
                      {conv.preview && (
                        <p className="text-xs opacity-70 dark:text-white/50 truncate mt-1">
                          {conv.preview}
                        </p>
                      )}
                      <p className="text-xs opacity-50 dark:text-white/40 mt-1">
                        {conv.message_count} messages
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
