"use client"

import * as React from "react"
import {
  ArrowRight,
  BadgeCheck,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react"
import { motion, useReducedMotion } from "motion/react"

import { useToast } from "@/components/toast-provider"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"

const INQUIRY_TOPICS = [
  "Event Booking Question",
  "Become a Catering Partner",
  "Payments & Invoices",
  "General Support",
] as const

const MESSAGE_MAX = 1000

function getDhakaParts(date: Date) {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Dhaka",
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: false,
  })
  const parts = formatter.formatToParts(date)
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? ""
  return {
    weekday: get("weekday"),
    hour: Number(get("hour")) % 24,
    minute: get("minute"),
  }
}

export default function ContactPage() {
  const toast = useToast()
  const prefersReducedMotion = useReducedMotion()
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [topic, setTopic] = React.useState<string>(INQUIRY_TOPICS[0])
  const [message, setMessage] = React.useState("")
  const [error, setError] = React.useState("")
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [submitted, setSubmitted] = React.useState(false)
  const [submittedName, setSubmittedName] = React.useState("")
  const [copied, setCopied] = React.useState(false)
  const [now, setNow] = React.useState(() => new Date())

  React.useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  const contact = React.useMemo(() => {
    const { weekday, hour, minute } = getDhakaParts(now)
    const open = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu"].includes(weekday) && hour >= 9 && hour < 20
    const label = open ? "Open now" : "Closed right now"
    const time = new Intl.DateTimeFormat("en-BD", {
      timeZone: "Asia/Dhaka",
      hour: "2-digit",
      minute: "2-digit",
    }).format(now)
    return { label, open, time }
  }, [now])

  React.useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2000)
    return () => window.clearTimeout(timer)
  }, [copied])

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText("hello@caterpro.com.bd")
      setCopied(true)
      toast.success("Email Copied", "hello@caterpro.com.bd is on your clipboard.")
    } catch {
      toast.error("Copy Failed", "Please select and copy the email address manually.")
    }
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError("")

    if (name.trim().length < 2) {
      setError("Please enter your full name (at least 2 characters).")
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.")
      return
    }
    if (message.trim().length < 10) {
      setError("Please write a message of at least 10 characters.")
      return
    }

    setIsSubmitting(true)
    try {
      const response = await fetch(`${API_BASE_URL}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          topic,
          message: message.trim(),
        }),
      })
      const body = (await response.json().catch(() => ({}))) as { error?: string }
      if (!response.ok) {
        const msg = body.error || "Unable to send your message right now."
        setError(msg)
        toast.error("Message not sent", msg)
        return
      }
      setSubmittedName(name.trim().split(/\s+/)[0])
      setSubmitted(true)
      setName("")
      setEmail("")
      setMessage("")
      toast.success("Message Sent", "Our team will reply within one business day.")
    } catch {
      const msg = "Unable to reach the server. Please try again later."
      setError(msg)
      toast.error("Network Error", msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  const resetForm = () => {
    setSubmitted(false)
    setSubmittedName("")
    setError("")
  }

  return (
    <div className="relative overflow-hidden">
      {/* Page backdrop */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -mx-4 h-[26rem] bg-brand-cream dark:bg-background"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 -top-40 h-[30rem] w-[30rem] rounded-t-[15rem] border border-brand-amber/20"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-16 h-[20rem] w-[20rem] rounded-t-[10rem] border border-brand-amber/10"
      />

      <div className="relative mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8 lg:pb-20">
        {/* Header */}
        <div className="pt-12 sm:pt-16 lg:pt-20">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-8"
            >
              <p className="font-serif text-sm italic text-foreground/70">
                Say hello to CaterPro
              </p>
              <h1 className="mt-3 max-w-3xl font-heading text-[2.35rem] leading-[1.05] font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-[3.5rem]">
                Let&apos;s make your next event{" "}
                <span className="relative inline-block font-serif text-[1.12em] font-medium italic">
                  effortless
                  <motion.svg
                    aria-hidden
                    viewBox="0 0 320 18"
                    preserveAspectRatio="none"
                    className="absolute -bottom-1 left-0 h-3 w-full text-brand-amber"
                  >
                    <motion.path
                      d="M4 12 C 90 4, 230 4, 316 11"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="5"
                      strokeLinecap="round"
                      initial={prefersReducedMotion ? false : { pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ delay: 0.45, duration: 0.8, ease: "easeOut" }}
                    />
                  </motion.svg>
                </span>
                .
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Questions about booking a caterer, onboarding your catering
                business, or managing an active event? Reach out and a member of
                our hospitality team will pick it up from there.
              </p>
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-4 lg:justify-self-end"
            >
              <div className="flex items-start gap-3 rounded-2xl border border-white/70 bg-white/70 p-4 shadow-sm backdrop-blur dark:border-border dark:bg-card/70">
                <span
                  aria-hidden
                  className={cn(
                    "mt-1.5 size-2.5 shrink-0 rounded-full",
                    contact.open ? "bg-emerald-500" : "bg-amber-500"
                  )}
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground">
                    {contact.label}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Support hours Sat–Thu, 9:00 AM – 8:00 PM BST · Dhaka time{" "}
                    <span className="font-mono font-semibold text-foreground">
                      {contact.time}
                    </span>
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Contact grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:mt-14 lg:grid-cols-12 lg:gap-8">
          {/* Contact details */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="order-2 rounded-3xl bg-brand-navy p-6 text-brand-cream sm:p-8 lg:order-1 lg:col-span-5"
          >
            <div className="flex items-center justify-between gap-4">
              <p className="font-serif text-sm italic text-brand-cream/70">
                Contact details
              </p>
              <BadgeCheck className="size-5 text-amber-400" />
            </div>

            <div className="mt-6 space-y-4">
              <div className="flex items-start gap-3.5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-amber-300">
                  <MapPin className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-brand-cream">Headquarters</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-brand-cream/70">
                    House 42, Road 11, Banani, Dhaka 1213, Bangladesh
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-amber-300">
                  <Mail className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-brand-cream">Email</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <a
                      href="mailto:hello@caterpro.com.bd"
                      className="truncate text-sm font-medium text-brand-cream/85 underline-offset-4 transition-colors hover:text-amber-300 hover:underline"
                    >
                      hello@caterpro.com.bd
                    </a>
                    <button
                      type="button"
                      onClick={copyEmail}
                      aria-live="polite"
                      className="inline-flex items-center gap-1.5 rounded-md border border-white/15 px-2 py-1 text-[11px] font-semibold text-brand-cream/80 transition-colors hover:border-white/30 hover:text-brand-cream"
                    >
                      {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
                      {copied ? "Copied" : "Copy"}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-amber-300">
                  <Phone className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-brand-cream">Phone</p>
                  <a
                    href="tel:+8801711000123"
                    className="mt-0.5 inline-block text-sm font-medium text-brand-cream/85 underline-offset-4 transition-colors hover:text-amber-300 hover:underline"
                  >
                    +880 1711-000123
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-amber-300">
                  <Clock className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-brand-cream">Support Hours</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-brand-cream/70">
                    Sat – Thu, 9:00 AM – 8:00 PM BST
                    <span className="ml-1.5 font-mono text-xs text-brand-cream/50">
                      ({contact.time} BST)
                    </span>
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-7 flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/5 p-3.5">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-amber-300" />
              <p className="text-xs leading-relaxed text-brand-cream/70">
                Every message goes to a human hospitality specialist. We aim to
                reply within one business day, and sooner for urgent event dates.
              </p>
            </div>
          </motion.div>

          {/* Form */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.24, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="order-1 rounded-3xl border border-border bg-card p-6 shadow-xl shadow-black/5 sm:p-8 lg:order-2 lg:col-span-7"
          >
            {submitted ? (
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="flex min-h-[24rem] flex-col items-start justify-center"
              >
                <span className="flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                  <CheckCircle2 className="size-7" />
                </span>
                <p className="mt-5 font-serif text-sm italic text-muted-foreground">
                  Message received
                </p>
                <h2 className="mt-1 font-heading text-2xl font-bold text-foreground">
                  Thanks{submittedName ? `, ${submittedName}` : ""} — we got it.
                </h2>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
                  A member of our team will reply to your email within one
                  business day. If your event is soon, mention the date in a
                  follow-up so we can prioritise it.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetForm}
                  className="mt-6"
                >
                  Send another inquiry
                  <ArrowRight className="size-4" />
                </Button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div>
                  <p className="font-serif text-sm italic text-muted-foreground">
                    Start here
                  </p>
                  <h2 className="mt-1 font-heading text-xl font-bold text-foreground">
                    Send Us a Message
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Tell us a little about what you need.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-name"
                      className="text-sm font-medium text-foreground"
                    >
                      Full Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      minLength={2}
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Nadia Rahman"
                      aria-invalid={Boolean(error)}
                      className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-email"
                      className="text-sm font-medium text-foreground"
                    >
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nadia.rahman@gmail.com"
                      aria-invalid={Boolean(error)}
                      className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-sm font-medium text-foreground">
                    Inquiry Topic
                  </span>
                  <div
                    role="group"
                    aria-label="Inquiry topic"
                    className="flex flex-wrap gap-2"
                  >
                    {INQUIRY_TOPICS.map((option) => {
                      const selected = topic === option
                      return (
                        <button
                          key={option}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => setTopic(option)}
                          className={cn(
                            "rounded-full border px-3.5 py-2 text-sm font-medium transition-colors",
                            selected
                              ? "border-brand-amber bg-brand-amber text-white shadow-sm shadow-brand-amber/25"
                              : "border-border bg-background text-foreground hover:border-brand-amber/50 hover:bg-accent/60"
                          )}
                        >
                          {option}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-end justify-between gap-3">
                    <label
                      htmlFor="contact-message"
                      className="text-sm font-medium text-foreground"
                    >
                      Message
                    </label>
                    <span
                      className={cn(
                        "text-[11px] font-medium tabular-nums",
                        message.length > MESSAGE_MAX * 0.9
                          ? "text-amber-600"
                          : "text-muted-foreground"
                      )}
                    >
                      {message.length} / {MESSAGE_MAX}
                    </span>
                  </div>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    minLength={10}
                    maxLength={MESSAGE_MAX}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Event date, guest count, venue, or your partnership inquiry..."
                    aria-invalid={Boolean(error)}
                    className="w-full resize-y rounded-xl border border-input bg-background px-3.5 py-3 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
                  />
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-xl border border-destructive/30 bg-destructive/5 px-3.5 py-2.5 text-sm font-medium text-destructive"
                  >
                    {error}
                  </p>
                )}

                <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    We&apos;ll never share your details. Prefer email?{" "}
                    <a
                      href="mailto:hello@caterpro.com.bd"
                      className="font-semibold text-foreground underline-offset-4 hover:text-primary hover:underline"
                    >
                      hello@caterpro.com.bd
                    </a>
                  </p>
                  <Button
                    type="submit"
                    size="lg"
                    disabled={isSubmitting}
                    className="shrink-0 bg-brand-amber text-white shadow-lg shadow-brand-amber/25 hover:bg-brand-amber/90"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        Send Message
                        <Send className="size-4" />
                      </>
                    )}
                  </Button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  )
}