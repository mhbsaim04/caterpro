"use client"

import * as React from "react"

import type { UserRole } from "@/components/auth-provider"
import {
  type BookingRecord,
  type BookingStatus,
  type CateringPackage,
  type MenuItem,
  type PackageCategory,
  type PartnerBusiness,
  type PlatformUserRecord,
  type ServiceCategory,
  type Testimonial,
} from "@/lib/caterpro-data"

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"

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
  category: PackageCategory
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

interface CaterProDataContextValue {
  isLoading: boolean
  packages: CateringPackage[]
  testimonials: Testimonial[]
  bookings: BookingRecord[]
  categories: ServiceCategory[]
  partners: PartnerBusiness[]
  users: PlatformUserRecord[]
  createBooking: (input: CreateBookingInput) => Promise<BookingRecord | null>
  updateBookingStatus: (bookingId: string, status: BookingStatus) => Promise<void>
  payBooking: (bookingId: string) => Promise<void>
  submitBookingReview: (
    bookingId: string,
    rating: number,
    comment: string
  ) => Promise<void>
  createPackage: (input: CreatePackageInput) => Promise<CateringPackage | null>
  updatePackage: (
    packageId: string,
    input: CreatePackageInput
  ) => Promise<CateringPackage | null>
  setPackageStatus: (
    packageId: string,
    status: "active" | "draft"
  ) => Promise<void>
  deletePackage: (packageId: string) => Promise<void>
  togglePartnerStatus: (
    partnerId: string,
    status: PartnerBusiness["status"]
  ) => Promise<void>
  toggleUserStatus: (userId: string) => Promise<void>
  changeUserRole: (userId: string, role: UserRole) => Promise<void>
  addCategory: (
    name: PackageCategory,
    description: string,
    image?: string
  ) => Promise<void>
  toggleCategory: (categoryId: string) => Promise<void>
  deleteCategory: (categoryId: string) => Promise<void>
}

const CaterProDataContext = React.createContext<
  CaterProDataContextValue | undefined
>(undefined)

async function apiRequest<T>(
  path: string,
  init?: RequestInit
): Promise<T | null> {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      credentials: "include",
      headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
      ...init,
    })
    const body = (await response.json().catch(() => ({}))) as T & {
      error?: string
    }
    if (!response.ok) {
      console.error(`API ${path} failed:`, body.error || response.status)
      return null
    }
    return body
  } catch (error) {
    console.error(`API ${path} failed:`, error)
    return null
  }
}

