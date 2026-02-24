import { describe, it, expect, vi, beforeEach } from 'vitest'
import { fetchNotifications, markAsRead, validateToken } from '../../lib/github'

vi.mock('@octokit/rest', () => ({
  Octokit: vi.fn().mockImplementation(() => ({
    activity: {
      listNotificationsForAuthenticatedUser: vi.fn().mockResolvedValue({
        data: [
          {
            id: '1',
            reason: 'review_requested',
            subject: { title: 'Fix auth bug', type: 'PullRequest', url: 'https://api.github.com/repos/user/repo/pulls/1' },
            repository: { full_name: 'user/repo', html_url: 'https://github.com/user/repo' },
            updated_at: '2026-02-03T21:00:00Z',
            unread: true,
          },
          {
            id: '2',
            reason: 'assign',
            subject: { title: 'Bug report', type: 'Issue', url: 'https://api.github.com/repos/user/repo/issues/2' },
            repository: { full_name: 'user/repo', html_url: 'https://github.com/user/repo' },
            updated_at: '2026-02-04T22:00:00Z',
            unread: false,
          },
        ],
      }),
      markThreadAsRead: vi.fn().mockResolvedValue({}),
    },
    users: {
      getAuthenticated: vi.fn().mockResolvedValue({ data: { login: 'testuser' } }),
    },
  })),
}))

describe('github', () => {
  beforeEach(() => vi.clearAllMocks())

  it('알림 목록을 가져와 타입을 변환한다', async () => {
    const notifications = await fetchNotifications('token')
    expect(notifications).toHaveLength(2)
    expect(notifications[0].type).toBe('pr')
    expect(notifications[0].title).toBe('Fix auth bug')
    expect(notifications[1].type).toBe('issue')
    expect(notifications[1].unread).toBe(false)
  })

  it('알림을 읽음 처리한다', async () => {
    await expect(markAsRead('token', '1')).resolves.toBeUndefined()
  })

  it('토큰 유효성 검증 시 사용자명을 반환한다', async () => {
    const login = await validateToken('token')
    expect(login).toBe('testuser')
  })
})
