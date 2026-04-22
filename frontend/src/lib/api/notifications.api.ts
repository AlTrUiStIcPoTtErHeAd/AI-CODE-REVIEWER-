import { api } from '@/src/lib/api/axios'
import { ApiEnvelope } from '@/src/lib/api/types'
import { NotificationItem } from '@/src/stores/notification.store'

export const notificationsApi = {
  getAll: async () => {
    const response = await api.get<ApiEnvelope<{ notifications: NotificationItem[] }>>('/notifications')
    return response.data.data.notifications
  },
  markRead: async (id: string) => {
    await api.patch(`/notifications/${id}/read`)
  },
  remove: async (id: string) => {
    await api.delete(`/notifications/${id}`)
  },
}
