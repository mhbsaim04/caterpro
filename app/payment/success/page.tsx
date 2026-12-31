"use client"

import * as React from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "motion/react"
import {
  ArrowRight,
  CalendarCheck2,
  Check,
  CreditCard,
  LayoutDashboard,
  Loader2,
  Package,
  Star,
} from "lucide-react"

import { useCaterProData } from "@/components/caterpro-data-provider"
import { buttonVariants } from "@/components/ui/button"
import { formatBDT } from "@/lib/caterpro-data"
import { cn } from "@/lib/utils"

export default function PaymentSuccessPage() {
  const { bookings, isLoading } = useCaterProData()
  const prefersReducedMotion = useReducedMotion()

  const [bookingId] = React.useState<string | null>(() => {
    if (typeof window === "undefined") return null
    return new URLSearchParams(window.location.search).get("bookingId")
  })

  const booking = bookingId
    ? bookings.find((item) => item.id === bookingId)
    : undefined
  const isPaid = booking?.paymentStatus === "Paid"

  return (
    <div className="bg-brand-cream/60 dark:bg-background">
      <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-16 text-center sm:px-6 lg:py-24">
        {/* Animated success emblem */}
        <motion.div
          initial={prefersReducedMotion ? false : { scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
          className="relative"
        >
          {!prefersReducedMotion && (
            <>
              <motion.span
                aria-hidden
                className="absolute inset-0 rounded-full border-2 border-emerald-400/50"
                animate={{ scale: [1, 1.55], opacity: [0.7, 0] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
              />
              <motion.span
                aria-hidden
                className="absolute inset-0 rounded-full border-2 border-emerald-400/40"
                animate={{ scale: [1, 1.9], opacity: [0.5, 0] }}
                transition={{ duration: 1.6, delay: 0.5, repeat: Infinity, ease: "easeOut" }}
              />
            </>
          )}
          <span className="relative flex size-24 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-xl shadow-emerald-600/30">
            <motion.span
              initial={prefersReducedMotion ? false : { scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.15, type: "spring", stiffness: 300, damping: 16 }}
            >
              <Check className="size-12 text-white" strokeWidth={3} />
            </motion.span>
          </span>
        </motion.div>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.5, ease: "easeOut" }}
        >
          <p className="mt-8 flex items-center justify-center gap-2.5 text-[11px] font-bold tracking-[0.24em] text-primary uppercase">
            <span className="h-px w-8 bg-primary" aria-hidden />
            SSLCommerz Verified
            <span className="h-px w-8 bg-primary" aria-hidden />
          </p>
          <h1 className="mt-3 font-heading text-4xl leading-[1.05] font-extrabold tracking-tight text-foreground sm:text-5xl">
            Payment{" "}
            <span className="font-serif font-medium text-primary italic">Successful</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Thank you! Your payment has been verified by SSLCommerz and your
            booking is now marked as Paid. A confirmation has been sent to your
            email.
          </p>
        </motion.div>

        {/* Receipt card */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.55, ease: "easeOut" }}
          className="mt-10 w-full max-w-xl rounded-3xl border border-border bg-card p-6 text-left shadow-xl sm:p-8"
        >
          {isLoading && !booking ? (
            <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              Loading your payment receipt…
            </div>
          ) : booking ? (
            <>
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  <Check className="size-3.5" />
                  {isPaid ? "Paid" : "Confirming…"}
                </span>
                {booking.paidAt && (
                  <span className="text-xs text-muted-foreground">
                    {new Date(booking.paidAt).toLocaleString()}
                  </span>
                )}
              </div>

              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">Booking Reference</dt>
                  <dd className="font-mono font-bold text-foreground">{booking.id}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">Package</dt>
                  <dd className="text-right font-semibold text-foreground">
                    {booking.packageTitle}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">Caterer</dt>
                  <dd className="font-semibold text-foreground">{booking.catererName}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">Event Date</dt>
                  <dd className="font-semibold text-foreground">
                    {booking.eventDate} · {booking.guestCount} guests
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">Payment Method</dt>
                  <dd className="capitalize font-semibold text-foreground">
                    {booking.paymentMethod ?? "SSLCommerz"}
                  </dd>
                </div>
                {booking.paymentReference && (
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-muted-foreground">Transaction Reference</dt>
                    <dd className="font-mono text-xs font-semibold break-all text-foreground">
                      {booking.paymentReference}
                    </dd>
                  </div>
                )}
              </dl>

              <div className="mt-5 flex items-center justify-between border-t border-dashed border-border pt-5">
                <span className="text-sm text-muted-foreground">Amount Paid</span>
                <span className="font-mono text-2xl font-extrabold text-foreground">
                  {formatBDT(booking.totalAmount)}
                </span>
              </div>
            </>
          ) : (
            <p className="py-4 text-center text-sm text-muted-foreground">
              Payment confirmed. Open your booking from the customer dashboard
              to view the full receipt.
            </p>
          )}
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.5, ease: "easeOut" }}
          className="mt-9 flex w-full max-w-xl flex-col gap-3 sm:flex-row"
        >
          {bookingId && (
            <Link
              href={`/bookings/${bookingId}`}
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                "flex-1 bg-gradient-to-r from-orange-600 to-amber-500 shadow-lg shadow-orange-600/25"
              )}
            >
              <CalendarCheck2 className="size-4" />
              View Booking Details
            </Link>
          )}
          <Link
            href="/dashboard/customer"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }), "flex-1 bg-card")}
          >
            <LayoutDashboard className="size-4" />
            Go to My Dashboard
          </Link>
          <Link
            href="/packages"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }), "flex-1 bg-card")}
          >
            <Package className="size-4" />
            Browse More Packages
            <ArrowRight className="size-4" />
          </Link>
        </motion.div>

        <p className="mt-8 flex items-center gap-1.5 text-xs text-muted-foreground">
          <Star className="size-3.5 fill-amber-500 text-amber-500" />
          Enjoyed your event? You can now leave a verified review from your
          booking page.
          <CreditCard className="size-3.5" aria-hidden />
        </p>
      </div>
    </div>
  )
}
