"use client"

import * as React from "react"
import Link from "next/link"
import { Bell, CheckCheck, Loader2 } from "lucide-react"

import { useAuth } from "@/components/auth-provider"
import { apiFetch } from "@/lib/api-client"
import { cn } from "@/lib/utils"

export interface NotificationRecord {
  id: string
  title: string
  message: string
  type: string
  bookingId?: string
  read: boolean
  createdAt: string
}

export function NotificationsBell() {
  const { user } = useAuth()
  const [open, setOpen] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const [notifications, setNotifications] = React.useState<NotificationRecord[]>([])
  const [unreadCount, setUnreadCount] = React.useState(0)
  const panelRef = React.useRef<HTMLDivElement>(null)

  const fetchNotifications = React.useCallback(async () => {
    if (!user) return
    setLoading(true)
    const res = await apiFetch<{
      notifications?: NotificationRecord[]
      unreadCount?: number
    }>("/api/notifications", { requireAuth: true })
    if (res.data) {
      setNotifications(res.data.notifications ?? [])
      setUnreadCount(res.data.unreadCount ?? 0)
    }
    setLoading(false)
  }, [user])

  React.useEffect(() => {
    if (!user) return
    let active = true

    const load = async () => {
      const res = await apiFetch<{
        notifications?: NotificationRecord[]
        unreadCount?: number
      }>("/api/notifications", { requireAuth: true })
      if (!active || !res.data) return
      setNotifications(res.data.notifications ?? [])
      setUnreadCount(res.data.unreadCount ?? 0)
    }

    void load()
    const interval = window.setInterval(() => {
      void load()
    }, 30000)

    return () => {
      active = false
      window.clearInterval(interval)
    }
  }, [user])

  React.useEffect(() => {
    if (!open) return
    function onClickOutside(event: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    function onEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false)
    }
    document.addEventListener("mousedown", onClickOutside)
    document.addEventListener("keydown", onEscape)
    return () => {
      document.removeEventListener("mousedown", onClickOutside)
      document.removeEventListener("keydown", onEscape)
    }
  }, [open])

  const markAsRead = async (id: string) => {
    await apiFetch(`/api/notifications/${encodeURIComponent(id)}/read`, {
      method: "PATCH",
      requireAuth: true,
    })
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    )
    setUnreadCount((prev) => Math.max(0, prev - 1))
  }

  const markAllRead = async () => {
    await apiFetch("/api/notifications/read-all", {
      method: "PATCH",
      requireAuth: true,
    })
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    setUnreadCount(0)
  }

  if (!user) return null

  return (
    <div ref={panelRef} className="relative">
      <button
        type="button"
        onClick={() => {
          const next = !open
          setOpen(next)
          if (next) void fetchNotifications()
        }}
        aria-expanded={open}
        aria-label="Open notifications"
        className="relative flex size-9 cursor-pointer items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:border-primary/40 hover:bg-accent/50"
      >
        <Bell className="size-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex min-w-4.5 items-center justify-center rounded-full bg-primary px-1 font-mono text-[10px] font-bold text-primary-foreground">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Notifications panel"
          className="fixed top-20 right-4 left-4 z-50 rounded-2xl border border-border bg-popover p-3 text-popover-foreground shadow-xl sm:absolute sm:top-full sm:right-0 sm:left-auto sm:mt-2 sm:w-88"
        >
          <div className="flex items-center justify-between border-b border-border pb-2.5">
            <h2 className="font-heading text-sm font-bold text-foreground">
              Notifications
            </h2>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                <CheckCheck className="size-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="mt-2 max-h-80 space-y-1.5 overflow-y-auto">
            {loading && notifications.length === 0 ? (
              <div className="flex items-center justify-center gap-2 py-8 text-xs text-muted-foreground">
                <Loader2 className="size-4 animate-spin text-primary" />
                Loading notifications...
              </div>
            ) : notifications.length === 0 ? (
              <p className="py-8 text-center text-xs text-muted-foreground">
                You&apos;re all caught up. Booking updates and payment alerts
                will appear here.
              </p>
            ) : (
              notifications.map((item) => {
                const content = (
                  <div
                    className={cn(
                      "rounded-xl border p-3 text-left transition-colors",
                      item.read
                        ? "border-transparent bg-background hover:bg-muted/60"
                        : "border-primary/25 bg-accent/50 hover:bg-accent"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-bold text-foreground">
                        {item.title}
                      </p>
                      {!item.read && (
                        <span className="mt-1 size-2 shrink-0 rounded-full bg-primary" />
                      )}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {item.message}
                    </p>
                    <p className="mt-1.5 font-mono text-[10px] text-muted-foreground">
                      {new Date(item.createdAt).toLocaleString("en-BD")}
                    </p>
                  </div>
                )

                if (item.bookingId) {
                  return (
                    <Link
                      key={item.id}
                      href={`/bookings/${item.bookingId}`}
                      onClick={() => {
                        if (!item.read) void markAsRead(item.id)
                        setOpen(false)
                      }}
                      className="block"
                    >
                      {content}
                    </Link>
                  )
                }

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (!item.read) void markAsRead(item.id)
                    }}
                    className="block w-full cursor-pointer"
                  >
                    {content}
                  </button>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}
