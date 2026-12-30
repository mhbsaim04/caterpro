"use client"

import * as React from "react"

import { authClient } from "@/lib/auth-client"
import { clearCachedJwt } from "@/lib/api-client"

export type UserRole = "customer" | "manager" | "admin"

export interface CaterProUser {
  id: string
  name: string
  email: string
  role: UserRole
  avatarUrl: string
  businessName?: string
  businessDescription?: string
  phone?: string
  address?: string
}

interface AuthContextValue {
  user: CaterProUser | null
  isReady: boolean
  logout: () => Promise<void>
}

const AuthContext = React.createContext<AuthContextValue | undefined>(undefined)

function getRole(value: string | null | undefined): UserRole {
  if (value === "manager" || value === "admin") return value
  return "customer"
}

function createSvgAvatar(name: string, role: UserRole): string {
  const palette: Record<UserRole, { bg: string; accent: string; fg: string }> = {
    customer: { bg: "#FFF1E6", accent: "#EA580C", fg: "#0B1628" },
    manager: { bg: "#0B1628", accent: "#F97316", fg: "#FFFFFF" },
    admin: { bg: "#E2E8F0", accent: "#0B1628", fg: "#0B1628" },
  }

  const colors = palette[role]
  const parts = name.trim().split(/\s+/).filter(Boolean)
  const initials =
    parts.length >= 2
      ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
      : (parts[0]?.slice(0, 2) || "CP").toUpperCase()
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" rx="40" fill="${colors.bg}"/><circle cx="40" cy="40" r="37" fill="none" stroke="${colors.accent}" stroke-width="3"/><text x="50%" y="53%" dominant-baseline="middle" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="28" font-weight="700" fill="${colors.fg}">${initials}</text></svg>`

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data: session, isPending } = authClient.useSession()
  const user = React.useMemo<CaterProUser | null>(() => {
    if (!session) return null

    const role = getRole(session.user.role)
    return {
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
      role,
      avatarUrl: session.user.image || createSvgAvatar(session.user.name, role),
      businessName: session.user.businessName || undefined,
      businessDescription: session.user.businessDescription || undefined,
      phone: session.user.phone || undefined,
      address: session.user.address || undefined,
    }
  }, [session])

  const logout = React.useCallback(async () => {
    clearCachedJwt()
    const result = await authClient.signOut()
    if (result.error) {
      throw new Error(result.error.message || "Unable to sign out.")
    }
  }, [])

  const value = React.useMemo(
    () => ({ user, isReady: !isPending, logout }),
    [user, isPending, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = React.useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider")
  }
  return context
}
