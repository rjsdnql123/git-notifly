import { Octokit } from '@octokit/rest'

export type NotificationType = 'pr' | 'issue' | 'mention' | 'ci'

export interface GithubNotification {
  id: string
  type: NotificationType
  title: string
  repo: string
  url: string
  updatedAt: string
  unread: boolean
  reason: string
}

function getType(reason: string, subject_type: string): NotificationType {
  if (reason === 'review_requested') return 'pr'
  if (reason === 'assign') return 'issue'
  if (reason === 'mention' || reason === 'comment') return 'mention'
  if (subject_type === 'CheckSuite') return 'ci'
  return subject_type === 'PullRequest' ? 'pr' : 'issue'
}

export async function fetchNotifications(token: string): Promise<GithubNotification[]> {
  const octokit = new Octokit({ auth: token })
  const { data } = await octokit.activity.listNotificationsForAuthenticatedUser({
    all: false,
    per_page: 50,
  })

  return data
    .filter((n) => n.reason !== 'merged')
    .map((n) => ({
    id: n.id,
    type: getType(n.reason, n.subject.type),
    title: n.subject.title,
    repo: n.repository.full_name,
    url: n.subject.url ?? n.repository.html_url,
    updatedAt: n.updated_at,
    unread: n.unread,
    reason: n.reason,
  }))
}

export async function markAllAsRead(token: string): Promise<void> {
  const octokit = new Octokit({ auth: token })
  await octokit.activity.markNotificationsAsRead()
}

export async function markAsRead(token: string, threadId: string): Promise<void> {
  const octokit = new Octokit({ auth: token })
  await octokit.activity.markThreadAsRead({ thread_id: Number(threadId) })
}

export async function validateToken(token: string): Promise<string> {
  const octokit = new Octokit({ auth: token })
  const { data } = await octokit.users.getAuthenticated()
  return data.login
}
