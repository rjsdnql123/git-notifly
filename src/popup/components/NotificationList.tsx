import { useEffect } from 'react'
import { useNotificationStore } from '../store/useNotificationStore'
import { fetchNotifications } from '../../lib/github'
import { getToken } from '../../lib/auth'
import NotificationCard from './NotificationCard'

export default function NotificationList() {
  const { notifications, loading, error, setNotifications, setLoading, setError } =
    useNotificationStore()

  useEffect(() => {
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const token = await getToken()
        if (!token) { setError('로그인이 필요합니다.'); return }
        const data = await fetchNotifications(token)
        setNotifications(data)
      } catch (e) {
        setError('알림을 불러오지 못했습니다.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="w-5 h-5 border-2 border-accent-pr border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center text-sm text-gray-400 px-4 text-center">
        {error}
      </div>
    )
  }

  if (notifications.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-2 text-gray-500">
        <span className="text-3xl">🎉</span>
        <p className="text-sm">새 알림이 없습니다</p>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {notifications.map((n) => (
        <NotificationCard key={n.id} notification={n} />
      ))}
    </div>
  )
}
