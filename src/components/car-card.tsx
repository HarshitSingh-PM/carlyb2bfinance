'use client';

import { cn, formatCurrency } from '@/lib/utils';
import { Car, CarStatus } from '@/lib/types';

type CarCardProps = {
  car: Car;
  onClick?: () => void;
  selected?: boolean;
  compact?: boolean;
};

const statusConfig: Record<CarStatus, { label: string; color: string }> = {
  available: { label: 'Available', color: 'bg-emerald-100 text-emerald-700' },
  reserved: { label: 'Reserved', color: 'bg-amber-100 text-amber-700' },
  sold: { label: 'Sold', color: 'bg-red-100 text-red-700' },
};

const brandGradients: Record<string, string> = {
  Toyota: 'from-red-400 to-red-600',
  Honda: 'from-blue-400 to-blue-600',
  BMW: 'from-slate-600 to-slate-800',
  Mercedes: 'from-slate-500 to-slate-700',
  Hyundai: 'from-sky-400 to-sky-600',
  Kia: 'from-orange-400 to-orange-600',
  Nissan: 'from-rose-400 to-rose-600',
  Chevrolet: 'from-yellow-400 to-yellow-600',
  Ford: 'from-blue-500 to-blue-700',
  default: 'from-brand-400 to-brand-700',
};

function getGradient(make: string): string {
  return brandGradients[make] || brandGradients.default;
}

export default function CarCard({ car, onClick, selected = false, compact = false }: CarCardProps) {
  const statusInfo = statusConfig[car.status];

  if (compact) {
    return (
      <div
        onClick={onClick}
        className={cn(
          'group flex cursor-pointer items-center gap-4 rounded-xl border bg-white p-3 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-soft',
          selected
            ? 'border-brand-300 ring-2 ring-brand-500 shadow-glow'
            : 'border-slate-200 hover:border-slate-300'
        )}
      >
        {/* Mini image */}
        <div
          className={cn(
            'flex h-16 w-20 flex-shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-2xl',
            getGradient(car.make)
          )}
        >
          <span className="drop-shadow-md">&#128663;</span>
        </div>

        {/* Info */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-sm font-semibold text-slate-800">
              {car.make} {car.model}
            </p>
            <span
              className={cn(
                'flex-shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium',
                statusInfo.color
              )}
            >
              {statusInfo.label}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            {car.year} &middot; {car.color} &middot; {car.mileage.toLocaleString()} km
          </p>
          <p className="mt-1 text-sm font-bold text-brand-600">{formatCurrency(car.price)}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className={cn(
        'group cursor-pointer overflow-hidden rounded-2xl border bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-soft',
        selected
          ? 'border-brand-300 ring-2 ring-brand-500 shadow-glow'
          : 'border-slate-200 hover:border-slate-300'
      )}
    >
      {/* Image Placeholder */}
      <div
        className={cn(
          'relative flex h-44 items-center justify-center bg-gradient-to-br',
          getGradient(car.make)
        )}
      >
        <span className="text-6xl drop-shadow-lg transition-transform duration-300 group-hover:scale-110">
          &#128663;
        </span>

        {/* Status Badge */}
        <span
          className={cn(
            'absolute right-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold shadow-md',
            statusInfo.color
          )}
        >
          {statusInfo.label}
        </span>

        {/* Year Badge */}
        <span className="absolute left-3 top-3 rounded-full bg-black/30 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
          {car.year}
        </span>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-800">
              {car.make} {car.model}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <span className="inline-block h-2 w-2 rounded-full bg-slate-300" />
                {car.color}
              </span>
              <span>&middot;</span>
              <span>{car.mileage.toLocaleString()} km</span>
            </div>
          </div>
        </div>

        {/* Price */}
        <div className="mt-3 flex items-center justify-between">
          <p className="text-lg font-bold text-brand-600">{formatCurrency(car.price)}</p>
        </div>

        {/* VIN */}
        <div className="mt-3 rounded-lg bg-slate-50 px-3 py-2">
          <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">VIN</p>
          <p className="mt-0.5 font-mono text-xs text-slate-600">{car.vin}</p>
        </div>
      </div>
    </div>
  );
}
