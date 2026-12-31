"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  CalendarCheck2,
  CalendarDays,
  CheckCircle2,
  ChefHat,
  ClipboardList,
  DollarSign,
  ImagePlus,
  Loader2,
  LayoutDashboard,
  Package,
  Pencil,
  Plus,
  Search,
  Trash2,
  User as UserIcon,
  Wallet,
  X,
} from "lucide-react"

import { useAuth } from "@/components/auth-provider"
import { useCaterProData } from "@/components/caterpro-data-provider"
import { BarChartCard, BreakdownChartCard } from "@/components/charts"
import { ConfirmDialog } from "@/components/confirm-dialog"
import { EventCalendar } from "@/components/event-calendar"
import {
  type DashboardNavItem,
  DashboardShell,
} from "@/components/dashboard-shell"
import { RoleGuard } from "@/components/role-guard"
import { Button, buttonVariants } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import { API_BASE_URL, apiFetch, getAuthJwt } from "@/lib/api-client"
import type { ManagerAnalyticsResponse } from "@/lib/analytics"
import {
  type BookingRecord,
  type CateringPackage,
  CURRENCY_SYMBOL,
  formatBDT,
  type PackageCategory,
} from "@/lib/caterpro-data"

const FOOD_CATEGORIES = ["Appetizer", "Main Course", "Dessert", "Beverage", "Other"] as const

interface MenuRow {
  name: string
  description: string
  category: string
  image: string
}

function blankMenuRow(): MenuRow {
  return { name: "", description: "", category: "Main Course", image: "" }
}

function toMenuRows(pkg: CateringPackage): MenuRow[] {
  const rows = pkg.menuSections.flatMap((section) =>
    section.items.map((item) =>
      typeof item === "string"
        ? { name: item, description: "", category: section.title, image: "" }
        : {
            name: item.name,
            description: item.description ?? "",
            category: item.category ?? section.title,
            image: item.image ?? "",
          }
    )
  )
  return rows.length > 0 ? rows : [blankMenuRow()]
}

function MenuRowsEditor({
  rows,
  onChange,
}: {
  rows: MenuRow[]
  onChange: (rows: MenuRow[]) => void
}) {
  const inputClass =
    "h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
  const updateRow = (index: number, patch: Partial<MenuRow>) =>
    onChange(rows.map((row, i) => (i === index ? { ...row, ...patch } : row)))

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-foreground">
          Menu Items ({rows.filter((r) => r.name.trim()).length})
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onChange([...rows, blankMenuRow()])}
        >
          <Plus className="size-3.5" />
          Add Menu Item
        </Button>
      </div>

      {rows.map((row, index) => (
        <div
          key={index}
          className="grid grid-cols-1 gap-2 rounded-xl border border-border bg-muted/30 p-3 sm:grid-cols-12"
        >
          <input
            type="text"
            value={row.name}
            onChange={(e) => updateRow(index, { name: e.target.value })}
            placeholder="Item name (e.g. Old Dhaka Mutton Kacchi Biryani)"
            aria-label={`Menu item ${index + 1} name`}
            className={`${inputClass} sm:col-span-4`}
          />
          <select
            value={row.category}
            onChange={(e) => updateRow(index, { category: e.target.value })}
            aria-label={`Menu item ${index + 1} food category`}
            className={`${inputClass} sm:col-span-2`}
          >
            {[...FOOD_CATEGORIES, ...new Set(rows.map((r) => r.category))].filter(
              (value, i, arr) => arr.indexOf(value) === i
            ).map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={row.description}
            onChange={(e) => updateRow(index, { description: e.target.value })}
            placeholder="Short description"
            aria-label={`Menu item ${index + 1} description`}
            className={`${inputClass} sm:col-span-3`}
          />
          <input
            type="url"
            value={row.image}
            onChange={(e) => updateRow(index, { image: e.target.value })}
            placeholder="Image URL (optional)"
            aria-label={`Menu item ${index + 1} image URL`}
            className={`${inputClass} sm:col-span-2`}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled={rows.length <= 1}
            aria-label={`Remove menu item ${index + 1}`}
            onClick={() => onChange(rows.filter((_, i) => i !== index))}
            className="justify-self-end text-destructive sm:col-span-1"
          >
            <X className="size-4" />
          </Button>
        </div>
      ))}
      <p className="text-xs text-muted-foreground">
        Menu items are saved as part of this package and shown to customers on
        the package details page.
      </p>
    </div>
  )
}

