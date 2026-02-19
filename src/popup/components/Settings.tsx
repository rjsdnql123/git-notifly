import { useState } from 'react'
import { saveToken, clearAuth, launchOAuthFlow } from '../../lib/auth'
import { validateToken } from '../../lib/github'

// GitHub OAuth App Client ID (공개값, 시크릿 아님)
const OAUTH_CLIENT_ID = import.meta.env.VITE_GITHUB_CLIENT_ID ?? ''

interface SettingsProps {
  onSaved: () => void
  isLoggedIn: boolean
  username?: string
}

export default function Settings({ onSaved, isLoggedIn, username }: SettingsProps) {
  const [pat, setPat] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handlePATSave() {
    if (!pat.trim()) return
    setLoading(true)
    setError('')
    try {
      const login = await validateToken(pat.trim())
      await saveToken(pat.trim(), 'pat')
      setPat('')
      onSaved()
      console.log('로그인 성공:', login)
    } catch {
      setError('토큰이 유효하지 않습니다.')
    } finally {
      setLoading(false)
    }
  }

  async function handleOAuth() {
    if (!OAUTH_CLIENT_ID) {
      setError('OAuth Client ID가 설정되지 않았습니다. VITE_GITHUB_CLIENT_ID를 설정하세요.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const code = await launchOAuthFlow(OAUTH_CLIENT_ID)
      // 실제 배포 시 백엔드에서 code → access_token 교환 필요
      // 여기서는 code를 임시 저장 (데모용)
      await saveToken(code, 'oauth')
      onSaved()
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'OAuth 로그인 실패')
    } finally {
      setLoading(false)
    }
  }

  async function handleLogout() {
    await clearAuth()
    onSaved()
  }

  if (isLoggedIn) {
    return (
      <div className="p-4 flex flex-col gap-4">
        <div className="flex items-center gap-3 p-3 bg-card rounded-lg border border-border">
          <div className="w-8 h-8 rounded-full bg-accent-pr flex items-center justify-center text-sm font-bold">
            {username?.[0]?.toUpperCase() ?? 'G'}
          </div>
          <div>
            <p className="text-sm font-medium">{username}</p>
            <p className="text-xs text-gray-400">GitHub 연결됨</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full py-2 text-sm text-red-400 border border-red-400/30 rounded-lg hover:bg-red-400/10 transition-colors"
        >
          로그아웃
        </button>
      </div>
    )
  }

  return (
    <div className="p-4 flex flex-col gap-4">
      <div>
        <h2 className="text-sm font-semibold mb-1">GitHub 연결</h2>
        <p className="text-xs text-gray-400">Personal Access Token을 입력하거나 OAuth로 로그인하세요.</p>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-xs text-gray-400">Personal Access Token</label>
        <input
          type="password"
          value={pat}
          onChange={(e) => setPat(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handlePATSave()}
          placeholder="ghp_xxxxxxxxxxxx"
          className="w-full px-3 py-2 text-sm bg-card border border-border rounded-lg focus:outline-none focus:border-accent-pr placeholder-gray-600"
        />
        {error && <p className="text-xs text-red-400">{error}</p>}
        <button
          onClick={handlePATSave}
          disabled={loading || !pat.trim()}
          className="w-full py-2 text-sm bg-accent-pr hover:bg-purple-500 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors font-medium"
        >
          {loading ? '확인 중...' : '토큰으로 연결'}
        </button>
      </div>

      <div className="relative flex items-center gap-2">
        <div className="flex-1 h-px bg-border" />
        <span className="text-xs text-gray-500">또는</span>
        <div className="flex-1 h-px bg-border" />
      </div>

      <button
        className="w-full py-2 text-sm bg-card border border-border hover:border-gray-500 rounded-lg transition-colors flex items-center justify-center gap-2"
        onClick={handleOAuth}
        disabled={loading}
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
        </svg>
        GitHub OAuth로 로그인
      </button>

      <p className="text-xs text-gray-500 text-center">
        토큰은 브라우저 로컬 스토리지에만 저장됩니다.
      </p>
    </div>
  )
}
