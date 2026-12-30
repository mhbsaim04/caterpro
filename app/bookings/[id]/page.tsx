"use client"

import * as React from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChefHat,
  CreditCard,
  Download,
  Lock,
  MapPin,
  ShieldCheck,
  Star,
  Users,
  XCircle,
} from "lucide-react"

import { useAuth } from "@/components/auth-provider"
import { useCaterProData } from "@/components/caterpro-data-provider"
import { ConfirmDialog } from "@/components/confirm-dialog"
import { RoleGuard } from "@/components/role-guard"
import { Button, buttonVariants } from "@/components/ui/button"
import { type BookingStatus, formatBDT } from "@/lib/caterpro-data"
import { downloadQuotationPdf } from "@/lib/quotation-pdf"
import { cn } from "@/lib/utils"

const TIMELINE_STEPS: BookingStatus[] = [
  "Pending",
  "Confirmed",
  "Preparing",
  "In Progress",
  "Completed",
  "Paid",
]

function StatusBadge({ status }: { status: BookingStatus }) {
  const styles: Record<BookingStatus, string> = {
    Pending:
      "bg-amber-500/15 text-amber-700 border-amber-500/30 dark:text-amber-300",
    Confirmed:
      "bg-sky-500/15 text-sky-700 border-sky-500/30 dark:text-sky-300",
    Preparing:
      "bg-indigo-500/15 text-indigo-700 border-indigo-500/30 dark:text-indigo-300",
    "In Progress":
      "bg-violet-500/15 text-violet-700 border-violet-500/30 dark:text-violet-300",
    Completed:
      "bg-emerald-500/15 text-emerald-700 border-emerald-500/30 dark:text-emerald-300",
    Paid: "bg-emerald-600 text-white border-emerald-600",
    Rejected:
      "bg-destructive/15 text-destructive border-destructive/30",
    Cancelled:
      "bg-muted text-muted-foreground border-border",
  }

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-semibold",
        styles[status]
      )}
    >
      {status}
    </span>
  )
}

