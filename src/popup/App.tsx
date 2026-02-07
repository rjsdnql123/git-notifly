import { useState } from 'react'
import Header from './components/Header'

export default function App() {
  const [showSettings, setShowSettings] = useState(false)

  return (
    <div className="flex flex-col h-full bg-surface">
      <Header unreadCount={0} onSettingsClick={() => setShowSettings(!showSettings)} />
      <div className="flex-1 flex items-center justify-center text-gray-500 text-sm">
        {showSettings ? '설정 화면' : '알림이 없습니다'}
      </div>
    </div>
  )
}
