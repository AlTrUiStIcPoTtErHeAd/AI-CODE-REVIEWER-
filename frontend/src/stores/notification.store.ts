'use client'

import { create } from 'zustand'

export interface NotificationItem {
  id: string
  title: string
  message: string
  type: string
  isRead: boolean
  createdAt: string
  link?: string | null
}

interface NotificationState {
  notifications: NotificationItem[]
  setNotifications: (items: NotificationItem[]) => void
  upsertNotification: (item: NotificationItem) => void
}

export const useNotificationStore = create<NotificationState>((set) => ({
  notifications: [],
  setNotifications: (items) => set({ notifications: items }),
  upsertNotification: (item) =>
    set((state) => {
      const existingIndex = state.notifications.findIndex((n) => n.id === item.id)
      if (existingIndex === -1) {
        return { notifications: [item, ...state.notifications] }
      }
      const next = [...state.notifications]
      next[existingIndex] = item
      return { notifications: next }
    }),
}))
