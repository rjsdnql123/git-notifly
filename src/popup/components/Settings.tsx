import { useState } from 'react'
import { saveToken, clearAuth } from '../../lib/auth'
import { validateToken } from '../../lib/github'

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
      await validateToken(pat.trim())
      await saveToken(pat.trim(), 'pat')
      setPat('')
      onSaved()
    } catch {
      setError('토큰이 유효하지 않습니다.')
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
        <p className="text-xs text-gray-400">Personal Access Token을 입력하세요.</p>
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
      <p className="text-xs text-gray-500 text-center">
        토큰은 브라우저 로컬 스토리지에만 저장됩니다.
      </p>
    </div>
  )
}
