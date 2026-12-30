"use client"

import * as React from "react"

import { type UserRole, useAuth } from "@/components/auth-provider"
import { useToast } from "@/components/toast-provider"
import { apiFetch, type ApiResult } from "@/lib/api-client"
import {
  type BookingRecord,
  type BookingStatus,
  type CateringPackage,
  formatBDT,
  type MenuItem,
  type PaymentTransaction,
  type PartnerBusiness,
  type PlatformUserRecord,
  type ServiceCategory,
  type Testimonial,
} from "@/lib/caterpro-data"

const CaterProDataContext = React.createContext<
  CaterProDataContextValue | undefined
>(undefined)

async function apiRequest<T>(
  path: string,
  init?: RequestInit & { requireAuth?: boolean }
): Promise<ApiResult<T>> {
  return apiFetch<T>(path, init)
}

interface CreateBookingInput {
  packageId: string
  customerName: string
  customerEmail: string
  eventType: string
  eventDate: string
  eventLocation: string
  guestCount: number
  specialRequirements: string
}

interface CreatePackageInput {
  title: string
  category: string
  catererName: string
  catererEmail: string
  catererCity: string
  pricePerGuest: number
  serviceFee: number
  minGuests: number
  maxGuests: number
  shortDescription: string
  description: string
  menuItems: MenuItem[]
  inclusions: string[]
  image?: string
  images?: string[]
  status?: "active" | "draft"
}

export type { ApiResult }

interface CaterProDataContextValue {
  isLoading: boolean
  loadError: string | null
  packages: CateringPackage[]
  testimonials: Testimonial[]
  bookings: BookingRecord[]
  transactions: PaymentTransaction[]
  categories: ServiceCategory[]
  partners: PartnerBusiness[]
  users: PlatformUserRecord[]
  createBooking: (input: CreateBookingInput) => Promise<ApiResult<BookingRecord>>
  updateBookingStatus: (bookingId: string, status: BookingStatus) => Promise<boolean>
  initiatePayment: (bookingId: string) => Promise<boolean>
  refundTransaction: (transactionId: string) => Promise<boolean>
  submitBookingReview: (
    bookingId: string,
    rating: number,
    comment: string
  ) => Promise<boolean>
  createPackage: (input: CreatePackageInput) => Promise<ApiResult<CateringPackage>>
  updatePackage: (
    packageId: string,
    input: CreatePackageInput
  ) => Promise<ApiResult<CateringPackage>>
  setPackageStatus: (
    packageId: string,
    status: "active" | "draft"
  ) => Promise<boolean>
  deletePackage: (packageId: string) => Promise<boolean>
  togglePartnerStatus: (
    partnerId: string,
    status: PartnerBusiness["status"]
  ) => Promise<boolean>
  toggleUserStatus: (userId: string) => Promise<boolean>
  changeUserRole: (userId: string, role: UserRole) => Promise<boolean>
  addCategory: (
    name: string,
    description: string,
    image?: string
  ) => Promise<ApiResult<ServiceCategory>>
  toggleCategory: (categoryId: string) => Promise<boolean>
  deleteCategory: (categoryId: string) => Promise<boolean>
}



