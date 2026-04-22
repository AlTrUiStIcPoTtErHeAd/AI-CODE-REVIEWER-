'use client'

import { create } from 'zustand'

interface ReviewState {
  activeReviewId: string | null
  currentReviewMode: 'student' | 'interview' | 'startup' | 'production' | 'enterprise'
  setActiveReviewId: (id: string | null) => void
  setCurrentReviewMode: (mode: ReviewState['currentReviewMode']) => void
}

export const useReviewStore = create<ReviewState>((set) => ({
  activeReviewId: null,
  currentReviewMode: 'student',
  setActiveReviewId: (id) => set({ activeReviewId: id }),
  setCurrentReviewMode: (mode) => set({ currentReviewMode: mode }),
}))
