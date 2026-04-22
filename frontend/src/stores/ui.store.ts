'use client'

import { create } from 'zustand'

interface UiState {
  sidebarOpen: boolean
  theme: 'light' | 'dark' | 'system'
  setSidebarOpen: (value: boolean) => void
  setTheme: (value: UiState['theme']) => void
}

export const useUiStore = create<UiState>((set) => ({
  sidebarOpen: true,
  theme: 'dark',
  setSidebarOpen: (value) => set({ sidebarOpen: value }),
  setTheme: (value) => set({ theme: value }),
}))