function ManagerDashboardContent({ initialTab = "overview" }: { initialTab?: string }) {
  const { user } = useAuth()
  const router = useRouter()
  const {
    bookings,
    transactions,
    packages,
    categories,
    updateBookingStatus,
    createPackage,
    updatePackage,
    setPackageStatus,
    deletePackage,
  } = useCaterProData()

  const activeCategories = React.useMemo(
    () => categories.filter((c) => c.active),
    [categories]
  )

  const [activeTab, setActiveTab] = React.useState(initialTab)
  const [searchQuery, setSearchQuery] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState("All")

  const [rejectTarget, setRejectTarget] = React.useState<BookingRecord | null>(
    null
  )
  const [deletePkgTarget, setDeletePkgTarget] =
    React.useState<CateringPackage | null>(null)

  const [showCreatePackage, setShowCreatePackage] = React.useState(false)
  const [pkgTitle, setPkgTitle] = React.useState("")
  const [pkgCategory, setPkgCategory] = React.useState<PackageCategory>("")
  const [pkgCity, setPkgCity] = React.useState("Dhaka")
  const [pkgPrice, setPkgPrice] = React.useState(650)
  const [pkgFee, setPkgFee] = React.useState(5000)
  const [pkgMin, setPkgMin] = React.useState(30)
  const [pkgMax, setPkgMax] = React.useState(300)
  const [pkgShort, setPkgShort] = React.useState("")
  const [pkgImage, setPkgImage] = React.useState("")
  const [pkgImagePreview, setPkgImagePreview] = React.useState("")
  const [isUploadingPkgImage, setIsUploadingPkgImage] = React.useState(false)
  const [pkgImageError, setPkgImageError] = React.useState("")
  const [pkgStatus, setPkgStatus] = React.useState<"active" | "draft">("active")
  const [pkgError, setPkgError] = React.useState("")
  const [menuRows, setMenuRows] = React.useState<MenuRow[]>([blankMenuRow()])

  const [editingPackage, setEditingPackage] =
    React.useState<CateringPackage | null>(null)
  const [editTitle, setEditTitle] = React.useState("")
  const [editCategory, setEditCategory] = React.useState<PackageCategory>("")
  const [editCity, setEditCity] = React.useState("Dhaka")
  const [editPrice, setEditPrice] = React.useState(650)
  const [editFee, setEditFee] = React.useState(5000)
  const [editMin, setEditMin] = React.useState(30)
  const [editMax, setEditMax] = React.useState(300)
  const [editShort, setEditShort] = React.useState("")
  const [editImage, setEditImage] = React.useState("")
  const [editStatus, setEditStatus] = React.useState<"active" | "draft">("active")
  const [editMenuRows, setEditMenuRows] = React.useState<MenuRow[]>([blankMenuRow()])

  const [profileMessage, setProfileMessage] = React.useState("")
  const [profileError, setProfileError] = React.useState("")
  const [isSavingProfile, setIsSavingProfile] = React.useState(false)
  const [profileName, setProfileName] = React.useState(user?.name ?? "")
  const [profileBusiness, setProfileBusiness] = React.useState(user?.businessName ?? "")
  const [profileDescription, setProfileDescription] = React.useState(
    user?.businessDescription ?? ""
  )
  const [profilePhone, setProfilePhone] = React.useState(user?.phone ?? "")
  const [profileAddress, setProfileAddress] = React.useState(user?.address ?? "")
  const [profileImage, setProfileImage] = React.useState(
    user?.avatarUrl.startsWith("data:") ? "" : (user?.avatarUrl ?? "")
  )

  const managerPackages = React.useMemo(() => {
    if (!user) return []
    return packages.filter(
      (p) =>
        p.catererEmail.toLowerCase() === user.email.toLowerCase() ||
        (user.businessName &&
          p.catererName.toLowerCase() === user.businessName.toLowerCase())
    )
  }, [packages, user])

  const managerBookings = React.useMemo(() => {
    if (!user) return []
    return bookings.filter(
      (b) =>
        b.catererEmail.toLowerCase() === user.email.toLowerCase() ||
        (user.businessName &&
          b.catererName.toLowerCase() === user.businessName.toLowerCase())
    )
  }, [bookings, user])

  const filteredBookings = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return managerBookings.filter((b) => {
      if (statusFilter !== "All" && b.status !== statusFilter) return false
      if (
        q &&
        !`${b.id} ${b.customerName} ${b.packageTitle} ${b.eventLocation}`
          .toLowerCase()
          .includes(q)
      ) {
        return false
      }
      return true
    })
  }, [managerBookings, searchQuery, statusFilter])

  const pendingCount = managerBookings.filter(
    (b) => b.status === "Pending"
  ).length
  const confirmedCount = managerBookings.filter(
    (b) =>
      b.status === "Confirmed" ||
      b.status === "Preparing" ||
      b.status === "In Progress"
  ).length
  const completedCount = managerBookings.filter(
    (b) => b.status === "Completed" || b.status === "Paid"
  ).length
  const awaitingPaymentCount = managerBookings.filter(
    (b) => b.status === "Completed" && b.paymentStatus === "Unpaid"
  ).length
  const paidTransactions = transactions.filter((t) => t.status === "Paid")
  const revenueReceived =
    paidTransactions.length > 0
      ? paidTransactions.reduce((sum, t) => sum + t.amount, 0)
      : managerBookings
          .filter((b) => b.paymentStatus === "Paid")
          .reduce((sum, b) => sum + b.totalAmount, 0)
  const successfulTransactions =
    paidTransactions.length > 0
      ? paidTransactions.length
      : managerBookings.filter((b) => b.paymentStatus === "Paid").length
  const pendingPaymentsAmount = managerBookings
    .filter((b) => b.status === "Completed" && b.paymentStatus === "Unpaid")
    .reduce((sum, b) => sum + b.totalAmount, 0)
  const [analytics, setAnalytics] =
    React.useState<ManagerAnalyticsResponse | null>(null)

  React.useEffect(() => {
    let active = true
    void (async () => {
      const res = await apiFetch<ManagerAnalyticsResponse>("/api/analytics/manager", {
        requireAuth: true,
      })
      if (active && res.data) {
        setAnalytics(res.data)
      }
    })()
    return () => {
      active = false
    }
  }, [managerBookings.length, managerPackages.length])

  const eventBookings = managerBookings.filter((b) =>
    ["Confirmed", "Preparing", "In Progress", "Completed", "Paid"].includes(b.status)
  )
  const revenueChartData = analytics?.monthlyRevenue ?? []
  const statusSlices = React.useMemo(() => {
    const palette = ["bg-amber-500", "bg-sky-500", "bg-indigo-500", "bg-emerald-500", "bg-primary"]
    return (analytics?.statusDistribution ?? []).map((row, idx) => ({
      label: row.status,
      count: row.count,
      colorClass: palette[idx % palette.length],
    }))
  }, [analytics])

  const cleanMenuRows = (rows: MenuRow[]) =>
    rows
      .filter((row) => row.name.trim() !== "")
      .map((row) => ({
        name: row.name.trim(),
        ...(row.description.trim() ? { description: row.description.trim() } : {}),
        category: row.category,
        ...(row.image.trim() ? { image: row.image.trim() } : {}),
      }))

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
        businessName: profileBusiness.trim(),
        businessDescription: profileDescription.trim(),
        phone: profilePhone.trim(),
        address: profileAddress.trim(),
      })
      if (result.error) {
        setProfileError(result.error.message || "Unable to update your profile.")
        return
      }
      setProfileMessage("Your business profile has been updated.")
      router.refresh()
    } catch {
      setProfileError("Unable to update your profile right now.")
    } finally {
      setIsSavingProfile(false)
    }
  }

  const startEditPackage = (pkg: CateringPackage) => {
    setEditingPackage(pkg)
    setEditTitle(pkg.title)
    setEditCategory(pkg.category)
    setEditCity(pkg.catererCity || "Dhaka")
    setEditPrice(pkg.pricePerGuest)
    setEditFee(pkg.serviceFee)
    setEditMin(pkg.minGuests)
    setEditMax(pkg.maxGuests)
    setEditShort(pkg.shortDescription)
    setEditImage(pkg.image)
    setEditStatus(pkg.status)
    setEditMenuRows(toMenuRows(pkg))
  }

  const handleUpdatePackage = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!editingPackage) return
    const items = cleanMenuRows(editMenuRows)
    if (editTitle.trim().length < 3 || editShort.trim().length < 10 || items.length < 1) {
      setPkgError("Provide a title (3+ chars), description (10+ chars), and at least 1 menu item.")
      return
    }
    setPkgError("")
    const selectedCategory = editCategory || activeCategories[0]?.name || editingPackage.category
    const res = await updatePackage(editingPackage.id, {
      title: editTitle.trim(),
      category: selectedCategory,
      catererName: editingPackage.catererName,
      catererEmail: editingPackage.catererEmail,
      catererCity: editCity.trim() || editingPackage.catererCity || "Dhaka",
      pricePerGuest: editPrice,
      serviceFee: editFee,
      minGuests: editMin,
      maxGuests: editMax,
      shortDescription: editShort.trim(),
      description: editShort.trim(),
      menuItems: items,
      inclusions: editingPackage.inclusions,
      image: editImage.trim() || editingPackage.image,
      status: editStatus,
    })
    if (!res.data) {
      setPkgError(res.error || "Unable to save package changes.")
      return
    }
    setEditingPackage(null)
  }

  const handlePkgImageFile = async (file: File | undefined) => {
    if (!file) return
    setPkgImageError("")
    if (!file.type.startsWith("image/")) {
      setPkgImageError("Please choose an image file (PNG, JPG, WebP).")
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setPkgImageError("Image is larger than 10 MB. Please choose a smaller image.")
      return
    }

    const localPreview = URL.createObjectURL(file)
    setPkgImagePreview(localPreview)
    setIsUploadingPkgImage(true)
    try {
      const form = new FormData()
      form.append("image", file)
      const jwt = await getAuthJwt()
      const res = await fetch(`${API_BASE_URL}/api/uploads/imgbb`, {
        method: "POST",
        credentials: "include",
        headers: jwt ? { Authorization: `Bearer ${jwt}` } : {},
        body: form,
      })
      const body = (await res.json().catch(() => ({}))) as { url?: string; error?: string }
      if (!res.ok || !body.url) {
        throw new Error(body.error || "Image upload failed. Please try again.")
      }
      setPkgImage(body.url)
      setPkgImagePreview(body.url)
      URL.revokeObjectURL(localPreview)
    } catch (error) {
      setPkgImageError(
        error instanceof Error ? error.message : "Image upload failed. Please try again."
      )
    } finally {
      setIsUploadingPkgImage(false)
    }
  }

  const handleCreatePackage = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setPkgError("")
    if (!user) return
    const selectedCategory = pkgCategory || activeCategories[0]?.name || ""
    const items = cleanMenuRows(menuRows)
    if (pkgTitle.trim().length < 3) {
      setPkgError("Package title must be at least 3 characters.")
      return
    }
    if (!selectedCategory) {
      setPkgError("An administrator must create at least one active service category first.")
      return
    }
    if (!Number.isFinite(pkgPrice) || pkgPrice <= 0 || !Number.isFinite(pkgFee) || pkgFee < 0) {
      setPkgError("Enter a positive per-guest price and a non-negative service fee.")
      return
    }
    if (!Number.isInteger(pkgMin) || !Number.isInteger(pkgMax) || pkgMin < 1 || pkgMax < pkgMin) {
      setPkgError("Maximum guests must be a whole number greater than or equal to minimum guests.")
      return
    }
    if (pkgShort.trim().length < 10) {
      setPkgError("Please provide a short package description (at least 10 characters).")
      return
    }
    if (items.length < 1) {
      setPkgError("Add at least 1 menu item to publish this package.")
      return
    }

    const res = await createPackage({
      title: pkgTitle.trim(),
      category: selectedCategory,
      catererName: user.businessName || user.name,
      catererEmail: user.email,
      catererCity: pkgCity.trim() || user.address || "Dhaka",
      pricePerGuest: pkgPrice,
      serviceFee: pkgFee,
      minGuests: pkgMin,
      maxGuests: pkgMax,
      shortDescription: pkgShort.trim(),
      description: pkgShort.trim(),
      menuItems: items,
      inclusions: [
        "Uniformed hospitality team",
        "Buffet & dining setup",
        "Full post-event cleanup",
      ],
      ...(pkgImage.trim() ? { image: pkgImage.trim() } : {}),
      status: pkgStatus,
    })

    if (!res.data) {
      setPkgError(res.error || "Could not publish package. Please verify all fields.")
      return
    }

    setPkgTitle("")
    setPkgShort("")
    setPkgImage("")
    setPkgImagePreview("")
    setPkgImageError("")
    setMenuRows([blankMenuRow()])
    setShowCreatePackage(false)
  }

  const navItems: DashboardNavItem[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard, href: "/dashboard/manager" },
    {
      id: "requests",
      label: "Booking Requests",
      icon: ClipboardList,
      badge: pendingCount,
      href: "/dashboard/manager/bookings",
    },
    {
      id: "packages",
      label: "Packages & Menus",
      icon: Package,
      badge: managerPackages.length,
      href: "/dashboard/manager/packages",
    },
    {
      id: "events",
      label: "Confirmed Events",
      icon: CalendarCheck2,
      badge: eventBookings.length,
      href: "/dashboard/manager/events",
    },
    {
      id: "calendar",
      label: "Event Calendar",
      icon: CalendarDays,
      badge: eventBookings.length,
      href: "/dashboard/manager/calendar",
    },
    {
      id: "payments",
      label: "Payments & Revenue",
      icon: Wallet,
      href: "/dashboard/manager/payments",
    },
    {
      id: "profile",
      label: "Business Profile",
      icon: UserIcon,
      href: "/dashboard/manager/profile",
    },
  ]

  return (
    <DashboardShell
      title="Catering Manager Dashboard"
      subtitle="Manage catering packages, review customer inquiries, confirm events, and mark completions."
      roleBadge="Catering Business Portal"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      headerActions={
        <Button
          type="button"
          onClick={() => {
            setActiveTab("packages")
            setShowCreatePackage(true)
          }}
        >
          <Plus className="size-4" />
          New Package
        </Button>
      }
    >
      {(activeTab === "overview" || activeTab === "requests") && (
        <div className="space-y-6">
          {activeTab === "overview" && (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {[
                  { label: "Total Catering Packages", value: `${managerPackages.length}`, detail: `${managerPackages.filter((p) => p.status === "active").length} active on marketplace`, icon: ChefHat },
                  { label: "Total Booking Requests", value: `${managerBookings.length}`, detail: `${pendingCount} awaiting your response`, icon: ClipboardList },
                  { label: "Confirmed Bookings", value: `${confirmedCount}`, detail: "Confirmed, preparing & in-progress events", icon: CalendarCheck2 },
                  { label: "Completed Events", value: `${completedCount}`, detail: "Successfully delivered catering services", icon: CheckCircle2 },
                  { label: "Total Revenue Received", value: formatBDT(revenueReceived), detail: `${successfulTransactions} successful transaction${successfulTransactions === 1 ? "" : "s"}`, icon: DollarSign },
                  { label: "Completed Awaiting Payment", value: `${awaitingPaymentCount}`, detail: `${formatBDT(pendingPaymentsAmount)} pending from customers`, icon: Wallet },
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
                    title="Monthly Catering Revenue"
                    subtitle="Completed & paid booking value across the past 6 months"
                    valuePrefix={CURRENCY_SYMBOL}
                    data={revenueChartData}
                  />
                </div>
                <div className="lg:col-span-5">
                  <BreakdownChartCard
                    title="Booking Status Distribution"
                    subtitle="Aggregated live counts for your kitchen"
                    slices={statusSlices}
                  />
                </div>
              </div>

              {(analytics?.popularPackages ?? []).length > 0 && (
                <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
                  <h3 className="font-heading text-base font-bold text-foreground">
                    Your Most Popular Packages
                  </h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Ranked by total bookings via MongoDB aggregation
                  </p>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full min-w-[460px] text-left text-xs">
                      <thead>
                        <tr className="border-b border-border font-semibold text-muted-foreground uppercase">
                          <th className="py-2 pr-3">Package</th>
                          <th className="py-2 pr-3 text-right">Bookings</th>
                          <th className="py-2 pr-3 text-right">Guests</th>
                          <th className="py-2 text-right">Total Value</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {(analytics?.popularPackages ?? []).map((pkg) => (
                          <tr key={pkg.packageId}>
                            <td className="py-2.5 pr-3 font-semibold text-foreground">
                              {pkg.packageTitle}
                            </td>
                            <td className="py-2.5 pr-3 text-right font-mono font-bold text-foreground">
                              {pkg.totalBookings}
                            </td>
                            <td className="py-2.5 pr-3 text-right font-mono text-muted-foreground">
                              {pkg.totalGuests}
                            </td>
                            <td className="py-2.5 text-right font-mono font-bold text-primary">
                              {formatBDT(pkg.totalValue)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Payment & Revenue Overview */}
              <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
                <h3 className="font-heading text-base font-bold text-foreground">
                  Payment &amp; Revenue Overview
                </h3>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="rounded-xl bg-muted/40 p-4">
                    <p className="text-xs font-semibold text-muted-foreground uppercase">
                      Total Revenue Received
                    </p>
                    <p className="mt-1 font-mono text-xl font-extrabold text-foreground">
                      {formatBDT(revenueReceived)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-muted/40 p-4">
                    <p className="text-xs font-semibold text-muted-foreground uppercase">
                      Successful Transactions
                    </p>
                    <p className="mt-1 font-mono text-xl font-extrabold text-foreground">
                      {successfulTransactions}
                    </p>
                  </div>
                  <div className="rounded-xl bg-muted/40 p-4">
                    <p className="text-xs font-semibold text-muted-foreground uppercase">
                      Pending Payments
                    </p>
                    <p className="mt-1 font-mono text-xl font-extrabold text-foreground">
                      {formatBDT(pendingPaymentsAmount)}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {awaitingPaymentCount} completed event
                      {awaitingPaymentCount === 1 ? "" : "s"} awaiting customer payment
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Customer Requests & Bookings Table */}
          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
            <div className="flex flex-col justify-between gap-4 border-b border-border pb-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-heading text-lg font-bold text-foreground">
                  Customer Inquiries &amp; Event Schedule
                </h2>
                <p className="text-xs text-muted-foreground">
                  Confirm availability, advance event prep, and mark events
                  Completed to unlock customer payment.
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search client or event..."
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
                </select>
              </div>
            </div>

            {filteredBookings.length === 0 ? (
              <div className="py-12 text-center">
                <p className="font-heading text-base font-bold text-foreground">
                  No bookings match your search
                </p>
              </div>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs font-semibold text-muted-foreground uppercase">
                      <th className="py-3 pr-4">ID</th>
                      <th className="py-3 pr-4">Client &amp; Event</th>
                      <th className="py-3 pr-4">Date &amp; Guests</th>
                      <th className="py-3 pr-4">Quote</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3 text-right">Workflow Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredBookings.map((booking) => (
                      <tr key={booking.id} className="hover:bg-muted/30">
                        <td className="py-3.5 pr-4 font-mono text-xs font-bold text-primary">
                          {booking.id}
                        </td>
                        <td className="py-3.5 pr-4">
                          <p className="font-semibold text-foreground">
                            {booking.customerName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {booking.packageTitle}
                          </p>
                        </td>
                        <td className="py-3.5 pr-4 text-xs text-foreground">
                          <span className="block font-mono font-semibold">
                            {booking.eventDate}
                          </span>
                          <span className="text-muted-foreground">
                            {booking.guestCount} guests
                          </span>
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
                          <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                            {booking.status === "Pending" && (
                              <>
                                <Button
                                  type="button"
                                  size="xs"
                                  onClick={() =>
                                    updateBookingStatus(booking.id, "Confirmed")
                                  }
                                >
                                  Accept
                                </Button>
                                <Button
                                  type="button"
                                  variant="destructive"
                                  size="xs"
                                  onClick={() => setRejectTarget(booking)}
                                >
                                  Reject
                                </Button>
                              </>
                            )}
                            {booking.status === "Confirmed" && (
                              <Button
                                type="button"
                                variant="outline"
                                size="xs"
                                onClick={() =>
                                  updateBookingStatus(booking.id, "Preparing")
                                }
                              >
                                Start Preparation
                              </Button>
                            )}
                            {booking.status === "Preparing" && (
                              <Button
                                type="button"
                                variant="outline"
                                size="xs"
                                onClick={() =>
                                  updateBookingStatus(booking.id, "In Progress")
                                }
                              >
                                Start Service
                              </Button>
                            )}
                            {(booking.status === "Confirmed" ||
                              booking.status === "Preparing" ||
                              booking.status === "In Progress") && (
                              <Button
                                type="button"
                                variant="navy"
                                size="xs"
                                onClick={() =>
                                  updateBookingStatus(booking.id, "Completed")
                                }
                              >
                                <CheckCircle2 className="size-3" />
                                Complete
                              </Button>
                            )}
                            <Link
                              href={`/bookings/${booking.id}`}
                              className={buttonVariants({
                                variant: "outline",
                                size: "xs",
                              })}
                            >
                              Details
                            </Link>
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

      {activeTab === "packages" && (
        <div className="space-y-6">
          {showCreatePackage && (
            <form
              onSubmit={handleCreatePackage}
              className="rounded-2xl border border-primary/30 bg-card p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-lg font-bold text-foreground">
                  Publish New Catering Package
                </h2>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowCreatePackage(false)}
                >
                  Close
                </Button>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="space-y-1.5">
                  <label htmlFor="pkg-title" className="text-xs font-bold tracking-wide text-foreground uppercase">
                    Package Title *
                  </label>
                  <input
                    id="pkg-title"
                    type="text"
                    required
                    value={pkgTitle}
                    onChange={(e) => setPkgTitle(e.target.value)}
                    placeholder="e.g. Wedding Catering in Dhaka (Premium)"
                    className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="pkg-category" className="text-xs font-bold tracking-wide text-foreground uppercase">
                    Catering Category *
                  </label>
                  <select
                    id="pkg-category"
                    value={pkgCategory || activeCategories[0]?.name || ""}
                    onChange={(e) =>
                      setPkgCategory(e.target.value as PackageCategory)
                    }
                    required
                    className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm"
                  >
                  {activeCategories.length === 0 ? (
                    <option value="">No active categories yet</option>
                    ) : (
                      activeCategories.map((cat) => (
                        <option key={cat.id} value={cat.name}>
                          {cat.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="pkg-city" className="text-xs font-bold tracking-wide text-foreground uppercase">
                    City / District *
                  </label>
                  <input
                    id="pkg-city"
                    type="text"
                    required
                    value={pkgCity}
                    onChange={(e) => setPkgCity(e.target.value)}
                    placeholder="e.g. Dhaka"
                    className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="pkg-price" className="text-xs font-bold tracking-wide text-foreground uppercase">
                    Price Per Person (BDT) *
                  </label>
                  <input
                    id="pkg-price"
                    type="number"
                    required
                    min={10}
                    value={pkgPrice}
                    onChange={(e) => setPkgPrice(Number(e.target.value))}
                    placeholder="e.g. 650"
                    className="h-10 w-full rounded-xl border border-input bg-background px-3.5 font-mono text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="pkg-fee" className="text-xs font-bold tracking-wide text-foreground uppercase">
                    Service Fee (BDT) *
                  </label>
                  <input
                    id="pkg-fee"
                    type="number"
                    required
                    min={0}
                    value={pkgFee}
                    onChange={(e) => setPkgFee(Number(e.target.value))}
                    placeholder="e.g. 5000"
                    className="h-10 w-full rounded-xl border border-input bg-background px-3.5 font-mono text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="pkg-min" className="text-xs font-bold tracking-wide text-foreground uppercase">
                    Minimum Guests *
                  </label>
                  <input
                    id="pkg-min"
                    type="number"
                    required
                    min={5}
                    value={pkgMin}
                    onChange={(e) => setPkgMin(Number(e.target.value))}
                    placeholder="e.g. 30"
                    className="h-10 w-full rounded-xl border border-input bg-background px-3.5 font-mono text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="pkg-max" className="text-xs font-bold tracking-wide text-foreground uppercase">
                    Maximum Guests *
                  </label>
                  <input
                    id="pkg-max"
                    type="number"
                    required
                    min={10}
                    value={pkgMax}
                    onChange={(e) => setPkgMax(Number(e.target.value))}
                    placeholder="e.g. 300"
                    className="h-10 w-full rounded-xl border border-input bg-background px-3.5 font-mono text-sm"
                  />
                </div>
              </div>
              <div className="mt-4 space-y-1.5">
                <label htmlFor="pkg-short" className="text-xs font-bold tracking-wide text-foreground uppercase">
                  Short Description
                </label>
                <input
                  id="pkg-short"
                  type="text"
                  value={pkgShort}
                  onChange={(e) => setPkgShort(e.target.value)}
                  placeholder="Short description of package highlights"
                  className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm"
                />
              </div>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <span className="block text-xs font-bold tracking-wide text-foreground uppercase">
                    Package Image
                  </span>
                  <label
                    htmlFor="pkg-image-upload"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault()
                      void handlePkgImageFile(e.dataTransfer.files?.[0])
                    }}
                    className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-border bg-muted/30 p-3 transition-colors hover:border-primary/50 hover:bg-accent/40"
                  >
                    {pkgImagePreview ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={pkgImagePreview}
                        alt="Package preview"
                        className="h-14 w-20 shrink-0 rounded-lg border border-border object-cover"
                      />
                    ) : (
                      <span className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                        {isUploadingPkgImage ? (
                          <Loader2 className="size-6 animate-spin" />
                        ) : (
                          <ImagePlus className="size-6" />
                        )}
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold text-foreground">
                        {isUploadingPkgImage
                          ? "Uploading image…"
                          : pkgImagePreview
                            ? "Image ready — click to change"
                            : "Upload package image"}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        Drag &amp; drop or click — PNG/JPG/WebP up to 10 MB, or paste a URL below.
                      </span>
                    </span>
                    {pkgImagePreview && !isUploadingPkgImage && (
                      <button
                        type="button"
                        aria-label="Remove uploaded image"
                        onClick={(e) => {
                          e.preventDefault()
                          setPkgImagePreview("")
                          setPkgImage("")
                          setPkgImageError("")
                        }}
                        className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                      >
                        <X className="size-4" />
                      </button>
                    )}
                  </label>
                  <input
                    id="pkg-image-upload"
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    className="hidden"
                    onChange={(e) => {
                      void handlePkgImageFile(e.target.files?.[0])
                      e.target.value = ""
                    }}
                  />
                  {pkgImageError && (
                    <p role="alert" className="text-xs font-medium text-destructive">
                      {pkgImageError}
                    </p>
                  )}
                  <input
                    type="url"
                    value={pkgImage}
                    onChange={(e) => {
                      setPkgImage(e.target.value)
                      setPkgImagePreview(e.target.value)
                    }}
                    placeholder="…or paste image URL (optional — auto by category)"
                    aria-label="Package image URL"
                    className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="pkg-status" className="text-xs font-bold tracking-wide text-foreground uppercase">
                    Visibility
                  </label>
                  <select
                    id="pkg-status"
                    value={pkgStatus}
                    onChange={(e) => setPkgStatus(e.target.value as "active" | "draft")}
                    className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm"
                  >
                    <option value="active">Active (visible to customers)</option>
                    <option value="draft">Draft (hidden)</option>
                  </select>
                </div>
              </div>
              <div className="mt-4">
                <MenuRowsEditor rows={menuRows} onChange={setMenuRows} />
              </div>
              {pkgError && (
                <p role="alert" className="mt-3 text-sm font-medium text-destructive">
                  {pkgError}
                </p>
              )}
              <div className="mt-4">
                <Button
                  type="submit"
                  disabled={activeCategories.length === 0 || isUploadingPkgImage}
                >
                  {isUploadingPkgImage ? "Uploading image…" : "Publish Package"}
                </Button>
              </div>
            </form>
          )}

          {editingPackage && (
            <form
              onSubmit={handleUpdatePackage}
              className="rounded-2xl border border-primary/30 bg-card p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-lg font-bold text-foreground">
                  Edit Package — {editingPackage.title}
                </h2>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditingPackage(null)}
                >
                  Cancel
                </Button>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  placeholder="Package title"
                  aria-label="Package title"
                  className="h-10 rounded-xl border border-input bg-background px-3.5 text-sm"
                />
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value as PackageCategory)}
                  aria-label="Package category"
                  className="h-10 rounded-xl border border-input bg-background px-3.5 text-sm"
                >
                  {activeCategories.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                  {!activeCategories.some((c) => c.name === editCategory) && editCategory && (
                    <option value={editCategory}>{editCategory}</option>
                  )}
                </select>
                <input
                  type="text"
                  required
                  value={editCity}
                  onChange={(e) => setEditCity(e.target.value)}
                  placeholder="City / District"
                  aria-label="City or district"
                  className="h-10 rounded-xl border border-input bg-background px-3.5 text-sm"
                />
                <input
                  type="number"
                  required
                  min={1}
                  value={editPrice}
                  onChange={(e) => setEditPrice(Number(e.target.value))}
                  placeholder="Price per guest (৳ BDT)"
                  aria-label="Price per guest"
                  className="h-10 rounded-xl border border-input bg-background px-3.5 font-mono text-sm"
                />
                <input
                  type="number"
                  required
                  min={0}
                  value={editFee}
                  onChange={(e) => setEditFee(Number(e.target.value))}
                  placeholder="Service fee (৳ BDT)"
                  aria-label="Service fee"
                  className="h-10 rounded-xl border border-input bg-background px-3.5 font-mono text-sm"
                />
                <input
                  type="number"
                  required
                  min={1}
                  value={editMin}
                  onChange={(e) => setEditMin(Number(e.target.value))}
                  placeholder="Min guests"
                  aria-label="Minimum guests"
                  className="h-10 rounded-xl border border-input bg-background px-3.5 font-mono text-sm"
                />
                <input
                  type="number"
                  required
                  min={1}
                  value={editMax}
                  onChange={(e) => setEditMax(Number(e.target.value))}
                  placeholder="Max guests"
                  aria-label="Maximum guests"
                  className="h-10 rounded-xl border border-input bg-background px-3.5 font-mono text-sm"
                />
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <input
                  type="text"
                  value={editShort}
                  onChange={(e) => setEditShort(e.target.value)}
                  placeholder="Short description"
                  aria-label="Short description"
                  className="h-10 rounded-xl border border-input bg-background px-3.5 text-sm sm:col-span-1"
                />
                <input
                  type="url"
                  value={editImage}
                  onChange={(e) => setEditImage(e.target.value)}
                  placeholder="Package image URL"
                  aria-label="Package image URL"
                  className="h-10 rounded-xl border border-input bg-background px-3.5 text-sm sm:col-span-1"
                />
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as "active" | "draft")}
                  aria-label="Package visibility"
                  className="h-10 rounded-xl border border-input bg-background px-3.5 text-sm"
                >
                  <option value="active">Active (visible to customers)</option>
                  <option value="draft">Draft (hidden)</option>
                </select>
              </div>

              <div className="mt-4">
                <MenuRowsEditor rows={editMenuRows} onChange={setEditMenuRows} />
              </div>

              <div className="mt-4">
                <Button type="submit">Save Package Changes</Button>
              </div>
            </form>
          )}

          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h2 className="font-heading text-lg font-bold text-foreground">
              Your Catering Packages ({managerPackages.length})
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Packages with existing bookings cannot be deleted (booking records
              stay intact) — deactivate them instead.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {managerPackages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="flex flex-col justify-between rounded-2xl border border-border bg-background p-5"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md bg-accent px-2 py-0.5 text-xs font-semibold text-accent-foreground">
                        {pkg.category}
                      </span>
                      <span
                        className={
                          pkg.status === "active"
                            ? "rounded-md bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
                            : "rounded-md bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground"
                        }
                      >
                        {pkg.status === "active" ? "Active" : "Draft"}
                      </span>
                    </div>
                    <h3 className="mt-2.5 font-heading text-base font-bold text-foreground">
                      {pkg.title}
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {pkg.shortDescription}
                    </p>
                    <p className="mt-1.5 text-xs text-muted-foreground">
                      Min {pkg.minGuests} guests · {pkg.reviewCount} reviews
                    </p>
                    <details className="mt-2">
                      <summary className="cursor-pointer text-xs font-semibold text-primary">
                        View included menu (
                        {pkg.menuSections.reduce((n, s) => n + s.items.length, 0)} items)
                      </summary>
                      <ul className="mt-2 space-y-1 pl-1 text-xs text-foreground">
                        {pkg.menuSections.map((section) =>
                          section.items.map((item) => {
                            const detail =
                              typeof item === "string" ? { name: item } : item
                            return (
                              <li key={detail.name}>
                                · {detail.name}
                                <span className="text-muted-foreground">
                                  {" "}
                                  ({detail.category ?? section.title})
                                </span>
                              </li>
                            )
                          })
                        )}
                      </ul>
                    </details>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                    <span className="font-mono text-sm font-bold text-foreground">
                      {formatBDT(pkg.pricePerGuest)}
                      <span className="text-xs font-normal text-muted-foreground">/guest</span>
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Link
                        href={`/packages/${pkg.id}`}
                        className={buttonVariants({
                          variant: "outline",
                          size: "xs",
                        })}
                      >
                        View
                      </Link>
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => startEditPackage(pkg)}
                      >
                        <Pencil className="size-3.5" />
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() =>
                          setPackageStatus(
                            pkg.id,
                            pkg.status === "active" ? "draft" : "active"
                          )
                        }
                      >
                        {pkg.status === "active" ? "Deactivate" : "Activate"}
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        size="xs"
                        onClick={() => setDeletePkgTarget(pkg)}
                      >
                        <Trash2 className="size-3.5" />
                        Delete
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === "events" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
            <h2 className="font-heading text-lg font-bold text-foreground">
              Confirmed Events &amp; Event Progress
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Workflow: Confirmed → Preparation → In Progress → Completed.
              Marking an event Completed enables the customer to pay in full.
              You cannot mark a booking Paid manually — payment status updates
              only after verified customer payment.
            </p>

            {eventBookings.length === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">
                No confirmed events yet. Accept a booking request to start an
                event.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[820px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs font-semibold text-muted-foreground uppercase">
                      <th className="py-3 pr-4">Event</th>
                      <th className="py-3 pr-4">Customer</th>
                      <th className="py-3 pr-4">Date &amp; Guests</th>
                      <th className="py-3 pr-4">Location</th>
                      <th className="py-3 pr-4">Total</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3 text-right">Update Progress</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {eventBookings.map((booking) => (
                      <tr key={booking.id} className="hover:bg-muted/30">
                        <td className="py-3 pr-4">
                          <p className="font-semibold text-foreground">{booking.packageTitle}</p>
                          <Link
                            href={`/bookings/${booking.id}`}
                            className="font-mono text-xs font-bold text-primary hover:underline"
                          >
                            {booking.id}
                          </Link>
                        </td>
                        <td className="py-3 pr-4 text-xs font-medium text-foreground">
                          {booking.customerName}
                        </td>
                        <td className="py-3 pr-4 text-xs text-foreground">
                          {booking.eventDate}
                          <span className="block text-muted-foreground">
                            {booking.guestCount} guests · {booking.eventType}
                          </span>
                        </td>
                        <td className="py-3 pr-4 text-xs text-foreground">{booking.eventLocation}</td>
                        <td className="py-3 pr-4 font-mono text-xs font-bold text-foreground">
                          {formatBDT(booking.totalAmount)}
                        </td>
                        <td className="py-3 pr-4">
                          <span className="inline-flex rounded-lg bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground">
                            {booking.status}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                            {booking.status === "Confirmed" && (
                              <Button type="button" size="xs" variant="outline" onClick={() => updateBookingStatus(booking.id, "Preparing")}>
                                Start Preparation
                              </Button>
                            )}
                            {booking.status === "Preparing" && (
                              <Button type="button" size="xs" variant="outline" onClick={() => updateBookingStatus(booking.id, "In Progress")}>
                                Service In Progress
                              </Button>
                            )}
                            {(booking.status === "Confirmed" ||
                              booking.status === "Preparing" ||
                              booking.status === "In Progress") && (
                              <Button type="button" size="xs" variant="navy" onClick={() => updateBookingStatus(booking.id, "Completed")}>
                                <CheckCircle2 className="size-3" />
                                Mark Completed
                              </Button>
                            )}
                            {(booking.status === "Completed" || booking.status === "Paid") && (
                              <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                                {booking.paymentStatus === "Paid"
                                  ? "Paid ✓"
                                  : "Awaiting customer payment"}
                              </span>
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

      {activeTab === "calendar" && (
        <EventCalendar bookings={eventBookings} />
      )}

      {activeTab === "payments" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <p className="text-xs font-semibold text-muted-foreground uppercase">
                Total Revenue Received
              </p>
              <p className="mt-2 font-mono text-2xl font-extrabold text-foreground">
                {formatBDT(revenueReceived)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {successfulTransactions} successful transaction
                {successfulTransactions === 1 ? "" : "s"}
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <p className="text-xs font-semibold text-muted-foreground uppercase">
                Pending Payments
              </p>
              <p className="mt-2 font-mono text-2xl font-extrabold text-foreground">
                {formatBDT(pendingPaymentsAmount)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                From completed events awaiting customer payment
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <p className="text-xs font-semibold text-muted-foreground uppercase">
                Awaiting Payment
              </p>
              <p className="mt-2 font-mono text-2xl font-extrabold text-foreground">
                {awaitingPaymentCount}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Completed events not yet paid by customers
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
            <h2 className="font-heading text-lg font-bold text-foreground">
              Payment Records
            </h2>
            {transactions.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                No payment attempts yet. Customer payments appear here after
                an event is Completed and paid via SSLCommerz.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs font-semibold text-muted-foreground uppercase">
                      <th className="py-3 pr-4">Transaction</th>
                      <th className="py-3 pr-4">Customer</th>
                      <th className="py-3 pr-4">Booking</th>
                      <th className="py-3 pr-4">Method</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {transactions.map((txn) => (
                      <tr key={txn.id} className="hover:bg-muted/30">
                        <td className="py-3 pr-4 font-mono text-xs text-foreground">
                          {txn.paymentReference ?? txn.tranId}
                          <span className="block text-muted-foreground">
                            {txn.paidAt
                              ? new Date(txn.paidAt).toLocaleDateString()
                              : new Date(txn.createdAt).toLocaleDateString()}
                          </span>
                        </td>
                        <td className="py-3 pr-4 text-xs font-medium text-foreground">
                          {txn.customerName}
                        </td>
                        <td className="py-3 pr-4">
                          <Link
                            href={`/bookings/${txn.bookingId}`}
                            className="text-xs font-semibold text-primary hover:underline"
                          >
                            {txn.packageTitle ?? "Booking"} ({txn.bookingId})
                          </Link>
                        </td>
                        <td className="py-3 pr-4 text-xs capitalize text-foreground">
                          {txn.paymentMethod ?? "SSLCommerz"}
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
        </div>
      )}

      {activeTab === "profile" && user && (
        <div
          id="profile"
          className="max-w-2xl rounded-2xl border border-border bg-card p-6 shadow-sm"
        >
          <h2 className="font-heading text-lg font-bold text-foreground">
            Business &amp; Manager Profile
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Update your personal details and business information shown to
            customers. Your email ({user.email}) cannot be changed here.
          </p>

          <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="mgr-name" className="text-sm font-medium text-foreground">Manager Name</label>
                <input id="mgr-name" type="text" required minLength={2} maxLength={100} value={profileName} onChange={(e) => setProfileName(e.target.value)} className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none" />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="mgr-business" className="text-sm font-medium text-foreground">Business Name</label>
                <input id="mgr-business" type="text" maxLength={120} value={profileBusiness} onChange={(e) => setProfileBusiness(e.target.value)} placeholder="Your catering business" className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none" />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="mgr-phone" className="text-sm font-medium text-foreground">Contact Number</label>
                <input id="mgr-phone" type="tel" maxLength={30} value={profilePhone} onChange={(e) => setProfilePhone(e.target.value)} placeholder="+880 17XX-XXXXXX" className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none" />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="mgr-image" className="text-sm font-medium text-foreground">Business / Profile Image URL</label>
                <input id="mgr-image" type="url" maxLength={500} value={profileImage} onChange={(e) => setProfileImage(e.target.value)} placeholder="https://…" className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="mgr-description" className="text-sm font-medium text-foreground">Business Description</label>
              <textarea id="mgr-description" rows={3} maxLength={1000} value={profileDescription} onChange={(e) => setProfileDescription(e.target.value)} placeholder="Tell customers about your catering business, specialties, and service areas…" className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none" />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="mgr-address" className="text-sm font-medium text-foreground">Business Address</label>
              <textarea id="mgr-address" rows={2} maxLength={300} value={profileAddress} onChange={(e) => setProfileAddress(e.target.value)} placeholder="House, Road, Area, District (e.g. Banani, Dhaka 1213)" className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none" />
            </div>

            {profileError && (
              <p role="alert" className="text-sm font-medium text-destructive">{profileError}</p>
            )}
            {profileMessage && (
              <p role="status" className="text-sm font-medium text-emerald-700 dark:text-emerald-300">{profileMessage}</p>
            )}

            <Button type="submit" size="lg" disabled={isSavingProfile}>
              {isSavingProfile ? "Saving…" : "Save Profile Changes"}
            </Button>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={rejectTarget !== null}
        title="Reject Booking Request?"
        description={
          rejectTarget
            ? `Decline booking ${rejectTarget.id} from ${rejectTarget.customerName}?`
            : ""
        }
        confirmLabel="Reject Request"
        onCancel={() => setRejectTarget(null)}
        onConfirm={() => {
          if (rejectTarget) {
            updateBookingStatus(rejectTarget.id, "Rejected")
          }
          setRejectTarget(null)
        }}
      />

      <ConfirmDialog
        open={deletePkgTarget !== null}
        title="Delete Catering Package?"
        description={
          deletePkgTarget
            ? `Remove "${deletePkgTarget.title}" from the public marketplace? Packages with existing bookings cannot be deleted (deactivate instead) so historical booking records stay intact.`
            : ""
        }
        confirmLabel="Delete Package"
        onCancel={() => setDeletePkgTarget(null)}
        onConfirm={() => {
          if (deletePkgTarget) {
            deletePackage(deletePkgTarget.id)
          }
          setDeletePkgTarget(null)
        }}
      />
    </DashboardShell>
  )
}

export default function ManagerDashboardPage({
  initialTab = "overview",
}: {
  initialTab?: string
}) {
  return (
    <RoleGuard allowedRoles={["manager"]}>
      <ManagerDashboardContent initialTab={initialTab} />
    </RoleGuard>
  )
}
