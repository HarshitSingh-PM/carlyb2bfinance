'use client';

import { useState, useMemo } from 'react';
import { MessageSquare, Inbox } from 'lucide-react';
import { useApp } from '@/lib/store';
import { cn, getTimeAgo } from '@/lib/utils';
import { Application } from '@/lib/types';
import Chat from '@/components/chat';

export default function MessagesPage() {
  const { state } = useApp();
  const { applications, currentUser } = state;

  const [selectedApplicationId, setSelectedApplicationId] = useState<string | null>(null);

  // Filter to only show applications that have messages
  const conversations = useMemo(() => {
    let apps = applications.filter((app) => app.messages.length > 0);

    // Role-based: dealers see their apps, sponsor/bank see all
    if (currentUser?.role === 'dealership') {
      apps = apps.filter((app) => app.dealershipId === currentUser.id);
    }

    // Sort by most recent message
    return [...apps].sort((a, b) => {
      const aLast = a.messages[a.messages.length - 1];
      const bLast = b.messages[b.messages.length - 1];
      return new Date(bLast.timestamp).getTime() - new Date(aLast.timestamp).getTime();
    });
  }, [applications, currentUser]);

  const selectedConversation = conversations.find((c) => c.id === selectedApplicationId);

  const getUnreadCount = (app: Application): number => {
    if (!currentUser) return 0;
    return app.messages.filter(
      (msg) => !msg.read && msg.senderId !== currentUser.id
    ).length;
  };

  const getLastMessage = (app: Application) => {
    return app.messages[app.messages.length - 1];
  };

  return (
    <div className="animate-fade-in h-[calc(100vh-120px)]">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50">
            <MessageSquare size={20} className="text-brand-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Messages</h1>
            <p className="text-sm text-slate-500">
              {conversations.length} conversation{conversations.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
      </div>

      {conversations.length === 0 ? (
        /* Empty state - no conversations at all */
        <div className="card flex flex-col items-center justify-center py-20">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 mb-4">
            <MessageSquare size={28} className="text-slate-400" />
          </div>
          <p className="text-lg font-semibold text-slate-700 mb-1">No messages yet</p>
          <p className="text-sm text-slate-500">
            Messages will appear here when applications have conversations
          </p>
        </div>
      ) : (
        /* Conversation layout */
        <div className="flex h-[calc(100%-80px)] rounded-2xl border border-slate-100 bg-white shadow-soft overflow-hidden">
          {/* Left Panel - Conversation List */}
          <div className="w-[360px] flex-shrink-0 border-r border-slate-100 overflow-y-auto">
            <div className="p-4 border-b border-slate-100">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Conversations
              </p>
            </div>
            <div className="divide-y divide-slate-50">
              {conversations.map((app) => {
                const lastMessage = getLastMessage(app);
                const unread = getUnreadCount(app);
                const isActive = selectedApplicationId === app.id;

                return (
                  <button
                    key={app.id}
                    onClick={() => setSelectedApplicationId(app.id)}
                    className={cn(
                      'w-full text-left px-4 py-4 transition-colors duration-150',
                      isActive
                        ? 'bg-brand-50'
                        : 'hover:bg-slate-50'
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="font-mono text-xs font-semibold text-brand-600">
                            {app.id}
                          </span>
                          {unread > 0 && (
                            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-600 px-1.5 text-[10px] font-bold text-white">
                              {unread}
                            </span>
                          )}
                        </div>
                        <p
                          className={cn(
                            'text-sm truncate',
                            unread > 0 ? 'font-semibold text-slate-900' : 'font-medium text-slate-700'
                          )}
                        >
                          {app.customer.name}
                        </p>
                        <p className="text-xs text-slate-500 truncate mt-1">
                          {lastMessage.content}
                        </p>
                      </div>
                      <span className="text-[11px] text-slate-400 whitespace-nowrap flex-shrink-0">
                        {getTimeAgo(lastMessage.timestamp)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Panel - Chat */}
          <div className="flex-1 flex flex-col min-w-0">
            {selectedConversation ? (
              <Chat applicationId={selectedConversation.id} />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 mb-4">
                  <Inbox size={28} className="text-slate-400" />
                </div>
                <p className="text-lg font-semibold text-slate-700 mb-1">
                  Select a conversation
                </p>
                <p className="text-sm text-slate-500">
                  Choose a conversation from the left to view messages
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