export function CaterProDataProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const { user, isReady } = useAuth()
  const toast = useToast()
  const [isLoading, setIsLoading] = React.useState(true)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [packages, setPackages] = React.useState<CateringPackage[]>([])
  const [testimonials, setTestimonials] = React.useState<Testimonial[]>([])
  const [bookings, setBookings] = React.useState<BookingRecord[]>([])
  const [transactions, setTransactions] = React.useState<PaymentTransaction[]>([])
  const [categories, setCategories] = React.useState<ServiceCategory[]>([])
  const [partners, setPartners] = React.useState<PartnerBusiness[]>([])
  const [users, setUsers] = React.useState<PlatformUserRecord[]>([])

  React.useEffect(() => {
    if (!isReady) return
    let active = true

    void (async () => {
      setIsLoading(true)
      setLoadError(null)
      const [
        packagesRes,
        categoriesRes,
        testimonialsRes,
        bookingsRes,
        partnersRes,
        usersRes,
        transactionsRes,
      ] = await Promise.all([
        apiRequest<{ packages: CateringPackage[] }>("/api/packages?includeDrafts=true&limit=100"),
        apiRequest<{ categories: ServiceCategory[] }>("/api/categories"),
        apiRequest<{ testimonials: Testimonial[] }>("/api/testimonials"),
        user
          ? apiRequest<{ bookings: BookingRecord[] }>("/api/bookings", { requireAuth: true })
          : Promise.resolve({ data: null, error: null }),
        user?.role === "admin"
          ? apiRequest<{ partners: PartnerBusiness[] }>("/api/partners", { requireAuth: true })
          : Promise.resolve({ data: null, error: null }),
        user?.role === "admin"
          ? apiRequest<{ users: PlatformUserRecord[] }>("/api/users", { requireAuth: true })
          : Promise.resolve({ data: null, error: null }),
        user
          ? apiRequest<{ transactions: PaymentTransaction[] }>("/api/payments", {
              requireAuth: true,
            })
          : Promise.resolve({ data: null, error: null }),
      ])

      if (!active) return
      setIsLoading(false)
      if (packagesRes.error && categoriesRes.error) {
        setLoadError(packagesRes.error)
      }
      if (packagesRes.data) setPackages(packagesRes.data.packages)
      if (categoriesRes.data) setCategories(categoriesRes.data.categories)
      if (testimonialsRes.data) setTestimonials(testimonialsRes.data.testimonials)
      setBookings(bookingsRes.data ? bookingsRes.data.bookings : [])
      setTransactions(transactionsRes.data ? transactionsRes.data.transactions : [])
      setPartners(partnersRes.data ? partnersRes.data.partners : [])
      setUsers(usersRes.data ? usersRes.data.users : [])
    })()

    return () => {
      active = false
    }
  }, [isReady, user])

  const createBooking = React.useCallback(
    async (input: CreateBookingInput): Promise<ApiResult<BookingRecord>> => {
      const res = await apiRequest<{ booking: BookingRecord }>("/api/bookings", {
        method: "POST",
        requireAuth: true,
        body: JSON.stringify({
          packageId: input.packageId,
          eventType: input.eventType,
          eventDate: input.eventDate,
          eventLocation: input.eventLocation,
          guestCount: input.guestCount,
          specialRequirements: input.specialRequirements,
        }),
      })
      if (!res.data) {
        toast.error("Booking request failed", res.error || "Please check your details.")
        return { data: null, error: res.error }
      }
      setBookings((prev) => [res.data!.booking, ...prev])
      toast.success(
        "Quotation Request Submitted",
        `Booking ${res.data.booking.id} sent to ${res.data.booking.catererName}.`
      )
      return { data: res.data.booking, error: null }
    },
    [toast]
  )

  const updateBookingStatus = React.useCallback(
    async (bookingId: string, status: BookingStatus): Promise<boolean> => {
      const res = await apiRequest<{ booking: BookingRecord }>(
        `/api/bookings/${encodeURIComponent(bookingId)}/status`,
        { method: "PATCH", requireAuth: true, body: JSON.stringify({ status }) }
      )
      if (!res.data) {
        toast.error("Could not update status", res.error || "Please try again.")
        return false
      }
      setBookings((prev) =>
        prev.map((booking) => (booking.id === bookingId ? res.data!.booking : booking))
      )
      toast.success("Booking Updated", `${bookingId} is now marked as ${status}.`)
      return true
    },
    [toast]
  )

  const initiatePayment = React.useCallback(
    async (bookingId: string): Promise<boolean> => {
      const res = await apiRequest<{
        url: string
        tranId: string
        transactionId: string
        amount: number
      }>("/api/payments/initiate", {
        method: "POST",
        requireAuth: true,
        body: JSON.stringify({ bookingId }),
      })
      if (!res.data?.url) {
        toast.error(
          "Payment initiation failed",
          res.error || "Unable to start the payment. Please try again."
        )
        return false
      }
      toast.success(
        "Redirecting to SSLCommerz",
        `You will pay ${formatBDT(res.data.amount)} securely via SSLCommerz.`
      )
      window.location.href = res.data.url
      return true
    },
    [toast]
  )

  const refundTransaction = React.useCallback(
    async (transactionId: string): Promise<boolean> => {
      const res = await apiRequest<{ transaction: PaymentTransaction }>(
        `/api/payments/${encodeURIComponent(transactionId)}/refund`,
        {
          method: "POST",
          requireAuth: true,
          body: JSON.stringify({ remarks: "Refund issued by platform admin" }),
        }
      )
      if (!res.data) {
        toast.error("Refund failed", res.error || "Unable to process the refund.")
        return false
      }
      setTransactions((prev) =>
        prev.map((txn) => (txn.id === res.data!.transaction.id ? res.data!.transaction : txn))
      )
      toast.success("Refund Issued", "The payment has been refunded via SSLCommerz.")
      return true
    },
    [toast]
  )

  const submitBookingReview = React.useCallback(
    async (bookingId: string, rating: number, comment: string): Promise<boolean> => {
      const res = await apiRequest<{
        booking: BookingRecord
        package: CateringPackage
      }>(`/api/bookings/${encodeURIComponent(bookingId)}/review`, {
        method: "POST",
        requireAuth: true,
        body: JSON.stringify({ rating, comment }),
      })
      if (!res.data) {
        toast.error("Review not submitted", res.error || "Please try again.")
        return false
      }
      setBookings((prev) =>
        prev.map((booking) =>
          booking.id === bookingId ? res.data!.booking : booking
        )
      )
      if (res.data.package) {
        setPackages((prev) =>
          prev.map((pkg) =>
            pkg.id === res.data!.package.id ? res.data!.package : pkg
          )
        )
      }
      const testimonialsRes = await apiRequest<{
        testimonials: Testimonial[]
      }>("/api/testimonials")
      if (testimonialsRes.data) setTestimonials(testimonialsRes.data.testimonials)
      toast.success("Review Submitted", "Thank you for sharing your feedback.")
      return true
    },
    [toast]
  )

  const createPackage = React.useCallback(
    async (input: CreatePackageInput): Promise<ApiResult<CateringPackage>> => {
      const res = await apiRequest<{ package: CateringPackage }>("/api/packages", {
        method: "POST",
        requireAuth: true,
        body: JSON.stringify(input),
      })
      if (!res.data) {
        toast.error("Could not publish package", res.error || "Check all required fields.")
        return { data: null, error: res.error }
      }
      setPackages((prev) => [res.data!.package, ...prev])
      toast.success("Package Published", `${res.data.package.title} is now saved.`)
      return { data: res.data.package, error: null }
    },
    [toast]
  )

  const updatePackage = React.useCallback(
    async (
      packageId: string,
      input: CreatePackageInput
    ): Promise<ApiResult<CateringPackage>> => {
      const res = await apiRequest<{ package: CateringPackage }>(
        `/api/packages/${encodeURIComponent(packageId)}`,
        { method: "PATCH", requireAuth: true, body: JSON.stringify(input) }
      )
      if (!res.data) {
        toast.error("Could not update package", res.error || "Check all required fields.")
        return { data: null, error: res.error }
      }
      setPackages((prev) =>
        prev.map((pkg) => (pkg.id === packageId ? res.data!.package : pkg))
      )
      toast.success("Package Updated", `${res.data.package.title} changes saved.`)
      return { data: res.data.package, error: null }
    },
    [toast]
  )

  const setPackageStatus = React.useCallback(
    async (packageId: string, status: "active" | "draft"): Promise<boolean> => {
      const res = await apiRequest<{ package: CateringPackage }>(
        `/api/packages/${encodeURIComponent(packageId)}`,
        { method: "PATCH", requireAuth: true, body: JSON.stringify({ status }) }
      )
      if (!res.data) {
        toast.error("Status update failed", res.error || "Please try again.")
        return false
      }
      setPackages((prev) =>
        prev.map((pkg) => (pkg.id === packageId ? res.data!.package : pkg))
      )
      toast.success(
        status === "active" ? "Package Activated" : "Package Hidden",
        `${res.data.package.title} is now ${status}.`
      )
      return true
    },
    [toast]
  )

  const deletePackage = React.useCallback(
    async (packageId: string): Promise<boolean> => {
      const res = await apiRequest<{ message: string }>(
        `/api/packages/${encodeURIComponent(packageId)}`,
        { method: "DELETE", requireAuth: true }
      )
      if (!res.data) {
        toast.error("Cannot delete package", res.error || "Please try again.")
        return false
      }
      setPackages((prev) => prev.filter((pkg) => pkg.id !== packageId))
      toast.success("Package Deleted", "The package has been removed.")
      return true
    },
    [toast]
  )

  const togglePartnerStatus = React.useCallback(
    async (
      partnerId: string,
      status: PartnerBusiness["status"]
    ): Promise<boolean> => {
      const res = await apiRequest<{ partner: PartnerBusiness }>(
        `/api/partners/${encodeURIComponent(partnerId)}/status`,
        { method: "PATCH", requireAuth: true, body: JSON.stringify({ status }) }
      )
      if (!res.data) {
        toast.error("Partner update failed", res.error || "Please try again.")
        return false
      }
      setPartners((prev) =>
        prev.map((partner) =>
          partner.id === partnerId ? res.data!.partner : partner
        )
      )
      toast.success("Partner Updated", `Status changed to ${status}.`)
      return true
    },
    [toast]
  )

  const toggleUserStatus = React.useCallback(
    async (userId: string): Promise<boolean> => {
      const current = users.find((user) => user.id === userId)
      if (!current) return false
      const status = current.status === "Active" ? "Suspended" : "Active"
      const res = await apiRequest<{ user: PlatformUserRecord }>(
        `/api/users/${encodeURIComponent(userId)}/status`,
        { method: "PATCH", requireAuth: true, body: JSON.stringify({ status }) }
      )
      if (!res.data) {
        toast.error("User update failed", res.error || "Please try again.")
        return false
      }
      setUsers((prev) =>
        prev.map((user) => (user.id === userId ? res.data!.user : user))
      )
      toast.success("User Status Updated", `${current.name} is now ${status}.`)
      return true
    },
    [users, toast]
  )

  const changeUserRole = React.useCallback(
    async (userId: string, role: UserRole): Promise<boolean> => {
      const res = await apiRequest<{ user: PlatformUserRecord }>(
        `/api/users/${encodeURIComponent(userId)}/role`,
        { method: "PATCH", requireAuth: true, body: JSON.stringify({ role }) }
      )
      if (!res.data) {
        toast.error("Role update failed", res.error || "Please try again.")
        return false
      }
      setUsers((prev) =>
        prev.map((user) => (user.id === userId ? res.data!.user : user))
      )
      toast.success("Role Updated", `Assigned ${role} role successfully.`)
      return true
    },
    [toast]
  )

  const addCategory = React.useCallback(
    async (
      name: string,
      description: string,
      image?: string
    ): Promise<ApiResult<ServiceCategory>> => {
      const res = await apiRequest<{ category: ServiceCategory }>(
        "/api/categories",
        {
          method: "POST",
          requireAuth: true,
          body: JSON.stringify({ name, description, ...(image ? { image } : {}) }),
        }
      )
      if (!res.data) {
        toast.error(
          "Could not add category",
          res.error || "Category name (2+ chars) and description (5+ chars) are required."
        )
        return { data: null, error: res.error }
      }
      setCategories((prev) => [...prev, res.data!.category])
      toast.success("Category Added", `${res.data.category.name} is now active.`)
      return { data: res.data.category, error: null }
    },
    [toast]
  )

  const toggleCategory = React.useCallback(
    async (categoryId: string): Promise<boolean> => {
      const current = categories.find((category) => category.id === categoryId)
      if (!current) return false
      const res = await apiRequest<{ category: ServiceCategory }>(
        `/api/categories/${encodeURIComponent(categoryId)}`,
        { method: "PATCH", requireAuth: true, body: JSON.stringify({ active: !current.active }) }
      )
      if (!res.data) {
        toast.error("Category update failed", res.error || "Please try again.")
        return false
      }
      setCategories((prev) =>
        prev.map((category) =>
          category.id === categoryId ? res.data!.category : category
        )
      )
      toast.success(
        "Category Updated",
        `${current.name} is now ${res.data.category.active ? "Active" : "Paused"}.`
      )
      return true
    },
    [categories, toast]
  )

  const deleteCategory = React.useCallback(
    async (categoryId: string): Promise<boolean> => {
      const res = await apiRequest<{ message: string }>(
        `/api/categories/${encodeURIComponent(categoryId)}`,
        { method: "DELETE", requireAuth: true }
      )
      if (!res.data) {
        toast.error("Could not delete category", res.error || "Please try again.")
        return false
      }
      setCategories((prev) =>
        prev.filter((category) => category.id !== categoryId)
      )
      toast.success("Category Deleted", "The service category was removed.")
      return true
    },
    [toast]
  )

  const value = React.useMemo<CaterProDataContextValue>(
    () => ({
      isLoading,
      loadError,
      packages,
      testimonials,
      bookings,
      categories,
      partners,
      users,
      createBooking,
      updateBookingStatus,
      initiatePayment,
      refundTransaction,
      transactions,
      submitBookingReview,
      createPackage,
      updatePackage,
      setPackageStatus,
      deletePackage,
      togglePartnerStatus,
      toggleUserStatus,
      changeUserRole,
      addCategory,
      toggleCategory,
      deleteCategory,
    }),
    [
      isLoading,
      loadError,
      packages,
      testimonials,
      bookings,
      categories,
      partners,
      users,
      createBooking,
      updateBookingStatus,
      initiatePayment,
      refundTransaction,
      transactions,
      submitBookingReview,
      createPackage,
      updatePackage,
      setPackageStatus,
      deletePackage,
      togglePartnerStatus,
      toggleUserStatus,
      changeUserRole,
      addCategory,
      toggleCategory,
      deleteCategory,
    ]
  )

  return (
    <CaterProDataContext.Provider value={value}>
      {children}
    </CaterProDataContext.Provider>
  )
}

export function useCaterProData() {
  const ctx = React.useContext(CaterProDataContext)
  if (!ctx) {
    throw new Error("useCaterProData must be used inside CaterProDataProvider")
  }
  return ctx
}
