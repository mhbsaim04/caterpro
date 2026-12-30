import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  ChefHat,
  ClipboardList,
  PartyPopper,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react"

import { MotionFade } from "@/components/motion-fade"
import { buttonVariants } from "@/components/ui/button"

const WORKFLOW_STEPS = [
  {
    step: "01",
    icon: Search,
    title: "Explore Catering Packages",
    detail:
      "Browse verified catering packages, compare menus and per-guest prices, and check guest capacity limits.",
  },
  {
    step: "02",
    icon: ClipboardList,
    title: "Submit Your Event Requirements",
    detail:
      "Send your event date, venue location, expected guest count, and special dietary or setup requirements.",
  },
  {
    step: "03",
    icon: BadgeCheck,
    title: "Confirm Your Quotation",
    detail:
      "The catering manager reviews availability and confirms your booking — with zero upfront payment required.",
  },
  {
    step: "04",
    icon: PartyPopper,
    title: "Enjoy Your Event",
    detail:
      "Relax while the caterer delivers. After completion, pay securely online and share a verified review.",
  },
] as const

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold tracking-wider text-primary uppercase">
          About CaterPro
        </p>
        <h1 className="mt-2 font-heading text-3xl font-extrabold text-foreground sm:text-4xl">
          Centralizing Catering Discovery, Bookings, and Event Delivery
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          Planning catering for weddings, corporate summits, outdoor events,
          and family gatherings shouldn&apos;t require endless phone calls and
          scattered spreadsheets. CaterPro unifies customers, catering
          businesses, and platform oversight into one transparent workflow.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <Users className="size-6 text-primary" />
          <h2 className="mt-4 font-heading text-lg font-bold text-foreground">
            For Customers
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Discover catering services, compare fixed package pricing, submit
            event requests, track progress, and pay securely after completion.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <ChefHat className="size-6 text-primary" />
          <h2 className="mt-4 font-heading text-lg font-bold text-foreground">
            For Catering Managers
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Manage catering packages, menus, incoming booking requests, event
            schedules, and service completion from one dedicated dashboard.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <ShieldCheck className="size-6 text-primary" />
          <h2 className="mt-4 font-heading text-lg font-bold text-foreground">
            Platform Oversight
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Admins oversee service categories, partner onboarding, user
            accounts, and platform quality to keep every event dependable.
          </p>
        </div>
      </div>

      <div className="mt-14 rounded-2xl border border-border bg-brand-cream p-6 sm:p-8 dark:bg-card">
        <p className="text-xs font-semibold tracking-wider text-primary uppercase">
          Simple End-to-End Process
        </p>
        <h2 className="mt-1.5 font-heading text-2xl font-bold text-foreground">
          How CaterPro Works
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          From discovery to dessert, booking professional catering takes four
          simple steps.
        </p>
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {WORKFLOW_STEPS.map((item, idx) => {
            const Icon = item.icon
            return (
              <MotionFade key={item.step} delay={idx * 0.08} className="h-full">
                <div className="group relative flex h-full flex-col rounded-xl border border-border bg-background p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-md">
                  {idx < WORKFLOW_STEPS.length - 1 && (
                    <ArrowRight className="absolute top-1/2 -right-4 z-10 hidden size-5 -translate-y-1/2 text-primary/60 lg:block" />
                  )}
                  <div className="flex items-center justify-between">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-primary transition-transform duration-300 group-hover:scale-110">
                      <Icon className="size-5" />
                    </span>
                    <span className="font-mono text-xs font-bold text-primary/40">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="mt-4 font-heading text-base font-bold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    {item.detail}
                  </p>
                </div>
              </MotionFade>
            )
          })}
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href="/services"
            className={buttonVariants({ variant: "default", size: "lg" })}
          >
            Explore Catering Services
            <ArrowRight className="size-4" />
          </Link>
          <Link
            href="/contact"
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            <CheckCircle2 className="size-4 text-primary" />
            Contact Our Team
          </Link>
        </div>
      </div>
    </div>
  )
}
