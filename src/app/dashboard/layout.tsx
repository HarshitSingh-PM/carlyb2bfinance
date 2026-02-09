'use client'

import { useApp } from '@/lib/store'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import Sidebar from '@/components/sidebar'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { state } = useApp()
  const router = useRouter()

  useEffect(() => {
    if (!state.currentUser) {
      router.push('/')
    }
  }, [state.currentUser, router])

  if (!state.currentUser) return null

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <main className="flex-1 ml-[280px] p-8">
        {children}
      </main>
    </div>
  )
}
