import { describe, it, expect, beforeEach } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useNotificationStore } from '../../popup/store/useNotificationStore'
import type { GithubNotification } from '../../lib/github'

const mockNotification: GithubNotification = {
  id: '1',
  type: 'pr',
  title: 'Fix auth bug',
  repo: 'user/repo',
  url: 'https://github.com/user/repo/pull/1',
  updatedAt: '2026-02-03T21:00:00Z',
  unread: true,
  reason: 'review_requested',
}

describe('useNotificationStore', () => {
  beforeEach(() => {
    useNotificationStore.setState({ notifications: [], loading: false, error: null })
  })

  it('알림 목록을 설정한다', () => {
    const { result } = renderHook(() => useNotificationStore())
    act(() => result.current.setNotifications([mockNotification]))
    expect(result.current.notifications).toHaveLength(1)
    expect(result.current.notifications[0].title).toBe('Fix auth bug')
  })

  it('특정 알림을 읽음 처리한다', () => {
    const { result } = renderHook(() => useNotificationStore())
    act(() => result.current.setNotifications([mockNotification]))
    act(() => result.current.markRead('1'))
    expect(result.current.notifications[0].unread).toBe(false)
  })

  it('로딩 상태를 설정한다', () => {
    const { result } = renderHook(() => useNotificationStore())
    act(() => result.current.setLoading(true))
    expect(result.current.loading).toBe(true)
  })

  it('에러 상태를 설정한다', () => {
    const { result } = renderHook(() => useNotificationStore())
    act(() => result.current.setError('네트워크 오류'))
    expect(result.current.error).toBe('네트워크 오류')
  })
})
