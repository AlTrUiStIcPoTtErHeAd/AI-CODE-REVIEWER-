'use client'

import type { ReactNode } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { Sidebar } from '@/components/dashboard/sidebar'
import { Header } from '@/components/dashboard/header'
import { NewReviewModal } from '@/components/dashboard/new-review-modal'
import { ParticleBackground } from '@/components/particle-background'
import { useAppStore } from '@/stores/app-store'
import { getModeByRoute, type ReviewMode } from '@/lib/mode-config'

export default function ModesLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const { setReviewMode, reviewMode } = useAppStore()
  
  // Sync URL route to review mode state
  useEffect(() => {
    const modeFromRoute = getModeByRoute(pathname)
    if (modeFromRoute !== reviewMode) {
      setReviewMode(modeFromRoute)
    }
  }, [pathname, reviewMode, setReviewMode])

  return (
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
  )
}
