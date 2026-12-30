"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  CreditCard,
  LayoutDashboard,
  Package,
  Search,
  Sparkles,
  User as UserIcon,
} from "lucide-react"

import { useAuth } from "@/components/auth-provider"
import { useCaterProData } from "@/components/caterpro-data-provider"
import { BarChartCard, BreakdownChartCard } from "@/components/charts"
import { ConfirmDialog } from "@/components/confirm-dialog"
import {
  type DashboardNavItem,
  DashboardShell,
} from "@/components/dashboard-shell"
import { PackageCard } from "@/components/package-card"
import { RoleGuard } from "@/components/role-guard"
import { Button, buttonVariants } from "@/components/ui/button"
import { apiFetch } from "@/lib/api-client"
import type { CustomerAnalyticsResponse } from "@/lib/analytics"
import {
  type BookingRecord,
  CURRENCY_SYMBOL,
  formatBDT,
} from "@/lib/caterpro-data"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

function CustomerDashboardContent({ initialTab = "overview" }: { initialTab?: string }) {
  const { user } = useAuth()
  const router = useRouter()
  const { bookings, packages, transactions, updateBookingStatus } = useCaterProData()

  const [activeTab, setActiveTab] = React.useState(initialTab)
  const [profileName, setProfileName] = React.useState(user?.name ?? "")
  const [profilePhone, setProfilePhone] = React.useState(user?.phone ?? "")
  const [profileAddress, setProfileAddress] = React.useState(user?.address ?? "")
  const [profileImage, setProfileImage] = React.useState(
    user?.avatarUrl.startsWith("data:") ? "" : (user?.avatarUrl ?? "")
  )
  const [profileMessage, setProfileMessage] = React.useState("")
  const [profileError, setProfileError] = React.useState("")
  const [isSavingProfile, setIsSavingProfile] = React.useState(false)
  const [searchQuery, setSearchQuery] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState("All")
  const [cancelTarget, setCancelTarget] = React.useState<BookingRecord | null>(
    null
  )

  const myBookings = React.useMemo(() => {
    if (!user) return []
    return bookings.filter(
      (b) => b.customerEmail.toLowerCase() === user.email.toLowerCase()
    )
  }, [bookings, user])

  const filteredBookings = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return myBookings.filter((b) => {
      if (statusFilter !== "All" && b.status !== statusFilter) return false
      if (
        q &&
        !`${b.id} ${b.packageTitle} ${b.catererName} ${b.eventLocation}`
          .toLowerCase()
          .includes(q)
      ) {
        return false
      }
      return true
    })
  }, [myBookings, searchQuery, statusFilter])

  const confirmedCount = myBookings.filter(
    (b) =>
      b.status === "Confirmed" ||
      b.status === "Preparing" ||
      b.status === "In Progress"
  ).length
  const pendingCount = myBookings.filter((b) => b.status === "Pending").length
  const completedCount = myBookings.filter(
    (b) => b.status === "Completed" || b.status === "Paid"
  ).length
  const duePaymentCount = myBookings.filter(
    (b) => b.status === "Completed" && b.paymentStatus === "Unpaid"
  ).length
  const totalPaid = myBookings
    .filter((b) => b.paymentStatus === "Paid")
    .reduce((sum, b) => sum + b.totalAmount, 0)
  const [analytics, setAnalytics] =
    React.useState<CustomerAnalyticsResponse | null>(null)

  React.useEffect(() => {
    let active = true
    void (async () => {
      const res = await apiFetch<CustomerAnalyticsResponse>("/api/analytics/customer", {
        requireAuth: true,
      })
      if (active && res.data) {
        setAnalytics(res.data)
      }
    })()
    return () => {
      active = false
    }
  }, [myBookings.length])

  const paymentHistory = transactions
  const spendChartData = analytics?.monthlySpend ?? []
  const statusSlices = React.useMemo(() => {
    const palette = ["bg-amber-500", "bg-sky-500", "bg-indigo-500", "bg-emerald-500", "bg-primary"]
    return (analytics?.statusDistribution ?? []).map((row, idx) => ({
      label: row.status,
      count: row.count,
      colorClass: palette[idx % palette.length],
    }))
  }, [analytics])
  const displayedBookings =
    activeTab === "overview" ? filteredBookings.slice(0, 5) : filteredBookings

  const handleSaveProfile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setProfileError("")
    setProfileMessage("")
    if (profileName.trim().length < 2) {
      setProfileError("Enter your full name.")
      return
    }
    setIsSavingProfile(true)
    try {
      const result = await authClient.updateUser({
        name: profileName.trim(),
        ...(profileImage.trim() ? { image: profileImage.trim() } : {}),
        phone: profilePhone.trim(),
        address: profileAddress.trim(),
      })
      if (result.error) {
        setProfileError(result.error.message || "Unable to update your profile.")
        return
      }
      setProfileMessage("Your profile has been updated.")
      router.refresh()
    } catch {
      setProfileError("Unable to update your profile right now.")
    } finally {
      setIsSavingProfile(false)
    }
  }

  const navItems: DashboardNavItem[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard, href: "/dashboard/customer" },
    {
      id: "bookings",
      label: "My Bookings",
      icon: CalendarCheck2,
      badge: myBookings.length,
      href: "/dashboard/customer/bookings",
    },
    { id: "explore", label: "Explore Packages", icon: Package, href: "/dashboard/customer/packages" },
    { id: "profile", label: "Profile", icon: UserIcon, href: "/dashboard/customer/profile" },
  ]

  return (
    <DashboardShell
      title="Customer Dashboard"
      subtitle="Track catering requests, confirm event details, pay after delivery, and review caterers."
      roleBadge="Customer Account"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      headerActions={
        <Link
          href="/packages"
          className={buttonVariants({ variant: "default", size: "default" })}
        >
          Book New Catering
          <ArrowRight className="size-4" />
        </Link>
      }
    >
      {(activeTab === "overview" || activeTab === "bookings") && (
        <div className="space-y-6">
          {/* KPI Cards */}
          {activeTab === "overview" && (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
                <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                  <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground uppercase">
                    <span>Total Bookings</span>
                    <CalendarCheck2 className="size-4 text-primary" />
                  </div>
                  <p className="mt-3 font-mono text-2xl font-extrabold text-foreground">
                    {myBookings.length}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Across all event types
                  </p>
                </div>

                <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                  <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground uppercase">
                    <span>Pending Requests</span>
                    <Sparkles className="size-4 text-primary" />
                  </div>
                  <p className="mt-3 font-mono text-2xl font-extrabold text-foreground">
                    {pendingCount}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Awaiting manager confirmation
                  </p>
                </div>

                <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                  <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground uppercase">
                    <span>Confirmed Bookings</span>
                    <CheckCircle2 className="size-4 text-primary" />
                  </div>
                  <p className="mt-3 font-mono text-2xl font-extrabold text-foreground">
                    {confirmedCount}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    No upfront payment required
                  </p>
                </div>

                <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                  <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground uppercase">
                    <span>Completed Events</span>
                    <CreditCard className="size-4 text-primary" />
                  </div>
                  <p className="mt-3 font-mono text-2xl font-extrabold text-foreground">
                    {completedCount}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {duePaymentCount} completed event
                    {duePaymentCount === 1 ? "" : "s"} awaiting payment
                  </p>
                </div>

                <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                  <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground uppercase">
                    <span>Total Amount Paid</span>
                    <Sparkles className="size-4 text-primary" />
                  </div>
                  <p className="mt-3 font-mono text-2xl font-extrabold text-foreground">
                    {formatBDT(totalPaid)}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Verified post-event payments
                  </p>
                </div>
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <BarChartCard
                    title="Event Spend Overview"
                    subtitle="Monthly catering spend across your active and paid events"
                    valuePrefix={CURRENCY_SYMBOL}
                    data={spendChartData}
                  />
                </div>
                <div className="lg:col-span-5">
                  <BreakdownChartCard
                    title="Booking Status Breakdown"
                    subtitle="Aggregated live state of your event requests"
                    slices={statusSlices}
                  />
                </div>
              </div>
            </>
          )}

          {/* Search, Filter & Bookings Table */}
          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
            <div className="flex flex-col justify-between gap-4 border-b border-border pb-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-heading text-lg font-bold text-foreground">
                  {activeTab === "overview"
                    ? "Recent Bookings"
                    : "Your Event Bookings & Quotations"}
                </h2>
                <p className="text-xs text-muted-foreground">
                  Click any booking to view full quotation breakdown, pay after
                  completion, or leave a review.
                </p>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search bookings..."
                    className="h-9 w-full rounded-xl border border-input bg-background pr-3 pl-9 text-sm sm:w-52"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="h-9 rounded-xl border border-input bg-background px-3 text-sm"
                >
                  <option value="All">All Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Preparing">Preparing</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Paid">Paid</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            {filteredBookings.length === 0 ? (
              <div className="py-14 text-center">
                <p className="font-heading text-base font-bold text-foreground">
                  No matching bookings found
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Explore catering packages to submit your first event request.
                </p>
                <Link
                  href="/packages"
                  className={cn(
                    buttonVariants({ variant: "default", size: "default" }),
                    "mt-4"
                  )}
                >
                  Explore Catering Packages
                </Link>
              </div>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs font-semibold text-muted-foreground uppercase">
                      <th className="py-3 pr-4">Booking</th>
                      <th className="py-3 pr-4">Package &amp; Caterer</th>
                      <th className="py-3 pr-4">Event Date</th>
                      <th className="py-3 pr-4">Total</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {displayedBookings.map((booking) => (
                      <tr key={booking.id} className="hover:bg-muted/30">
                        <td className="py-3.5 pr-4 font-mono text-xs font-bold text-primary">
                          {booking.id}
                        </td>
                        <td className="py-3.5 pr-4">
                          <p className="font-semibold text-foreground">
                            {booking.packageTitle}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {booking.catererName} &bull; {booking.guestCount}{" "}
                            guests
                          </p>
                        </td>
                        <td className="py-3.5 pr-4 font-mono text-xs text-foreground">
                          {booking.eventDate}
                        </td>
                        <td className="py-3.5 pr-4 font-mono font-bold text-foreground">
                          {formatBDT(booking.totalAmount)}
                        </td>
                        <td className="py-3.5 pr-4">
                          <span className="inline-flex rounded-lg bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground">
                            {booking.status}
                          </span>
                        </td>
                        <td className="py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <Link
                              href={`/bookings/${booking.id}`}
                              className={buttonVariants({
                                variant:
                                  booking.status === "Completed" &&
                                  booking.paymentStatus === "Unpaid"
                                    ? "default"
                                    : "outline",
                                size: "xs",
                              })}
                            >
                              {booking.status === "Completed" &&
                              booking.paymentStatus === "Unpaid"
                                ? "Pay Now"
                                : "Details"}
                            </Link>
                            {booking.status === "Pending" && (
                              <Button
                                type="button"
                                variant="destructive"
                                size="xs"
                                onClick={() => setCancelTarget(booking)}
                              >
                                Cancel
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "bookings" && (
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
          <h2 className="font-heading text-lg font-bold text-foreground">
            Payment History
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            All SSLCommerz payment attempts and completed payments for your
            bookings.
          </p>
          {paymentHistory.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              No payments yet. Payments become available after a catering
              manager marks your event as Completed.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-xs font-semibold text-muted-foreground uppercase">
                    <th className="py-3 pr-4">Booking</th>
                    <th className="py-3 pr-4">Package</th>
                    <th className="py-3 pr-4">Date</th>
                    <th className="py-3 pr-4">Method</th>
                    <th className="py-3 pr-4">Reference</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {paymentHistory.map((txn) => (
                    <tr key={txn.id} className="hover:bg-muted/30">
                      <td className="py-3 pr-4">
                        <Link
                          href={`/bookings/${txn.bookingId}`}
                          className="font-mono text-xs font-bold text-primary hover:underline"
                        >
                          {txn.bookingId}
                        </Link>
                      </td>
                      <td className="py-3 pr-4 text-xs font-semibold text-foreground">
                        {txn.packageTitle ?? "—"}
                      </td>
                      <td className="py-3 pr-4 text-xs text-muted-foreground">
                        {txn.paidAt
                          ? new Date(txn.paidAt).toLocaleDateString()
                          : new Date(txn.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 pr-4 text-xs capitalize text-foreground">
                        {txn.paymentMethod ?? "SSLCommerz"}
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs text-muted-foreground">
                        {txn.paymentReference ?? txn.tranId}
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={
                            txn.status === "Paid"
                              ? "inline-flex rounded-lg bg-emerald-500/10 px-2 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
                              : txn.status === "Failed"
                                ? "inline-flex rounded-lg bg-destructive/10 px-2 py-1 text-xs font-semibold text-destructive"
                                : txn.status === "Refunded"
                                  ? "inline-flex rounded-lg bg-muted px-2 py-1 text-xs font-semibold text-foreground"
                                  : "inline-flex rounded-lg bg-amber-500/10 px-2 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300"
                          }
                        >
                          {txn.status === "Pending" ? "Awaiting Payment" : txn.status}
                        </span>
                      </td>
                      <td className="py-3 text-right font-mono text-xs font-bold text-foreground">
                        {formatBDT(txn.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === "explore" && (
        <div className="space-y-4">
          <h2 className="font-heading text-xl font-bold text-foreground">
            Explore Catering Packages
          </h2>
          <p className="text-sm text-muted-foreground">
            Browse all available packages, view full menus and details, and
            submit a booking request from any package page.
          </p>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {packages
              .filter((pkg) => pkg.status === "active")
              .map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
          </div>
        </div>
      )}

      {activeTab === "profile" && user && (
        <div
          id="profile"
          className="max-w-2xl rounded-2xl border border-border bg-card p-6 shadow-sm"
        >
          <h2 className="font-heading text-lg font-bold text-foreground">
            Profile Management
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Update your name, profile image, and contact information. Your
            email ({user.email}) cannot be changed here.
          </p>

          <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="profile-name" className="text-sm font-medium text-foreground">
                Full Name
              </label>
              <input
                id="profile-name"
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="profile-phone" className="text-sm font-medium text-foreground">
                  Contact Number
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  maxLength={30}
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                  placeholder="+880 17XX-XXXXXX"
                  className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="profile-image" className="text-sm font-medium text-foreground">
                  Profile Image URL
                </label>
                <input
                  id="profile-image"
                  type="url"
                  maxLength={500}
                  value={profileImage}
                  onChange={(e) => setProfileImage(e.target.value)}
                  placeholder="https://…"
                  className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="profile-address" className="text-sm font-medium text-foreground">
                Address
              </label>
              <textarea
                id="profile-address"
                rows={2}
                maxLength={300}
                value={profileAddress}
                onChange={(e) => setProfileAddress(e.target.value)}
                placeholder="House, Road, Area, District (e.g. Dhanmondi, Dhaka 1209)"
                className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
              />
            </div>

            {profileError && (
              <p role="alert" className="text-sm font-medium text-destructive">
                {profileError}
              </p>
            )}
            {profileMessage && (
              <p role="status" className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
                {profileMessage}
              </p>
            )}

            <Button type="submit" size="lg" disabled={isSavingProfile}>
              {isSavingProfile ? "Saving…" : "Save Profile Changes"}
            </Button>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={cancelTarget !== null}
        title="Cancel Catering Request?"
        description={
          cancelTarget
            ? `Are you sure you want to cancel booking ${cancelTarget.id} (${cancelTarget.packageTitle})?`
            : ""
        }
        confirmLabel="Cancel Booking"
        onCancel={() => setCancelTarget(null)}
        onConfirm={() => {
          if (cancelTarget) {
            updateBookingStatus(cancelTarget.id, "Cancelled")
          }
          setCancelTarget(null)
        }}
      />
    </DashboardShell>
  )
}

export default function CustomerDashboardPage({
  initialTab = "overview",
}: {
  initialTab?: string
}) {
  return (
    <RoleGuard allowedRoles={["customer"]}>
      <CustomerDashboardContent initialTab={initialTab} />
    </RoleGuard>
  )
}
