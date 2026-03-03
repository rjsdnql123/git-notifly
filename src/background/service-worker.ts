import { fetchNotifications } from '../lib/github'
import { getToken } from '../lib/auth'

const ALARM_NAME = 'poll-notifications'
const POLL_INTERVAL_MINUTES = 1

chrome.runtime.onInstalled.addListener(() => {
  chrome.alarms.create(ALARM_NAME, { periodInMinutes: POLL_INTERVAL_MINUTES })
  poll()
})

chrome.runtime.onStartup.addListener(() => {
  chrome.alarms.create(ALARM_NAME, { periodInMinutes: POLL_INTERVAL_MINUTES })
  poll()
})

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM_NAME) poll()
})

async function poll() {
  const token = await getToken()
  if (!token) {
    chrome.action.setBadgeText({ text: '' })
    return
  }
  try {
    const notifications = await fetchNotifications(token)
    const unread = notifications.filter((n) => n.unread).length
    chrome.action.setBadgeText({ text: unread > 0 ? String(unread > 99 ? '99+' : unread) : '' })
    chrome.action.setBadgeBackgroundColor({ color: '#8b5cf6' })
  } catch {
    chrome.action.setBadgeText({ text: '!' })
    chrome.action.setBadgeBackgroundColor({ color: '#ef4444' })
  }
}
