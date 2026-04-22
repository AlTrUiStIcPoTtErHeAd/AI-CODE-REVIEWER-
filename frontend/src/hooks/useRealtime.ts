'use client'

import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { connectSocket, disconnectSocket } from '@/src/lib/socket'
import { useAuthStore } from '@/src/stores/auth.store'
import { useNotificationStore } from '@/src/stores/notification.store'

export const useRealtime = () => {
  const queryClient = useQueryClient()
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const upsertNotification = useNotificationStore((s) => s.upsertNotification)

  useEffect(() => {
    if (!isAuthenticated) {
      disconnectSocket()
      return
    }

    const socket = connectSocket()

    socket.on('notification', (payload) => {
      upsertNotification(payload)
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
    })
    socket.on('review-completed', () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', 'history'] })
      queryClient.invalidateQueries({ queryKey: ['analytics'] })
    })
    socket.on('pr-review-completed', () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', 'history'] })
    })
    socket.on('security-scan-completed', () => {
      queryClient.invalidateQueries({ queryKey: ['analytics'] })
    })
    socket.on('team-activity', () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] })
    })

    return () => {
      socket.off('notification')
      socket.off('review-completed')
      socket.off('pr-review-completed')
      socket.off('security-scan-completed')
      socket.off('team-activity')
    }
  }, [isAuthenticated, queryClient, upsertNotification])
}