function BookingDetailsContent() {
  const params = useParams<{ id: string }>()
  const { user } = useAuth()
  const {
    bookings,
    packages,
    updateBookingStatus,
    initiatePayment,
    submitBookingReview,
  } = useCaterProData()

  const booking = bookings.find((item) => item.id === params.id)
  const bookedPackage = booking
    ? packages.find((pkg) => pkg.id === booking.packageId)
    : undefined

  const [confirmAction, setConfirmAction] = React.useState<
    null | "cancel" | "reject"
  >(null)
  const [showPaymentPanel, setShowPaymentPanel] = React.useState(false)
  const [isPaying, setIsPaying] = React.useState(false)
  const [paymentNotice] = React.useState<string | null>(() => {
    if (typeof window === "undefined") return null
    const outcome = new URLSearchParams(window.location.search).get("payment")
    if (outcome === "success") {
      return "Payment successful — verified by SSLCommerz. Your booking is now marked Paid."
    }
    if (outcome === "failed") {
      return "Payment was not completed. No amount was charged — you can try paying again."
    }
    if (outcome === "cancelled") {
      return "Payment was cancelled at the gateway. You can try again when ready."
    }
    return null
  })
  const [reviewRating, setReviewRating] = React.useState(5)
  const [reviewComment, setReviewComment] = React.useState("")
  const [isReviewing, setIsReviewing] = React.useState(false)

  if (!booking) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
        <h1 className="font-heading text-2xl font-extrabold text-foreground">
          Booking / Quotation Not Found
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          We couldn&apos;t locate booking reference &ldquo;{params.id}&rdquo;.
        </p>
        <Link
          href={user ? `/dashboard/${user.role}` : "/packages"}
          className={cn(buttonVariants({ variant: "default", size: "lg" }), "mt-6")}
        >
          Back to Dashboard
        </Link>
      </div>
    )
  }

  const isOwnerCustomer =
    user?.role === "customer" &&
    booking.customerEmail.toLowerCase() === user.email.toLowerCase()
  const isAssignedManager =
    user?.role === "manager" &&
    (booking.catererEmail.toLowerCase() === user.email.toLowerCase() ||
      (user.businessName &&
        booking.catererName.toLowerCase() ===
          user.businessName.toLowerCase()))
  const isAdmin = user?.role === "admin"

  if (!isOwnerCustomer && !isAssignedManager && !isAdmin) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <Lock className="size-6" />
        </span>
        <h1 className="mt-5 font-heading text-2xl font-extrabold text-foreground">
          Private Booking Record
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          You can only view booking and quotation records associated with your
          account.
        </p>
        <Link
          href={user ? `/dashboard/${user.role}` : "/login"}
          className={cn(buttonVariants({ variant: "default", size: "lg" }), "mt-6")}
        >
          Return to My Dashboard
        </Link>
      </div>
    )
  }

  const activeStepIndex = TIMELINE_STEPS.indexOf(booking.status)
  const subtotal = booking.guestCount * booking.pricePerGuest

  const handlePaymentConfirm = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsPaying(true)
    // Redirects the browser to the SSLCommerz gateway page. The booking is
    // marked Paid only after backend verification of the gateway response.
    const redirected = await initiatePayment(booking.id)
    if (!redirected) {
      setIsPaying(false)
    }
  }

  const handleReviewSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (reviewComment.trim().length < 5) return
    setIsReviewing(true)
    const ok = await submitBookingReview(booking.id, reviewRating, reviewComment.trim())
    setIsReviewing(false)
    if (ok) {
      setReviewComment("")
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href={`/dashboard/${user?.role ?? "customer"}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to Dashboard
      </Link>

      {paymentNotice && (
        <p
          role="status"
          className={
            paymentNotice.startsWith("Payment successful")
              ? "mt-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-700 dark:text-emerald-300"
              : "mt-5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive"
          }
        >
          {paymentNotice}
        </p>
      )}

      {/* Header Card */}
      <div className="mt-5 rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-xs font-bold text-primary">
                {booking.id}
              </span>
              <StatusBadge status={booking.status} />
              <span
                className={cn(
                  "rounded-lg px-2.5 py-1 text-xs font-semibold",
                  booking.paymentStatus === "Paid"
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    : "bg-secondary text-secondary-foreground"
                )}
              >
                Payment: {booking.paymentStatus}
              </span>
            </div>
            <h1 className="mt-2 font-heading text-2xl font-extrabold text-foreground sm:text-3xl">
              {booking.packageTitle}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {booking.eventType} &bull; Catered by{" "}
              <span className="font-semibold text-foreground">
                {booking.catererName}
              </span>
            </p>
          </div>

          {/* Role Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            {["Confirmed", "Preparing", "In Progress", "Completed", "Paid"].includes(
              booking.status
            ) && (
              <Button
                type="button"
                variant="outline"
                onClick={() => downloadQuotationPdf(booking, bookedPackage)}
              >
                <Download className="size-4" />
                Download Quotation (PDF)
              </Button>
            )}
            {isAssignedManager && booking.status === "Pending" && (
              <>
                <Button
                  type="button"
                  onClick={() => updateBookingStatus(booking.id, "Confirmed")}
                >
                  <CheckCircle2 className="size-4" />
                  Accept &amp; Confirm
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => setConfirmAction("reject")}
                >
                  <XCircle className="size-4" />
                  Reject Request
                </Button>
              </>
            )}

            {isAssignedManager && booking.status === "Confirmed" && (
              <Button
                type="button"
                onClick={() => updateBookingStatus(booking.id, "Preparing")}
              >
                Start Preparation
              </Button>
            )}

            {isAssignedManager && booking.status === "Preparing" && (
              <Button
                type="button"
                variant="outline"
                onClick={() => updateBookingStatus(booking.id, "In Progress")}
              >
                Start Event Service
              </Button>
            )}

            {isAssignedManager &&
              (booking.status === "Confirmed" ||
                booking.status === "Preparing" ||
                booking.status === "In Progress") && (
                <Button
                  type="button"
                  variant="navy"
                  onClick={() => updateBookingStatus(booking.id, "Completed")}
                >
                  <CheckCircle2 className="size-4" />
                  Mark Completed
                </Button>
              )}

            {isOwnerCustomer && booking.status === "Pending" && (
              <Button
                type="button"
                variant="destructive"
                onClick={() => setConfirmAction("cancel")}
              >
                Cancel Request
              </Button>
            )}

            {isOwnerCustomer &&
              booking.status === "Completed" &&
              booking.paymentStatus === "Unpaid" && (
                <Button
                  type="button"
                  onClick={() => setShowPaymentPanel((prev) => !prev)}
                >
                  <CreditCard className="size-4" />
                  Pay Full Amount ({formatBDT(booking.totalAmount)})
                </Button>
              )}
          </div>
        </div>

        {/* Lifecycle Progress Stepper */}
        {booking.status !== "Rejected" && booking.status !== "Cancelled" && (
          <div className="mt-6">
            <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Booking Lifecycle
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
              {TIMELINE_STEPS.map((step, index) => {
                const done = activeStepIndex >= index
                return (
                  <div
                    key={step}
                    className={cn(
                      "rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors",
                      done
                        ? "border-primary/40 bg-accent text-accent-foreground"
                        : "border-border bg-background text-muted-foreground"
                    )}
                  >
                    <span className="block font-mono text-[10px] opacity-75">
                      0{index + 1}
                    </span>
                    <span>{step}</span>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* Payment Gateway Panel (Unlocks once Completed) */}
      {showPaymentPanel &&
        isOwnerCustomer &&
        booking.status === "Completed" &&
        booking.paymentStatus === "Unpaid" && (
          <div className="mt-6 rounded-2xl border-2 border-primary/40 bg-card p-6 shadow-sm">
            <div className="flex items-center gap-2 text-sm font-bold text-primary">
              <ShieldCheck className="size-5" />
              <span>Secure Post-Event Payment Gateway</span>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Your catering service has been marked Completed. Confirm payment
              below to settle your invoice of{" "}
              <span className="font-mono font-bold text-foreground">
                {formatBDT(booking.totalAmount)}
              </span>
              .
            </p>

            <div className="mt-4 flex flex-col gap-4 rounded-xl bg-muted/40 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm text-muted-foreground">
                <p>
                  <span className="font-semibold text-foreground">Billing reference:</span>{" "}
                  <span className="font-mono">{booking.id}</span>
                </p>
                <p className="mt-1">
                  You will be redirected to the secure SSLCommerz gateway
                  (bKash, Nagad, cards &amp; bank) to pay the full amount in a
                  single transaction. Your booking is marked Paid only after
                  the payment is verified on our server.
                </p>
              </div>
              <form onSubmit={handlePaymentConfirm} className="shrink-0">
                <Button type="submit" size="lg" disabled={isPaying}>
                  {isPaying
                    ? "Redirecting to Gateway..."
                    : `Pay ${formatBDT(booking.totalAmount)} via SSLCommerz`}
                </Button>
              </form>
            </div>
          </div>
        )}

      {/* Details Grid */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h2 className="font-heading text-lg font-bold text-foreground">
              Event Information &amp; Requirements
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-muted/40 p-4">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase">
                  <Calendar className="size-3.5 text-primary" />
                  Event Date
                </span>
                <p className="mt-1 font-mono text-sm font-bold text-foreground">
                  {booking.eventDate}
                </p>
              </div>
              <div className="rounded-xl bg-muted/40 p-4">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase">
                  <Users className="size-3.5 text-primary" />
                  Expected Guests
                </span>
                <p className="mt-1 font-mono text-sm font-bold text-foreground">
                  {booking.guestCount} Guests
                </p>
              </div>
              <div className="rounded-xl bg-muted/40 p-4 sm:col-span-2">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase">
                  <MapPin className="size-3.5 text-primary" />
                  Venue Location
                </span>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  {booking.eventLocation}
                </p>
              </div>
              <div className="rounded-xl bg-muted/40 p-4 sm:col-span-2">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase">
                  <ChefHat className="size-3.5 text-primary" />
                  Special Requirements
                </span>
                <p className="mt-1 text-sm leading-relaxed text-foreground">
                  {booking.specialRequirements || "No special notes provided."}
                </p>
              </div>
            </div>
          </div>

          {/* Booked Package Menu */}
          {bookedPackage && (
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <h2 className="font-heading text-lg font-bold text-foreground">
                Included Menu — {bookedPackage.title}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {formatBDT(bookedPackage.pricePerGuest)} per guest · {bookedPackage.category}
              </p>
              <div className="mt-4 space-y-4">
                {bookedPackage.menuSections.map((section) => (
                  <div key={section.title}>
                    <h3 className="text-sm font-bold text-primary">{section.title}</h3>
                    <ul className="mt-2 space-y-1.5 text-sm text-foreground">
                      {section.items.map((item) => {
                        const detail = typeof item === "string" ? { name: item, category: section.title } : item
                        return (
                          <li key={detail.name} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                            <span>
                              <span className="font-medium">{detail.name}</span>
                              {detail.description && (
                                <span className="text-muted-foreground"> — {detail.description}</span>
                              )}
                              <span className="ml-2 rounded-md bg-secondary px-1.5 py-0.5 text-[11px] font-semibold text-secondary-foreground">
                                {detail.category ?? section.title}
                              </span>
                            </span>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Payment Information */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h2 className="font-heading text-lg font-bold text-foreground">
              Payment Information
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-muted/40 p-4">
                <span className="text-xs font-semibold text-muted-foreground uppercase">
                  Payment Status
                </span>
                <p className="mt-1 text-sm font-bold text-foreground">
                  {booking.paymentStatus}
                </p>
              </div>
              <div className="rounded-xl bg-muted/40 p-4">
                <span className="text-xs font-semibold text-muted-foreground uppercase">
                  Amount
                </span>
                <p className="mt-1 font-mono text-sm font-bold text-foreground">
                  {formatBDT(booking.totalAmount)}
                </p>
              </div>
              <div className="rounded-xl bg-muted/40 p-4">
                <span className="text-xs font-semibold text-muted-foreground uppercase">
                  Payment Method
                </span>
                <p className="mt-1 text-sm font-bold text-foreground">
                  {booking.paymentMethod ?? "—"}
                </p>
              </div>
              <div className="rounded-xl bg-muted/40 p-4">
                <span className="text-xs font-semibold text-muted-foreground uppercase">
                  Transaction Reference
                </span>
                <p className="mt-1 font-mono text-sm font-bold break-all text-foreground">
                  {booking.paymentReference ?? "Awaiting payment"}
                </p>
              </div>
            </div>
            {booking.paidAt && (
              <p className="mt-3 text-xs text-muted-foreground">
                Paid on {new Date(booking.paidAt).toLocaleString()}
              </p>
            )}
          </div>

          {/* Review Section (Unlocks after Paid) */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h2 className="font-heading text-lg font-bold text-foreground">
              Service Review
            </h2>
            {booking.review ? (
              <div className="mt-4 rounded-xl border border-border bg-muted/30 p-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 rounded-md bg-accent px-2 py-0.5 text-xs font-bold text-accent-foreground">
                    <Star className="size-3.5 fill-amber-500 text-amber-500" />
                    {booking.review.rating}.0 / 5.0
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Submitted {booking.review.submittedAt}
                  </span>
                </div>
                <p className="mt-2.5 text-sm text-foreground">
                  &ldquo;{booking.review.comment}&rdquo;
                </p>
              </div>
            ) : isOwnerCustomer && booking.paymentStatus === "Paid" ? (
              <form onSubmit={handleReviewSubmit} className="mt-4 space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="review-rating"
                    className="text-xs font-semibold text-foreground uppercase"
                  >
                    Rating
                  </label>
                  <select
                    id="review-rating"
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                    className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
                  >
                    <option value={5}>5 Stars — Exceptional</option>
                    <option value={4}>4 Stars — Very Good</option>
                    <option value={3}>3 Stars — Good</option>
                    <option value={2}>2 Stars — Needs Improvement</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="review-comment"
                    className="text-xs font-semibold text-foreground uppercase"
                  >
                    Your Experience
                  </label>
                  <textarea
                    id="review-comment"
                    rows={3}
                    required
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share feedback on food quality, setup punctuality, and staff hospitality..."
                    className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm"
                  />
                </div>
                <Button type="submit" disabled={isReviewing}>
                  {isReviewing ? "Submitting..." : "Submit Verified Review"}
                </Button>
              </form>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">
                Verified reviews become available once the event is Completed
                and payment is settled.
              </p>
            )}
          </div>
        </div>

        {/* Quotation Breakdown Sidebar */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h2 className="font-heading text-lg font-bold text-foreground">
              Quotation Breakdown
            </h2>
            <div className="mt-4 space-y-3 border-b border-border pb-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Customer</span>
                <span className="font-semibold text-foreground">
                  {booking.customerName}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Caterer</span>
                <span className="font-semibold text-foreground">
                  {booking.catererName}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Created On</span>
                <span className="font-mono text-foreground">
                  {booking.createdAt}
                </span>
              </div>
            </div>

            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>
                  {formatBDT(booking.pricePerGuest)} &times; {booking.guestCount} guests
                </span>
                <span className="font-mono font-semibold text-foreground">
                  {formatBDT(subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Service &amp; Setup Fee</span>
                <span className="font-mono font-semibold text-foreground">
                  {formatBDT(booking.serviceFee)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-3 text-base font-bold text-foreground">
                <span>Total Quotation</span>
                <span className="font-mono text-xl text-primary">
                  {formatBDT(booking.totalAmount)}
                </span>
              </div>
            </div>

            <div className="mt-5">
              <Link
                href={`/packages/${booking.packageId}`}
                className={cn(
                  buttonVariants({ variant: "outline", size: "default" }),
                  "w-full"
                )}
              >
                View Original Package Menu
              </Link>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmAction !== null}
        title={
          confirmAction === "cancel"
            ? "Cancel Booking Request?"
            : "Reject Booking Request?"
        }
        description={
          confirmAction === "cancel"
            ? `Are you sure you want to cancel booking ${booking.id}? This action cannot be undone.`
            : `Are you sure you want to decline booking ${booking.id} from ${booking.customerName}?`
        }
        confirmLabel={
          confirmAction === "cancel" ? "Yes, Cancel Booking" : "Yes, Reject"
        }
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          if (confirmAction === "cancel") {
            updateBookingStatus(booking.id, "Cancelled")
          } else if (confirmAction === "reject") {
            updateBookingStatus(booking.id, "Rejected")
          }
          setConfirmAction(null)
        }}
      />
    </div>
  )
}

export default function BookingDetailsPage() {
  return (
    <RoleGuard allowedRoles={["customer", "manager", "admin"]}>
      <BookingDetailsContent />
    </RoleGuard>
  )
}
