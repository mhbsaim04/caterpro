"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  BadgeDollarSign,
  BadgeCheck,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  ChefHat,
  ClipboardList,
  CreditCard,
  Layers,
  Lock,
  PartyPopper,
  Quote,
  Search,
  ShieldCheck,
  Star,
  Users,
  UtensilsCrossed,
} from "lucide-react"

import { motion, useReducedMotion } from "motion/react"

import { useCaterProData } from "@/components/caterpro-data-provider"
import { MotionFade } from "@/components/motion-fade"
import { PackageCard } from "@/components/package-card"
import { buttonVariants } from "@/components/ui/button"
import { formatBDT, type Testimonial } from "@/lib/caterpro-data"
import { cn } from "@/lib/utils"

const HERO_HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    label: "Transparent Fixed Pricing",
    detail: "Compare curated menus and per-guest rates in BDT upfront.",
  },
  {
    icon: CalendarCheck2,
    label: "No Upfront Payment",
    detail: "Pay via bKash, Nagad, or card only after service delivery.",
  },
  {
    icon: ChefHat,
    label: "Vetted Catering Partners",
    detail: "Trusted caterers across Bangladesh for weddings, corporate, and family events.",
  },
] as const

const CATEGORY_FALLBACK_IMAGES = [
  "/images/hero-banquet.jpg",
  "/images/pkg-corporate.jpg",
  "/images/pkg-cocktail.jpg",
  "/images/pkg-family.jpg",
] as const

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

const WHY_CHOOSE_US = [
  {
    icon: ShieldCheck,
    title: "Verified Catering Partners",
    detail:
      "Catering businesses are reviewed and approved by platform administrators before they can sell.",
  },
  {
    icon: Layers,
    title: "Flexible Catering Packages",
    detail:
      "Weddings, corporate meetings, outdoor events, and family gatherings — packages tailored to every event size.",
  },
  {
    icon: BadgeDollarSign,
    title: "Transparent Pricing",
    detail:
      "Fixed per-guest rates and service fees shown upfront, so your quotation has no surprises.",
  },
  {
    icon: CalendarCheck2,
    title: "Easy Booking Management",
    detail:
      "Track requests from Pending to Confirmed, Preparing, Completed, and Paid in one dashboard.",
  },
  {
    icon: Lock,
    title: "Secure Online Payments",
    detail:
      "Pay the full amount online only after your event is delivered, with payment status verified instantly.",
  },
] as const

const STAKEHOLDER_CARDS = [
  {
    icon: Users,
    badge: "Customers",
    title: "Discover & Book Effortlessly",
    description:
      "Compare packages with transparent pricing, customize event requirements, and pay safely after completion.",
    href: "/packages",
    cta: "Browse All Packages",
  },
  {
    icon: ChefHat,
    badge: "Catering Managers",
    title: "Run Operations From One Hub",
    description:
      "Publish menus, accept or decline event requests, track kitchen prep, and mark events completed.",
    href: "/register?role=manager",
    cta: "Become a Partner",
  },
  {
    icon: Building2,
    badge: "Platform Trust",
    title: "Admin-Verified Marketplace",
    description:
      "Every catering partner, category, and transaction is monitored for reliable event hospitality.",
    href: "/about",
    cta: "Learn About CaterPro",
  },
] as const

function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
}: {
  eyebrow: string
  title: React.ReactNode
  description?: string
  align?: "left" | "center"
}) {
  const centered = align === "center"
  return (
    <div className={cn("max-w-2xl", centered && "mx-auto text-center")}>
      <p
        className={cn(
          "flex items-center gap-2.5 text-xs font-bold tracking-[0.22em] text-primary uppercase",
          centered && "justify-center"
        )}
      >
        <span className="h-px w-8 bg-primary" aria-hidden />
        {eyebrow}
        {centered && <span className="h-px w-8 bg-primary" aria-hidden />}
      </p>
      <h2 className="mt-3 font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
        {title}
      </h2>
      {description && (
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          {description}
        </p>
      )}
    </div>
  )
}

