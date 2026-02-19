import { useState, useEffect } from 'react'
import Header from './components/Header'
import NotificationList from './components/NotificationList'
import Settings from './components/Settings'
import { getToken } from '../lib/auth'
import { validateToken } from '../lib/github'
import { useNotificationStore } from './store/useNotificationStore'

export default function App() {
  const [showSettings, setShowSettings] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [username, setUsername] = useState<string>()
  const notifications = useNotificationStore((s) => s.notifications)
  const unreadCount = notifications.filter((n) => n.unread).length

  useEffect(() => {
    checkAuth()
  }, [])

  async function checkAuth() {
    const token = await getToken()
    if (!token) { setIsLoggedIn(false); return }
    try {
      const login = await validateToken(token)
      setUsername(login)
      setIsLoggedIn(true)
    } catch {
      setIsLoggedIn(false)
    }
  }

  function handleAuthChange() {
    checkAuth()
    setShowSettings(false)
  }

  return (
    <div className="flex flex-col h-full bg-surface text-white">
      <Header
        unreadCount={unreadCount}
        onSettingsClick={() => setShowSettings((v) => !v)}
      />
      {showSettings || !isLoggedIn ? (
        <Settings
          onSaved={handleAuthChange}
          isLoggedIn={isLoggedIn}
          username={username}
        />
      ) : (
        <NotificationList />
      )}
    </div>
  )
}
