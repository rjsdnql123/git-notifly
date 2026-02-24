import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import NotificationCard from '../../popup/components/NotificationCard'
import { useNotificationStore } from '../../popup/store/useNotificationStore'
import type { GithubNotification } from '../../lib/github'

vi.mock('../../lib/auth', () => ({ getToken: vi.fn().mockResolvedValue('token') }))
vi.mock('../../lib/github', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../lib/github')>()),
  markAsRead: vi.fn().mockResolvedValue(undefined),
}))

const mockNotification = (overrides?: Partial<GithubNotification>): GithubNotification => ({
  id: '1',
  type: 'pr',
  title: 'Fix auth bug',
  repo: 'user/repo',
  url: 'https://api.github.com/repos/user/repo/pulls/1',
  updatedAt: new Date(Date.now() - 60000).toISOString(),
  unread: true,
  reason: 'review_requested',
  ...overrides,
})

describe('NotificationCard', () => {
  beforeEach(() => {
    useNotificationStore.setState({ notifications: [], loading: false, error: null })
    chrome.tabs.create = vi.fn()
  })

  it('알림 제목과 레포를 렌더링한다', () => {
    render(<NotificationCard notification={mockNotification()} />)
    expect(screen.getByText('Fix auth bug')).toBeInTheDocument()
    expect(screen.getByText('user/repo')).toBeInTheDocument()
  })

  it('PR 타입 배지를 표시한다', () => {
    render(<NotificationCard notification={mockNotification({ type: 'pr' })} />)
    expect(screen.getByText('PR')).toBeInTheDocument()
  })

  it('이슈 타입 배지를 표시한다', () => {
    render(<NotificationCard notification={mockNotification({ type: 'issue' })} />)
    expect(screen.getByText('이슈')).toBeInTheDocument()
  })

  it('멘션 타입 배지를 표시한다', () => {
    render(<NotificationCard notification={mockNotification({ type: 'mention' })} />)
    expect(screen.getByText('멘션')).toBeInTheDocument()
  })

  it('클릭 시 새 탭을 연다', async () => {
    render(<NotificationCard notification={mockNotification()} />)
    await userEvent.click(screen.getByRole('button'))
    expect(chrome.tabs.create).toHaveBeenCalledWith({
      url: 'https://github.com/user/repo/pull/1',
    })
  })

  it('읽은 알림은 불투명하게 표시된다', () => {
    render(<NotificationCard notification={mockNotification({ unread: false })} />)
    expect(screen.getByRole('button')).toHaveClass('opacity-50')
  })
})