function FeaturedPackagesSkeleton() {
  return (
    <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3" aria-busy="true">
      {[0, 1, 2].map((index) => (
        <div
          key={index}
          className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
        >
          <div className="aspect-4/3 w-full animate-pulse bg-muted" />
          <div className="space-y-3 p-5">
            <div className="h-3 w-1/3 animate-pulse rounded-md bg-muted" />
            <div className="h-5 w-3/4 animate-pulse rounded-md bg-muted" />
            <div className="h-3 w-full animate-pulse rounded-md bg-muted" />
            <div className="h-3 w-2/3 animate-pulse rounded-md bg-muted" />
            <div className="flex items-center justify-between border-t border-border pt-4">
              <div className="h-6 w-20 animate-pulse rounded-md bg-muted" />
              <div className="h-8 w-28 animate-pulse rounded-lg bg-muted" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  const initials = testimonial.author
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
  return (
    <figure className="group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-border bg-card p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl">
      <span
        aria-hidden
        className="absolute -top-3 right-4 font-serif text-7xl leading-none font-black text-primary/10 select-none"
      >
        &ldquo;
      </span>
      <div>
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-0.5" aria-label={`${testimonial.rating} out of 5 stars`}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={cn(
                  "size-4",
                  star <= testimonial.rating
                    ? "fill-amber-500 text-amber-500"
                    : "text-muted-foreground/40"
                )}
              />
            ))}
          </span>
          <Quote className="size-5 text-primary/40 transition-transform duration-300 group-hover:scale-110" />
        </div>
        <blockquote className="mt-4 font-serif text-[15px] leading-relaxed text-foreground italic">
          &ldquo;{testimonial.comment}&rdquo;
        </blockquote>
      </div>
      <figcaption className="mt-6 flex items-center gap-3 border-t border-border pt-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-amber-400 text-xs font-bold text-white shadow-sm">
          {initials}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-bold text-foreground">
            {testimonial.author}
          </span>
          <span className="block truncate text-xs text-muted-foreground">
            {testimonial.eventType} · {testimonial.packageTitle}
          </span>
        </span>
      </figcaption>
    </figure>
  )
}

