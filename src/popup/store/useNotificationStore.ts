import { create } from 'zustand'
import type { GithubNotification } from '../../lib/github'

interface NotificationStore {
  notifications: GithubNotification[]
  loading: boolean
  error: string | null
  setNotifications: (notifications: GithubNotification[]) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  markRead: (id: string) => void
  markAllRead: () => void
}

export const useNotificationStore = create<NotificationStore>((set) => ({
  notifications: [],
  loading: false,
  error: null,
  setNotifications: (notifications) => set({ notifications }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  markRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, unread: false } : n
      ),
    })),
  markAllRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, unread: false })),
    })),
}))
