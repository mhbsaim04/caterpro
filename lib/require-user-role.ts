import { headers } from "next/headers"
import { redirect } from "next/navigation"

import type { UserRole } from "@/components/auth-provider"
import { auth } from "@/lib/auth"

export async function requireUserRole(role: UserRole) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session || session.user.suspended) {
    redirect("/login?redirect=%2Fdashboard")
  }
  if (session.user.role !== role) {
    redirect("/dashboard")
  }
}
