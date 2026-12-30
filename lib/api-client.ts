"use client"

import { authClient } from "@/lib/auth-client"

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"

let cachedJwt: string | null = null
let cachedJwtExpMs = 0

export function clearCachedJwt() {
  cachedJwt = null
  cachedJwtExpMs = 0
}

function decodeJwtExpiryMs(token: string): number {
  try {
    const parts = token.split(".")
    if (parts.length !== 3) return 0
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/")
    const payload = JSON.parse(atob(base64)) as { exp?: number }
    return typeof payload.exp === "number" ? payload.exp * 1000 : 0
  } catch {
    return 0
  }
}

export async function getAuthJwt(forceRefresh = false): Promise<string | null> {
  if (
    !forceRefresh &&
    cachedJwt &&
    cachedJwtExpMs > Date.now() + 30_000
  ) {
    return cachedJwt
  }

  try {
    const { data, error } = await authClient.token()
    if (error || !data?.token) {
      clearCachedJwt()
      return null
    }
    cachedJwt = data.token
    cachedJwtExpMs = decodeJwtExpiryMs(data.token) || Date.now() + 5 * 60_000
    return cachedJwt
  } catch {
    clearCachedJwt()
    return null
  }
}

export interface ApiResult<T> {
  data: T | null
  error: string | null
  status?: number
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { requireAuth?: boolean } = {}
): Promise<ApiResult<T>> {
  const { requireAuth = false, headers, ...init } = options

  const makeRequest = async (jwt: string | null) => {
    const reqHeaders: Record<string, string> = {
      "Content-Type": "application/json",
      ...((headers as Record<string, string>) ?? {}),
    }
    if (jwt) {
      reqHeaders.Authorization = `Bearer ${jwt}`
    }

    return fetch(`${API_BASE_URL}${path}`, {
      credentials: "include",
      headers: reqHeaders,
      ...init,
    })
  }

  try {
    let jwt = requireAuth ? await getAuthJwt() : null
    let response = await makeRequest(jwt)

    // Retry once with a freshly minted JWT if the cached token expired
    if (response.status === 401 && requireAuth) {
      clearCachedJwt()
      jwt = await getAuthJwt(true)
      if (jwt) {
        response = await makeRequest(jwt)
      }
    }

    const body = (await response.json().catch(() => ({}))) as T & {
      error?: string
    }

    if (!response.ok) {
      return {
        data: null,
        error: body.error || `Request failed (status ${response.status}).`,
        status: response.status,
      }
    }

    return { data: body, error: null, status: response.status }
  } catch {
    return {
      data: null,
      error:
        "Unable to reach the server. Please check your connection and try again.",
    }
  }
}
