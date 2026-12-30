"use client"

import * as React from "react"
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  XCircle,
} from "lucide-react"

import { cn } from "@/lib/utils"

export type ToastVariant = "success" | "error" | "warning" | "info"

interface ToastItem {
  id: string
  title: string
  description?: string
  variant: ToastVariant
}

interface ToastContextValue {
  toast: (options: {
    title: string
    description?: string
    variant?: ToastVariant
    durationMs?: number
  }) => void
  success: (title: string, description?: string) => void
  error: (title: string, description?: string) => void
  warning: (title: string, description?: string) => void
  info: (title: string, description?: string) => void
  dismiss: (id: string) => void
}

const ToastContext = React.createContext<ToastContextValue | undefined>(undefined)

const VARIANT_STYLES: Record<
  ToastVariant,
  {
    container: string
    icon: React.ComponentType<{ className?: string }>
    iconClass: string
  }
> = {
  success: {
    container: "border-emerald-500/35 bg-card text-foreground",
    icon: CheckCircle2,
    iconClass: "text-emerald-600",
  },
  error: {
    container: "border-destructive/40 bg-card text-foreground",
    icon: XCircle,
    iconClass: "text-destructive",
  },
  warning: {
    container: "border-amber-500/40 bg-card text-foreground",
    icon: AlertTriangle,
    iconClass: "text-amber-600",
  },
  info: {
    container: "border-primary/35 bg-card text-foreground",
    icon: Info,
    iconClass: "text-primary",
  },
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<ToastItem[]>([])

  const dismiss = React.useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const toast = React.useCallback(
    ({
      title,
      description,
      variant = "info",
      durationMs = 4500,
    }: {
      title: string
      description?: string
      variant?: ToastVariant
      durationMs?: number
    }) => {
      const id = `toast-${Date.now()}-${Math.floor(Math.random() * 1000)}`
      setItems((prev) => [...prev.slice(-4), { id, title, description, variant }])
      window.setTimeout(() => {
        setItems((prev) => prev.filter((item) => item.id !== id))
      }, durationMs)
    },
    []
  )

  const success = React.useCallback(
    (title: string, description?: string) =>
      toast({ title, description, variant: "success" }),
    [toast]
  )
  const error = React.useCallback(
    (title: string, description?: string) =>
      toast({ title, description, variant: "error", durationMs: 6000 }),
    [toast]
  )
  const warning = React.useCallback(
    (title: string, description?: string) =>
      toast({ title, description, variant: "warning", durationMs: 5500 }),
    [toast]
  )
  const info = React.useCallback(
    (title: string, description?: string) =>
      toast({ title, description, variant: "info" }),
    [toast]
  )

  const value = React.useMemo<ToastContextValue>(
    () => ({ toast, success, error, warning, info, dismiss }),
    [toast, success, error, warning, info, dismiss]
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-label="Notifications"
        className="pointer-events-none fixed right-4 bottom-4 left-4 z-[100] flex flex-col gap-2.5 sm:left-auto sm:w-96"
      >
        {items.map((item) => {
          const config = VARIANT_STYLES[item.variant]
          const Icon = config.icon
          return (
            <div
              key={item.id}
              role={item.variant === "error" ? "alert" : "status"}
              className={cn(
                "pointer-events-auto flex items-start gap-3 rounded-2xl border p-4 shadow-lg transition-all",
                config.container
              )}
            >
              <Icon className={cn("mt-0.5 size-5 shrink-0", config.iconClass)} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-foreground">{item.title}</p>
                {item.description && (
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                aria-label="Dismiss notification"
                className="cursor-pointer rounded-lg p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = React.useContext(ToastContext)
  if (!ctx) {
    throw new Error("useToast must be used inside ToastProvider")
  }
  return ctx
}
