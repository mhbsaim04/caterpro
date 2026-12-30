"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  ChefHat,
  Info,
  Mail,
  MapPin,
  ShieldCheck,
  Star,
  Users,
  UtensilsCrossed,
} from "lucide-react"

import { useAuth } from "@/components/auth-provider"
import { useCaterProData } from "@/components/caterpro-data-provider"
import { Button, buttonVariants } from "@/components/ui/button"
import { formatBDT } from "@/lib/caterpro-data"
import { cn } from "@/lib/utils"

function getTodayInBangladesh(): string {
  return new Date(Date.now() + 6 * 3600 * 1000).toISOString().slice(0, 10)
}

export default function PackageDetailsPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const { user } = useAuth()
  const { packages, createBooking, isLoading } = useCaterProData()

  const pkg = packages.find((item) => item.id === params.id)
  const [selectedImage, setSelectedImage] = React.useState("")

  const [eventDate, setEventDate] = React.useState("2027-03-15")
  const [eventLocation, setEventLocation] = React.useState("")
  const [eventType, setEventType] = React.useState("Wedding Reception")
  const [guestCount, setGuestCount] = React.useState<number>(
    pkg ? Math.min(Math.max(pkg.minGuests, 80), pkg.maxGuests) : 80
  )
  const [specialRequirements, setSpecialRequirements] = React.useState("")
  const [errorMessage, setErrorMessage] = React.useState("")
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  if (isLoading && !pkg) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8" aria-busy="true">
        <div className="h-64 animate-pulse rounded-2xl bg-muted" />
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="h-40 animate-pulse rounded-2xl bg-muted" />
            <div className="h-40 animate-pulse rounded-2xl bg-muted" />
          </div>
          <div className="h-80 animate-pulse rounded-2xl bg-muted lg:col-span-5" />
        </div>
      </div>
    )
  }

  if (!pkg) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
        <h1 className="font-heading text-2xl font-extrabold text-foreground">
          Catering Package Not Found
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The catering package you are looking for may have been removed or
          updated.
        </p>
        <Link
          href="/packages"
          className={cn(buttonVariants({ variant: "default", size: "lg" }), "mt-6")}
        >
          Back to All Packages
        </Link>
      </div>
    )
  }

  const clampedGuests = Math.min(
    Math.max(guestCount || pkg.minGuests, pkg.minGuests),
    pkg.maxGuests
  )
  const subtotal = clampedGuests * pkg.pricePerGuest
  const estimatedTotal = subtotal + pkg.serviceFee

  const galleryImages = [pkg.image, ...(pkg.images ?? [])].filter(
    (src, index, arr) => arr.indexOf(src) === index
  )
  const activeImage = galleryImages.includes(selectedImage) ? selectedImage : pkg.image

  const normalizedMenuSections = pkg.menuSections.map((section) => ({
    title: section.title,
    items: section.items.map((item) => {
      const detail = typeof item === "string" ? { name: item } : item
      const withMatch = detail.name.match(/ with (.+)$/i)
      return {
        name: detail.name,
        description:
          detail.description ??
          (withMatch
            ? `Served with ${withMatch[1]}.`
            : `Included in our ${section.title.toLowerCase()} selection, freshly prepared by ${pkg.catererName}.`),
        category: detail.category ?? section.title,
        image: detail.image,
      }
    }),
  }))

  const handleBookingSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setErrorMessage("")

    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(`/packages/${pkg.id}`)}`)
      return
    }

    if (user.role !== "customer") {
      setErrorMessage(
        "Only Customer accounts can submit booking requests. Switch to a Customer account on the Login page."
      )
      return
    }

    const todayBD = getTodayInBangladesh()
    if (!eventDate || eventDate < todayBD) {
      setErrorMessage("Event date must be today or a future date.")
      return
    }
    if (!Number.isInteger(guestCount) || guestCount < pkg.minGuests || guestCount > pkg.maxGuests) {
      setErrorMessage(
        `Expected guests must be a whole number between ${pkg.minGuests} and ${pkg.maxGuests}.`
      )
      return
    }
    if (eventLocation.trim().length < 3) {
      setErrorMessage("Please enter a complete venue or event location (at least 3 characters).")
      return
    }

    setIsSubmitting(true)
    const res = await createBooking({
      packageId: pkg.id,
      customerName: user.name,
      customerEmail: user.email,
      eventType,
      eventDate,
      eventLocation: eventLocation.trim(),
      guestCount,
      specialRequirements: specialRequirements.trim(),
    })
    setIsSubmitting(false)

    if (res.data) {
      router.push(`/bookings/${res.data.id}`)
    } else {
      setErrorMessage(res.error || "Unable to submit your booking request right now.")
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/packages"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to All Catering Packages
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Package Details, Menu & Reviews */}
        <div className="space-y-8 lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            <div className="relative aspect-[4/3] w-full bg-muted">
              <Image
                src={activeImage}
                alt={pkg.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover"
              />
              <span className="absolute top-4 left-4 rounded-lg bg-brand-navy/90 px-3 py-1 text-xs font-semibold text-white">
                {pkg.category}
              </span>
            </div>

            {galleryImages.length > 1 && (
              <div className="flex gap-3 overflow-x-auto border-t border-border bg-muted/30 p-3">
                {galleryImages.map((src) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setSelectedImage(src)}
                    aria-label={`View package image ${galleryImages.indexOf(src) + 1}`}
                    className={cn(
                      "relative h-16 w-24 shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 transition-all",
                      src === activeImage
                        ? "border-primary"
                        : "border-transparent opacity-70 hover:opacity-100"
                    )}
                  >
                    <Image src={src} alt="" fill sizes="96px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <ChefHat className="size-4 text-primary" />
                  <span className="font-semibold text-foreground">
                    {pkg.catererName}
                  </span>
                  <span>&bull;</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3.5 text-primary" />
                    {pkg.catererCity}
                  </span>
                </div>

                <div className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-2.5 py-1 text-xs font-bold text-accent-foreground">
                  <Star className="size-3.5 fill-amber-500 text-amber-500" />
                  <span>{pkg.rating.toFixed(1)}</span>
                  <span className="font-normal text-muted-foreground">
                    ({pkg.reviewCount} reviews)
                  </span>
                </div>
              </div>

              <h1 className="mt-3 font-heading text-2xl font-extrabold text-foreground sm:text-3xl">
                {pkg.title}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                {pkg.description}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-3 border-t border-border pt-5 sm:grid-cols-3">
                <div className="rounded-xl bg-muted/50 p-3.5">
                  <span className="text-[11px] font-semibold text-muted-foreground uppercase">
                    Per-Guest Rate
                  </span>
                  <p className="mt-1 font-mono text-lg font-bold text-foreground">
                    {formatBDT(pkg.pricePerGuest)}
                  </p>
                </div>
                <div className="rounded-xl bg-muted/50 p-3.5">
                  <span className="text-[11px] font-semibold text-muted-foreground uppercase">
                    Setup &amp; Service
                  </span>
                  <p className="mt-1 font-mono text-lg font-bold text-foreground">
                    {formatBDT(pkg.serviceFee)}
                  </p>
                </div>
                <div className="rounded-xl bg-muted/50 p-3.5">
                  <span className="text-[11px] font-semibold text-muted-foreground uppercase">
                    Capacity
                  </span>
                  <p className="mt-1 font-mono text-lg font-bold text-foreground">
                    {pkg.minGuests}–{pkg.maxGuests}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Included Menu Breakdown — every item with name, description, category, image */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
            <h2 className="font-heading text-xl font-bold text-foreground">
              Included Menu Items
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Review exactly what is included before you submit your booking
              request — every dish below is part of this package.
            </p>

            <div className="mt-6 space-y-8">
              {normalizedMenuSections.map((section) => (
                <div key={section.title}>
                  <h3 className="flex items-center gap-2 text-sm font-bold text-primary">
                    <UtensilsCrossed className="size-4" />
                    {section.title}
                  </h3>
                  <ul className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {section.items.map((item) => (
                      <li
                        key={item.name}
                        className="flex gap-3 rounded-xl border border-border bg-background p-3.5 transition-colors hover:border-primary/40"
                      >
                        {item.image ? (
                          <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                            <Image
                              src={item.image}
                              alt={item.name}
                              fill
                              sizes="56px"
                              className="object-cover"
                            />
                          </span>
                        ) : (
                          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                            <CheckCircle2 className="size-5" />
                          </span>
                        )}
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold text-foreground">
                            {item.name}
                          </span>
                          <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                            {item.description}
                          </span>
                          <span className="mt-1.5 inline-block rounded-md bg-secondary px-2 py-0.5 text-[11px] font-semibold text-secondary-foreground">
                            {item.category}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="mt-6 border-t border-border pt-5">
              <h3 className="text-sm font-bold text-foreground">
                Service &amp; Equipment Inclusions
              </h3>
              <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {pkg.inclusions.map((inc) => (
                  <li
                    key={inc}
                    className="flex items-center gap-2 text-xs text-muted-foreground"
                  >
                    <ShieldCheck className="size-4 shrink-0 text-primary" />
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Additional Package Information */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
            <h2 className="font-heading text-xl font-bold text-foreground">
              Additional Package Information
            </h2>
            <dl className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                { label: "Catering Category", value: pkg.category },
                { label: "Price per Person", value: `${formatBDT(pkg.pricePerGuest)} / guest` },
                { label: "Minimum Guests", value: `${pkg.minGuests} guests` },
                { label: "Maximum Guests", value: `${pkg.maxGuests} guests` },
                { label: "Setup & Service Fee", value: formatBDT(pkg.serviceFee) },
                { label: "Package Status", value: pkg.status === "active" ? "Active — accepting bookings" : pkg.status },
                { label: "Average Rating", value: `${pkg.rating.toFixed(1)} / 5.0` },
                { label: "Customer Reviews", value: `${pkg.reviewCount} verified reviews` },
              ].map((row) => (
                <div key={row.label} className="rounded-xl bg-muted/40 p-3.5">
                  <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                    {row.label}
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-foreground">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Catering Manager / Business Information */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
            <h2 className="flex items-center gap-2 font-heading text-xl font-bold text-foreground">
              <Building2 className="size-5 text-primary" />
              Catering Manager / Business
            </h2>
            <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-start">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-accent text-primary">
                <ChefHat className="size-7" />
              </span>
              <div className="space-y-1.5 text-sm">
                <p className="font-heading text-base font-bold text-foreground">
                  {pkg.catererName}
                </p>
                <p className="flex items-center gap-1.5 text-muted-foreground">
                  <MapPin className="size-3.5 text-primary" />
                  {pkg.catererCity} · {pkg.category} specialist
                </p>
                <p className="flex items-center gap-1.5 text-muted-foreground">
                  <Mail className="size-3.5 text-primary" />
                  <a
                    href={`mailto:${pkg.catererEmail}`}
                    className="font-medium text-foreground hover:text-primary hover:underline"
                  >
                    {pkg.catererEmail}
                  </a>
                </p>
                <p className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500/10 px-2 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  <ShieldCheck className="size-3.5" />
                  Verified CaterPro partner · {pkg.rating.toFixed(1)} rating (
                  {pkg.reviewCount} reviews)
                </p>
              </div>
            </div>
          </div>

          {/* Customer Reviews */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
            <h2 className="font-heading text-xl font-bold text-foreground">
              Verified Customer Reviews
            </h2>
            {pkg.reviews.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                No published reviews for this package yet. Reviews unlock after
                an event is completed and paid.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {pkg.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-xl border border-border bg-background p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-foreground">
                          {rev.author}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {rev.eventType} &bull; {rev.date}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-md bg-accent px-2 py-0.5 text-xs font-bold text-accent-foreground">
                        <Star className="size-3.5 fill-amber-500 text-amber-500" />
                        {rev.rating}.0
                      </span>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Interactive Quotation & Booking Request Card */}
        <div className="lg:col-span-5">
          <div className="sticky top-22 rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-7">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <p className="text-xs font-semibold tracking-wider text-primary uppercase">
                  Instant Quotation
                </p>
                <h2 className="mt-0.5 font-heading text-xl font-bold text-foreground">
                  Request This Package
                </h2>
              </div>
              <div className="text-right">
                <span className="font-mono text-xl font-extrabold text-foreground">
                  {formatBDT(pkg.pricePerGuest)}
                </span>
                <span className="block text-xs text-muted-foreground">
                  per guest
                </span>
              </div>
            </div>

            <form onSubmit={handleBookingSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="booking-date"
                    className="flex items-center gap-1.5 text-xs font-semibold text-foreground uppercase"
                  >
                    <Calendar className="size-3.5 text-primary" />
                    Event Date
                  </label>
                  <input
                    id="booking-date"
                    type="date"
                    required
                    value={eventDate}
                    onChange={(event) => setEventDate(event.target.value)}
                    className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="booking-guests"
                    className="flex items-center gap-1.5 text-xs font-semibold text-foreground uppercase"
                  >
                    <Users className="size-3.5 text-primary" />
                    Expected Guests
                  </label>
                  <input
                    id="booking-guests"
                    type="number"
                    required
                    min={pkg.minGuests}
                    max={pkg.maxGuests}
                    value={guestCount}
                    onChange={(event) =>
                      setGuestCount(Number(event.target.value))
                    }
                    className="h-10 w-full rounded-xl border border-input bg-background px-3 font-mono text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="booking-type"
                  className="text-xs font-semibold text-foreground uppercase"
                >
                  Event Type
                </label>
                <select
                  id="booking-type"
                  value={eventType}
                  onChange={(event) => setEventType(event.target.value)}
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
                >
                  <option>Wedding / Walima Reception</option>
                  <option>Gaye Holud / Mehendi</option>
                  <option>Corporate Meeting / Summit</option>
                  <option>Family Gathering / Aqiqah</option>
                  <option>Social &amp; Cultural Gala</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="booking-location"
                  className="text-xs font-semibold text-foreground uppercase"
                >
                  Event Venue / Location
                </label>
                <input
                  id="booking-location"
                  type="text"
                  required
                  value={eventLocation}
                  onChange={(event) => setEventLocation(event.target.value)}
                  placeholder="e.g. Senaprangan Hall, Dhaka Cantonment, Dhaka"
                  className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="booking-notes"
                  className="text-xs font-semibold text-foreground uppercase"
                >
                  Special Dietary or Setup Requirements
                </label>
                <textarea
                  id="booking-notes"
                  rows={3}
                  value={specialRequirements}
                  onChange={(event) =>
                    setSpecialRequirements(event.target.value)
                  }
                  placeholder="Halal/vegan count, serving timeline, venue access notes..."
                  className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
                />
              </div>

              {/* Quotation Summary */}
              <div className="space-y-2 rounded-xl border border-border bg-muted/40 p-4 text-sm">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>
                    {formatBDT(pkg.pricePerGuest)} &times; {clampedGuests} guests
                  </span>
                  <span className="font-mono font-semibold text-foreground">
                    {formatBDT(subtotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>Setup &amp; service fee</span>
                  <span className="font-mono font-semibold text-foreground">
                    {formatBDT(pkg.serviceFee)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-border pt-2.5 font-bold text-foreground">
                  <span>Estimated Total</span>
                  <span className="font-mono text-lg text-primary">
                    {formatBDT(estimatedTotal)}
                  </span>
                </div>
                <p className="flex items-start gap-1.5 pt-1 text-xs text-muted-foreground">
                  <Info className="mt-0.5 size-3.5 shrink-0 text-primary" />
                  <span>
                    ৳0 due today. Payment is only required after the Catering
                    Manager marks your event Completed.
                  </span>
                </p>
              </div>

              {errorMessage && (
                <p className="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive">
                  {errorMessage}
                </p>
              )}

              <Button type="submit" size="xl" className="w-full" disabled={isSubmitting}>
                {isSubmitting
                  ? "Submitting Request..."
                  : user
                    ? "Book This Package"
                    : "Sign In to Book This Package"}
                <ArrowRight className="size-4" />
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