export function CaterProDataProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [isLoading, setIsLoading] = React.useState(true)
  const [packages, setPackages] = React.useState<CateringPackage[]>([])
  const [testimonials, setTestimonials] = React.useState<Testimonial[]>([])
  const [bookings, setBookings] = React.useState<BookingRecord[]>([])
  const [categories, setCategories] = React.useState<ServiceCategory[]>([])
  const [partners, setPartners] = React.useState<PartnerBusiness[]>([])
  const [users, setUsers] = React.useState<PlatformUserRecord[]>([])

  React.useEffect(() => {
    let active = true
    void (async () => {
      const [
        packagesBody,
        categoriesBody,
        bookingsBody,
        partnersBody,
        usersBody,
        testimonialsBody,
      ] = await Promise.all([
        apiRequest<{ packages: CateringPackage[] }>("/api/packages"),
        apiRequest<{ categories: ServiceCategory[] }>("/api/categories"),
        apiRequest<{ bookings: BookingRecord[] }>("/api/bookings"),
        apiRequest<{ partners: PartnerBusiness[] }>("/api/partners"),
        apiRequest<{ users: PlatformUserRecord[] }>("/api/users"),
        apiRequest<{ testimonials: Testimonial[] }>("/api/testimonials"),
      ])
      if (!active) return
      setIsLoading(false)
      if (packagesBody) setPackages(packagesBody.packages)
      if (testimonialsBody) setTestimonials(testimonialsBody.testimonials)
      if (categoriesBody) setCategories(categoriesBody.categories)
      if (bookingsBody) setBookings(bookingsBody.bookings)
      if (partnersBody) setPartners(partnersBody.partners)
      if (usersBody) setUsers(usersBody.users)
    })()
    return () => {
      active = false
    }
  }, [])

  const createBooking = React.useCallback(
    async (input: CreateBookingInput): Promise<BookingRecord | null> => {
      const body = await apiRequest<{ booking: BookingRecord }>("/api/bookings", {
        method: "POST",
        body: JSON.stringify({
          packageId: input.packageId,
          eventType: input.eventType,
          eventDate: input.eventDate,
          eventLocation: input.eventLocation,
          guestCount: input.guestCount,
          specialRequirements: input.specialRequirements,
        }),
      })
      if (!body) return null
      setBookings((prev) => [body.booking, ...prev])
      return body.booking
    },
    []
  )

  const updateBookingStatus = React.useCallback(
    async (bookingId: string, status: BookingStatus) => {
      const body = await apiRequest<{ booking: BookingRecord }>(
        `/api/bookings/${encodeURIComponent(bookingId)}/status`,
        { method: "PATCH", body: JSON.stringify({ status }) }
      )
      if (body) {
        setBookings((prev) =>
          prev.map((booking) => (booking.id === bookingId ? body.booking : booking))
        )
      }
    },
    []
  )

  const payBooking = React.useCallback(async (bookingId: string) => {
    const body = await apiRequest<{ booking: BookingRecord }>(
      `/api/bookings/${encodeURIComponent(bookingId)}/pay`,
      { method: "POST", body: JSON.stringify({ paymentMethod: "card" }) }
    )
    if (body) {
      setBookings((prev) =>
        prev.map((booking) => (booking.id === bookingId ? body.booking : booking))
      )
    }
  }, [])

  const submitBookingReview = React.useCallback(
    async (bookingId: string, rating: number, comment: string) => {
      const body = await apiRequest<{
        booking: BookingRecord
        package: CateringPackage
      }>(`/api/bookings/${encodeURIComponent(bookingId)}/review`, {
        method: "POST",
        body: JSON.stringify({ rating, comment }),
      })
      if (body) {
        setBookings((prev) =>
          prev.map((booking) =>
            booking.id === bookingId ? body.booking : booking
          )
        )
        if (body.package) {
          setPackages((prev) =>
            prev.map((pkg) =>
              pkg.id === body.package.id ? body.package : pkg
            )
          )
        }
        const testimonialsBody = await apiRequest<{
          testimonials: Testimonial[]
        }>("/api/testimonials")
        if (testimonialsBody) setTestimonials(testimonialsBody.testimonials)
      }
    },
    []
  )

  const createPackage = React.useCallback(
    async (input: CreatePackageInput): Promise<CateringPackage | null> => {
      const body = await apiRequest<{ package: CateringPackage }>("/api/packages", {
        method: "POST",
        body: JSON.stringify(input),
      })
      if (!body) return null
      setPackages((prev) => [body.package, ...prev])
      return body.package
    },
    []
  )

  const updatePackage = React.useCallback(
    async (
      packageId: string,
      input: CreatePackageInput
    ): Promise<CateringPackage | null> => {
      const body = await apiRequest<{ package: CateringPackage }>(
        `/api/packages/${encodeURIComponent(packageId)}`,
        { method: "PATCH", body: JSON.stringify(input) }
      )
      if (!body) return null
      setPackages((prev) =>
        prev.map((pkg) => (pkg.id === packageId ? body.package : pkg))
      )
      return body.package
    },
    []
  )

  const setPackageStatus = React.useCallback(
    async (packageId: string, status: "active" | "draft") => {
      const body = await apiRequest<{ package: CateringPackage }>(
        `/api/packages/${encodeURIComponent(packageId)}`,
        { method: "PATCH", body: JSON.stringify({ status }) }
      )
      if (body) {
        setPackages((prev) =>
          prev.map((pkg) => (pkg.id === packageId ? body.package : pkg))
        )
      }
    },
    []
  )

  const deletePackage = React.useCallback(async (packageId: string) => {
    const body = await apiRequest<{ message: string }>(
      `/api/packages/${encodeURIComponent(packageId)}`,
      { method: "DELETE" }
    )
    if (body) {
      setPackages((prev) => prev.filter((pkg) => pkg.id !== packageId))
    }
  }, [])

  const togglePartnerStatus = React.useCallback(
    async (partnerId: string, status: PartnerBusiness["status"]) => {
      const body = await apiRequest<{ partner: PartnerBusiness }>(
        `/api/partners/${encodeURIComponent(partnerId)}/status`,
        { method: "PATCH", body: JSON.stringify({ status }) }
      )
      if (body) {
        setPartners((prev) =>
          prev.map((partner) =>
            partner.id === partnerId ? body.partner : partner
          )
        )
      }
    },
    []
  )

  const toggleUserStatus = React.useCallback(
    async (userId: string) => {
      const current = users.find((user) => user.id === userId)
      if (!current) return
      const status = current.status === "Active" ? "Suspended" : "Active"
      const body = await apiRequest<{ user: PlatformUserRecord }>(
        `/api/users/${encodeURIComponent(userId)}/status`,
        { method: "PATCH", body: JSON.stringify({ status }) }
      )
      if (body) {
        setUsers((prev) =>
          prev.map((user) => (user.id === userId ? body.user : user))
        )
      }
    },
    [users]
  )

  const changeUserRole = React.useCallback(
    async (userId: string, role: UserRole) => {
      const body = await apiRequest<{ user: PlatformUserRecord }>(
        `/api/users/${encodeURIComponent(userId)}/role`,
        { method: "PATCH", body: JSON.stringify({ role }) }
      )
      if (body) {
        setUsers((prev) =>
          prev.map((user) => (user.id === userId ? body.user : user))
        )
      }
    },
    []
  )

  const addCategory = React.useCallback(
    async (name: PackageCategory, description: string, image?: string) => {
      const body = await apiRequest<{ category: ServiceCategory }>(
        "/api/categories",
        {
          method: "POST",
          body: JSON.stringify({ name, description, ...(image ? { image } : {}) }),
        }
      )
      if (body) setCategories((prev) => [...prev, body.category])
    },
    []
  )

  const toggleCategory = React.useCallback(
    async (categoryId: string) => {
      const current = categories.find((category) => category.id === categoryId)
      if (!current) return
      const body = await apiRequest<{ category: ServiceCategory }>(
        `/api/categories/${encodeURIComponent(categoryId)}`,
        { method: "PATCH", body: JSON.stringify({ active: !current.active }) }
      )
      if (body) {
        setCategories((prev) =>
          prev.map((category) =>
            category.id === categoryId ? body.category : category
          )
        )
      }
    },
    [categories]
  )

  const deleteCategory = React.useCallback(async (categoryId: string) => {
    const body = await apiRequest<{ message: string }>(
      `/api/categories/${encodeURIComponent(categoryId)}`,
      { method: "DELETE" }
    )
    if (body) {
      setCategories((prev) =>
        prev.filter((category) => category.id !== categoryId)
      )
    }
  }, [])

  const value = React.useMemo<CaterProDataContextValue>(
    () => ({
      isLoading,
      packages,
      testimonials,
      bookings,
      categories,
      partners,
      users,
      createBooking,
      updateBookingStatus,
      payBooking,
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
      packages,
      testimonials,
      bookings,
      categories,
      partners,
      users,
      createBooking,
      updateBookingStatus,
      payBooking,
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
