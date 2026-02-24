import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Header from '../../popup/components/Header'

describe('Header', () => {
  it('타이틀을 렌더링한다', () => {
    render(<Header unreadCount={0} onSettingsClick={vi.fn()} />)
    expect(screen.getByText('Notifly')).toBeInTheDocument()
  })

  it('읽지 않은 알림 수를 배지로 표시한다', () => {
    render(<Header unreadCount={5} onSettingsClick={vi.fn()} />)
    expect(screen.getByText('5')).toBeInTheDocument()
  })

  it('100개 이상이면 99+로 표시한다', () => {
    render(<Header unreadCount={100} onSettingsClick={vi.fn()} />)
    expect(screen.getByText('99+')).toBeInTheDocument()
  })

  it('unreadCount가 0이면 배지를 표시하지 않는다', () => {
    render(<Header unreadCount={0} onSettingsClick={vi.fn()} />)
    expect(screen.queryByText('0')).not.toBeInTheDocument()
  })

  it('설정 버튼 클릭 시 콜백을 호출한다', async () => {
    const onSettingsClick = vi.fn()
    render(<Header unreadCount={0} onSettingsClick={onSettingsClick} />)
    await userEvent.click(screen.getByLabelText('설정'))
    expect(onSettingsClick).toHaveBeenCalledOnce()
  })
})
