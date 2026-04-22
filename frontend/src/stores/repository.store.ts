'use client'

import { create } from 'zustand'

interface RepositoryState {
  selectedRepositoryId: string | null
  searchQuery: string
  setSelectedRepositoryId: (id: string | null) => void
  setSearchQuery: (query: string) => void
}

export const useRepositoryStore = create<RepositoryState>((set) => ({
  selectedRepositoryId: null,
  searchQuery: '',
  setSelectedRepositoryId: (id) => set({ selectedRepositoryId: id }),
  setSearchQuery: (query) => set({ searchQuery: query }),
}))
