'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { FileText, Search, ChevronRight, Inbox } from 'lucide-react';
import { useApp } from '@/lib/store';
import { cn, formatCurrency, getTimeAgo } from '@/lib/utils';
import { ApplicationStatus } from '@/lib/types';
import StatusBadge from '@/components/status-badge';

type FilterTab = 'all' | 'pending' | 'in_progress' | 'approved' | 'completed';

const filterTabs: { key: FilterTab; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'approved', label: 'Approved' },
  { key: 'completed', label: 'Completed' },
];

const statusGroups: Record<FilterTab, ApplicationStatus[]> = {
  all: [],
  pending: [
    'draft',
    'eligibility_check',
    'eligible',
    'documents_submitted',
    'pending_sponsor_approval',
  ],
  in_progress: [
    'sponsor_approved',
    'forwarded_to_bank',
    'loan_offer_sent',
    'customer_accepted',
  ],
  approved: [
    'po_issued',
    'documents_transferred',
    'delivery_note_requested',
    'delivery_note_issued',
  ],
  completed: [
    'delivered',
    'sponsor_rejected',
    'not_eligible',
    'customer_rejected',
  ],
};

export default function ApplicationsPage() {
  const router = useRouter();
  const { state } = useApp();
  const { applications, cars, currentUser } = state;

  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const visibleApplications = useMemo(() => {
    let filtered = applications;

    // Role-based filtering: dealers see only their apps
    if (currentUser?.role === 'dealership') {
      filtered = filtered.filter((app) => app.dealershipId === currentUser.id);
    }

    // Status group filtering
    if (activeFilter !== 'all') {
      const allowedStatuses = statusGroups[activeFilter];
      filtered = filtered.filter((app) => allowedStatuses.includes(app.status));
    }

    // Search by customer name or application ID
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(
        (app) =>
          app.customer.name.toLowerCase().includes(query) ||
          app.id.toLowerCase().includes(query)
      );
    }

    // Sort by most recently updated first
    return [...filtered].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }, [applications, currentUser, activeFilter, searchQuery]);

  const getCarInfo = (carId: string) => {
    const car = cars.find((c) => c.id === carId);
    if (!car) return 'Unknown Vehicle';
    return `${car.make} ${car.model}`;
  };

  const filterCounts = useMemo(() => {
    let baseApps = applications;
    if (currentUser?.role === 'dealership') {
      baseApps = baseApps.filter((app) => app.dealershipId === currentUser.id);
    }

    return {
      all: baseApps.length,
      pending: baseApps.filter((app) => statusGroups.pending.includes(app.status)).length,
      in_progress: baseApps.filter((app) => statusGroups.in_progress.includes(app.status)).length,
      approved: baseApps.filter((app) => statusGroups.approved.includes(app.status)).length,
      completed: baseApps.filter((app) => statusGroups.completed.includes(app.status)).length,
    };
  }, [applications, currentUser]);

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50">
            <FileText size={20} className="text-brand-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Applications
            </h1>
            <p className="text-sm text-slate-500">
              {filterCounts.all} total application{filterCounts.all !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {filterTabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveFilter(tab.key)}
            className={cn(
              'flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium transition-all duration-200',
              activeFilter === tab.key
                ? 'bg-brand-600 text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 hover:text-slate-900'
            )}
          >
            {tab.label}
            <span
              className={cn(
                'ml-1 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-xs font-semibold',
                activeFilter === tab.key
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-100 text-slate-500'
              )}
            >
              {filterCounts[tab.key]}
            </span>
          </button>
        ))}
      </div>

      {/* Search Bar */}
      <div className="relative mb-6">
        <Search
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          type="text"
          placeholder="Search by customer name or application ID..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="input-field pl-11"
        />
      </div>

      {/* Applications List */}
      {visibleApplications.length === 0 ? (
        <div className="card flex flex-col items-center justify-center py-16">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 mb-4">
            <Inbox size={28} className="text-slate-400" />
          </div>
          <p className="text-lg font-semibold text-slate-700 mb-1">No applications found</p>
          <p className="text-sm text-slate-500">
            {searchQuery
              ? 'Try adjusting your search query'
              : 'No applications match the selected filter'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleApplications.map((app) => (
            <div
              key={app.id}
              onClick={() => router.push(`/dashboard/applications/${app.id}`)}
              className="card-hover flex items-center gap-4"
            >
              {/* App ID */}
              <div className="min-w-[100px]">
                <span className="font-mono text-sm font-semibold text-brand-600">
                  {app.id}
                </span>
              </div>

              {/* Customer Name */}
              <div className="min-w-[160px] flex-1">
                <p className="text-sm font-semibold text-slate-800">
                  {app.customer.name}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {getCarInfo(app.carId)}
                </p>
              </div>

              {/* Status */}
              <div className="min-w-[180px]">
                <StatusBadge status={app.status} />
              </div>

              {/* Loan Amount */}
              <div className="min-w-[120px] text-right">
                <p className="text-sm font-semibold text-slate-800">
                  {formatCurrency(app.loanAmount)}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">Loan Amount</p>
              </div>

              {/* Last Updated */}
              <div className="min-w-[100px] text-right">
                <p className="text-xs text-slate-500">{getTimeAgo(app.updatedAt)}</p>
              </div>

              {/* Arrow */}
              <div className="flex-shrink-0">
                <ChevronRight size={18} className="text-slate-400" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
