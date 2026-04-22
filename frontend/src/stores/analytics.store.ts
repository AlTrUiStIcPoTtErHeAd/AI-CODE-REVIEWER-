'use client'

import { create } from 'zustand'

interface AnalyticsState {
  selectedPeriod: 'weekly' | 'monthly'
  selectedTeamId: string | null
  setSelectedPeriod: (value: AnalyticsState['selectedPeriod']) => void
  setSelectedTeamId: (value: string | null) => void
}

export const useAnalyticsStore = create<AnalyticsState>((set) => ({
  selectedPeriod: 'weekly',
  selectedTeamId: null,
  setSelectedPeriod: (value) => set({ selectedPeriod: value }),
  setSelectedTeamId: (value) => set({ selectedTeamId: value }),
}))
