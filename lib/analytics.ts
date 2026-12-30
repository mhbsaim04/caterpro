import type { BookingRecord } from "@/lib/caterpro-data"

export interface MonthlyMetric {
  label: string
  value: number
  bookings: number
}

export interface StatusCount {
  status: string
  count: number
}

export interface PopularPackageMetric {
  packageId: string
  packageTitle: string
  catererName?: string
  totalBookings: number
  totalGuests: number
  totalValue: number
}

export interface ManagerBookingMetric {
  catererEmail: string
  catererName: string
  totalBookings: number
  completedBookings: number
  pendingBookings: number
  revenueReceived: number
}

export interface AdminAnalyticsResponse {
  summary: {
    totalCustomers: number
    totalManagers: number
    totalAdmins: number
    totalPackages: number
    activePackages: number
    totalBookings: number
    completedEvents: number
    paidTransactions: number
    totalRevenue: number
    pendingPaymentsAmount: number
    awaitingPaymentCount: number
  }
  monthlyRevenue: MonthlyMetric[]
  statusDistribution: StatusCount[]
  bookingsByManager: ManagerBookingMetric[]
  popularPackages: PopularPackageMetric[]
  categoryDistribution: { category: string; count: number }[]
  awaitingPayment: BookingRecord[]
}

export interface ManagerAnalyticsResponse {
  summary: {
    totalPackages: number
    activePackages: number
    totalBookings: number
    pendingCount: number
    confirmedCount: number
    completedEvents: number
    paidTransactions: number
    totalRevenue: number
    pendingPaymentsAmount: number
    awaitingPaymentCount: number
  }
  monthlyRevenue: MonthlyMetric[]
  statusDistribution: StatusCount[]
  popularPackages: PopularPackageMetric[]
  awaitingPayment: BookingRecord[]
}

export interface CustomerAnalyticsResponse {
  summary: {
    totalBookings: number
    pendingCount: number
    confirmedCount: number
    completedEvents: number
    awaitingPaymentCount: number
    totalPaid: number
  }
  monthlySpend: MonthlyMetric[]
  statusDistribution: StatusCount[]
  awaitingPayment: BookingRecord[]
}
