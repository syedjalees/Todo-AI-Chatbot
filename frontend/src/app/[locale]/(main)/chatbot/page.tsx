'use client';

import { ChatInterface } from '@/components/chat/ChatInterface';
import withAuth from '@/components/auth/withAuth';

function ChatbotPage() {
  return (
    <div className="h-screen bg-slate-950">
      <ChatInterface />
    </div>
  );
}

export default withAuth(ChatbotPage);
