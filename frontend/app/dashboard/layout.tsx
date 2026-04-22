'use client'

import type { ReactNode } from 'react'
import { Sidebar } from '@/components/dashboard/sidebar'
import { Header } from '@/components/dashboard/header'
import { NewReviewModal } from '@/components/dashboard/new-review-modal'
import { ParticleBackground } from '@/components/particle-background'
import { AuthGuard } from '@/components/auth-guard'

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard>
      <div className="min-h-screen bg-background flex">
        {/* Subtle Background */}
        <div className="fixed inset-0 -z-10">
          <ParticleBackground variant="minimal" />
          <div className="absolute inset-0 grid-pattern opacity-10" />
        </div>

        {/* Sidebar */}
        <Sidebar />

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-h-screen">
          <Header />
          <main className="flex-1 p-6">
            {children}
          </main>
        </div>

        {/* Modals */}
        <NewReviewModal />
      </div>
    </AuthGuard>
  )
}
