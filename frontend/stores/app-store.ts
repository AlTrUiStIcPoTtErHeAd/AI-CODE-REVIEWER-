import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { type ReviewMode, getModeConfig, type ModeConfig } from '@/lib/mode-config'

export type { ReviewMode } from '@/lib/mode-config'
export { getModeConfig, modeConfigs, reviewModes } from '@/lib/mode-config'

interface AppState {
  // Sidebar
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
  toggleSidebar: () => void
  
  // Review Mode
  reviewMode: ReviewMode
  setReviewMode: (mode: ReviewMode) => void
  getModeConfig: () => ModeConfig
  
  // Command Palette
  commandPaletteOpen: boolean
  setCommandPaletteOpen: (open: boolean) => void
  
  // Notification Panel
  notificationPanelOpen: boolean
  setNotificationPanelOpen: (open: boolean) => void
  
  // Search Modal
  searchModalOpen: boolean
  setSearchModalOpen: (open: boolean) => void
  
  // New Review Modal
  newReviewModalOpen: boolean
  setNewReviewModalOpen: (open: boolean) => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Sidebar
      sidebarOpen: true,
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      
      // Review Mode
      reviewMode: 'student',
      setReviewMode: (mode) => set({ reviewMode: mode }),
      getModeConfig: () => getModeConfig(get().reviewMode),
      
      // Command Palette
      commandPaletteOpen: false,
      setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
      
      // Notification Panel
      notificationPanelOpen: false,
      setNotificationPanelOpen: (open) => set({ notificationPanelOpen: open }),
      
      // Search Modal
      searchModalOpen: false,
      setSearchModalOpen: (open) => set({ searchModalOpen: open }),
      
      // New Review Modal
      newReviewModalOpen: false,
      setNewReviewModalOpen: (open) => set({ newReviewModalOpen: open }),
    }),
    {
      name: 'codesage-storage',
      partialize: (state) => ({ 
        reviewMode: state.reviewMode,
        sidebarOpen: state.sidebarOpen,
      }),
    }
  )
)

// Legacy export for backwards compatibility
export const reviewModeConfig = {
  student: getModeConfig('student'),
  interview: getModeConfig('interview'),
  production: getModeConfig('production'),
  startup: getModeConfig('startup'),
  enterprise: getModeConfig('enterprise'),
}
