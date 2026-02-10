const STORAGE_KEY = 'github_token'
const AUTH_METHOD_KEY = 'auth_method'

export type AuthMethod = 'pat' | 'oauth'

export async function saveToken(token: string, method: AuthMethod): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEY]: token, [AUTH_METHOD_KEY]: method })
}

export async function getToken(): Promise<string | null> {
  const result = await chrome.storage.local.get(STORAGE_KEY)
  return result[STORAGE_KEY] ?? null
}

export async function getAuthMethod(): Promise<AuthMethod | null> {
  const result = await chrome.storage.local.get(AUTH_METHOD_KEY)
  return result[AUTH_METHOD_KEY] ?? null
}

export async function clearAuth(): Promise<void> {
  await chrome.storage.local.remove([STORAGE_KEY, AUTH_METHOD_KEY])
}

export async function launchOAuthFlow(clientId: string): Promise<string> {
  const redirectUri = chrome.identity.getRedirectURL()
  const scope = 'notifications repo read:org'
  const authUrl =
    `https://github.com/login/oauth/authorize` +
    `?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${encodeURIComponent(scope)}`

  return new Promise((resolve, reject) => {
    chrome.identity.launchWebAuthFlow({ url: authUrl, interactive: true }, (responseUrl) => {
      if (chrome.runtime.lastError || !responseUrl) {
        reject(new Error(chrome.runtime.lastError?.message ?? 'OAuth 실패'))
        return
      }
      const code = new URL(responseUrl).searchParams.get('code')
      if (!code) { reject(new Error('코드 없음')); return }
      resolve(code)
    })
  })
}
