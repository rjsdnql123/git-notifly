import { describe, it, expect, vi, beforeEach } from 'vitest'
import { saveToken, getToken, clearAuth, getAuthMethod } from '../../lib/auth'

describe('auth', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('토큰을 저장하고 불러온다', async () => {
    chrome.storage.local.set = vi.fn().mockResolvedValue(undefined)
    chrome.storage.local.get = vi.fn().mockResolvedValue({ github_token: 'ghp_test123' })

    await saveToken('ghp_test123', 'pat')
    const token = await getToken()

    expect(chrome.storage.local.set).toHaveBeenCalledWith({
      github_token: 'ghp_test123',
      auth_method: 'pat',
    })
    expect(token).toBe('ghp_test123')
  })

  it('토큰이 없으면 null을 반환한다', async () => {
    chrome.storage.local.get = vi.fn().mockResolvedValue({})
    const token = await getToken()
    expect(token).toBeNull()
  })

  it('로그아웃 시 토큰을 삭제한다', async () => {
    chrome.storage.local.remove = vi.fn().mockResolvedValue(undefined)
    await clearAuth()
    expect(chrome.storage.local.remove).toHaveBeenCalledWith(['github_token', 'auth_method'])
  })

  it('인증 방식을 저장하고 불러온다', async () => {
    chrome.storage.local.get = vi.fn().mockResolvedValue({ auth_method: 'oauth' })
    const method = await getAuthMethod()
    expect(method).toBe('oauth')
  })
})
