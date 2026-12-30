"use client"

import * as React from "react"
import Link from "next/link"
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Package,
  User,
  Users,
} from "lucide-react"

import { useAuth } from "@/components/auth-provider"
import { useCaterProData } from "@/components/caterpro-data-provider"
import { type BookingRecord, formatBDT } from "@/lib/caterpro-data"
import { cn } from "@/lib/utils"

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

const CALENDAR_STATUSES = ["Confirmed", "Preparing", "In Progress", "Completed", "Paid"]

interface EventCalendarProps {
  /** Bookings to display. Defaults to the signed-in user's visible bookings. */
  bookings?: BookingRecord[]
  className?: string
}

function getMonthRange(year: number, month: number): Date[] {
  const firstDay = new Date(year, month, 1)
  const startOffset = firstDay.getDay()
  const days: Date[] = []

  for (let i = -startOffset; i < 42 - startOffset; i += 1) {
    days.push(new Date(year, month, 1 + i))
  }

  return days
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

function isToday(d: Date): boolean {
  return isSameDay(d, new Date())
}

function toKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

function statusDotClass(status: string): string {
  if (status === "Completed" || status === "Paid") return "bg-emerald-500"
  if (status === "In Progress") return "bg-violet-500"
  return "bg-sky-500"
}

function statusBadgeClass(status: string): string {
  if (status === "Completed" || status === "Paid")
    return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
  if (status === "In Progress")
    return "bg-violet-500/15 text-violet-700 dark:text-violet-300"
  return "bg-sky-500/15 text-sky-700 dark:text-sky-300"
}

export function EventCalendar({ bookings: bookingsProp, className }: EventCalendarProps) {
  const { user } = useAuth()
  const { bookings: allBookings } = useCaterProData()

  const bookings = React.useMemo(() => {
    const source = bookingsProp ?? allBookings
    return source.filter((b) => CALENDAR_STATUSES.includes(b.status))
  }, [bookingsProp, allBookings])

  const visibleByDate = React.useMemo(() => {
    if (bookingsProp || !user) return bookings
    if (user.role === "admin") return bookings
    if (user.role === "manager") {
      return bookings.filter(
        (b) =>
          b.catererEmail.toLowerCase() === user.email.toLowerCase() ||
          (!!user.businessName &&
            b.catererName.toLowerCase() === user.businessName.toLowerCase())
      )
    }
    return bookings.filter(
      (b) => b.customerEmail.toLowerCase() === user.email.toLowerCase()
    )
  }, [bookings, bookingsProp, user])

  const today = React.useMemo(() => new Date(), [])
  const [monthCursor, setMonthCursor] = React.useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  )
  const [selectedDate, setSelectedDate] = React.useState(() => toKey(today))

  const eventsByDate = React.useMemo(() => {
    const map = new Map<string, BookingRecord[]>()
    for (const booking of visibleByDate) {
      const list = map.get(booking.eventDate) ?? []
      list.push(booking)
      map.set(booking.eventDate, list)
    }
    return map
  }, [visibleByDate])

  const upcoming = React.useMemo(
    () =>
      visibleByDate
        .filter((b) => b.eventDate >= toKey(today))
        .sort((a, b) => a.eventDate.localeCompare(b.eventDate))
        .slice(0, 5),
    [visibleByDate, today]
  )

  const year = monthCursor.getFullYear()
  const month = monthCursor.getMonth()
  const days = getMonthRange(year, month)
  const monthLabel = monthCursor.toLocaleString(undefined, {
    month: "long",
    year: "numeric",
  })
  const selectedEvents = eventsByDate.get(selectedDate) ?? []

  const moveMonth = (delta: number) => setMonthCursor(new Date(year, month + delta, 1))

  return (
    <div className={cn("grid grid-cols-1 gap-6 xl:grid-cols-12", className)}>
      {/* Month calendar */}
      <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6 xl:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-foreground">
            <Calendar className="size-5 text-primary" />
            Event Calendar
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setMonthCursor(new Date(today.getFullYear(), today.getMonth(), 1))
                setSelectedDate(toKey(today))
              }}
              className="cursor-pointer rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
            >
              Today
            </button>
            <button
              type="button"
              aria-label="Previous month"
              onClick={() => moveMonth(-1)}
              className="cursor-pointer rounded-lg border border-border bg-background p-1.5 text-foreground transition-colors hover:bg-muted"
            >
              <ChevronLeft className="size-4" />
            </button>
            <span className="min-w-36 text-center text-sm font-bold text-foreground">
              {monthLabel}
            </span>
            <button
              type="button"
              aria-label="Next month"
              onClick={() => moveMonth(1)}
              className="cursor-pointer rounded-lg border border-border bg-background p-1.5 text-foreground transition-colors hover:bg-muted"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-7 gap-1 text-center text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
          {WEEKDAYS.map((day) => (
            <div key={day} className="py-1">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {days.map((day) => {
            const key = toKey(day)
            const dayEvents = eventsByDate.get(key) ?? []
            const inMonth = day.getMonth() === month
            const isSelected = key === selectedDate
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedDate(key)}
                aria-label={`${key}${dayEvents.length ? `, ${dayEvents.length} event(s)` : ""}`}
                className={cn(
                  "flex min-h-20 cursor-pointer flex-col items-stretch gap-1 rounded-xl border p-1.5 text-left transition-colors sm:min-h-24",
                  isSelected
                    ? "border-primary bg-accent"
                    : "border-border bg-background hover:border-primary/40",
                  !inMonth && "opacity-40"
                )}
              >
                <span
                  className={cn(
                    "inline-flex size-6 items-center justify-center gap-1 rounded-full text-xs font-bold",
                    isToday(day)
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground"
                  )}
                >
                  {day.getDate()}
                </span>
                {dayEvents.slice(0, 2).map((event) => (
                  <span
                    key={event.id}
                    className="flex items-center gap-1 truncate rounded-md bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-foreground"
                  >
                    <span className={cn("size-1.5 shrink-0 rounded-full", statusDotClass(event.status))} />
                    <span className="truncate">{event.packageTitle}</span>
                  </span>
                ))}
                {dayEvents.length > 2 && (
                  <span className="px-1 text-[10px] font-medium text-muted-foreground">
                    +{dayEvents.length - 2} more
                  </span>
                )}
              </button>
            )
          })}
        </div>

        <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-sky-500" /> Confirmed / Preparing
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-violet-500" /> In Progress
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-emerald-500" /> Completed / Paid
          </span>
        </div>
      </div>

      {/* Selected day + upcoming events */}
      <div className="space-y-6 xl:col-span-4">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <h3 className="flex items-center gap-2 font-heading text-base font-bold text-foreground">
            <Clock className="size-4 text-primary" />
            Events on {selectedDate}
          </h3>
          {selectedEvents.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">
              No confirmed events scheduled on this date.
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {selectedEvents.map((event) => (
                <li key={event.id} className="rounded-xl bg-muted/40 p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="flex items-center gap-1.5 text-sm font-bold text-foreground">
                      <Package className="size-3.5 shrink-0 text-primary" />
                      {event.packageTitle}
                    </p>
                    <span
                      className={cn(
                        "shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold",
                        statusBadgeClass(event.status)
                      )}
                    >
                      {event.status}
                    </span>
                  </div>
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <User className="size-3.5" /> {event.customerName}
                    <span aria-hidden>·</span>
                    <Users className="size-3.5" /> {event.guestCount} guests
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MapPin className="size-3.5 shrink-0" /> {event.eventLocation}
                  </p>
                  <p className="mt-1.5 font-mono text-xs font-bold text-foreground">
                    {formatBDT(event.totalAmount)}
                    <span className="ml-2 font-sans font-normal text-muted-foreground">
                      Payment: {event.paymentStatus}
                    </span>
                  </p>
                  <Link
                    href={`/bookings/${event.id}`}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    View booking details
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <h3 className="font-heading text-base font-bold text-foreground">Upcoming Events</h3>
          {upcoming.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">No upcoming confirmed events.</p>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {upcoming.map((event) => (
                <li
                  key={event.id}
                  className="flex items-center justify-between gap-3 rounded-xl bg-muted/40 px-3.5 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {event.packageTitle}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {event.eventDate} · {event.customerName} · {event.guestCount} guests
                    </p>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold",
                      statusBadgeClass(event.status)
                    )}
                  >
                    {event.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
