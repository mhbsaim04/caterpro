"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"

import { BrandLogo } from "@/components/brand-logo"
import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"

function RegisterFormContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [businessName, setBusinessName] = React.useState("")
  const [applyForManager, setApplyForManager] = React.useState(
    searchParams.get("role") === "manager"
  )
  const [password, setPassword] = React.useState("")
  const [error, setError] = React.useState("")
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError("")

    if (name.trim().length < 2) {
      setError("Enter your full name.")
      return
    }
    if (password.length < 10 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      setError("Use at least 10 characters, including a letter and a number.")
      return
    }
    if (applyForManager && businessName.trim().length < 2) {
      setError("Enter the catering business name for your application.")
      return
    }

    setIsSubmitting(true)
    try {
      const result = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        ...(applyForManager ? { businessName: businessName.trim() } : {}),
      })
      if (result.error) {
        setError(result.error.message || "Unable to create your account.")
        return
      }

      if (applyForManager) {
        const applicationResponse = await fetch("/api/manager-applications", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ businessName: businessName.trim() }),
        })
        if (!applicationResponse.ok) {
          const responseBody = (await applicationResponse.json()) as {
            error?: string
          }
          setError(
            `Your customer account was created, but the manager application was not submitted: ${
              responseBody.error || "Please contact an administrator."
            }`
          )
          return
        }
      }

      router.replace("/dashboard")
      router.refresh()
    } catch {
      setError("Unable to create your account right now. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleGoogleSignUp = async () => {
    setError("")
    setIsSubmitting(true)
    try {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
      })
    } catch {
      setError("Google sign-up is unavailable. Check the OAuth configuration.")
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex max-w-lg flex-col justify-center px-4 py-14 sm:px-6">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <div className="flex flex-col items-start gap-4">
          <BrandLogo />
          <div>
            <h1 className="font-heading text-2xl font-extrabold text-foreground">
              Create Your CaterPro Account
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              New accounts start with customer access. A manager application
              requires administrator approval.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="register-name"
              className="text-sm font-medium text-foreground"
            >
              Full Name
            </label>
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              required
              minLength={2}
              maxLength={100}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your full name"
              className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
            />
          </div>

          <label className="flex items-start gap-3 rounded-xl border border-border p-3 text-sm">
            <input
              type="checkbox"
              checked={applyForManager}
              onChange={(event) => setApplyForManager(event.target.checked)}
              className="mt-0.5 size-4 accent-primary"
            />
            <span>
              <span className="block font-semibold text-foreground">
                Apply to become a Catering Manager
              </span>
              <span className="mt-0.5 block text-xs text-muted-foreground">
                This submits an application only; your account remains a
                customer until an administrator approves it.
              </span>
            </span>
          </label>

          {applyForManager && (
            <div className="space-y-1.5">
              <label
                htmlFor="register-business"
                className="text-sm font-medium text-foreground"
              >
                Catering Business Name
              </label>
              <input
                id="register-business"
                type="text"
                required
                minLength={2}
                maxLength={120}
                value={businessName}
                onChange={(event) => setBusinessName(event.target.value)}
                placeholder="Your catering business"
                className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="register-email"
              className="text-sm font-medium text-foreground"
            >
              Email Address
            </label>
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="register-password"
              className="text-sm font-medium text-foreground"
            >
              Password
            </label>
            <input
              id="register-password"
              type="password"
              autoComplete="new-password"
              required
              minLength={10}
              maxLength={128}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 10 characters, with a letter and number"
              className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm font-medium text-destructive">
              {error}
            </p>
          )}

          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? "Creating account..."
              : applyForManager
                ? "Create Account & Submit Application"
                : "Create Customer Account"}
          </Button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <span className="h-px flex-1 bg-border" />
          <span className="text-xs text-muted-foreground">OR</span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <Button
          type="button"
          variant="outline"
          size="lg"
          className="w-full"
          disabled={isSubmitting}
          onClick={handleGoogleSignUp}
        >
          Continue with Google
        </Button>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-primary hover:underline"
          >
            Login here
          </Link>
        </p>
      </div>
    </div>
  )
}

export default function RegisterPage() {
  return (
    <React.Suspense
      fallback={
        <div className="mx-auto max-w-lg px-4 py-14">
          <div className="h-96 animate-pulse rounded-2xl border border-border bg-card" />
        </div>
      }
    >
      <RegisterFormContent />
    </React.Suspense>
  )
}
