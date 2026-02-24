import '@testing-library/jest-dom'

// chrome API mock
const chromeMock = {
  storage: {
    local: {
      get: vi.fn(),
      set: vi.fn(),
      remove: vi.fn(),
    },
  },
  action: {
    setBadgeText: vi.fn(),
    setBadgeBackgroundColor: vi.fn(),
  },
  tabs: {
    create: vi.fn(),
  },
  identity: {
    getRedirectURL: vi.fn(() => 'https://test.chromiumapp.org/'),
    launchWebAuthFlow: vi.fn(),
  },
  runtime: {
    lastError: null,
  },
  alarms: {
    create: vi.fn(),
    onAlarm: { addListener: vi.fn() },
  },
}

Object.defineProperty(globalThis, 'chrome', { value: chromeMock, writable: true })
