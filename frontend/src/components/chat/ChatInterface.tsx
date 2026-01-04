'use client';

import { useState, useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { ChatSidebar } from './ChatSidebar';
import api from '@/lib/api';
import { toast } from 'sonner';

interface Message {
  id: number;
  sender_type: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

interface Conversation {
  id: number;
  title?: string;
  preview?: string;
  updated_at: string;
  message_count: number;
}

export function ChatInterface() {
  const t = useTranslations('chat');
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<number | undefined>();
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load conversations on mount
  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    try {
      const response = await api.get('/chat/conversations');
      setConversations(response.data.conversations || []);
    } catch (error) {
      toast.error(t('error'));
    }
  };

  const loadConversationHistory = async (conversationId: number) => {
    try {
      const response = await api.get(`/chat/history?conversation_id=${conversationId}&limit=50`);
      setMessages(response.data.messages || []);
      setCurrentConversationId(conversationId);
    } catch (error) {
      toast.error(t('error'));
    }
  };

  const handleSendMessage = async (messageContent: string) => {
    setIsLoading(true);

    try {
      // Optimistically add user message to UI
      const tempUserMessage: Message = {
        id: Date.now(), // Temporary ID
        sender_type: 'user',
        content: messageContent,
        timestamp: new Date().toISOString()
      };

      setMessages((prev) => [...prev, tempUserMessage]);

      // Send to backend
      const response = await api.post('/chat/message', {
        message: messageContent,
        conversation_id: currentConversationId
      });

      // Update with actual messages from backend
      const assistantMessage: Message = {
        id: response.data.assistant_message_id,
        sender_type: 'assistant',
        content: response.data.assistant_response,
        timestamp: response.data.timestamp
      };

      // Replace temp message with real one and add assistant response
      setMessages((prev) => {
        const withoutTemp = prev.filter((m) => m.id !== tempUserMessage.id);
        return [
          ...withoutTemp,
          {
            id: response.data.user_message_id,
            sender_type: 'user',
            content: messageContent,
            timestamp: response.data.timestamp
          },
          assistantMessage
        ];
      });

      // Update current conversation ID if it was a new conversation
      if (!currentConversationId) {
        setCurrentConversationId(response.data.conversation_id);
        loadConversations(); // Refresh conversation list
      }

      // Emit event to trigger dashboard refresh if tools were executed
      if (response.data.tools_executed && response.data.tools_executed.length > 0) {
        window.dispatchEvent(new CustomEvent('task-update'));
      }

    } catch (error: any) {
      toast.error(error.response?.data?.detail || t('error'));
      // Remove optimistic message on error
      setMessages((prev) => prev.filter((m) => m.id !== Date.now()));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectConversation = (conversationId: number) => {
    loadConversationHistory(conversationId);
  };

  const handleNewConversation = () => {
    setMessages([]);
    setCurrentConversationId(undefined);
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-slate-950 dark:bg-black/90">
      {/* Sidebar */}
      <ChatSidebar
        conversations={conversations}
        currentConversationId={currentConversationId}
        onSelectConversation={handleSelectConversation}
        onNewConversation={handleNewConversation}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Messages */}
        <MessageList messages={messages} />

        {/* Scroll anchor */}
        <div ref={messagesEndRef} />

        {/* Input */}
        <MessageInput onSendMessage={handleSendMessage} isLoading={isLoading} />
      </div>
    </div>
  );
}
