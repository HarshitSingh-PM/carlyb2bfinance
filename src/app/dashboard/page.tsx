'use client'

import { useMemo } from 'react'
import { useRouter } from 'next/navigation'
import {
  Bell,
  Car,
  FileText,
  CheckCircle,
  Wallet,
  Clock,
  TrendingUp,
  CreditCard,
  FileCheck,
  Truck,
  Send,
  Plus,
  Eye,
  ChevronRight,
  ThumbsUp,
  ThumbsDown,
  Activity,
  BarChart3,
  CircleDollarSign,
  ClipboardList,
} from 'lucide-react'
import { useApp } from '@/lib/store'
import { formatCurrency, formatDate, formatDateTime, getTimeAgo, getStatusLabel } from '@/lib/utils'
import { Application } from '@/lib/types'
import StatsCard from '@/components/stats-card'
import StatusBadge from '@/components/status-badge'

export default function DashboardPage() {
  const { state, updateApplication, addTimelineEvent } = useApp()
  const router = useRouter()
  const user = state.currentUser

  if (!user) return null

  const firstName = user.name.split(' ')[0]
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  const unreadNotifications = state.notifications.filter((n) => !n.read).length

  if (user.role === 'dealership') {
    return <DealershipDashboard />
  }
  if (user.role === 'sponsor') {
    return <SponsorDashboard />
  }
  if (user.role === 'bank') {
    return <BankDashboard />
  }

  return null
}

/* ─────────────────────────── Dealership Dashboard ─────────────────────────── */

