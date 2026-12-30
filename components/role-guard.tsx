"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { ArrowRight, Lock, ShieldAlert } from "lucide-react"

import { type UserRole, useAuth } from "@/components/auth-provider"
import { buttonVariants } from "@/components/ui/button"

interface RoleGuardProps {
  allowedRoles: UserRole[]
  children: React.ReactNode
}

const ROLE_DASHBOARD_MAP: Record<UserRole, string> = {
  customer: "/dashboard/customer",
  manager: "/dashboard/manager",
  admin: "/dashboard/admin",
}

const ROLE_LABELS: Record<UserRole, string> = {
  customer: "Customer",
  manager: "Catering Manager",
  admin: "Platform Admin",
}

export function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const { user, isReady } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  React.useEffect(() => {
    if (isReady && !user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`)
    }
  }, [isReady, user, router, pathname])

  if (!isReady) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="space-y-4">
          <div className="h-10 w-64 animate-pulse rounded-xl bg-muted" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-28 animate-pulse rounded-2xl border border-border bg-card"
              />
            ))}
          </div>
          <div className="h-72 animate-pulse rounded-2xl border border-border bg-card" />
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-accent text-primary">
          <Lock className="size-6" />
        </span>
        <h1 className="mt-5 font-heading text-2xl font-extrabold text-foreground">
          Authentication Required
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Please sign in to access this private CaterPro page. Redirecting you
          to the login screen...
        </p>
        <div className="mt-6 flex items-center gap-3">
          <Link
            href={`/login?redirect=${encodeURIComponent(pathname)}`}
            className={buttonVariants({ variant: "default", size: "lg" })}
          >
            Go to Login
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    )
  }

  if (!allowedRoles.includes(user.role)) {
    const ownDashboard = ROLE_DASHBOARD_MAP[user.role]
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <ShieldAlert className="size-6" />
        </span>
        <h1 className="mt-5 font-heading text-2xl font-extrabold text-foreground">
          Access Restricted (403)
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          You are currently signed in as{" "}
          <span className="font-semibold text-foreground">
            {ROLE_LABELS[user.role]}
          </span>
          . This area is restricted to{" "}
          <span className="font-semibold text-foreground">
            {allowedRoles.map((r) => ROLE_LABELS[r]).join(" or ")}
          </span>{" "}
          accounts only.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={ownDashboard}
            className={buttonVariants({ variant: "default", size: "lg" })}
          >
            Go to My Dashboard
            <ArrowRight className="size-4" />
          </Link>
          <Link
            href="/packages"
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            Browse Packages
          </Link>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
