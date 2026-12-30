"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { LogOut, Menu, X } from "lucide-react"

import { useAuth } from "@/components/auth-provider"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export interface DashboardNavItem {
  id: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  badge?: string | number
  href?: string
}

interface DashboardShellProps {
  title: string
  subtitle: string
  roleBadge: string
  navItems: DashboardNavItem[]
  activeTab: string
  onTabChange: (tabId: string) => void
  headerActions?: React.ReactNode
  children: React.ReactNode
}

export function DashboardShell({
  title,
  subtitle,
  roleBadge,
  navItems,
  activeTab,
  onTabChange,
  headerActions,
  children,
}: DashboardShellProps) {
  const { user, logout } = useAuth()
  const [sidebarOpen, setSidebarOpen] = React.useState(false)
  const [logoutError, setLogoutError] = React.useState("")

  const handleLogout = async () => {
    setLogoutError("")
    try {
      await logout()
    } catch (error) {
      setLogoutError(
        error instanceof Error ? error.message : "Unable to sign out."
      )
    }
  }

  const renderSidebarNav = () => (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        <div className="rounded-xl border border-border bg-muted/40 p-3.5">
          <p className="text-[11px] font-semibold tracking-wider text-primary uppercase">
            {roleBadge}
          </p>
          {user && (
            <div className="mt-2.5 flex items-center gap-3">
              <Image
                src={user.avatarUrl}
                alt={user.name}
                width={38}
                height={38}
                unoptimized
                className="size-9.5 shrink-0 rounded-full border border-border object-cover"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-foreground">
                  {user.name}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {user.businessName ?? user.email}
                </p>
              </div>
            </div>
          )}
        </div>

        <nav aria-label="Dashboard sections" className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            const navClassName = cn(
              "flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors",
              isActive
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )
            const navContent = (
              <>
                <span className="flex items-center gap-2.5">
                  <Icon className="size-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={cn(
                      "rounded-md px-1.5 py-0.5 font-mono text-[11px] font-semibold",
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-secondary text-secondary-foreground"
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </>
            )

            if (item.href) {
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                  className={navClassName}
                >
                  {navContent}
                </Link>
              )
            }

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onTabChange(item.id)
                  setSidebarOpen(false)
                }}
                className={navClassName}
              >
                {navContent}
              </button>
            )
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-border pt-4">
        {logoutError && (
          <p role="alert" className="text-xs text-destructive">
            {logoutError}
          </p>
        )}
        <Link
          href="/packages"
          className="flex w-full items-center justify-center rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
        >
          Browse Public Packages
        </Link>
        <Button
          type="button"
          variant="destructive"
          size="sm"
          onClick={handleLogout}
          className="w-full"
        >
          <LogOut className="size-3.5" />
          Sign Out
        </Button>
      </div>
    </div>
  )

  return (
    <div className="min-h-[calc(100svh-5rem)] w-full bg-muted/25">
      <div className="flex w-full">
        {/* Desktop Sidebar */}
        <aside className="hidden w-68 shrink-0 border-r border-border bg-sidebar lg:block">
          <div className="sticky top-20 h-[calc(100svh-5rem)] overflow-y-auto">
            {renderSidebarNav()}
          </div>
        </aside>

        {/* Mobile Sidebar Drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/45"
              onClick={() => setSidebarOpen(false)}
            />
            <aside className="relative z-10 h-full w-72 border-r border-border bg-sidebar shadow-xl">
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <span className="font-heading text-sm font-bold text-foreground">
                  Dashboard Navigation
                </span>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Close sidebar"
                  className="cursor-pointer rounded-lg p-1 text-muted-foreground hover:bg-muted"
                >
                  <X className="size-4" />
                </button>
              </div>
              <div className="h-[calc(100%-3.25rem)] overflow-y-auto">
                {renderSidebarNav()}
              </div>
            </aside>
          </div>
        )}

        {/* Full-Width Workspace */}
        <div className="min-w-0 flex-1">
          <div className="border-b border-border bg-card px-4 py-5 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  onClick={() => setSidebarOpen(true)}
                  aria-label="Open dashboard menu"
                  className="mt-0.5 lg:hidden"
                >
                  <Menu className="size-4" />
                </Button>
                <div>
                  <h1 className="font-heading text-2xl font-extrabold text-foreground">
                    {title}
                  </h1>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {subtitle}
                  </p>
                </div>
              </div>

              {headerActions && (
                <div className="flex flex-wrap items-center gap-2.5">
                  {headerActions}
                </div>
              )}
            </div>
          </div>

          <div className="p-4 sm:p-6 lg:p-8">{children}</div>
        </div>
      </div>
    </div>
  )
}
