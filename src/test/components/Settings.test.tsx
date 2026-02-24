import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Settings from '../../popup/components/Settings'

vi.mock('../../lib/auth', () => ({
  saveToken: vi.fn().mockResolvedValue(undefined),
  clearAuth: vi.fn().mockResolvedValue(undefined),
  launchOAuthFlow: vi.fn().mockResolvedValue('oauth_code'),
}))
vi.mock('../../lib/github', () => ({
  validateToken: vi.fn().mockResolvedValue('testuser'),
}))

describe('Settings', () => {
  const onSaved = vi.fn()

  beforeEach(() => vi.clearAllMocks())

  it('로그인 전 PAT 입력 폼을 렌더링한다', () => {
    render(<Settings onSaved={onSaved} isLoggedIn={false} />)
    expect(screen.getByPlaceholderText('ghp_xxxxxxxxxxxx')).toBeInTheDocument()
    expect(screen.getByText('토큰으로 연결')).toBeInTheDocument()
  })

  it('로그인 후 사용자명과 로그아웃 버튼을 표시한다', () => {
    render(<Settings onSaved={onSaved} isLoggedIn={true} username="testuser" />)
    expect(screen.getByText('testuser')).toBeInTheDocument()
    expect(screen.getByText('로그아웃')).toBeInTheDocument()
  })

  it('PAT 입력 후 토큰으로 연결 버튼 클릭 시 onSaved를 호출한다', async () => {
    render(<Settings onSaved={onSaved} isLoggedIn={false} />)
    await userEvent.type(screen.getByPlaceholderText('ghp_xxxxxxxxxxxx'), 'ghp_test123')
    await userEvent.click(screen.getByText('토큰으로 연결'))
    await waitFor(() => expect(onSaved).toHaveBeenCalledOnce())
  })

  it('빈 토큰으로는 연결할 수 없다', async () => {
    const { saveToken } = await import('../../lib/auth')
    render(<Settings onSaved={onSaved} isLoggedIn={false} />)
    await userEvent.click(screen.getByText('토큰으로 연결'))
    expect(saveToken).not.toHaveBeenCalled()
  })

  it('로그아웃 클릭 시 onSaved를 호출한다', async () => {
    render(<Settings onSaved={onSaved} isLoggedIn={true} username="testuser" />)
    await userEvent.click(screen.getByText('로그아웃'))
    await waitFor(() => expect(onSaved).toHaveBeenCalledOnce())
  })
})
