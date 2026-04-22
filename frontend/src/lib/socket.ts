'use client'

import { io, Socket } from 'socket.io-client'
import { useAuthStore } from '@/src/stores/auth.store'

let socket: Socket | null = null

export const getSocket = () => {
  if (socket) {
    return socket
  }

  const baseUrl = process.env.NEXT_PUBLIC_SOCKET_URL ?? 'http://localhost:5000'
  socket = io(baseUrl, {
    transports: ['websocket', 'polling'],
    autoConnect: false,
    withCredentials: true,
  })

  return socket
}

export const connectSocket = () => {
  const instance = getSocket()
  const user = useAuthStore.getState().user
  if (!instance.connected) {
    instance.connect()
  }
  if (user?.id) {
    instance.emit('join-room', user.id)
  }
  return instance
}

export const disconnectSocket = () => {
  if (socket?.connected) {
    socket.disconnect()
  }
}
