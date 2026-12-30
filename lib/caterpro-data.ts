import type { UserRole } from "@/components/auth-provider"

export const CURRENCY_SYMBOL = "৳"

export function formatBDT(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0
  return `${CURRENCY_SYMBOL}${safe.toLocaleString("en-BD")}`
}

export type PackageCategory = string

export interface MenuItemDetail {
  name: string
  description?: string
  category?: string
  image?: string
}

export type MenuItem = string | MenuItemDetail

export interface MenuSection {
  title: string
  items: MenuItem[]
}

export interface PackageReview {
  id: string
  author: string
  eventType: string
  rating: number
  comment: string
  date: string
}

export interface CateringPackage {
  id: string
  title: string
  category: string
  catererName: string
  catererEmail: string
  catererCity: string
  pricePerGuest: number
  serviceFee: number
  minGuests: number
  maxGuests: number
  rating: number
  reviewCount: number
  image: string
  images?: string[]
  shortDescription: string
  description: string
  menuSections: MenuSection[]
  inclusions: string[]
  reviews: PackageReview[]
  status: "active" | "draft"
  featured?: boolean
}

export type BookingStatus =
  | "Pending"
  | "Confirmed"
  | "Preparing"
  | "In Progress"
  | "Completed"
  | "Paid"
  | "Rejected"
  | "Cancelled"

export interface BookingRecord {
  id: string
  packageId: string
  packageTitle: string
  catererName: string
  catererEmail: string
  customerName: string
  customerEmail: string
  eventType: string
  eventDate: string
  eventLocation: string
  guestCount: number
  pricePerGuest: number
  serviceFee: number
  totalAmount: number
  specialRequirements: string
  status: BookingStatus
  paymentStatus: "Unpaid" | "Paid"
  paymentMethod?: string
  paymentReference?: string
  paidAt?: string
  transactionId?: string
  tranId?: string
  createdAt: string
  review?: {
    rating: number
    comment: string
    submittedAt: string
  }
}

export type PaymentTransactionStatus =
  | "Pending"
  | "Paid"
  | "Failed"
  | "Refunded"
  | "Cancelled"

export interface PaymentTransaction {
  id: string
  tranId: string
  bookingId: string
  customerName: string
  customerEmail: string
  catererName: string
  catererEmail: string
  packageTitle?: string
  amount: number
  currency: string
  status: PaymentTransactionStatus
  paymentMethod?: string
  paymentReference?: string
  paidAt?: string
  refundRefId?: string
  failureReason?: string
  createdAt: string
  updatedAt?: string
}

export interface Testimonial {
  id: string
  author: string
  eventType: string
  rating: number
  comment: string
  date: string
  packageId: string
  packageTitle: string
}

export interface ServiceCategory {
  id: string
  name: string
  description: string
  image?: string
  active: boolean
}

export interface PartnerBusiness {
  id: string
  businessName: string
  ownerName: string
  email: string
  city: string
  specialty: string
  status: "Approved" | "Pending" | "Suspended"
  packagesCount: number
  completedEvents: number
}

export interface PlatformUserRecord {
  id: string
  name: string
  email: string
  role: UserRole
  businessName?: string
  status: "Active" | "Suspended"
  joinedAt: string
}

/** Sum amounts into the last `months` calendar months (oldest → newest). */
export function monthlyTotals(
  records: { date?: string; amount: number }[],
  months = 6
): { label: string; value: number }[] {
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
  const now = new Date()
  const buckets: { key: string; label: string; value: number }[] = []
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    buckets.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
      label: monthNames[d.getMonth()],
      value: 0,
    })
  }
  for (const record of records) {
    if (!record.date) continue
    const bucket = buckets.find((b) => record.date!.startsWith(b.key))
    if (bucket) bucket.value += record.amount
  }
  return buckets.map(({ label, value }) => ({ label, value }))
}
