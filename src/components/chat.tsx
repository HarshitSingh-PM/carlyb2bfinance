'use client';

import { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send } from 'lucide-react';
import { useApp } from '@/lib/store';
import { cn, formatDateTime, getTimeAgo, generateId } from '@/lib/utils';
import { Message, UserRole } from '@/lib/types';

type ChatProps = {
  applicationId: string;
};

const roleAvatars: Record<UserRole, string> = {
  dealership: '🏪',
  sponsor: '🏢',
  bank: '🏦',
};

const roleBadgeColors: Record<UserRole, string> = {
  dealership: 'bg-blue-100 text-blue-700',
  sponsor: 'bg-purple-100 text-purple-700',
  bank: 'bg-emerald-100 text-emerald-700',
};

function MessageBubble({
  message,
  isOwn,
}: {
  message: Message;
  isOwn: boolean;
}) {
  return (
    <div className={cn('flex gap-3', isOwn ? 'flex-row-reverse' : 'flex-row')}>
      {/* Avatar */}
      <div
        className={cn(
          'flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-lg',
          isOwn ? 'bg-brand-100' : 'bg-slate-100'
        )}
      >
        {roleAvatars[message.senderRole]}
      </div>

      {/* Content */}
      <div className={cn('max-w-[75%] space-y-1', isOwn ? 'items-end' : 'items-start')}>
        {/* Name and meta */}
        <div
          className={cn(
            'flex flex-wrap items-center gap-2',
            isOwn ? 'justify-end' : 'justify-start'
          )}
        >
          <span className="text-xs font-semibold text-slate-700">{message.senderName}</span>
          <span
            className={cn(
              'rounded-full px-1.5 py-0.5 text-[10px] font-medium capitalize',
              roleBadgeColors[message.senderRole]
            )}
          >
            {message.senderRole}
          </span>
          <span className="text-[11px] text-slate-400" title={formatDateTime(message.timestamp)}>
            {getTimeAgo(message.timestamp)}
          </span>
        </div>

        {/* Bubble */}
        <div
          className={cn(
            'rounded-2xl px-4 py-2.5 text-sm leading-relaxed',
            isOwn
              ? 'rounded-br-md bg-brand-600 text-white'
              : 'rounded-bl-md bg-slate-100 text-slate-800'
          )}
        >
          {message.content}
        </div>
      </div>
    </div>
  );
}

export default function Chat({ applicationId }: ChatProps) {
  const { state, addMessage } = useApp();
  const currentUser = state.currentUser;
  const [inputValue, setInputValue] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  const application = state.applications?.find((a: any) => a.id === applicationId);
  const messages: Message[] = application?.messages || [];

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages.length]);

  const handleSend = () => {
    if (!inputValue.trim() || !currentUser) return;

    addMessage(applicationId, {
      id: generateId(),
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderRole: currentUser.role,
      content: inputValue.trim(),
      timestamp: new Date().toISOString(),
      read: false,
    });

    setInputValue('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/50 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-100 text-brand-600">
            <MessageSquare size={18} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-800">Messages</h3>
            <p className="text-xs text-slate-500">
              {messages.length} message{messages.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
      </div>

      {/* Messages List */}
      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-4" style={{ maxHeight: '24rem' }}>
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
              <MessageSquare size={24} className="text-slate-400" />
            </div>
            <p className="text-sm font-medium text-slate-500">No messages yet.</p>
            <p className="mt-1 text-xs text-slate-400">Start the conversation!</p>
          </div>
        ) : (
          messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              isOwn={msg.senderId === currentUser?.id}
            />
          ))
        )}
      </div>

      {/* Input Area */}
      <div className="border-t border-slate-100 bg-slate-50/30 px-4 py-3">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 outline-none transition-all focus:border-brand-300 focus:ring-2 focus:ring-brand-100"
          />
          <button
            onClick={handleSend}
            disabled={!inputValue.trim()}
            className={cn(
              'flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-200',
              inputValue.trim()
                ? 'bg-brand-600 text-white shadow-md hover:bg-brand-700 hover:shadow-lg active:scale-95'
                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
            )}
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
