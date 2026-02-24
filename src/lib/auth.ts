const STORAGE_KEY = 'github_token'
const AUTH_METHOD_KEY = 'auth_method'

export type AuthMethod = 'pat'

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
