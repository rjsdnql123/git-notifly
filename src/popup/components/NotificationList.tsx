import { useEffect, useState } from 'react'
import { useNotificationStore } from '../store/useNotificationStore'
import { fetchNotifications, markAllAsRead } from '../../lib/github'
import { getToken } from '../../lib/auth'
import NotificationCard from './NotificationCard'
import type { NotificationType } from '../../lib/github'

type Tab = 'all' | NotificationType

const TABS: { key: Tab; label: string }[] = [
  { key: 'all', label: '전체' },
  { key: 'pr', label: 'PR' },
  { key: 'issue', label: '이슈' },
  { key: 'mention', label: '멘션' },
]

export default function NotificationList() {
  const { notifications, loading, error, setNotifications, setLoading, setError, markAllRead } =
    useNotificationStore()
  const [tab, setTab] = useState<Tab>('all')

  useEffect(() => { load() }, [])

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const token = await getToken()
      if (!token) { setError('로그인이 필요합니다.'); return }
      setNotifications(await fetchNotifications(token))
    } catch {
      setError('알림을 불러오지 못했습니다.')
    } finally {
      setLoading(false)
    }
  }

  async function handleMarkAllRead() {
    const token = await getToken()
    if (!token) return
    await markAllAsRead(token)
    markAllRead()
  }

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

  const filtered = tab === 'all' ? notifications : notifications.filter((n) => n.type === tab)
  const unreadCount = filtered.filter((n) => n.unread).length

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <div className="flex items-center border-b border-border px-2">
        {TABS.map(({ key, label }) => {
          const count = key === 'all'
            ? notifications.length
            : notifications.filter((n) => n.type === key).length
          return (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`px-3 py-2 text-xs font-medium transition-colors relative ${
                tab === key ? 'text-white' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              {label}
              {count > 0 && (
                <span className="ml-1 text-gray-500">{count}</span>
              )}
              {tab === key && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent-pr" />
              )}
            </button>
          )
        })}
        <div className="flex-1" />
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            className="text-xs text-gray-400 hover:text-white transition-colors px-2"
          >
            모두 읽음
          </button>
        )}
      </div>
      {filtered.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-2 text-gray-500">
          <span className="text-3xl">🎉</span>
          <p className="text-sm">알림이 없습니다</p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto">
          {filtered.map((n) => (
            <NotificationCard key={n.id} notification={n} />
          ))}
        </div>
      )}
    </div>
  )
}