export default function HomePage() {
  const { packages, categories, testimonials, isLoading } = useCaterProData()
  const prefersReducedMotion = useReducedMotion()
  const [ctaHovered, setCtaHovered] = React.useState(false)

  const activeCategories = React.useMemo(
    () => categories.filter((cat) => cat.active),
    [categories]
  )

  const featuredPackages = React.useMemo(() => {
    const active = packages.filter((pkg) => pkg.status === "active")
    return [
      ...active.filter((pkg) => pkg.featured),
      ...active.filter((pkg) => !pkg.featured),
    ].slice(0, 3)
  }, [packages])

  const livePackage = featuredPackages[0]
  const liveMenuItems = React.useMemo(
    () =>
      (livePackage?.menuSections ?? [])
        .flatMap((section) =>
          section.items.map((item) => (typeof item === "string" ? item : item.name))
        )
        .slice(0, 3),
    [livePackage]
  )

  const heroStats = React.useMemo(() => {
    const active = packages.filter((pkg) => pkg.status === "active")
    const caterers = [...new Map(active.map((pkg) => [pkg.catererName, pkg])).values()]
    return {
      catererCount: caterers.length,
      startingPrice:
        active.length > 0 ? Math.min(...active.map((pkg) => pkg.pricePerGuest)) : null,
      reviewCount: active.reduce((sum, pkg) => sum + (pkg.reviewCount || 0), 0),
      initials: caterers
        .slice(0, 4)
        .map((pkg) =>
          pkg.catererName
            .split(/\s+/)
            .map((word) => word[0])
            .slice(0, 2)
            .join("")
            .toUpperCase()
        ),
    }
  }, [packages])

  return (
    <div className="flex flex-col">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden border-b border-border bg-brand-cream dark:bg-background">
        {/* Oversized arch outlines, a quiet counterpoint to the photography */}
        <div
          aria-hidden
          className="pointer-events-none absolute -right-56 top-0 h-[40rem] w-[40rem] rounded-t-[20rem] border border-brand-amber/20 dark:border-orange-300/15"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-32 top-24 h-[28rem] w-[28rem] rounded-t-[14rem] border border-brand-amber/10 dark:border-orange-300/10"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-48 -left-40 h-[26rem] w-[26rem] rounded-full bg-brand-amber/10 blur-3xl dark:bg-orange-500/10"
        />

        <span
          aria-hidden
          className="pointer-events-none absolute bottom-24 left-1/2 -translate-x-1/2 font-heading text-[4.5rem] leading-none font-black tracking-tight whitespace-nowrap text-foreground/[0.09] select-none sm:text-[7.5rem]"
        >
          CATERPRO
        </span>

        <div className="relative mx-auto max-w-7xl px-4 pt-14 pb-20 sm:px-6 lg:px-8 lg:pt-24 lg:pb-28">
          <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-10">
            <MotionFade className="relative z-10 min-w-0 lg:col-span-6">
              <div className="mb-6 flex items-center gap-3">
                <span aria-hidden className="h-px w-10 bg-brand-amber" />
                <p className="text-[11px] font-bold tracking-[0.24em] text-primary uppercase">
                  Bangladesh&apos;s event catering, curated
                </p>
              </div>

              <h1 className="font-heading text-[clamp(2.75rem,6vw,5.25rem)] leading-[0.98] font-extrabold tracking-tight text-foreground">
                <motion.span
                  className="block"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                >
                  Every occasion,
                </motion.span>
                <motion.span
                  className="relative mt-1 block w-fit max-w-full font-serif text-[1.18em] font-medium italic text-brand-navy"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.12, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                >
                  plated with care.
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
                      transition={{ delay: 0.5, duration: 0.8, ease: "easeOut" }}
                    />
                  </motion.svg>
                </motion.span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                CaterPro connects event hosts with trusted caterers across
                Bangladesh. Compare fixed-price packages in BDT, coordinate your
                menu, and pay via bKash, Nagad, or card — only after delivery.
              </p>

              <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
                <Link
                  href="/packages"
                  onMouseEnter={() => setCtaHovered(true)}
                  onMouseLeave={() => setCtaHovered(false)}
                  onFocus={() => setCtaHovered(true)}
                  onBlur={() => setCtaHovered(false)}
                  className={cn(
                    buttonVariants({ variant: "default", size: "lg" }),
                    "h-11 w-full bg-brand-amber px-6 text-[15px] shadow-lg shadow-brand-amber/25 transition-transform duration-300 hover:scale-[1.02] sm:w-auto"
                  )}
                >
                  Explore catering services
                  <motion.span
                    aria-hidden
                    initial={false}
                    animate={
                      prefersReducedMotion
                        ? { opacity: 0, x: 0 }
                        : ctaHovered
                          ? { opacity: 1, x: 0 }
                          : { opacity: 0, x: -6 }
                    }
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className="inline-flex"
                  >
                    <ArrowRight className="size-4.5" />
                  </motion.span>
                </Link>

                <Link
                  href="/register?role=manager"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-11 w-full bg-white/70 px-6 text-[13px] tracking-[0.08em] backdrop-blur sm:w-auto dark:bg-card"
                  )}
                >
                  Become a catering partner
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
                <div className="flex -space-x-2.5">
                  {(heroStats.initials.length > 0 ? heroStats.initials : ["C", "P"]).map(
                    (initials, i) => (
                      <span
                        key={`${initials}-${i}`}
                        className="flex size-9 items-center justify-center rounded-full border-2 border-background bg-brand-navy text-[11px] font-bold text-white"
                      >
                        {initials}
                      </span>
                    )
                  )}
                </div>
                <div className="text-xs leading-tight">
                  <span className="flex items-center gap-1 font-semibold text-foreground">
                    <span className="flex text-amber-500">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <Star key={i} className="size-3 fill-current" />
                      ))}
                    </span>
                    {heroStats.reviewCount > 0
                      ? `${heroStats.reviewCount} verified reviews`
                      : "Trusted across Bangladesh"}
                  </span>
                  <span className="mt-0.5 block text-muted-foreground">
                    {heroStats.catererCount > 0
                      ? `${heroStats.catererCount} vetted caterers · ${packages.filter((p) => p.status === "active").length} live packages`
                      : "Weddings · Corporate · Family events"}
                  </span>
                </div>
                {heroStats.startingPrice != null && (
                  <>
                    <span
                      aria-hidden
                      className="hidden h-8 w-px bg-border sm:block"
                    />
                    <p className="text-xs leading-tight text-muted-foreground">
                      Packages from{" "}
                      <span className="font-mono font-bold text-foreground">
                        {formatBDT(heroStats.startingPrice)}
                      </span>{" "}
                      per guest
                    </p>
                  </>
                )}
              </div>

              <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {HERO_HIGHLIGHTS.map((item) => {
                  const Icon = item.icon
                  return (
                    <div key={item.label} className="flex gap-3 border-l-2 border-brand-amber/40 pl-3 transition-transform duration-300 hover:-translate-y-0.5">
                      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-navy text-white">
                        <Icon className="size-4" />
                      </span>
                      <span>
                        <span className="block text-[13px] font-bold leading-snug text-foreground">
                          {item.label}
                        </span>
                        <span className="mt-0.5 block text-[11px] leading-relaxed text-muted-foreground">
                          {item.detail}
                        </span>
                      </span>
                    </div>
                  )
                })}
              </div>

              <div className="mt-9 flex items-stretch gap-6 border-t border-foreground/10 pt-6 sm:gap-10">
                {[
                  {
                    value: `${packages.filter((p) => p.status === "active").length}`,
                    label: "Live packages",
                  },
                  { value: `${heroStats.catererCount}`, label: "Verified caterers" },
                  { value: `${heroStats.reviewCount}`, label: "Verified reviews" },
                ].map((stat) => (
                  <div key={stat.label}>
                    <p className="font-mono text-2xl font-extrabold text-foreground tabular-nums sm:text-3xl">
                      {stat.value}
                    </p>
                    <p className="mt-0.5 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </MotionFade>

            <MotionFade delay={0.1} className="relative min-w-0 lg:col-span-6">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                {/* Offset frame — sized to the photo only, never extends below it */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-5 -top-5 aspect-[4/5] rounded-t-[8rem] rounded-b-[2rem] border border-brand-amber/25 sm:aspect-[5/6] dark:border-orange-300/20 lg:aspect-[4/5]"
                />

                {/* Poppy shadow panel — same size as the photo, offset behind it only */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 top-0 aspect-[4/5] translate-x-2.5 translate-y-2.5 rounded-t-[7rem] rounded-b-3xl bg-brand-amber/70 sm:aspect-[5/6] sm:translate-x-4 sm:translate-y-4 lg:aspect-[4/5]"
                />

                {/* Main photo — arch with clip reveal */}
                <motion.div
                  className="relative overflow-hidden rounded-t-[7rem] rounded-b-3xl border border-border bg-card shadow-2xl"
                  initial={
                    prefersReducedMotion
                      ? false
                      : { clipPath: "inset(0% 0% 100% 0%)", scale: 1.05 }
                  }
                  animate={{ clipPath: "inset(0% 0% 0% 0%)", scale: 1 }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="relative aspect-[4/5] w-full sm:aspect-[5/6] lg:aspect-[4/5]">
                    <Image
                      src="/images/hero-banquet.jpg"
                      alt="CaterPro full-service banquet table setup with gourmet dishes and floral decor"
                      fill
                      priority
                      sizes="(max-width: 1024px) 90vw, 45vw"
                      className="object-cover"
                    />
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent"
                    />
                  </div>
                </motion.div>

                {/* Rotating pay-after-delivery badge */}
                <motion.div
                  aria-hidden
                  initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.7, duration: 0.5, ease: "easeOut" }}
                  className="absolute -top-8 -left-3 z-20 hidden size-28 sm:block lg:-left-9"
                >
                  <svg
                    viewBox="0 0 100 100"
                    className={cn("size-full", !prefersReducedMotion && "animate-spin-slow")}
                  >
                    <defs>
                      <path
                        id="hero-badge-circle"
                        d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0"
                      />
                    </defs>
                    <text className="fill-primary text-[10px] font-bold tracking-[2.5px]">
                      <textPath href="#hero-badge-circle">
                        PAY AFTER DELIVERY • CATERPRO •
                      </textPath>
                    </text>
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="flex size-11 items-center justify-center rounded-full bg-brand-navy text-white shadow-md">
                      <ChefHat className="size-5" />
                    </span>
                  </span>
                </motion.div>

                {/* Second photo — small plated card tucked into the arch corner */}
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 18, rotate: 4 }}
                  animate={{ opacity: 1, y: 0, rotate: 3 }}
                  transition={{ delay: 0.5, duration: 0.6, ease: "easeOut" }}
                  className="absolute right-3 -bottom-6 z-10 w-32 overflow-hidden rounded-xl border-[6px] border-white bg-white shadow-xl sm:w-36 lg:right-6 lg:-bottom-8"
                >
                  <div className="relative aspect-[4/3] w-full">
                    <Image
                      src="/images/hero-plated.jpg"
                      alt="Chef plating gourmet catering courses with fresh microgreens"
                      fill
                      sizes="144px"
                      className="object-cover"
                    />
                  </div>
                  <p className="bg-white px-2 py-1.5 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
                    Plated to order
                  </p>
                </motion.div>

                {/* Live package card, overlapping the arch */}
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6, duration: 0.55, ease: "easeOut" }}
                  className="hidden lg:absolute lg:bottom-8 lg:left-6 lg:z-20 lg:block lg:w-[min(84%,22rem)]"
                >
                  <motion.div
                    animate={prefersReducedMotion ? undefined : { y: [0, -6, 0] }}
                    transition={
                      prefersReducedMotion
                        ? undefined
                        : { duration: 4, repeat: Infinity, ease: "easeInOut" }
                    }
                    className="rounded-2xl border border-white/70 bg-white/85 p-4 shadow-2xl backdrop-blur-xl dark:border-border dark:bg-card/90"
                  >
                    {livePackage ? (
                      <>
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex min-w-0 items-center gap-1.5 text-sm font-semibold text-foreground">
                            <ChefHat className="size-4 shrink-0 text-brand-amber" />
                            <span className="truncate">{livePackage.catererName}</span>
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-bold text-accent-foreground">
                            <Star className="size-3 fill-amber-500 text-amber-500" />
                            {livePackage.rating.toFixed(1)}
                            <span className="font-medium text-muted-foreground">
                              ({livePackage.reviewCount})
                            </span>
                          </span>
                        </div>
                        <h2 className="mt-2 line-clamp-1 font-serif text-lg leading-snug font-bold text-foreground italic">
                          {livePackage.title}
                        </h2>
                        <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                          {liveMenuItems.map((item) => (
                            <li key={item} className="flex items-start gap-1.5">
                              <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-brand-amber" />
                              <span className="line-clamp-1">{item}</span>
                            </li>
                          ))}
                        </ul>
                        <div className="mt-3 flex items-end justify-between gap-3 border-t border-border pt-3">
                          <div>
                            <span className="block text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
                              Fixed price
                            </span>
                            <span className="font-mono text-base font-extrabold text-foreground">
                              {formatBDT(livePackage.pricePerGuest)}
                              <span className="text-[11px] font-medium text-muted-foreground">
                                {" "}
                                / person
                              </span>
                            </span>
                          </div>
                          <span className="inline-flex items-center gap-1.5 text-right text-[11px] leading-tight font-medium text-muted-foreground">
                            <CreditCard className="size-3.5 shrink-0 text-brand-amber" />
                            Pay only after delivery
                          </span>
                        </div>
                      </>
                    ) : isLoading ? (
                      <div className="space-y-3" aria-busy="true">
                        <div className="h-4 w-2/3 animate-pulse rounded-md bg-muted" />
                        <div className="h-6 w-4/5 animate-pulse rounded-md bg-muted" />
                        <div className="h-3 w-full animate-pulse rounded-md bg-muted" />
                        <div className="h-3 w-5/6 animate-pulse rounded-md bg-muted" />
                        <div className="h-6 w-1/3 animate-pulse rounded-md bg-muted" />
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        New verified packages from Bangladeshi caterers will appear here.
                      </p>
                    )}
                  </motion.div>
                </motion.div>
              </div>
            </MotionFade>
          </div>
        </div>

        {/* Event ticker */}
        <div className="relative overflow-hidden border-t border-border bg-brand-navy py-2 text-white">
          <div
            className={cn(
              "flex w-max items-center gap-8 pr-8",
              !prefersReducedMotion && "animate-marquee"
            )}
          >
            {[
              "Weddings",
              "Corporate Events",
              "Family Gatherings",
              "Outdoor Events",
              "Pay After Delivery",
              "Verified Caterers",
              "Transparent BDT Pricing",
              "bKash · Nagad · Cards",
              "Weddings",
              "Corporate Events",
              "Family Gatherings",
              "Outdoor Events",
              "Pay After Delivery",
              "Verified Caterers",
              "Transparent BDT Pricing",
              "bKash · Nagad · Cards",
            ].map((item, i) => (
              <span
                key={`${item}-${i}`}
                className="flex items-center gap-8 text-sm font-bold tracking-[0.2em] whitespace-nowrap uppercase"
              >
                {item}
                <Image
                  src="/assets/CaterPro%20Cloche%20and%20Fork%20Emblem.png"
                  alt=""
                  width={72}
                  height={72}
                  className="size-[4.5rem] shrink-0 object-contain"
                />
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Featured Catering Packages (dynamic, from the database) */}
      <section
        id="featured"
        className="scroll-mt-24 border-b border-border bg-muted/30 bg-[radial-gradient(circle_at_1px_1px,rgba(234,88,12,0.10)_1px,transparent_0)] [background-size:22px_22px] py-16 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <SectionHeading
              align="left"
              eyebrow="Transparent Fixed Pricing"
              title={
                <>
                  Featured{" "}
                  <span className="font-serif text-primary italic">Catering</span> Packages
                </>
              }
              description="Hand-picked packages from verified Bangladeshi caterers — fixed per-person pricing, full menus, no surprises."
            />
            <Link
              href="/packages"
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                "shrink-0 bg-gradient-to-r from-orange-600 to-amber-500 shadow-lg shadow-orange-600/20"
              )}
            >
              All Catering Packages
              <ArrowRight className="size-4" />
            </Link>
          </div>

          {isLoading ? (
            <FeaturedPackagesSkeleton />
          ) : featuredPackages.length === 0 ? (
            <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
              <span className="flex size-14 items-center justify-center rounded-full bg-accent text-primary">
                <UtensilsCrossed className="size-6" />
              </span>
              <h3 className="mt-4 font-heading text-lg font-bold text-foreground">
                No Featured Packages Available Yet
              </h3>
              <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                Our catering partners are preparing new menus. Browse the full
                catalog to explore every available package.
              </p>
              <Link
                href="/packages"
                className={cn(buttonVariants({ variant: "default", size: "lg" }), "mt-6")}
              >
                Browse All Catering Packages
                <ArrowRight className="size-4" />
              </Link>
            </div>
          ) : (
            <>
              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                {featuredPackages.map((pkg, idx) => (
                  <MotionFade key={pkg.id} delay={idx * 0.06} className="h-full">
                    <PackageCard pkg={pkg} />
                  </MotionFade>
                ))}
              </div>

              <div className="mt-10 text-center">
                <Link
                  href="/packages"
                  className={cn(buttonVariants({ variant: "outline", size: "lg" }), "bg-card")}
                >
                  View All Catering Packages
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* 3. Popular Catering Categories */}
      <section
        id="categories"
        className="scroll-mt-24 border-b border-border bg-brand-cream/60 py-16 lg:py-24 dark:bg-background"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <SectionHeading
              align="left"
              eyebrow="Tailored For Every Occasion"
              title={
                <>
                  Popular{" "}
                  <span className="font-serif text-primary italic">Catering</span> Categories
                </>
              }
              description="From grand weddings to intimate family gatherings — pick a category and explore live packages instantly."
            />
            <Link
              href="/packages"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "shrink-0 bg-card"
              )}
            >
              View All Packages
              <ArrowRight className="size-4" />
            </Link>
          </div>

          {isLoading ? (
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="h-72 w-full animate-pulse rounded-3xl bg-muted"
                />
              ))}
            </div>
          ) : activeCategories.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
              <p className="font-heading text-base font-bold text-foreground">
                Service Categories Coming Soon
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Categories created by platform administrators will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {activeCategories.map((category, idx) => {
                const packageCount = packages.filter(
                  (pkg) => pkg.category === category.name && pkg.status === "active"
                ).length
                const imageSrc =
                  category.image ||
                  CATEGORY_FALLBACK_IMAGES[idx % CATEGORY_FALLBACK_IMAGES.length]
                return (
                  <MotionFade key={category.id} delay={idx * 0.05} className="h-full">
                    <Link
                      href={`/packages?category=${encodeURIComponent(category.name)}`}
                      className="group relative block h-72 overflow-hidden rounded-3xl bg-muted shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                    >
                      <Image
                        src={imageSrc}
                        alt={category.name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                      {packageCount > 0 && (
                        <span className="absolute top-3 right-3 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur">
                          {packageCount} {packageCount === 1 ? "Package" : "Packages"}
                        </span>
                      )}
                      <div className="absolute inset-x-0 bottom-0 p-5">
                        <h3 className="font-heading text-xl font-extrabold text-white">
                          {category.name}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-white/85">
                          {category.description}
                        </p>
                        <span className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-amber-300">
                          Browse Packages
                          <span className="flex size-6 items-center justify-center rounded-full bg-white text-foreground transition-transform duration-300 group-hover:translate-x-1">
                            <ArrowRight className="size-3.5" />
                          </span>
                        </span>
                      </div>
                    </Link>
                  </MotionFade>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* 4. How CaterPro Works */}
      <section
        id="how-it-works"
        className="scroll-mt-24 border-b border-border bg-background py-16 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Simple End-to-End Process"
            title={
              <>
                How <span className="font-serif text-primary italic">CaterPro</span> Works
              </>
            }
            description="From discovery to dessert, booking professional catering takes four simple steps."
          />

          <div className="relative mt-12">
            <div
              aria-hidden
              className="absolute top-16 right-[12%] left-[12%] hidden border-t-2 border-dashed border-primary/30 lg:block"
            />
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {WORKFLOW_STEPS.map((item, idx) => {
                const Icon = item.icon
                return (
                  <MotionFade key={item.step} delay={idx * 0.08} className="h-full">
                    <div className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-xl">
                      <span
                        aria-hidden
                        className="absolute -top-2 right-3 font-heading text-7xl font-black text-primary/[0.08] select-none"
                      >
                        {item.step}
                      </span>
                      <span className="relative flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-400 text-white shadow-md shadow-orange-500/25 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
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
        </div>
      </section>

      {/* 5. Why Choose CaterPro */}
      <section
        id="why-choose-us"
        className="scroll-mt-24 border-b border-border bg-brand-cream/60 py-16 lg:py-24 dark:bg-background"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="The CaterPro Difference"
            title={
              <>
                Why Choose <span className="font-serif text-primary italic">CaterPro?</span>
              </>
            }
            description="One centralized platform for discovering catering services, managing bookings, and paying securely after your event."
          />

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {WHY_CHOOSE_US.map((item, idx) => {
              const Icon = item.icon
              const featured = idx === 0
              return (
                <MotionFade
                  key={item.title}
                  delay={idx * 0.05}
                  className={cn("h-full", featured && "md:col-span-2")}
                >
                  <div
                    className={cn(
                      "group relative flex h-full flex-col overflow-hidden rounded-3xl p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl",
                      featured
                        ? "bg-brand-navy text-white"
                        : "border border-border bg-card hover:border-primary/40"
                    )}
                  >
                    {featured && (
                      <>
                        <span
                          aria-hidden
                          className="absolute -top-16 -right-16 size-48 rounded-full bg-orange-500/20 blur-2xl"
                        />
                        <span
                          aria-hidden
                          className="absolute -right-8 -bottom-20 size-44 rounded-full border-[14px] border-white/5"
                        />
                      </>
                    )}
                    <span
                      className={cn(
                        "relative flex size-12 items-center justify-center rounded-2xl shadow-sm transition-transform duration-300 group-hover:scale-110",
                        featured
                          ? "bg-gradient-to-br from-orange-500 to-amber-400 text-white"
                          : "bg-accent text-primary"
                      )}
                    >
                      <Icon className="size-6" />
                    </span>
                    <h3
                      className={cn(
                        "relative mt-5 font-heading font-bold",
                        featured ? "text-xl text-white" : "text-base text-foreground"
                      )}
                    >
                      {item.title}
                    </h3>
                    <p
                      className={cn(
                        "relative mt-2 text-sm leading-relaxed",
                        featured ? "max-w-md text-slate-300" : "text-muted-foreground"
                      )}
                    >
                      {item.detail}
                    </p>
                  </div>
                </MotionFade>
              )
            })}
          </div>
        </div>
      </section>

      {/* 6. Customer Testimonials (dynamic — rendered only when reviews exist) */}
      {(isLoading || testimonials.length > 0) && (
        <section
          id="testimonials"
          className="scroll-mt-24 border-b border-border bg-muted/30 bg-[radial-gradient(circle_at_1px_1px,rgba(234,88,12,0.10)_1px,transparent_0)] [background-size:22px_22px] py-16 lg:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="Verified Post-Event Reviews"
              title={
                <>
                  What Our <span className="font-serif text-primary italic">Customers</span> Say
                </>
              }
              description="Real reviews from hosts whose events were delivered and paid through CaterPro."
            />

            {isLoading ? (
              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3" aria-busy="true">
                {[0, 1, 2].map((index) => (
                  <div
                    key={index}
                    className="space-y-3 rounded-2xl border border-border bg-card p-6 shadow-sm"
                  >
                    <div className="h-4 w-24 animate-pulse rounded-md bg-muted" />
                    <div className="h-3 w-full animate-pulse rounded-md bg-muted" />
                    <div className="h-3 w-full animate-pulse rounded-md bg-muted" />
                    <div className="h-3 w-2/3 animate-pulse rounded-md bg-muted" />
                    <div className="h-4 w-1/2 animate-pulse rounded-md bg-muted" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                {testimonials.map((testimonial, idx) => (
                  <MotionFade key={testimonial.id} delay={idx * 0.06} className="h-full">
                    <TestimonialCard testimonial={testimonial} />
                  </MotionFade>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 7. Stakeholder Overview */}
      <section className="border-b border-border bg-background py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="One Platform, Three Roles"
            title={
              <>
                Built for <span className="font-serif text-primary italic">everyone</span> in
                catering
              </>
            }
            description="Customers book with confidence, managers run their business from one dashboard, and admins keep the marketplace verified."
          />

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {STAKEHOLDER_CARDS.map((card, idx) => {
              const Icon = card.icon
              return (
                <MotionFade key={card.title} delay={idx * 0.06} className="h-full">
                  <div className="group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-border bg-card p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl">
                    <span
                      aria-hidden
                      className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-orange-500 via-amber-400 to-orange-500"
                    />
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-400 text-white shadow-sm transition-transform duration-300 group-hover:scale-110">
                          <Icon className="size-6" />
                        </span>
                        <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground">
                          {card.badge}
                        </span>
                      </div>

                      <h3 className="mt-5 font-heading text-lg font-bold text-foreground">
                        {card.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {card.description}
                      </p>
                    </div>

                    <div className="mt-6 pt-2">
                      <Link
                        href={card.href}
                        className={cn(
                          buttonVariants({ variant: "outline", size: "sm" }),
                          "w-full justify-between transition-colors hover:border-primary/50 hover:text-primary"
                        )}
                      >
                        <span>{card.cta}</span>
                        <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                      </Link>
                    </div>
                  </div>
                </MotionFade>
              )
            })}
          </div>
        </div>
      </section>

      {/* 8. CTA — Join as a Catering Business */}
      <section id="partner" className="scroll-mt-24 bg-brand-cream py-16 lg:py-24 dark:bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MotionFade>
            <div className="relative overflow-hidden rounded-[2rem] bg-brand-navy p-8 text-white shadow-2xl lg:p-12">
              <span
                aria-hidden
                className="absolute -top-24 -right-24 size-72 rounded-full bg-orange-500/25 blur-3xl"
              />
              <span
                aria-hidden
                className="absolute -bottom-32 -left-16 size-72 rounded-full border-[22px] border-white/5"
              />
              <UtensilsCrossed
                aria-hidden
                className="absolute -right-6 -bottom-8 size-48 rotate-12 text-white/[0.06]"
              />

              <div className="relative flex flex-col justify-between gap-10 lg:flex-row lg:items-center">
                <div className="max-w-xl">
                  <p className="flex items-center gap-2.5 text-xs font-bold tracking-[0.22em] text-amber-300 uppercase">
                    <span className="h-px w-8 bg-amber-300" aria-hidden />
                    For Catering Businesses
                  </p>
                  <h2 className="mt-3 font-heading text-3xl leading-tight font-extrabold sm:text-4xl">
                    Grow Your Catering Bookings With a Dedicated{" "}
                    <span className="font-serif text-amber-300 italic">Partner Dashboard</span>
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                    Publish standardized packages, manage event schedules, and
                    receive guaranteed post-event online payments—all in one place.
                    Apply today and our admins will review your business.
                  </p>

                  <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
                    {[
                      { value: `${packages.filter((p) => p.status === "active").length}`, label: "Live packages" },
                      { value: `${heroStats.catererCount}`, label: "Verified caterers" },
                      { value: `${heroStats.reviewCount}`, label: "Customer reviews" },
                    ].map((stat) => (
                      <div key={stat.label}>
                        <p className="font-mono text-2xl font-extrabold text-white">{stat.value}</p>
                        <p className="text-xs text-slate-400">{stat.label}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex shrink-0 flex-col gap-3">
                  <Link
                    href="/register?role=manager"
                    className={cn(
                      buttonVariants({ variant: "default", size: "xl" }),
                      "bg-gradient-to-r from-orange-600 to-amber-500 shadow-lg shadow-orange-600/30"
                    )}
                  >
                    <Star className="size-4" />
                    Join as Catering Partner
                  </Link>
                  <Link
                    href="#how-it-works"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/25 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                  >
                    See how it works
                    <ArrowRight className="size-4" />
                  </Link>
                </div>
              </div>
            </div>
          </MotionFade>
        </div>
      </section>
    </div>
  )
}
