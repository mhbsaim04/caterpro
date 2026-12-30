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
  Sparkles,
  Star,
  Users,
  UtensilsCrossed,
} from "lucide-react"

import { useCaterProData } from "@/components/caterpro-data-provider"
import { MotionFade } from "@/components/motion-fade"
import { PackageCard } from "@/components/package-card"
import { buttonVariants } from "@/components/ui/button"
import type { Testimonial } from "@/lib/caterpro-data"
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

function FeaturedPackagesSkeleton() {
  return (
    <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3" aria-busy="true">
      {[0, 1, 2].map((index) => (
        <div
          key={index}
          className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
        >
          <div className="aspect-[4/3] w-full animate-pulse bg-muted" />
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
  return (
    <figure className="flex h-full flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-md">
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
          <Quote className="size-5 text-primary/40" />
        </div>
        <blockquote className="mt-4 text-sm leading-relaxed text-foreground">
          &ldquo;{testimonial.comment}&rdquo;
        </blockquote>
      </div>
      <figcaption className="mt-5 border-t border-border pt-4">
        <p className="text-sm font-semibold text-foreground">{testimonial.author}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {testimonial.eventType} · {testimonial.packageTitle}
        </p>
      </figcaption>
    </figure>
  )
}

export default function HomePage() {
  const { packages, categories, testimonials, isLoading } = useCaterProData()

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

  return (
    <div className="flex flex-col">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden border-b border-border bg-brand-cream dark:bg-background">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8 lg:py-22">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
            <MotionFade className="flex flex-col items-start lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-accent px-3.5 py-1.5 text-xs font-semibold tracking-wide text-accent-foreground">
                <Sparkles className="size-3.5 text-primary" />
                <span>Bangladesh&apos;s Centralized Catering Marketplace</span>
              </div>

              <h1 className="mt-5 font-heading text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-[3.35rem] lg:leading-[1.1]">
                Memorable Events Start With{" "}
                <span className="text-primary">Seamless Catering</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                CaterPro connects event hosts across Bangladesh with trusted
                catering businesses on one unified platform. Compare fixed-price
                packages in BDT, coordinate menus, and pay via bKash, Nagad, or
                card once your event is delivered.
              </p>

              <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
                <Link
                  href="/packages"
                  className={cn(
                    buttonVariants({ variant: "default", size: "xl" }),
                    "w-full sm:w-auto"
                  )}
                >
                  Explore Catering Services
                  <ArrowRight className="size-4.5" />
                </Link>

                <Link
                  href="#featured"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "xl" }),
                    "w-full bg-card sm:w-auto"
                  )}
                >
                  View Featured Packages
                </Link>

                <Link
                  href="/register?role=manager"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "xl" }),
                    "w-full bg-card sm:w-auto"
                  )}
                >
                  Become a Catering Partner
                </Link>
              </div>

              <div className="mt-10 grid w-full grid-cols-1 gap-4 border-t border-border pt-7 sm:grid-cols-3">
                {HERO_HIGHLIGHTS.map((item) => {
                  const Icon = item.icon
                  return (
                    <div key={item.label} className="flex flex-col gap-1.5">
                      <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                        <Icon className="size-4 shrink-0 text-primary" />
                        <span>{item.label}</span>
                      </div>
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        {item.detail}
                      </p>
                    </div>
                  )
                })}
              </div>
            </MotionFade>

            <MotionFade delay={0.08} className="lg:col-span-6">
              <div className="grid grid-cols-12 gap-4">
                <div className="relative col-span-12 overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                  <div className="relative aspect-[4/3] w-full">
                    <Image
                      src="/images/hero-banquet.jpg"
                      alt="CaterPro full-service banquet table setup with gourmet dishes and floral decor"
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                </div>

                <div className="col-span-12 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                    <div className="relative aspect-[4/3] w-full">
                      <Image
                        src="/images/hero-plated.jpg"
                        alt="Chef plating gourmet catering courses with fresh microgreens"
                        fill
                        sizes="(max-width: 640px) 100vw, 25vw"
                        className="object-cover"
                      />
                    </div>
                  </div>

                  <div className="flex h-full flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-sm">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold tracking-wider text-primary uppercase">
                          Booking Workflow
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                          <CheckCircle2 className="size-3" />
                          Verified
                        </span>
                      </div>
                      <h2 className="mt-2 font-heading text-base font-bold text-foreground">
                        Book Now, Pay After Service
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        Managers confirm availability first. Payment unlocks
                        after your event is marked completed.
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs font-medium text-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <CreditCard className="size-3.5 text-primary" />
                        Confirmed &rarr; Completed &rarr; Paid
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </MotionFade>
          </div>
        </div>
      </section>

      {/* 2. Featured Catering Packages (dynamic, from the database) */}
      <section
        id="featured"
        className="scroll-mt-24 border-b border-border bg-muted/30 py-14 sm:py-18"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-wider text-primary uppercase">
                Transparent Fixed Pricing
              </p>
              <h2 className="mt-1.5 font-heading text-2xl font-extrabold text-foreground sm:text-3xl">
                Featured Catering Packages
              </h2>
            </div>
            <Link
              href="/packages"
              className={buttonVariants({ variant: "default", size: "default" })}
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
        className="scroll-mt-24 border-b border-border bg-background py-14 sm:py-18"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-wider text-primary uppercase">
                Tailored For Every Occasion
              </p>
              <h2 className="mt-1.5 font-heading text-2xl font-extrabold text-foreground sm:text-3xl">
                Popular Catering Categories
              </h2>
            </div>
            <Link
              href="/packages"
              className={buttonVariants({ variant: "outline", size: "default" })}
            >
              View All Packages
              <ArrowRight className="size-4" />
            </Link>
          </div>

          {isLoading ? (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
                >
                  <div className="aspect-[4/3] w-full animate-pulse bg-muted" />
                  <div className="space-y-2 p-5">
                    <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
                    <div className="h-3 w-full animate-pulse rounded bg-muted" />
                  </div>
                </div>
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
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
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
                      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-md"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
                        <Image
                          src={imageSrc}
                          alt={category.name}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
                          className="object-cover transition-transform duration-300 group-hover:scale-[1.05]"
                        />
                        {packageCount > 0 && (
                          <span className="absolute top-3 right-3 rounded-lg bg-brand-navy/90 px-2.5 py-1 text-[11px] font-semibold text-white">
                            {packageCount} {packageCount === 1 ? "Package" : "Packages"}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-5">
                        <div>
                          <h3 className="font-heading text-base font-bold text-foreground group-hover:text-primary">
                            {category.name}
                          </h3>
                          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                            {category.description}
                          </p>
                        </div>
                        <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                          Browse Packages
                          <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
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
        className="scroll-mt-24 border-b border-border bg-muted/30 py-14 sm:py-18"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">
              Simple End-to-End Process
            </p>
            <h2 className="mt-1.5 font-heading text-2xl font-extrabold text-foreground sm:text-3xl">
              How CaterPro Works
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              From discovery to dessert, booking professional catering takes
              four simple steps.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((item, idx) => {
              const Icon = item.icon
              return (
                <MotionFade key={item.step} delay={idx * 0.08} className="h-full">
                  <div className="group relative flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-md">
                    {idx < WORKFLOW_STEPS.length - 1 && (
                      <ArrowRight className="absolute top-1/2 -right-4 z-10 hidden size-5 -translate-y-1/2 text-primary/60 lg:block" />
                    )}
                    <div className="flex items-center justify-between">
                      <span className="flex size-12 items-center justify-center rounded-2xl bg-accent text-primary transition-transform duration-300 group-hover:scale-110">
                        <Icon className="size-6" />
                      </span>
                      <span className="font-mono text-2xl font-extrabold text-primary/25">
                        {item.step}
                      </span>
                    </div>
                    <h3 className="mt-5 font-heading text-base font-bold text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {item.detail}
                    </p>
                  </div>
                </MotionFade>
              )
            })}
          </div>
        </div>
      </section>

      {/* 5. Why Choose CaterPro */}
      <section
        id="why-choose-us"
        className="scroll-mt-24 border-b border-border bg-background py-14 sm:py-18"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">
              The CaterPro Difference
            </p>
            <h2 className="mt-1.5 font-heading text-2xl font-extrabold text-foreground sm:text-3xl">
              Why Choose CaterPro?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              One centralized platform for discovering catering services,
              managing bookings, and paying securely after your event.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {WHY_CHOOSE_US.map((item, idx) => {
              const Icon = item.icon
              return (
                <MotionFade key={item.title} delay={idx * 0.05} className="h-full">
                  <div className="group flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-md">
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-accent text-primary transition-transform duration-300 group-hover:scale-110">
                      <Icon className="size-6" />
                    </span>
                    <h3 className="mt-4 font-heading text-base font-bold text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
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
          className="scroll-mt-24 border-b border-border bg-muted/30 py-14 sm:py-18"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold tracking-wider text-primary uppercase">
                Verified Post-Event Reviews
              </p>
              <h2 className="mt-1.5 font-heading text-2xl font-extrabold text-foreground sm:text-3xl">
                What Our Customers Say
              </h2>
            </div>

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
      <section className="border-b border-border bg-background py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {STAKEHOLDER_CARDS.map((card, idx) => {
              const Icon = card.icon
              return (
                <MotionFade key={card.title} delay={idx * 0.06} className="h-full">
                  <div className="flex h-full flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-md">
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-primary">
                          <Icon className="size-5" />
                        </span>
                        <span className="rounded-lg bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground">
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
                          "w-full justify-between"
                        )}
                      >
                        <span>{card.cta}</span>
                        <ArrowRight className="size-3.5" />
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
      <section id="partner" className="scroll-mt-24 bg-brand-cream py-14 sm:py-18 dark:bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MotionFade>
            <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-border bg-brand-navy p-8 text-white sm:flex-row sm:items-center">
              <div className="max-w-xl space-y-2">
                <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-amber-300 uppercase">
                  <UtensilsCrossed className="size-4" />
                  <span>For Catering Businesses</span>
                </div>
                <h2 className="font-heading text-2xl font-extrabold sm:text-3xl">
                  Grow Your Catering Bookings With a Dedicated Partner Dashboard
                </h2>
                <p className="text-sm leading-relaxed text-slate-300">
                  Publish standardized packages, manage event schedules, and
                  receive guaranteed post-event online payments—all in one place.
                  Apply today and our admins will review your business.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-3">
                <Link
                  href="/register?role=manager"
                  className={buttonVariants({ variant: "default", size: "lg" })}
                >
                  <Star className="size-4" />
                  Join as Catering Partner
                </Link>
              </div>
            </div>
          </MotionFade>
        </div>
      </section>
    </div>
  )
}
