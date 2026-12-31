import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  BadgeDollarSign,
  CheckCircle2,
  ChefHat,
  ClipboardList,
  CreditCard,
  PartyPopper,
  Search,
  ShieldCheck,
  Users,
  UtensilsCrossed,
} from "lucide-react"

import { MotionFade } from "@/components/motion-fade"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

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

const AUDIENCE_CARDS = [
  {
    icon: Users,
    title: "For Customers",
    detail:
      "Discover catering services, compare fixed package pricing, submit event requests, track progress, and pay securely after completion.",
  },
  {
    icon: ChefHat,
    title: "For Catering Managers",
    detail:
      "Manage catering packages, menus, incoming booking requests, event schedules, and service completion from one dedicated dashboard.",
  },
  {
    icon: ShieldCheck,
    title: "Platform Oversight",
    detail:
      "Admins oversee service categories, partner onboarding, user accounts, and platform quality to keep every event dependable.",
  },
] as const

const VALUES = [
  {
    icon: BadgeDollarSign,
    title: "Transparent BDT Pricing",
    detail: "Fixed per-person prices shown before you book — no hidden charges.",
  },
  {
    icon: CreditCard,
    title: "Pay After Delivery",
    detail: "Nothing upfront. Pay in full only after your event is completed.",
  },
  {
    icon: ShieldCheck,
    title: "Verified Partners",
    detail: "Catering businesses are reviewed and monitored by platform admins.",
  },
] as const

function Eyebrow({ children, light = false }: { children: string; light?: boolean }) {
  return (
    <p
      className={cn(
        "flex items-center gap-2.5 text-[11px] font-bold tracking-[0.24em] uppercase",
        light ? "text-amber-300" : "text-primary"
      )}
    >
      <span className={cn("h-px w-8", light ? "bg-amber-300" : "bg-primary")} aria-hidden />
      {children}
    </p>
  )
}

