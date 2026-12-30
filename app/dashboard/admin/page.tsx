"use client"

import * as React from "react"
import Link from "next/link"
import {
  Activity,
  Building2,
  CalendarCheck2,
  CreditCard,
  FolderKanban,
  LayoutDashboard,
  Package,
  Plus,
  Search,
  Trash2,
  Users,
  Wallet,
} from "lucide-react"

import { useAuth } from "@/components/auth-provider"
import { useCaterProData } from "@/components/caterpro-data-provider"
import { BarChartCard, BreakdownChartCard } from "@/components/charts"
import { ConfirmDialog } from "@/components/confirm-dialog"
import {
  type DashboardNavItem,
  DashboardShell,
} from "@/components/dashboard-shell"
import { RoleGuard } from "@/components/role-guard"
import { Button, buttonVariants } from "@/components/ui/button"
import type {
  BookingRecord,
  CateringPackage,
  PackageCategory,
  PartnerBusiness,
  PlatformUserRecord,
  ServiceCategory,
} from "@/lib/caterpro-data"

interface ManagerApplication {
  id: string
  name: string
  email: string
  businessName?: string
  createdAt?: string
}

function AdminDashboardContent({ initialTab = "overview" }: { initialTab?: string }) {
  const { user } = useAuth()
  const {
    bookings,
    packages,
    partners,
    users,
    categories,
    togglePartnerStatus,
    toggleUserStatus,
    changeUserRole,
    setPackageStatus,
    deletePackage,
    updateBookingStatus,
    addCategory,
    toggleCategory,
    deleteCategory,
  } = useCaterProData()

  const [activeTab, setActiveTab] = React.useState(initialTab)
  const [searchQuery, setSearchQuery] = React.useState("")
  const [userSearch, setUserSearch] = React.useState("")
  const [selectedUser, setSelectedUser] =
    React.useState<PlatformUserRecord | null>(null)
  const [pkgSearch, setPkgSearch] = React.useState("")
  const [pkgCategoryFilter, setPkgCategoryFilter] = React.useState("All")
  const [pkgDeleteTarget, setPkgDeleteTarget] =
    React.useState<CateringPackage | null>(null)
  const [bookingSearch, setBookingSearch] = React.useState("")
  const [bookingManagerFilter, setBookingManagerFilter] = React.useState("All")
  const [bookingDateFilter, setBookingDateFilter] = React.useState("")
  const [bookingPaymentFilter, setBookingPaymentFilter] = React.useState("All")
  const [bookingStatusFilter, setBookingStatusFilter] = React.useState("All")
  const [bookingCancelTarget, setBookingCancelTarget] =
    React.useState<BookingRecord | null>(null)

  const [partnerDialog, setPartnerDialog] = React.useState<{
    partner: PartnerBusiness
    nextStatus: PartnerBusiness["status"]
  } | null>(null)
  const [userDialog, setUserDialog] = React.useState<PlatformUserRecord | null>(
    null
  )
  const [categoryDialog, setCategoryDialog] =
    React.useState<ServiceCategory | null>(null)

  const [newCategoryName, setNewCategoryName] =
    React.useState<PackageCategory>("Weddings & Galas")
  const [newCategoryDesc, setNewCategoryDesc] = React.useState("")
  const [newCategoryImage, setNewCategoryImage] = React.useState("")
  const [managerApplications, setManagerApplications] = React.useState<
    ManagerApplication[]
  >([])
  const [applicationError, setApplicationError] = React.useState("")
  const [applicationNotice, setApplicationNotice] = React.useState("")
  const [applicationBusyId, setApplicationBusyId] = React.useState<string | null>(
    null
  )

  React.useEffect(() => {
    let active = true
    fetch("/api/manager-applications")
      .then(async (response) => {
        const body = (await response.json()) as {
          applications?: ManagerApplication[]
          error?: string
        }
        if (!response.ok) {
          throw new Error(body.error || "Unable to load manager applications.")
        }
        if (active) setManagerApplications(body.applications ?? [])
      })
      .catch((error: unknown) => {
        if (active) {
          setApplicationError(
            error instanceof Error
              ? error.message
              : "Unable to load manager applications."
          )
        }
      })
    return () => {
      active = false
    }
  }, [])

  const customersCount = users.filter((u) => u.role === "customer").length
  const managersCount = users.filter((u) => u.role === "manager").length
  const completedEventsCount = bookings.filter(
    (b) => b.status === "Completed" || b.status === "Paid"
  ).length
  const revenueReceived = bookings
    .filter((b) => b.paymentStatus === "Paid")
    .reduce((sum, b) => sum + b.totalAmount, 0)
  const pendingPaymentsAmount = bookings
    .filter((b) => b.status === "Completed" && b.paymentStatus === "Unpaid")
    .reduce((sum, b) => sum + b.totalAmount, 0)

  const filteredUsers = users.filter((u) =>
    `${u.name} ${u.email}`.toLowerCase().includes(userSearch.trim().toLowerCase())
  )

  const filteredAdminPackages = packages.filter((pkg) => {
    if (pkgCategoryFilter !== "All" && pkg.category !== pkgCategoryFilter) return false
    return pkg.title.toLowerCase().includes(pkgSearch.trim().toLowerCase())
  })

  const managerNames = React.useMemo(
    () => [...new Set(bookings.map((b) => b.catererName))].sort(),
    [bookings]
  )
  const filteredAdminBookings = bookings.filter((b) => {
    if (
      bookingSearch.trim() &&
      !b.customerName.toLowerCase().includes(bookingSearch.trim().toLowerCase())
    )
      return false
    if (bookingManagerFilter !== "All" && b.catererName !== bookingManagerFilter) return false
    if (bookingDateFilter && b.eventDate !== bookingDateFilter) return false
    if (bookingPaymentFilter !== "All" && b.paymentStatus !== bookingPaymentFilter) return false
    if (bookingStatusFilter !== "All" && b.status !== bookingStatusFilter) return false
    return true
  })

  const handleAddCategory = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!newCategoryDesc.trim()) return
    addCategory(newCategoryName, newCategoryDesc, newCategoryImage.trim() || undefined)
    setNewCategoryDesc("")
    setNewCategoryImage("")
  }

  const navItems: DashboardNavItem[] = [
    { id: "overview", label: "Platform Overview", icon: LayoutDashboard, href: "/dashboard/admin" },
    {
      id: "partners",
      label: "Catering Managers",
      icon: Building2,
      badge: managerApplications.length,
      href: "/dashboard/admin/managers",
    },
    {
      id: "users",
      label: "Customers",
      icon: Users,
      badge: users.length,
      href: "/dashboard/admin/customers",
    },
    {
      id: "packages",
      label: "Catering Packages",
      icon: Package,
      badge: packages.length,
      href: "/dashboard/admin/packages",
    },
    {
      id: "categories",
      label: "Service Categories",
      icon: FolderKanban,
      badge: categories.length,
      href: "/dashboard/admin/categories",
    },
    {
      id: "activities",
      label: "All Bookings",
      icon: Activity,
      badge: bookings.length,
      href: "/dashboard/admin/bookings",
    },
    {
      id: "transactions",
      label: "Transactions",
      icon: Wallet,
      href: "/dashboard/admin/transactions",
    },
  ]

  const filteredPartners = partners.filter((p) =>
    `${p.businessName} ${p.ownerName} ${p.city}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  )

  const reviewManagerApplication = async (
    application: ManagerApplication,
    decision: "approve" | "reject"
  ) => {
    setApplicationBusyId(application.id)
    setApplicationError("")
    setApplicationNotice("")
    try {
      const response = await fetch(
        `/api/manager-applications/${encodeURIComponent(application.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ decision }),
        }
      )
      const body = (await response.json()) as { message?: string; error?: string }
      if (!response.ok) {
        throw new Error(body.error || "Unable to review this application.")
      }
      setManagerApplications((current) =>
        current.filter((entry) => entry.id !== application.id)
      )
      setApplicationNotice(body.message || "Application reviewed.")
    } catch (error) {
      setApplicationError(
        error instanceof Error ? error.message : "Unable to review this application."
      )
    } finally {
      setApplicationBusyId(null)
    }
  }

  return (
    <DashboardShell
      title="Admin Dashboard"
      subtitle="Oversee catering managers, platform users, service categories, and marketplace activity."
      roleBadge="Platform Administrator"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[
              { label: "Total Registered Customers", value: `${customersCount}`, detail: "Customer accounts on the platform", icon: Users },
              { label: "Total Catering Managers", value: `${managersCount}`, detail: `${managerApplications.length} application${managerApplications.length === 1 ? "" : "s"} awaiting review`, icon: Building2 },
              { label: "Total Catering Packages", value: `${packages.length}`, detail: `${packages.filter((p) => p.status === "active").length} live across ${categories.filter((c) => c.active).length} active categories`, icon: Package },
              { label: "Total Bookings", value: `${bookings.length}`, detail: "Across all customers and managers", icon: Activity },
              { label: "Total Completed Events", value: `${completedEventsCount}`, detail: "Successfully delivered catering services", icon: CalendarCheck2 },
              { label: "Total Revenue Received", value: `$${revenueReceived.toLocaleString()}`, detail: "Verified customer payments platform-wide", icon: Wallet },
            ].map((stat) => {
              const Icon = stat.icon
              return (
                <div key={stat.label} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                  <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground uppercase">
                    <span>{stat.label}</span>
                    <Icon className="size-4 text-primary" />
                  </div>
                  <p className="mt-3 font-mono text-2xl font-extrabold text-foreground">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">{stat.detail}</p>
                </div>
              )
            })}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <BarChartCard
                title="Platform Booking Growth"
                subtitle="Monthly total catering order value processed on CaterPro"
                valuePrefix="$"
                barColorClass="bg-brand-navy dark:bg-primary"
                data={[
                  { label: "Jul", value: 12400 },
                  { label: "Aug", value: 16200 },
                  { label: "Sep", value: 14800 },
                  { label: "Oct", value: 19300 },
                  { label: "Nov", value: 22100 },
                  { label: "Dec", value: 26850 },
                ]}
              />
            </div>
            <div className="lg:col-span-5">
              <BreakdownChartCard
                title="Packages by Service Category"
                subtitle="Current marketplace catalog distribution"
                slices={[
                  {
                    label: "Weddings & Galas",
                    count: packages.filter(
                      (p) => p.category === "Weddings & Galas"
                    ).length,
                    colorClass: "bg-primary",
                  },
                  {
                    label: "Corporate Events",
                    count: packages.filter(
                      (p) => p.category === "Corporate Events"
                    ).length,
                    colorClass: "bg-sky-500",
                  },
                  {
                    label: "Family Gatherings",
                    count: packages.filter(
                      (p) => p.category === "Family Gatherings"
                    ).length,
                    colorClass: "bg-emerald-500",
                  },
                  {
                    label: "Cocktail & Social",
                    count: packages.filter(
                      (p) => p.category === "Cocktail & Social"
                    ).length,
                    colorClass: "bg-amber-500",
                  },
                ]}
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === "partners" && (
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-border pb-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-heading text-lg font-bold text-foreground">
                Catering Managers &amp; Partner Businesses
              </h2>
              <p className="text-xs text-muted-foreground">
                Approve new catering applications or suspend businesses when
                needed.
              </p>
            </div>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search partners..."
                className="h-9 w-full rounded-xl border border-input bg-background pr-3 pl-9 text-sm sm:w-56"
              />
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-border p-4">
            <h3 className="font-heading text-base font-bold text-foreground">
              Manager Applications
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Approving an application changes the user&apos;s server-side role
              to Catering Manager.
            </p>
            {applicationError && (
              <p role="alert" className="mt-3 text-sm text-destructive">
                {applicationError}
              </p>
            )}
            {applicationNotice && (
              <p role="status" className="mt-3 text-sm text-emerald-700">
                {applicationNotice}
              </p>
            )}
            {managerApplications.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                There are no pending manager applications.
              </p>
            ) : (
              <div className="mt-3 divide-y divide-border">
                {managerApplications.map((application) => (
                  <div
                    key={application.id}
                    className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="font-semibold text-foreground">
                        {application.businessName || "Catering business"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {application.name} · {application.email}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        size="xs"
                        disabled={applicationBusyId === application.id}
                        onClick={() =>
                          reviewManagerApplication(application, "approve")
                        }
                      >
                        Approve
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        size="xs"
                        disabled={applicationBusyId === application.id}
                        onClick={() =>
                          reviewManagerApplication(application, "reject")
                        }
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Registered Catering Managers (real accounts) */}
          <div className="mt-4 rounded-xl border border-border p-4">
            <h3 className="font-heading text-base font-bold text-foreground">
              Registered Catering Managers
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Accounts with the Catering Manager role. Activate or deactivate
              an account to allow or block manager access.
            </p>
            {users.filter((u) => u.role === "manager").length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                No registered catering managers yet. Approve a manager
                application above to create one.
              </p>
            ) : (
              <div className="mt-3 divide-y divide-border">
                {users
                  .filter((u) => u.role === "manager")
                  .map((manager) => (
                    <div
                      key={manager.id}
                      className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="font-semibold text-foreground">
                          {manager.businessName || manager.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {manager.name} · {manager.email}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {
                            packages.filter(
                              (p) =>
                                p.catererEmail.toLowerCase() ===
                                  manager.email.toLowerCase() ||
                                (!!manager.businessName &&
                                  p.catererName.toLowerCase() ===
                                    manager.businessName.toLowerCase())
                            ).length
                          }{" "}
                          packages ·{" "}
                          {
                            bookings.filter(
                              (b) =>
                                b.catererEmail.toLowerCase() ===
                                  manager.email.toLowerCase() ||
                                (!!manager.businessName &&
                                  b.catererName.toLowerCase() ===
                                    manager.businessName.toLowerCase())
                            ).length
                          }{" "}
                          bookings · {manager.status}
                        </p>
                      </div>
                      {manager.email !== user?.email && (
                        <Button
                          type="button"
                          variant={manager.status === "Active" ? "destructive" : "outline"}
                          size="xs"
                          onClick={() => toggleUserStatus(manager.id)}
                        >
                          {manager.status === "Active" ? "Deactivate" : "Activate"}
                        </Button>
                      )}
                    </div>
                  ))}
              </div>
            )}
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-semibold text-muted-foreground uppercase">
                  <th className="py-3 pr-4">Business</th>
                  <th className="py-3 pr-4">Owner</th>
                  <th className="py-3 pr-4">City</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredPartners.map((partner) => (
                  <tr key={partner.id} className="hover:bg-muted/30">
                    <td className="py-3.5 pr-4">
                      <p className="font-semibold text-foreground">
                        {partner.businessName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {partner.specialty}
                      </p>
                    </td>
                    <td className="py-3.5 pr-4 text-xs">
                      <p className="font-medium text-foreground">
                        {partner.ownerName}
                      </p>
                      <p className="text-muted-foreground">{partner.email}</p>
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-foreground">
                      {partner.city}
                    </td>
                    <td className="py-3.5 pr-4">
                      <span className="inline-flex rounded-lg bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground">
                        {partner.status}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      {partner.status !== "Approved" ? (
                        <Button
                          type="button"
                          size="xs"
                          onClick={() =>
                            setPartnerDialog({
                              partner,
                              nextStatus: "Approved",
                            })
                          }
                        >
                          Approve
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          variant="destructive"
                          size="xs"
                          onClick={() =>
                            setPartnerDialog({
                              partner,
                              nextStatus: "Suspended",
                            })
                          }
                        >
                          Suspend
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "users" && (
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-heading text-lg font-bold text-foreground">
                Manage Customers &amp; Platform Users
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Search by name or email, view individual information, change a
                customer&apos;s role, or suspend/reactivate accounts.
              </p>
            </div>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search name or email…"
                aria-label="Search users by name or email"
                className="h-9 w-full rounded-xl border border-input bg-background pr-3 pl-9 text-sm sm:w-64"
              />
            </div>
          </div>

          {selectedUser && (
            <div className="mt-4 rounded-xl border border-primary/30 bg-muted/30 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-heading text-base font-bold text-foreground">
                    {selectedUser.name}
                    {selectedUser.businessName ? ` · ${selectedUser.businessName}` : ""}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {selectedUser.email} · Role:{" "}
                    <span className="capitalize">{selectedUser.role}</span> · Status:{" "}
                    {selectedUser.status} · Joined {selectedUser.joinedAt}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                    User ID: {selectedUser.id}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => setSelectedUser(null)}
                >
                  Close
                </Button>
              </div>
            </div>
          )}

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-semibold text-muted-foreground uppercase">
                  <th className="py-3 pr-4">Name</th>
                  <th className="py-3 pr-4">Role</th>
                  <th className="py-3 pr-4">Joined</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-muted/30">
                    <td className="py-3.5 pr-4">
                      <p className="font-semibold text-foreground">{u.name}</p>
                      <p className="text-xs text-muted-foreground">{u.email}</p>
                      {u.businessName && (
                        <p className="text-xs text-muted-foreground">{u.businessName}</p>
                      )}
                    </td>
                    <td className="py-3.5 pr-4">
                      {u.email === user?.email ? (
                        <span className="text-xs font-semibold capitalize">{u.role} (you)</span>
                      ) : (
                        <select
                          value={u.role}
                          onChange={(e) =>
                            changeUserRole(u.id, e.target.value as PlatformUserRecord["role"])
                          }
                          aria-label={`Change role for ${u.name}`}
                          className="h-8 rounded-lg border border-input bg-background px-2 text-xs font-semibold capitalize"
                        >
                          <option value="customer">Customer</option>
                          <option value="manager">Catering Manager</option>
                          <option value="admin">Admin</option>
                        </select>
                      )}
                    </td>
                    <td className="py-3.5 pr-4 font-mono text-xs text-muted-foreground">
                      {u.joinedAt}
                    </td>
                    <td className="py-3.5 pr-4">
                      <span className="inline-flex rounded-lg bg-secondary px-2.5 py-1 text-xs font-semibold">
                        {u.status}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          onClick={() => setSelectedUser(u)}
                        >
                          View
                        </Button>
                        {u.email !== user?.email && (
                          <Button
                            type="button"
                            variant={
                              u.status === "Active" ? "destructive" : "outline"
                            }
                            size="xs"
                            onClick={() => setUserDialog(u)}
                          >
                            {u.status === "Active" ? "Suspend" : "Reactivate"}
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredUsers.length === 0 && (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No users match your search.
              </p>
            )}
          </div>
        </div>
      )}

      {activeTab === "packages" && (
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-heading text-lg font-bold text-foreground">
                All Catering Packages
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Search and filter every package on the platform, inspect full
                details and menus, manage visibility, or remove a package.
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="search"
                  value={pkgSearch}
                  onChange={(e) => setPkgSearch(e.target.value)}
                  placeholder="Search packages…"
                  aria-label="Search packages"
                  className="h-9 w-full rounded-xl border border-input bg-background pr-3 pl-9 text-sm sm:w-52"
                />
              </div>
              <select
                value={pkgCategoryFilter}
                onChange={(e) => setPkgCategoryFilter(e.target.value)}
                aria-label="Filter packages by category"
                className="h-9 rounded-xl border border-input bg-background px-3 text-sm"
              >
                <option value="All">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.name}>{cat.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-semibold text-muted-foreground uppercase">
                  <th className="py-3 pr-4">Package</th>
                  <th className="py-3 pr-4">Caterer</th>
                  <th className="py-3 pr-4">Category</th>
                  <th className="py-3 pr-4">Price / Guest</th>
                  <th className="py-3 pr-4">Min Guests</th>
                  <th className="py-3 pr-4">Visibility</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredAdminPackages.map((pkg) => (
                  <tr key={pkg.id} className="hover:bg-muted/30">
                    <td className="py-3.5 pr-4">
                      <p className="font-semibold text-foreground">{pkg.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {pkg.menuSections.reduce((n, s) => n + s.items.length, 0)} menu items ·{" "}
                        {pkg.reviewCount} reviews
                      </p>
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-foreground">
                      {pkg.catererName}
                      <span className="block text-muted-foreground">{pkg.catererCity}</span>
                    </td>
                    <td className="py-3.5 pr-4 text-xs font-medium text-foreground">{pkg.category}</td>
                    <td className="py-3.5 pr-4 font-mono text-xs font-bold text-foreground">
                      ${pkg.pricePerGuest}
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-foreground">{pkg.minGuests}</td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={
                          pkg.status === "active"
                            ? "inline-flex rounded-lg bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
                            : "inline-flex rounded-lg bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground"
                        }
                      >
                        {pkg.status === "active" ? "Visible" : "Hidden"}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                        <Link
                          href={`/packages/${pkg.id}`}
                          className={buttonVariants({ variant: "outline", size: "xs" })}
                        >
                          Details
                        </Link>
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          onClick={() =>
                            setPackageStatus(pkg.id, pkg.status === "active" ? "draft" : "active")
                          }
                        >
                          {pkg.status === "active" ? "Hide" : "Show"}
                        </Button>
                        <Button
                          type="button"
                          variant="destructive"
                          size="xs"
                          onClick={() => setPkgDeleteTarget(pkg)}
                        >
                          <Trash2 className="size-3.5" />
                          Remove
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredAdminPackages.length === 0 && (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No packages match your search.
              </p>
            )}
          </div>
        </div>
      )}

      {activeTab === "categories" && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddCategory}
            className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-6 shadow-sm sm:flex-row sm:items-end"
          >
            <div className="flex-1 space-y-1.5">
              <label className="text-xs font-semibold text-foreground uppercase">
                Category Name
              </label>
              <select
                value={newCategoryName}
                onChange={(e) =>
                  setNewCategoryName(e.target.value as PackageCategory)
                }
                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
              >
                <option>Weddings &amp; Galas</option>
                <option>Corporate Events</option>
                <option>Family Gatherings</option>
                <option>Cocktail &amp; Social</option>
              </select>
            </div>
            <div className="flex-[2] space-y-1.5">
              <label className="text-xs font-semibold text-foreground uppercase">
                Category Description
              </label>
              <input
                type="text"
                required
                value={newCategoryDesc}
                onChange={(e) => setNewCategoryDesc(e.target.value)}
                placeholder="Describe event types covered..."
                className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm"
              />
            </div>
            <div className="flex-1 space-y-1.5">
              <label className="text-xs font-semibold text-foreground uppercase">
                Image URL (optional)
              </label>
              <input
                type="url"
                value={newCategoryImage}
                onChange={(e) => setNewCategoryImage(e.target.value)}
                placeholder="/images/pkg-family.jpg"
                className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm"
              />
            </div>
            <Button type="submit" size="lg">
              <Plus className="size-4" />
              Add Category
            </Button>
          </form>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-start justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm"
              >
                <div className="flex items-start gap-3">
                  {cat.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="h-14 w-20 shrink-0 rounded-xl border border-border object-cover"
                    />
                  ) : (
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                      <FolderKanban className="size-5" />
                    </span>
                  )}
                  <div>
                    <h3 className="font-heading text-base font-bold text-foreground">
                      {cat.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {cat.description}
                    </p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {packages.filter((p) => p.category === cat.name).length} packages
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() => toggleCategory(cat.id)}
                  >
                    {cat.active ? "Active" : "Paused"}
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    size="xs"
                    onClick={() => setCategoryDialog(cat)}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "activities" && (
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <CalendarCheck2 className="size-5 text-primary" />
            <h2 className="font-heading text-lg font-bold text-foreground">
              All Platform Bookings
            </h2>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={bookingSearch}
                onChange={(e) => setBookingSearch(e.target.value)}
                placeholder="Search by customer name…"
                aria-label="Search bookings by customer name"
                className="h-9 w-full rounded-xl border border-input bg-background pr-3 pl-9 text-sm"
              />
            </div>
            <select
              value={bookingManagerFilter}
              onChange={(e) => setBookingManagerFilter(e.target.value)}
              aria-label="Filter bookings by manager"
              className="h-9 rounded-xl border border-input bg-background px-3 text-sm"
            >
              <option value="All">All Managers</option>
              {managerNames.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
            <input
              type="date"
              value={bookingDateFilter}
              onChange={(e) => setBookingDateFilter(e.target.value)}
              aria-label="Filter bookings by event date"
              className="h-9 rounded-xl border border-input bg-background px-3 text-sm"
            />
            <select
              value={bookingPaymentFilter}
              onChange={(e) => setBookingPaymentFilter(e.target.value)}
              aria-label="Filter bookings by payment status"
              className="h-9 rounded-xl border border-input bg-background px-3 text-sm"
            >
              <option value="All">Any Payment Status</option>
              <option value="Unpaid">Unpaid</option>
              <option value="Paid">Paid</option>
            </select>
            <select
              value={bookingStatusFilter}
              onChange={(e) => setBookingStatusFilter(e.target.value)}
              aria-label="Filter bookings by booking status"
              className="h-9 rounded-xl border border-input bg-background px-3 text-sm"
            >
              <option value="All">Any Booking Status</option>
              <option value="Pending">Pending</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Preparing">Preparing</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Paid">Paid</option>
              <option value="Rejected">Rejected</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-semibold text-muted-foreground uppercase">
                  <th className="py-3 pr-4">Ref</th>
                  <th className="py-3 pr-4">Customer</th>
                  <th className="py-3 pr-4">Caterer</th>
                  <th className="py-3 pr-4">Event Date</th>
                  <th className="py-3 pr-4">Payment</th>
                  <th className="py-3 pr-4">Total</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredAdminBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-muted/30">
                    <td className="py-3.5 pr-4 font-mono text-xs font-bold text-primary">
                      {b.id}
                    </td>
                    <td className="py-3.5 pr-4 font-medium text-foreground">
                      {b.customerName}
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-muted-foreground">
                      {b.catererName}
                    </td>
                    <td className="py-3.5 pr-4 font-mono text-xs text-muted-foreground">
                      {b.eventDate}
                    </td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={
                          b.paymentStatus === "Paid"
                            ? "inline-flex rounded-lg bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
                            : "inline-flex rounded-lg bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300"
                        }
                      >
                        {b.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4 font-mono font-bold text-foreground">
                      ${b.totalAmount.toLocaleString()}
                    </td>
                    <td className="py-3.5 pr-4">
                      <span className="inline-flex rounded-lg bg-secondary px-2.5 py-1 text-xs font-semibold">
                        {b.status}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/bookings/${b.id}`}
                          className={buttonVariants({
                            variant: "outline",
                            size: "xs",
                          })}
                        >
                          View Record
                        </Link>
                        {!["Paid", "Cancelled", "Rejected"].includes(b.status) && (
                          <Button
                            type="button"
                            variant="destructive"
                            size="xs"
                            onClick={() => setBookingCancelTarget(b)}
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
        </div>
      )}

      {activeTab === "transactions" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <p className="text-xs font-semibold text-muted-foreground uppercase">Total Platform Revenue</p>
              <p className="mt-2 font-mono text-2xl font-extrabold text-foreground">
                ${revenueReceived.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">From successful customer payments</p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <p className="text-xs font-semibold text-muted-foreground uppercase">Successful Transactions</p>
              <p className="mt-2 font-mono text-2xl font-extrabold text-foreground">
                {bookings.filter((b) => b.paymentStatus === "Paid").length}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">Verified paid bookings</p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <p className="text-xs font-semibold text-muted-foreground uppercase">Pending Payments</p>
              <p className="mt-2 font-mono text-2xl font-extrabold text-foreground">
                ${pendingPaymentsAmount.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {bookings.filter((b) => b.status === "Completed" && b.paymentStatus === "Unpaid").length} completed
                booking(s) awaiting payment
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <p className="text-xs font-semibold text-muted-foreground uppercase">Failed / Refunded</p>
              <p className="mt-2 font-mono text-2xl font-extrabold text-foreground">0</p>
              <p className="mt-1 text-xs text-muted-foreground">No failed or refunded transactions</p>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-foreground">
              <CreditCard className="size-5 text-primary" />
              All Payment Transactions
            </h2>
            {bookings.filter((b) => b.paymentStatus === "Paid").length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                No successful payments yet. Transactions appear here after
                customers pay for completed events.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[840px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs font-semibold text-muted-foreground uppercase">
                      <th className="py-3 pr-4">Transaction</th>
                      <th className="py-3 pr-4">Customer</th>
                      <th className="py-3 pr-4">Catering Manager</th>
                      <th className="py-3 pr-4">Booking</th>
                      <th className="py-3 pr-4">Method</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {bookings
                      .filter((b) => b.paymentStatus === "Paid")
                      .map((booking) => (
                        <tr key={booking.id} className="hover:bg-muted/30">
                          <td className="py-3 pr-4 font-mono text-xs text-foreground">
                            {booking.paymentReference ?? "—"}
                            <span className="block text-muted-foreground">
                              {booking.paidAt
                                ? new Date(booking.paidAt).toLocaleDateString()
                                : booking.createdAt}
                            </span>
                          </td>
                          <td className="py-3 pr-4 text-xs font-medium text-foreground">
                            {booking.customerName}
                          </td>
                          <td className="py-3 pr-4 text-xs text-foreground">{booking.catererName}</td>
                          <td className="py-3 pr-4">
                            <Link
                              href={`/bookings/${booking.id}`}
                              className="text-xs font-semibold text-primary hover:underline"
                            >
                              {booking.packageTitle} ({booking.id})
                            </Link>
                          </td>
                          <td className="py-3 pr-4 text-xs capitalize text-foreground">
                            {booking.paymentMethod ?? "Card"}
                          </td>
                          <td className="py-3 pr-4">
                            <span className="inline-flex rounded-lg bg-emerald-500/10 px-2 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                              Successful
                            </span>
                          </td>
                          <td className="py-3 text-right font-mono text-xs font-bold text-foreground">
                            ${booking.totalAmount.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}

            <h3 className="mt-6 font-heading text-base font-bold text-foreground">
              Completed Bookings Awaiting Payment
            </h3>
            {bookings.filter((b) => b.status === "Completed" && b.paymentStatus === "Unpaid").length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">
                No completed bookings are waiting for payment.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {bookings
                  .filter((b) => b.status === "Completed" && b.paymentStatus === "Unpaid")
                  .map((booking) => (
                    <li
                      key={booking.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted/40 px-4 py-3 text-sm"
                    >
                      <span>
                        <Link href={`/bookings/${booking.id}`} className="font-mono text-xs font-bold text-primary hover:underline">
                          {booking.id}
                        </Link>{" "}
                        · {booking.customerName} · {booking.catererName} · {booking.eventDate}
                      </span>
                      <span className="font-mono font-bold text-foreground">
                        ${booking.totalAmount.toLocaleString()} pending
                      </span>
                    </li>
                  ))}
              </ul>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={partnerDialog !== null}
        title={
          partnerDialog?.nextStatus === "Approved"
            ? "Approve Catering Partner?"
            : "Suspend Catering Partner?"
        }
        description={
          partnerDialog
            ? `Update ${partnerDialog.partner.businessName} status to ${partnerDialog.nextStatus}?`
            : ""
        }
        variant={
          partnerDialog?.nextStatus === "Approved" ? "default" : "destructive"
        }
        onCancel={() => setPartnerDialog(null)}
        onConfirm={() => {
          if (partnerDialog) {
            togglePartnerStatus(
              partnerDialog.partner.id,
              partnerDialog.nextStatus
            )
          }
          setPartnerDialog(null)
        }}
      />

      <ConfirmDialog
        open={userDialog !== null}
        title="Change User Account Status?"
        description={
          userDialog
            ? `Are you sure you want to ${
                userDialog.status === "Active" ? "suspend" : "reactivate"
              } ${userDialog.name}?`
            : ""
        }
        onCancel={() => setUserDialog(null)}
        onConfirm={() => {
          if (userDialog) {
            toggleUserStatus(userDialog.id)
          }
          setUserDialog(null)
        }}
      />

      <ConfirmDialog
        open={categoryDialog !== null}
        title="Delete Service Category?"
        description={
          categoryDialog
            ? `Remove "${categoryDialog.name}" from platform service categories?`
            : ""
        }
        onCancel={() => setCategoryDialog(null)}
        onConfirm={() => {
          if (categoryDialog) {
            deleteCategory(categoryDialog.id)
          }
          setCategoryDialog(null)
        }}
      />

      <ConfirmDialog
        open={pkgDeleteTarget !== null}
        title="Remove Catering Package?"
        description={
          pkgDeleteTarget
            ? `Remove "${pkgDeleteTarget.title}" by ${pkgDeleteTarget.catererName} from the platform? Existing booking records are preserved.`
            : ""
        }
        variant="destructive"
        confirmLabel="Remove Package"
        onCancel={() => setPkgDeleteTarget(null)}
        onConfirm={() => {
          if (pkgDeleteTarget) {
            deletePackage(pkgDeleteTarget.id)
          }
          setPkgDeleteTarget(null)
        }}
      />

      <ConfirmDialog
        open={bookingCancelTarget !== null}
        title="Cancel Booking (Admin)?"
        description={
          bookingCancelTarget
            ? `Cancel booking ${bookingCancelTarget.id} for ${bookingCancelTarget.customerName}? This handles a reported or fraudulent booking activity.`
            : ""
        }
        variant="destructive"
        confirmLabel="Cancel Booking"
        onCancel={() => setBookingCancelTarget(null)}
        onConfirm={() => {
          if (bookingCancelTarget) {
            updateBookingStatus(bookingCancelTarget.id, "Cancelled")
          }
          setBookingCancelTarget(null)
        }}
      />
    </DashboardShell>
  )
}

export default function AdminDashboardPage({
  initialTab = "overview",
}: {
  initialTab?: string
}) {
  return (
    <RoleGuard allowedRoles={["admin"]}>
      <AdminDashboardContent initialTab={initialTab} />
    </RoleGuard>
  )
}
