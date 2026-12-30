"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowRight, Lock } from "lucide-react"

import { useAuth } from "@/components/auth-provider"
import { buttonVariants } from "@/components/ui/button"

export default function DashboardRedirectPage() {
  const { user, isReady } = useAuth()
  const router = useRouter()

  React.useEffect(() => {
    if (isReady && user) {
      router.replace(`/dashboard/${user.role}`)
    }
  }, [isReady, user, router])

  if (!isReady || user) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
      </div>
    )
  }

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-accent text-primary">
        <Lock className="size-6" />
      </span>
      <h1 className="mt-5 font-heading text-2xl font-extrabold text-foreground">
        Sign In to Access Your Dashboard
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Each stakeholder role (Customer, Catering Manager, and Admin) has a
        dedicated, protected CaterPro dashboard.
      </p>
      <div className="mt-6 flex items-center gap-3">
        <Link
          href="/login"
          className={buttonVariants({ variant: "default", size: "lg" })}
        >
          Login
          <ArrowRight className="size-4" />
        </Link>
        <Link
          href="/register"
          className={buttonVariants({ variant: "outline", size: "lg" })}
        >
          Register
        </Link>
      </div>
    </div>
  )
}