function DealershipDashboard() {
  const { state } = useApp()
  const router = useRouter()
  const user = state.currentUser!
  const firstName = user.name.split(' ')[0]
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
  const unreadNotifications = state.notifications.filter((n) => !n.read).length

  const totalCars = state.cars.length
  const activeApplications = state.applications.filter(
    (a) => a.status !== 'delivered' && a.status !== 'customer_rejected' && a.status !== 'not_eligible'
  ).length
  const approvedLoans = state.applications.filter(
    (a) =>
      a.status === 'loan_offer_sent' ||
      a.status === 'customer_accepted' ||
      a.status === 'po_issued' ||
      a.status === 'documents_transferred' ||
      a.status === 'delivery_note_requested' ||
      a.status === 'delivery_note_issued' ||
      a.status === 'delivered'
  ).length

  const recentApplications = [...state.applications]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5)

  const getCar = (carId: string) => state.cars.find((c) => c.id === carId)

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Welcome back, {firstName}
          </h1>
          <p className="mt-1 text-sm text-slate-500">{today}</p>
        </div>
        <button className="relative rounded-xl border border-slate-200 bg-white p-3 shadow-soft transition-all hover:shadow-md">
          <Bell size={20} className="text-slate-600" />
          {unreadNotifications > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
              {unreadNotifications}
            </span>
          )}
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Cars"
          value={totalCars}
          icon={<Car size={22} />}
          gradient="from-blue-500 to-cyan-500"
          change="+3 this month"
          changeType="positive"
        />
        <StatsCard
          title="Active Applications"
          value={activeApplications}
          icon={<FileText size={22} />}
          gradient="from-amber-500 to-orange-500"
          change="2 pending"
          changeType="neutral"
        />
        <StatsCard
          title="Approved Loans"
          value={approvedLoans}
          icon={<CheckCircle size={22} />}
          gradient="from-emerald-500 to-green-500"
          change="+1 this week"
          changeType="positive"
        />
        <StatsCard
          title="Wallet Balance"
          value={formatCurrency(state.wallet.balance)}
          icon={<Wallet size={22} />}
          gradient="from-purple-500 to-violet-500"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Applications */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-100 bg-white p-6 shadow-soft">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Recent Applications</h2>
            <button
              onClick={() => router.push('/dashboard/applications')}
              className="flex items-center gap-1 text-sm font-medium text-brand-600 transition-colors hover:text-brand-700"
            >
              View all
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="pb-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                    App ID
                  </th>
                  <th className="pb-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Customer
                  </th>
                  <th className="pb-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Car
                  </th>
                  <th className="pb-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Status
                  </th>
                  <th className="pb-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Amount
                  </th>
                  <th className="pb-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Updated
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {recentApplications.map((app) => {
                  const car = getCar(app.carId)
                  return (
                    <tr
                      key={app.id}
                      onClick={() => router.push(`/dashboard/applications/${app.id}`)}
                      className="group cursor-pointer transition-colors hover:bg-slate-50"
                    >
                      <td className="py-4 text-sm font-medium text-brand-600">{app.id}</td>
                      <td className="py-4 text-sm text-slate-700">{app.customer.name}</td>
                      <td className="py-4 text-sm text-slate-500">
                        {car ? `${car.make} ${car.model}` : '—'}
                      </td>
                      <td className="py-4">
                        <StatusBadge status={app.status} />
                      </td>
                      <td className="py-4 text-right text-sm font-medium text-slate-700">
                        {formatCurrency(app.loanAmount)}
                      </td>
                      <td className="py-4 text-right text-xs text-slate-400">
                        {getTimeAgo(app.updatedAt)}
                      </td>
                    </tr>
                  )
                })}
                {recentApplications.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-sm text-slate-400">
                      No applications yet. Create your first one!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-soft">
          <h2 className="mb-6 text-lg font-semibold text-slate-900">Quick Actions</h2>
          <div className="space-y-3">
            <button
              onClick={() => router.push('/dashboard/applications/new')}
              className="flex w-full items-center gap-3 rounded-xl border border-slate-100 bg-gradient-to-r from-brand-50 to-white p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100">
                <Plus size={20} className="text-brand-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800">New Application</p>
                <p className="text-xs text-slate-500">Start a financing request</p>
              </div>
            </button>

            <button
              onClick={() => router.push('/dashboard/inventory')}
              className="flex w-full items-center gap-3 rounded-xl border border-slate-100 bg-gradient-to-r from-blue-50 to-white p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100">
                <Car size={20} className="text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800">Add Car</p>
                <p className="text-xs text-slate-500">Add vehicle to inventory</p>
              </div>
            </button>

            <button
              onClick={() => router.push('/dashboard/wallet')}
              className="flex w-full items-center gap-3 rounded-xl border border-slate-100 bg-gradient-to-r from-purple-50 to-white p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-100">
                <Wallet size={20} className="text-purple-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800">Check Wallet</p>
                <p className="text-xs text-slate-500">View balance & transactions</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─────────────────────────── Sponsor Dashboard ─────────────────────────── */

function SponsorDashboard() {
  const { state, updateApplication, addTimelineEvent } = useApp()
  const router = useRouter()
  const user = state.currentUser!
  const firstName = user.name.split(' ')[0]
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
  const unreadNotifications = state.notifications.filter((n) => !n.read).length

  const pendingReview = state.applications.filter(
    (a) => a.status === 'pending_sponsor_approval'
  )
  const totalProcessed = state.applications.filter(
    (a) =>
      a.status === 'sponsor_approved' ||
      a.status === 'sponsor_rejected' ||
      a.status === 'forwarded_to_bank' ||
      a.status === 'loan_offer_sent' ||
      a.status === 'customer_accepted' ||
      a.status === 'customer_rejected' ||
      a.status === 'po_issued' ||
      a.status === 'documents_transferred' ||
      a.status === 'delivery_note_requested' ||
      a.status === 'delivery_note_issued' ||
      a.status === 'delivered'
  ).length

  const getCar = (carId: string) => state.cars.find((c) => c.id === carId)

  const recentTimeline = [...state.applications]
    .flatMap((app) =>
      app.timeline.map((event) => ({
        ...event,
        applicationId: app.id,
        customerName: app.customer.name,
      }))
    )
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 6)

  const handleApprove = (app: Application) => {
    updateApplication(app.id, {
      status: 'sponsor_approved',
      updatedAt: new Date().toISOString(),
    })
    addTimelineEvent(app.id, {
      id: `tl-${Date.now()}`,
      status: 'sponsor_approved',
      timestamp: new Date().toISOString(),
      actor: user.name,
      note: 'Application approved by sponsor.',
    })
  }

  const handleReject = (app: Application) => {
    updateApplication(app.id, {
      status: 'sponsor_rejected',
      updatedAt: new Date().toISOString(),
    })
    addTimelineEvent(app.id, {
      id: `tl-${Date.now()}`,
      status: 'sponsor_rejected',
      timestamp: new Date().toISOString(),
      actor: user.name,
      note: 'Application rejected by sponsor.',
    })
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Welcome back, {firstName}
          </h1>
          <p className="mt-1 text-sm text-slate-500">{today}</p>
        </div>
        <button className="relative rounded-xl border border-slate-200 bg-white p-3 shadow-soft transition-all hover:shadow-md">
          <Bell size={20} className="text-slate-600" />
          {unreadNotifications > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
              {unreadNotifications}
            </span>
          )}
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Pending Review"
          value={pendingReview.length}
          icon={<Clock size={22} />}
          gradient="from-amber-500 to-orange-500"
          change="Needs attention"
          changeType="neutral"
        />
        <StatsCard
          title="Approved Today"
          value={0}
          icon={<ThumbsUp size={22} />}
          gradient="from-emerald-500 to-green-500"
        />
        <StatsCard
          title="Total Processed"
          value={totalProcessed}
          icon={<BarChart3 size={22} />}
          gradient="from-blue-500 to-indigo-500"
          change="+2 this week"
          changeType="positive"
        />
        <StatsCard
          title="Approval Rate"
          value="87%"
          icon={<TrendingUp size={22} />}
          gradient="from-purple-500 to-violet-500"
          change="Above target"
          changeType="positive"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Pending Applications */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-100 bg-white p-6 shadow-soft">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Pending Applications</h2>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
              {pendingReview.length} pending
            </span>
          </div>

          <div className="space-y-4">
            {pendingReview.map((app) => {
              const car = getCar(app.carId)
              return (
                <div
                  key={app.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 p-4 transition-all hover:border-slate-200 hover:shadow-sm"
                >
                  <div
                    className="flex-1 cursor-pointer"
                    onClick={() => router.push(`/dashboard/applications/${app.id}`)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-50 text-sm font-bold text-amber-600">
                        {app.customer.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800">{app.customer.name}</p>
                        <p className="text-xs text-slate-500">
                          {app.id} &middot; {car ? `${car.make} ${car.model}` : '—'} &middot;{' '}
                          {formatCurrency(app.loanAmount)}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleApprove(app)}
                      className="flex h-9 items-center gap-1.5 rounded-lg bg-emerald-50 px-3 text-xs font-semibold text-emerald-600 transition-all hover:bg-emerald-100"
                    >
                      <ThumbsUp size={14} />
                      Approve
                    </button>
                    <button
                      onClick={() => handleReject(app)}
                      className="flex h-9 items-center gap-1.5 rounded-lg bg-red-50 px-3 text-xs font-semibold text-red-600 transition-all hover:bg-red-100"
                    >
                      <ThumbsDown size={14} />
                      Reject
                    </button>
                  </div>
                </div>
              )
            })}
            {pendingReview.length === 0 && (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 mb-3">
                  <CheckCircle size={24} className="text-emerald-500" />
                </div>
                <p className="text-sm font-medium text-slate-600">All caught up!</p>
                <p className="text-xs text-slate-400 mt-1">No applications pending review</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-soft">
          <h2 className="mb-6 text-lg font-semibold text-slate-900">Recent Activity</h2>
          <div className="space-y-4">
            {recentTimeline.map((event, index) => (
              <div key={event.id} className="flex gap-3">
                <div className="relative flex flex-col items-center">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100">
                    <Activity size={14} className="text-slate-500" />
                  </div>
                  {index < recentTimeline.length - 1 && (
                    <div className="mt-1 h-full w-px bg-slate-100" />
                  )}
                </div>
                <div className="flex-1 pb-4">
                  <p className="text-sm text-slate-700">
                    <span className="font-medium">{event.customerName}</span>
                    {' — '}
                    {getStatusLabel(event.status)}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">{getTimeAgo(event.timestamp)}</p>
                </div>
              </div>
            ))}
            {recentTimeline.length === 0 && (
              <p className="py-8 text-center text-sm text-slate-400">No recent activity</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─────────────────────────── Bank Dashboard ─────────────────────────── */

function BankDashboard() {
  const { state } = useApp()
  const router = useRouter()
  const user = state.currentUser!
  const firstName = user.name.split(' ')[0]
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
  const unreadNotifications = state.notifications.filter((n) => !n.read).length

  const activeLoans = state.applications.filter(
    (a) =>
      a.status === 'customer_accepted' ||
      a.status === 'po_issued' ||
      a.status === 'documents_transferred' ||
      a.status === 'delivery_note_requested' ||
      a.status === 'delivery_note_issued' ||
      a.status === 'delivered'
  ).length

  const pendingOffers = state.applications.filter(
    (a) => a.status === 'loan_offer_sent'
  ).length

  const posIssued = state.applications.filter(
    (a) => a.status === 'po_issued' || a.status === 'documents_transferred' || a.status === 'delivery_note_requested' || a.status === 'delivery_note_issued' || a.status === 'delivered'
  ).length

  const deliveryNotes = state.applications.filter(
    (a) => a.status === 'delivery_note_issued' || a.status === 'delivered'
  ).length

  const applicationsRequiringAction = state.applications.filter(
    (a) => a.status === 'forwarded_to_bank' || a.status === 'customer_accepted'
  )

  const recentLoanOffers = state.applications
    .filter(
      (a) =>
        a.status === 'loan_offer_sent' ||
        a.status === 'customer_accepted' ||
        a.status === 'customer_rejected'
    )
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5)

  const getCar = (carId: string) => state.cars.find((c) => c.id === carId)

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Welcome back, {firstName}
          </h1>
          <p className="mt-1 text-sm text-slate-500">{today}</p>
        </div>
        <button className="relative rounded-xl border border-slate-200 bg-white p-3 shadow-soft transition-all hover:shadow-md">
          <Bell size={20} className="text-slate-600" />
          {unreadNotifications > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
              {unreadNotifications}
            </span>
          )}
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Active Loans"
          value={activeLoans}
          icon={<CircleDollarSign size={22} />}
          gradient="from-emerald-500 to-green-500"
          change="+1 this month"
          changeType="positive"
        />
        <StatsCard
          title="Pending Offers"
          value={pendingOffers}
          icon={<Send size={22} />}
          gradient="from-amber-500 to-orange-500"
          change="Awaiting response"
          changeType="neutral"
        />
        <StatsCard
          title="POs Issued"
          value={posIssued}
          icon={<FileCheck size={22} />}
          gradient="from-blue-500 to-indigo-500"
        />
        <StatsCard
          title="Delivery Notes"
          value={deliveryNotes}
          icon={<Truck size={22} />}
          gradient="from-purple-500 to-violet-500"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Applications Requiring Action */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-soft">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Requiring Action</h2>
            <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
              {applicationsRequiringAction.length} items
            </span>
          </div>

          <div className="space-y-3">
            {applicationsRequiringAction.map((app) => {
              const car = getCar(app.carId)
              return (
                <div
                  key={app.id}
                  onClick={() => router.push(`/dashboard/applications/${app.id}`)}
                  className="flex items-center justify-between rounded-xl border border-slate-100 p-4 cursor-pointer transition-all hover:border-slate-200 hover:shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-600">
                      {app.customer.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{app.customer.name}</p>
                      <p className="text-xs text-slate-500">
                        {app.id} &middot; {car ? `${car.make} ${car.model}` : '—'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={app.status} />
                    <ChevronRight size={16} className="text-slate-400" />
                  </div>
                </div>
              )
            })}
            {applicationsRequiringAction.length === 0 && (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 mb-3">
                  <CheckCircle size={24} className="text-emerald-500" />
                </div>
                <p className="text-sm font-medium text-slate-600">No pending actions</p>
                <p className="text-xs text-slate-400 mt-1">All applications are up to date</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Loan Offers */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-soft">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Recent Loan Offers</h2>
            <button
              onClick={() => router.push('/dashboard/applications')}
              className="flex items-center gap-1 text-sm font-medium text-brand-600 transition-colors hover:text-brand-700"
            >
              View all
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="space-y-3">
            {recentLoanOffers.map((app) => {
              const car = getCar(app.carId)
              return (
                <div
                  key={app.id}
                  onClick={() => router.push(`/dashboard/applications/${app.id}`)}
                  className="cursor-pointer rounded-xl border border-slate-100 p-4 transition-all hover:border-slate-200 hover:shadow-sm"
                >
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-semibold text-slate-800">{app.customer.name}</p>
                    <StatusBadge status={app.status} />
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-slate-500">
                      {car ? `${car.year} ${car.make} ${car.model}` : '—'}
                    </p>
                    <p className="text-sm font-bold text-slate-700">
                      {formatCurrency(app.loanAmount)}
                    </p>
                  </div>
                  <div className="mt-2 flex items-center gap-4 text-xs text-slate-400">
                    <span>{app.interestRate}% rate</span>
                    <span>{app.loanTerm} months</span>
                    <span>{formatCurrency(app.monthlyPayment)}/mo</span>
                  </div>
                </div>
              )
            })}
            {recentLoanOffers.length === 0 && (
              <p className="py-8 text-center text-sm text-slate-400">No recent loan offers</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
