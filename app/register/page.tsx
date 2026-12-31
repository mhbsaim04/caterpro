"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  Building2,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Mail,
  ShieldCheck,
  User,
} from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { BrandLogo } from "@/components/brand-logo"
import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

const MANAGER_BENEFITS = [
  "Publish menus and per-guest pricing",
  "Receive and respond to event requests",
  "Track prep, completion, and payment",
] as const

function getPasswordStrength(password: string) {
  let score = 0
  if (password.length >= 8) score += 1
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1
  if (/\d/.test(password)) score += 1
  if (/[^A-Za-z0-9]/.test(password)) score += 1
  return score
}

function RegisterFormContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const prefersReducedMotion = useReducedMotion()
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [businessName, setBusinessName] = React.useState("")
  const [applyForManager, setApplyForManager] = React.useState(
    searchParams.get("role") === "manager"
  )
  const [password, setPassword] = React.useState("")
  const [showPassword, setShowPassword] = React.useState(false)
  const [error, setError] = React.useState("")
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const passwordStrength = React.useMemo(
    () => getPasswordStrength(password),
    [password]
  )
  const strengthLabel =
    password.length === 0
      ? "Enter a password"
      : passwordStrength <= 1
        ? "Weak"
        : passwordStrength === 2
          ? "Fair"
          : passwordStrength === 3
            ? "Good"
            : "Strong"
  const strengthColor =
    password.length === 0
      ? "bg-border"
      : passwordStrength <= 2
        ? "bg-amber-500"
        : "bg-emerald-500"

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError("")

    if (name.trim().length < 2) {
      setError("Enter your full name.")
      return
    }
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      setError("Use at least 8 characters, including a letter and a number.")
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
    <div className="relative min-h-screen bg-brand-cream dark:bg-background">
      {/* Branding rail, absolute so the form stays centered on desktop */}
      <aside className="absolute inset-y-0 left-0 z-0 hidden w-[22rem] flex-col justify-between overflow-hidden border-r border-white/10 bg-brand-navy p-10 text-brand-cream xl:flex">
        <div
          aria-hidden
          className="pointer-events-none absolute -left-24 -top-24 h-[24rem] w-[24rem] rounded-t-[12rem] border border-brand-amber/25"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-40 -right-20 h-[26rem] w-[26rem] rounded-full bg-brand-amber/10 blur-3xl"
        />

        <div className="relative">
          <div className="inline-flex rounded-2xl bg-white p-2 shadow-lg">
            <BrandLogo showText />
          </div>
        </div>

        <div className="relative mt-14">
          <p className="font-serif text-sm italic text-brand-cream/70">
            Welcome to CaterPro
          </p>
          <h2 className="mt-3 font-heading text-2xl font-extrabold leading-tight text-brand-cream xl:text-3xl">
            Plan the menu.{" "}
            <span className="font-serif text-[1.1em] font-medium italic text-brand-amber">
              Handle the details.
            </span>
          </h2>
          <p className="mt-4 max-w-[18rem] text-sm leading-relaxed text-brand-cream/70">
            One platform for hosts and caterers: browse fixed-price packages,
            send requirements, track quotations, and pay after delivery.
          </p>

          <ul className="mt-8 space-y-3.5">
            {MANAGER_BENEFITS.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md bg-brand-amber/15 text-brand-amber">
                  <Check className="size-3.5" />
                </span>
                <span className="text-sm leading-relaxed text-brand-cream/85">
                  {item}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-brand-amber" />
          <p className="text-xs leading-relaxed text-brand-cream/70">
            Verified partners, transparent pricing, and no upfront payment. Your
            account stays a customer until an administrator approves a manager
            application.
          </p>
        </div>
      </aside>

      {/* Right branding rail, mirrored so the form stays centered */}
      <aside className="absolute inset-y-0 right-0 z-0 hidden w-[22rem] flex-col justify-between overflow-hidden border-l border-white/10 bg-brand-navy p-10 text-brand-cream xl:flex">
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 -right-24 h-[24rem] w-[24rem] rounded-t-[12rem] border border-brand-amber/25"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -top-20 -left-16 h-[22rem] w-[22rem] rounded-full bg-brand-amber/10 blur-3xl"
        />

        <div className="relative">
          <p className="font-serif text-sm italic text-brand-cream/70">
            Why hosts choose CaterPro
          </p>
          <h2 className="mt-3 font-heading text-2xl font-extrabold leading-tight text-brand-cream xl:text-3xl">
            Great food.{" "}
            <span className="font-serif text-[1.1em] font-medium italic text-brand-amber">
              Zero fuss.
            </span>
          </h2>
          <p className="mt-4 max-w-[18rem] text-sm leading-relaxed text-brand-cream/70">
            From first quote to final payment, your event stays on one clear
            timeline with the caterer who confirmed it.
          </p>

          <ul className="mt-8 space-y-3.5">
            {MANAGER_BENEFITS.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md bg-brand-amber/15 text-brand-amber">
                  <Check className="size-3.5" />
                </span>
                <span className="text-sm leading-relaxed text-brand-cream/85">
                  {item}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
          <BadgeCheck className="mt-0.5 size-5 shrink-0 text-brand-amber" />
          <p className="text-xs leading-relaxed text-brand-cream/70">
            Built for Bangladesh: bKash, Nagad, and card payments, with no
            upfront fee and verification for every partner.
          </p>
        </div>
      </aside>

      {/* Form */}
      <main className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-md"
        >
            <div className="mb-6 flex items-center gap-3 lg:hidden">
              <div className="flex size-12 items-center justify-center rounded-xl bg-white p-1.5 shadow-sm">
                <BrandLogo showText={false} />
              </div>
              <div>
                <p className="font-heading text-lg font-extrabold leading-tight text-foreground">
                  CaterPro
                </p>
                <p className="text-xs text-muted-foreground">
                  Event catering, simplified
                </p>
              </div>
            </div>

            <div className="rounded-3xl border border-border bg-card p-6 shadow-xl shadow-black/5 sm:p-8">
              <div>
                <p className="font-serif text-sm italic text-muted-foreground">
                  Create your account
                </p>
                <h1 className="mt-1 font-heading text-2xl font-extrabold tracking-tight text-foreground">
                  Join CaterPro
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  New accounts start with customer access. A manager application
                  requires administrator approval.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="register-name"
                    className="text-sm font-medium text-foreground"
                  >
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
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
                      className="h-11 w-full rounded-xl border border-input bg-background pl-10 pr-3.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="register-email"
                    className="text-sm font-medium text-foreground"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      id="register-email"
                      type="email"
                      autoComplete="email"
                      required
                      maxLength={254}
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@example.com"
                      className="h-11 w-full rounded-xl border border-input bg-background pl-10 pr-3.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={applyForManager}
                  onClick={() => setApplyForManager((value) => !value)}
                  className={cn(
                    "flex w-full items-start justify-between gap-4 rounded-2xl border p-4 text-left transition-colors",
                    applyForManager
                      ? "border-brand-amber bg-accent/50"
                      : "border-border bg-background hover:border-brand-amber/40 hover:bg-accent/30"
                  )}
                >
                  <span>
                    <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                      <Building2 className="size-4 text-brand-amber" />
                      Apply as a Catering Manager
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                      Submit your business for review. Your account remains a
                      customer until an administrator approves it.
                    </span>
                  </span>
                  <span
                    aria-hidden
                    className={cn(
                      "relative mt-0.5 flex size-9 shrink-0 items-center rounded-full transition-colors",
                      applyForManager ? "bg-brand-amber" : "bg-muted"
                    )}
                  >
                    <span
                      className={cn(
                        "size-6 rounded-full bg-white shadow-sm transition-transform",
                        applyForManager ? "translate-x-4.5" : "translate-x-0.5"
                      )}
                    />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {applyForManager && (
                    <motion.div
                      key="business-name"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.25, ease: "easeOut" }}
                      className="overflow-hidden"
                    >
                      <div className="space-y-1.5 pt-1">
                        <label
                          htmlFor="register-business"
                          className="text-sm font-medium text-foreground"
                        >
                          Catering Business Name
                        </label>
                        <div className="relative">
                          <Building2 className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                          <input
                            id="register-business"
                            type="text"
                            required
                            minLength={2}
                            maxLength={120}
                            value={businessName}
                            onChange={(event) => setBusinessName(event.target.value)}
                            placeholder="Your catering business"
                            className="h-11 w-full rounded-xl border border-input bg-background pl-10 pr-3.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="space-y-1.5">
                  <label
                    htmlFor="register-password"
                    className="text-sm font-medium text-foreground"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="register-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      minLength={8}
                      maxLength={128}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="At least 8 characters"
                      className="h-11 w-full rounded-xl border border-input bg-background pr-11 pl-3.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1.5 text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                      {showPassword ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <div
                      className="flex flex-1 gap-1"
                      aria-hidden
                      role="presentation"
                    >
                      {[0, 1, 2, 3].map((index) => (
                        <span
                          key={index}
                          className={cn(
                            "h-1 flex-1 rounded-full transition-colors",
                            index < passwordStrength ? strengthColor : "bg-border"
                          )}
                        />
                      ))}
                    </div>
                    <span className="text-[11px] font-medium text-muted-foreground">
                      {strengthLabel}
                    </span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-muted-foreground">
                    Use 8+ characters with a letter and a number. A symbol helps.
                  </p>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-3.5 py-2.5 text-sm font-medium text-destructive"
                  >
                    <AlertCircle className="mt-0.5 size-4 shrink-0" />
                    {error}
                  </p>
                )}

                <Button
                  type="submit"
                  size="lg"
                  className="w-full bg-brand-amber text-white shadow-lg shadow-brand-amber/25 hover:bg-brand-amber/90"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      {applyForManager
                        ? "Creating account & applying..."
                        : "Creating account..."}
                    </>
                  ) : applyForManager ? (
                    <>
                      Create Account & Submit Application
                      <ArrowRight className="size-4" />
                    </>
                  ) : (
                    <>
                      Create Customer Account
                      <ArrowRight className="size-4" />
                    </>
                  )}
                </Button>
              </form>

              <div className="my-5 flex items-center gap-3">
                <span className="h-px flex-1 bg-border" />
                <span className="text-xs font-medium tracking-wide text-muted-foreground">
                  OR
                </span>
                <span className="h-px flex-1 bg-border" />
              </div>

              <Button
                type="button"
                variant="outline"
                size="lg"
                className="w-full bg-background"
                disabled={isSubmitting}
                onClick={handleGoogleSignUp}
              >
                <Image
                  src="/assets/google.png"
                  alt=""
                  width={18}
                  height={18}
                  className="size-4"
                />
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

            <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-[11px] leading-relaxed text-muted-foreground">
              <BadgeCheck className="size-3.5 shrink-0 text-brand-amber" />
              CaterPro reviews every manager application before approval.
            </p>
          </motion.div>
        </main>
      </div>
  )
}

export default function RegisterPage() {
  return (
    <React.Suspense
      fallback={
        <div className="mx-auto max-w-lg px-4 py-14">
          <div className="h-96 animate-pulse rounded-3xl border border-border bg-card" />
        </div>
      }
    >
      <RegisterFormContent />
    </React.Suspense>
  )
}