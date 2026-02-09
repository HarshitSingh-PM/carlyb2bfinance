'use client';

import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

type StatsCardProps = {
  title: string;
  value: string | number;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  icon: React.ReactNode;
  gradient?: string;
};

const changeConfig = {
  positive: {
    icon: <TrendingUp size={14} />,
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
  },
  negative: {
    icon: <TrendingDown size={14} />,
    color: 'text-red-600',
    bg: 'bg-red-50',
  },
  neutral: {
    icon: <Minus size={14} />,
    color: 'text-slate-500',
    bg: 'bg-slate-50',
  },
};

export default function StatsCard({
  title,
  value,
  change,
  changeType = 'neutral',
  icon,
  gradient = 'from-brand-500 to-brand-700',
}: StatsCardProps) {
  const changeInfo = changeConfig[changeType];

  return (
    <div className="group rounded-2xl border border-slate-100 bg-white p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-glow">
      <div className="flex items-start justify-between">
        {/* Icon */}
        <div
          className={cn(
            'flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg transition-transform duration-300 group-hover:scale-110',
            gradient
          )}
        >
          {icon}
        </div>

        {/* Change indicator */}
        {change && (
          <div
            className={cn(
              'flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold',
              changeInfo.bg,
              changeInfo.color
            )}
          >
            {changeInfo.icon}
            {change}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="mt-4">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{value}</p>
      </div>
    </div>
  );
}
