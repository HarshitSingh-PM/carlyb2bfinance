'use client'

import { useMemo } from 'react'
import {
  Wallet,
  TrendingDown,
  CreditCard,
  BarChart3,
  Info,
  ArrowDownLeft,
  ArrowUpRight,
  Receipt,
  CalendarDays,
} from 'lucide-react'
import { useApp } from '@/lib/store'
import { formatCurrency, formatDate, formatDateTime, cn } from '@/lib/utils'
import { WalletTransaction } from '@/lib/types'

export default function WalletPage() {
  const { state } = useApp()
  const { wallet } = state

  const sortedTransactions = useMemo(
    () =>
      [...wallet.transactions].sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      ),
    [wallet.transactions]
  )

  const totalSpent = useMemo(
    () =>
      wallet.transactions
        .filter((t) => t.type === 'debit')
        .reduce((sum, t) => sum + t.amount, 0),
    [wallet.transactions]
  )

  const checksThisMonth = useMemo(() => {
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    return wallet.transactions.filter(
      (t) => t.type === 'debit' && new Date(t.timestamp) >= startOfMonth
    ).length
  }, [wallet.transactions])

  const totalMonths = useMemo(() => {
    if (wallet.transactions.length === 0) return 1
    const timestamps = wallet.transactions.map((t) => new Date(t.timestamp).getTime())
    const earliest = Math.min(...timestamps)
    const latest = Math.max(...timestamps)
    const diffMonths =
      (new Date(latest).getFullYear() - new Date(earliest).getFullYear()) * 12 +
      (new Date(latest).getMonth() - new Date(earliest).getMonth())
    return Math.max(diffMonths, 1)
  }, [wallet.transactions])

  const averageMonthlySpend = Math.round(totalSpent / totalMonths)

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Wallet & Billing</h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your balance and view transaction history
        </p>
      </div>

      {/* Balance Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 p-8 text-white shadow-xl shadow-brand-500/20">
        {/* Background decorative elements */}
        <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/5" />
        <div className="absolute -bottom-8 -left-8 h-32 w-32 rounded-full bg-white/5" />
        <div className="absolute right-1/4 top-1/2 h-20 w-20 rounded-full bg-white/5" />

        <div className="relative">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm">
              <Wallet size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-brand-200">Available Balance</p>
              <p className="text-xs text-brand-300">Riyadh Cars Dealership</p>
            </div>
          </div>

          <div className="mb-6">
            <p className="text-5xl font-bold tracking-tight">
              SAR{' '}
              <span>
                {wallet.balance.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
            </p>
          </div>

          {/* Info note */}
          <div className="flex items-center gap-2 rounded-xl bg-white/10 backdrop-blur-sm px-4 py-3">
            <Info size={16} className="text-brand-200 flex-shrink-0" />
            <p className="text-sm text-brand-100">
              Each eligibility check costs <span className="font-semibold">SAR 10.00</span>
            </p>
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-soft">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50">
              <TrendingDown size={20} className="text-red-500" />
            </div>
            <p className="text-sm font-medium text-slate-500">Total Spent</p>
          </div>
          <p className="text-2xl font-bold text-slate-900">{formatCurrency(totalSpent)}</p>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-soft">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50">
              <Receipt size={20} className="text-blue-500" />
            </div>
            <p className="text-sm font-medium text-slate-500">Checks This Month</p>
          </div>
          <p className="text-2xl font-bold text-slate-900">{checksThisMonth}</p>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-soft">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50">
              <BarChart3 size={20} className="text-purple-500" />
            </div>
            <p className="text-sm font-medium text-slate-500">Avg. Monthly Spend</p>
          </div>
          <p className="text-2xl font-bold text-slate-900">{formatCurrency(averageMonthlySpend)}</p>
        </div>
      </div>

      {/* Transaction History */}
      <div className="rounded-2xl border border-slate-100 bg-white shadow-soft">
        <div className="border-b border-slate-100 px-6 py-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Transaction History</h2>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
              {sortedTransactions.length} transactions
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Date
                </th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Description
                </th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Application
                </th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Type
                </th>
                <th className="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {sortedTransactions.map((txn, index) => (
                <tr
                  key={txn.id}
                  className={cn(
                    'transition-colors hover:bg-slate-50',
                    index % 2 === 1 ? 'bg-slate-50/30' : 'bg-white'
                  )}
                >
                  <td className="whitespace-nowrap px-6 py-4">
                    <div className="flex items-center gap-2">
                      <CalendarDays size={14} className="text-slate-400" />
                      <span className="text-sm text-slate-600">{formatDate(txn.timestamp)}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-slate-700">{txn.description}</p>
                  </td>
                  <td className="px-6 py-4">
                    {txn.applicationId ? (
                      <span className="inline-flex items-center rounded-md bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-600">
                        {txn.applicationId}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">--</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',
                        txn.type === 'debit'
                          ? 'bg-red-50 text-red-600'
                          : 'bg-emerald-50 text-emerald-600'
                      )}
                    >
                      {txn.type === 'debit' ? (
                        <ArrowUpRight size={12} />
                      ) : (
                        <ArrowDownLeft size={12} />
                      )}
                      {txn.type === 'debit' ? 'Debit' : 'Credit'}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-right">
                    <span
                      className={cn(
                        'text-sm font-semibold',
                        txn.type === 'debit' ? 'text-red-600' : 'text-emerald-600'
                      )}
                    >
                      {txn.type === 'debit' ? '-' : '+'}
                      {formatCurrency(txn.amount)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {sortedTransactions.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 mb-3">
              <CreditCard size={24} className="text-slate-400" />
            </div>
            <p className="text-sm font-medium text-slate-600">No transactions yet</p>
            <p className="mt-1 text-xs text-slate-400">
              Transactions will appear here when you use wallet services
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
