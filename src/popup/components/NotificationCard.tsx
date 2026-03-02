import type { GithubNotification, NotificationType } from '../../lib/github'
import { markAsRead } from '../../lib/github'
import { getToken } from '../../lib/auth'
import { useNotificationStore } from '../store/useNotificationStore'

const TYPE_CONFIG: Record<NotificationType, { label: string; color: string }> = {
  pr: { label: 'PR', color: 'text-accent-pr border-accent-pr/30 bg-accent-pr/10' },
  issue: { label: '이슈', color: 'text-accent-issue border-accent-issue/30 bg-accent-issue/10' },
  mention: { label: '멘션', color: 'text-accent-mention border-accent-mention/30 bg-accent-mention/10' },
  ci: { label: 'CI', color: 'text-accent-ci border-accent-ci/30 bg-accent-ci/10' },
}

function timeAgo(dateStr: string): string {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
  if (diff < 60) return `${diff}초 전`
  if (diff < 3600) return `${Math.floor(diff / 60)}분 전`
  if (diff < 86400) return `${Math.floor(diff / 3600)}시간 전`
  return `${Math.floor(diff / 86400)}일 전`
}

interface Props {
  notification: GithubNotification
}

export default function NotificationCard({ notification }: Props) {
  const markRead = useNotificationStore((s) => s.markRead)
  const cfg = TYPE_CONFIG[notification.type]

  async function handleClick() {
    const token = await getToken()
    if (token && notification.unread) {
      await markAsRead(token, notification.id)
      markRead(notification.id)
    }
    // GitHub URL로 이동 (API URL → HTML URL 변환)
    const htmlUrl = notification.url
      .replace('https://api.github.com/repos/', 'https://github.com/')
      .replace('/pulls/', '/pull/')
    chrome.tabs.create({ url: htmlUrl })
  }

  const isMerged = notification.reason === 'merged'

  return (
    <button
      onClick={handleClick}
      className={`w-full text-left px-4 py-3 border-b border-border hover:bg-card/60 transition-colors flex items-start gap-3 ${!notification.unread || isMerged ? 'opacity-40' : ''}`}
    >
      <span className={`mt-0.5 text-xs font-bold px-1.5 py-0.5 rounded border ${cfg.color} shrink-0`}>
        {cfg.label}
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{notification.title}</p>
        <p className="text-xs text-gray-400 truncate">{notification.repo}</p>
      </div>
      <span className="text-xs text-gray-500 shrink-0 mt-0.5">{timeAgo(notification.updatedAt)}</span>
    </button>
  )
}