export default function AboutPage() {
  return (
    <div className="bg-brand-cream/50 dark:bg-background">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        {/* Hero panel */}
        <section className="relative overflow-hidden rounded-[2rem] bg-brand-navy px-6 py-12 text-white shadow-2xl sm:px-10 lg:px-12 lg:py-16">
          <span
            aria-hidden
            className="absolute -top-24 -right-20 size-72 rounded-full bg-orange-500/25 blur-3xl"
          />
          <span
            aria-hidden
            className="absolute -bottom-28 -left-14 size-64 rounded-full border-[18px] border-white/5"
          />
          <UtensilsCrossed
            aria-hidden
            className="absolute -right-4 -bottom-8 size-48 rotate-12 text-white/[0.05]"
          />

          <div className="relative grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <Eyebrow light>About CaterPro</Eyebrow>
              <h1 className="mt-4 font-heading text-4xl leading-[1.05] font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                Centralizing Catering Discovery, Bookings, and{" "}
                <span className="font-serif font-medium text-amber-300 italic">
                  Event Delivery
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Planning catering for weddings, corporate summits, outdoor events,
                and family gatherings shouldn&apos;t require endless phone calls and
                scattered spreadsheets. CaterPro unifies customers, catering
                businesses, and platform oversight into one transparent workflow.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/services"
                  className={cn(
                    buttonVariants({ variant: "default", size: "lg" }),
                    "bg-gradient-to-r from-orange-600 to-amber-500 shadow-lg shadow-orange-600/30 transition-transform duration-300 hover:scale-[1.02]"
                  )}
                >
                  Explore Catering Services
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/25 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                >
                  <CheckCircle2 className="size-4 text-amber-300" />
                  Contact Our Team
                </Link>
              </div>

              <div className="mt-9 flex flex-wrap gap-2.5">
                {VALUES.map((value) => {
                  const Icon = value.icon
                  return (
                    <span
                      key={value.title}
                      className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 text-xs font-bold backdrop-blur"
                    >
                      <Icon className="size-3.5 text-amber-300" />
                      {value.title}
                    </span>
                  )
                })}
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-sm lg:col-span-5 lg:max-w-none">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 translate-x-3 translate-y-3 rounded-t-[7rem] rounded-b-3xl bg-brand-amber/70"
              />
              <div className="relative overflow-hidden rounded-t-[7rem] rounded-b-3xl border border-white/20 shadow-2xl">
                <div className="relative aspect-[4/5] w-full sm:aspect-[5/6] lg:aspect-[4/4.4]">
                  <Image
                    src="/images/hero-banquet.jpg"
                    alt="CaterPro full-service banquet table setup with gourmet dishes and floral decor"
                    fill
                    priority
                    sizes="(max-width: 1024px) 90vw, 40vw"
                    className="object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
                </div>
              </div>
              <div className="absolute -bottom-5 left-5 flex items-center gap-2 rounded-full border border-white/20 bg-white/90 py-2 pr-4 pl-2.5 text-xs font-bold text-brand-navy shadow-xl backdrop-blur">
                <span className="flex size-7 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-amber-400 text-white">
                  <ShieldCheck className="size-4" />
                </span>
                Verified platform · Pay after delivery
              </div>
            </div>
          </div>
        </section>

        {/* Values strip */}
        <section className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {VALUES.map((value, idx) => {
            const Icon = value.icon
            return (
              <MotionFade key={value.title} delay={idx * 0.06} className="h-full">
                <div className="group flex h-full items-start gap-3.5 rounded-3xl border border-border bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-400 text-white shadow-sm transition-transform duration-300 group-hover:scale-110">
                    <Icon className="size-5" />
                  </span>
                  <span>
                    <span className="block font-heading text-base font-bold text-foreground">
                      {value.title}
                    </span>
                    <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                      {value.detail}
                    </span>
                  </span>
                </div>
              </MotionFade>
            )
          })}
        </section>

        {/* Audiences */}
        <section className="mt-16 lg:mt-20">
          <div className="max-w-2xl">
            <Eyebrow>Who It&apos;s For</Eyebrow>
            <h2 className="mt-3 font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Built for <span className="font-serif text-primary italic">everyone</span> in
              catering
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              One platform connecting event hosts, catering businesses, and the
              admins who keep the marketplace dependable.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {AUDIENCE_CARDS.map((card, idx) => {
              const Icon = card.icon
              return (
                <MotionFade key={card.title} delay={idx * 0.08} className="h-full">
                  <div className="group relative h-full overflow-hidden rounded-3xl border border-border bg-card p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl">
                    <span
                      aria-hidden
                      className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-orange-500 via-amber-400 to-orange-500"
                    />
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-400 text-white shadow-sm transition-transform duration-300 group-hover:scale-110">
                      <Icon className="size-6" />
                    </span>
                    <h3 className="mt-5 font-heading text-lg font-bold text-foreground">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {card.detail}
                    </p>
                  </div>
                </MotionFade>
              )
            })}
          </div>
        </section>

        {/* How it works */}
        <section className="relative mt-16 overflow-hidden rounded-[2rem] border border-border bg-gradient-to-b from-brand-cream to-white p-6 sm:p-10 lg:mt-20 dark:from-card dark:to-background">
          <span
            aria-hidden
            className="pointer-events-none absolute -top-6 right-6 font-heading text-[8rem] leading-none font-black text-primary/[0.05] select-none"
          >
            04
          </span>

          <div className="relative max-w-2xl">
            <Eyebrow>Simple End-to-End Process</Eyebrow>
            <h2 className="mt-3 font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              How <span className="font-serif text-primary italic">CaterPro</span> Works
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              From discovery to dessert, booking professional catering takes four
              simple steps.
            </p>
          </div>

          <div className="relative mt-10">
            <div
              aria-hidden
              className="absolute top-14 right-[12%] left-[12%] hidden border-t-2 border-dashed border-primary/30 lg:block"
            />
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {WORKFLOW_STEPS.map((item, idx) => {
                const Icon = item.icon
                return (
                  <MotionFade key={item.step} delay={idx * 0.08} className="h-full">
                    <div className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-xl">
                      <span
                        aria-hidden
                        className="absolute -top-2 right-3 font-heading text-6xl font-black text-primary/[0.08] select-none"
                      >
                        {item.step}
                      </span>
                      <span className="relative flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-400 text-white shadow-md shadow-orange-500/25 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                        <Icon className="size-6" />
                      </span>
                      <h3 className="relative mt-5 font-heading text-base font-bold text-foreground">
                        {item.title}
                      </h3>
                      <p className="relative mt-2 text-sm leading-relaxed text-muted-foreground">
                        {item.detail}
                      </p>
                    </div>
                  </MotionFade>
                )
              })}
            </div>
          </div>

          <div className="relative mt-10 flex flex-wrap items-center gap-3">
            <Link
              href="/services"
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                "bg-gradient-to-r from-orange-600 to-amber-500 shadow-lg shadow-orange-600/25 transition-transform duration-300 hover:scale-[1.02]"
              )}
            >
              Explore Catering Services
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/contact"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "bg-card")}
            >
              <CheckCircle2 className="size-4 text-primary" />
              Contact Our Team
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}
