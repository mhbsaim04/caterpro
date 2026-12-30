"use client"

import * as React from "react"
import { useAuth } from "@/components/auth-provider"
import { getAuthJwt } from "@/lib/api-client"

export interface WishlistItem {
  packageId: string
  createdAt: string
}

interface UseWishlistReturn {
  isReady: boolean
  wishlist: WishlistItem[]
  isWishlisted: (packageId: string) => boolean
  toggle: (packageId: string) => Promise<boolean>
  add: (packageId: string) => Promise<boolean>
  remove: (packageId: string) => Promise<boolean>
}

let sharedWishlist: WishlistItem[] = []
let sharedReady = false
let sharedFetchPromise: Promise<void> | null = null

async function fetchWishlist(jwt: string | null): Promise<WishlistItem[]> {
  const headers: Record<string, string> = {}
  if (jwt) headers.Authorization = `Bearer ${jwt}`

  const response = await fetch("/api/wishlist", {
    credentials: "include",
    headers,
  })

  if (!response.ok) {
    if (response.status === 401) return []
    throw new Error(`Failed to load wishlist (status ${response.status}).`)
  }

  const body = (await response.json().catch(() => ({}))) as {
    wishlist?: WishlistItem[]
  }
  return body.wishlist ?? []
}

async function mutateWishlist(
  method: "POST" | "DELETE",
  packageId: string,
  jwt: string | null
): Promise<{ ok: boolean; error?: string }> {
  const headers: Record<string, string> = { "Content-Type": "application/json" }
  if (jwt) headers.Authorization = `Bearer ${jwt}`

  const url =
    method === "POST"
      ? "/api/wishlist"
      : `/api/wishlist/${encodeURIComponent(packageId)}`

  const response = await fetch(url, {
    credentials: "include",
    headers,
    method,
    ...(method === "POST" ? { body: JSON.stringify({ packageId }) } : {}),
  })

  const body = (await response.json().catch(() => ({}))) as {
    error?: string
  }

  if (!response.ok) {
    return {
      ok: false,
      error: body.error || `Request failed (status ${response.status}).`,
    }
  }

  return { ok: true }
}

export function useWishlist(): UseWishlistReturn {
  const { user } = useAuth()
  const [isReady, setIsReady] = React.useState(false)
  const [wishlist, setWishlist] = React.useState<WishlistItem[]>([])

  const loadWishlist = React.useCallback(async () => {
    if (!user) {
      setWishlist([])
      setIsReady(true)
      return
    }

    if (sharedReady) {
      setWishlist(sharedWishlist)
      setIsReady(true)
      return
    }

    if (sharedFetchPromise) {
      await sharedFetchPromise
      setWishlist(sharedWishlist)
      setIsReady(true)
      return
    }

    sharedFetchPromise = (async () => {
      try {
        const jwt = await getAuthJwt()
        const items = await fetchWishlist(jwt)
        sharedWishlist = items
        sharedReady = true
        setWishlist(items)
      } catch {
        sharedWishlist = []
        sharedReady = true
        setWishlist([])
      } finally {
        setIsReady(true)
        sharedFetchPromise = null
      }
    })()

    await sharedFetchPromise
  }, [user])

  React.useEffect(() => {
    void loadWishlist()
  }, [loadWishlist])

  const isWishlisted = React.useCallback(
    (packageId: string) => wishlist.some((item) => item.packageId === packageId),
    [wishlist]
  )

  const toggle = React.useCallback(
    async (packageId: string): Promise<boolean> => {
      if (!user) return false
      const jwt = await getAuthJwt()
      const already = isWishlisted(packageId)

      const previous = [...wishlist]
      if (already) {
        setWishlist(wishlist.filter((item) => item.packageId !== packageId))
      } else {
        setWishlist([
          ...wishlist,
          { packageId, createdAt: new Date().toISOString() },
        ])
      }

      try {
        const result = await mutateWishlist(
          already ? "DELETE" : "POST",
          packageId,
          jwt
        )
        if (!result.ok) {
          setWishlist(previous)
          return false
        }

        void (async () => {
          const freshJwt = await getAuthJwt()
          sharedWishlist = await fetchWishlist(freshJwt)
          sharedReady = true
        })()

        return true
      } catch {
        setWishlist(previous)
        return false
      }
    },
    [user, isWishlisted, wishlist]
  )

  const add = React.useCallback(
    async (packageId: string): Promise<boolean> => {
      if (!user || isWishlisted(packageId)) return false
      const jwt = await getAuthJwt()
      const previous = [...wishlist]
      setWishlist([
        ...wishlist,
        { packageId, createdAt: new Date().toISOString() },
      ])
      try {
        const result = await mutateWishlist("POST", packageId, jwt)
        if (!result.ok) {
          setWishlist(previous)
          return false
        }
        void (async () => {
          const freshJwt = await getAuthJwt()
          sharedWishlist = await fetchWishlist(freshJwt)
          sharedReady = true
        })()
        return true
      } catch {
        setWishlist(previous)
        return false
      }
    },
    [user, isWishlisted, wishlist]
  )

  const remove = React.useCallback(
    async (packageId: string): Promise<boolean> => {
      if (!user || !isWishlisted(packageId)) return false
      const jwt = await getAuthJwt()
      const previous = [...wishlist]
      setWishlist(wishlist.filter((item) => item.packageId !== packageId))
      try {
        const result = await mutateWishlist("DELETE", packageId, jwt)
        if (!result.ok) {
          setWishlist(previous)
          return false
        }
        void (async () => {
          const freshJwt = await getAuthJwt()
          sharedWishlist = await fetchWishlist(freshJwt)
          sharedReady = true
        })()
        return true
      } catch {
        setWishlist(previous)
        return false
      }
    },
    [user, isWishlisted, wishlist]
  )

  return {
    isReady,
    wishlist,
    isWishlisted,
    toggle,
    add,
    remove,
  }
}

