'use client';

import { Check, Circle, Clock } from 'lucide-react';
import { cn, getStatusLabel, formatDateTime, getTimeAgo } from '@/lib/utils';
import { TimelineEvent, ApplicationStatus } from '@/lib/types';

type TimelineProps = {
  events: TimelineEvent[];
  currentStatus: ApplicationStatus;
};

const ALL_STATUSES: ApplicationStatus[] = [
  'draft',
  'eligibility_check',
  'eligible',
  'documents_submitted',
  'pending_sponsor_approval',
  'sponsor_approved',
  'forwarded_to_bank',
  'loan_offer_sent',
  'customer_accepted',
  'po_issued',
  'documents_transferred',
  'delivery_note_requested',
  'delivery_note_issued',
  'delivered',
];

type EventState = 'completed' | 'current' | 'future';

function getEventState(
  status: ApplicationStatus,
  currentStatus: ApplicationStatus,
  events: TimelineEvent[]
): EventState {
  const currentIndex = ALL_STATUSES.indexOf(currentStatus);
  const statusIndex = ALL_STATUSES.indexOf(status);

  if (statusIndex < 0 || currentIndex < 0) return 'future';

  const hasEvent = events.some((e) => e.status === status);

  if (hasEvent && statusIndex < currentIndex) return 'completed';
  if (status === currentStatus) return 'current';
  if (statusIndex < currentIndex) return 'completed';
  return 'future';
}

function EventIndicator({ state }: { state: EventState }) {
  if (state === 'completed') {
    return (
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-white shadow-md shadow-emerald-200">
        <Check size={16} strokeWidth={3} />
      </div>
    );
  }

  if (state === 'current') {
    return (
      <div className="relative flex h-8 w-8 items-center justify-center">
        <div className="absolute h-8 w-8 animate-ping rounded-full bg-brand-400 opacity-20" />
        <div className="relative flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-white shadow-md shadow-brand-200">
          <Clock size={16} />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-slate-200 bg-white">
      <Circle size={10} className="text-slate-300" />
    </div>
  );
}

export default function Timeline({ events, currentStatus }: TimelineProps) {
  const eventMap = new Map(events.map((e) => [e.status, e]));

  return (
    <div className="relative">
      {ALL_STATUSES.map((status, index) => {
        const state = getEventState(status, currentStatus, events);
        const event = eventMap.get(status);
        const isLast = index === ALL_STATUSES.length - 1;

        return (
          <div key={status} className="relative flex gap-4">
            {/* Vertical line */}
            {!isLast && (
              <div
                className={cn(
                  'absolute left-[15px] top-8 h-full w-0.5',
                  state === 'completed' ? 'bg-emerald-300' : 'bg-slate-200'
                )}
              />
            )}

            {/* Indicator */}
            <div className="relative z-10 flex-shrink-0">
              <EventIndicator state={state} />
            </div>

            {/* Content */}
            <div
              className={cn(
                'flex-1 pb-8',
                state === 'future' && 'opacity-40'
              )}
            >
              <div className="flex flex-wrap items-center gap-2">
                <p
                  className={cn(
                    'text-sm font-semibold',
                    state === 'current'
                      ? 'text-brand-700'
                      : state === 'completed'
                        ? 'text-slate-800'
                        : 'text-slate-400'
                  )}
                >
                  {getStatusLabel(status)}
                </p>
                {state === 'current' && (
                  <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[10px] font-semibold text-brand-700">
                    Current
                  </span>
                )}
              </div>

              {event && (
                <div className="mt-1.5 space-y-1">
                  <p className="text-xs text-slate-500">
                    by <span className="font-medium text-slate-600">{event.actor}</span>
                  </p>
                  {event.note && (
                    <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-600">
                      {event.note}
                    </p>
                  )}
                  <p className="text-[11px] text-slate-400" title={formatDateTime(event.timestamp)}>
                    {formatDateTime(event.timestamp)} &middot; {getTimeAgo(event.timestamp)}
                  </p>
                </div>
              )}

              {!event && state === 'future' && (
                <p className="mt-1 text-xs text-slate-300">Pending</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
