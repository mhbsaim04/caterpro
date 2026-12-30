"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  User as UserIcon,
  X,
} from "lucide-react"

import { useAuth } from "@/components/auth-provider"
import { BrandLogo } from "@/components/brand-logo"
import { NotificationsBell } from "@/components/notifications-bell"
import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Catering Services", href: "/packages" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const

const ROLE_LABELS = {
  customer: "Customer",
  manager: "Catering Manager",
  admin: "Platform Admin",
} as const

export function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { user, isReady, logout } = useAuth()
  const [logoutError, setLogoutError] = React.useState("")

  const [menuState, setMenuState] = React.useState<{
    pathname: string
    mobile: boolean
    dropdown: boolean
  }>({
    pathname,
    mobile: false,
    dropdown: false,
  })

  const mobileMenuOpen = menuState.pathname === pathname && menuState.mobile
  const dropdownOpen = menuState.pathname === pathname && menuState.dropdown

  const dropdownRef = React.useRef<HTMLDivElement>(null)

  const closeMenus = React.useCallback(() => {
    setMenuState({ pathname, mobile: false, dropdown: false })
  }, [pathname])

  const toggleDropdown = () => {
    setMenuState((prev) => ({
      pathname,
      mobile: false,
      dropdown: !(prev.pathname === pathname && prev.dropdown),
    }))
  }

  const toggleMobileMenu = () => {
    setMenuState((prev) => ({
      pathname,
      dropdown: false,
      mobile: !(prev.pathname === pathname && prev.mobile),
    }))
  }

  React.useEffect(() => {
    if (!dropdownOpen) return

    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        closeMenus()
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeMenus()
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleEscape)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [dropdownOpen, closeMenus])

  const handleLogout = async () => {
    setLogoutError("")
    try {
      await logout()
      closeMenus()
      router.push("/")
    } catch (error) {
      setLogoutError(
        error instanceof Error ? error.message : "Unable to sign out."
      )
    }
  }

  const dashboardHref = user ? `/dashboard/${user.role}` : "/dashboard"

  const isLinkActive = (href: string) => {
    if (href === "/") return pathname === "/"
    if (href === "/packages") {
      return pathname.startsWith("/packages") || pathname.startsWith("/services")
    }
    return pathname.startsWith(href)
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BrandLogo />

        {/* Desktop Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {NAV_LINKS.map((item) => {
            const active = isLinkActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative rounded-lg px-3.5 py-2 text-sm font-medium transition-colors duration-150",
                  active
                    ? "bg-accent font-semibold text-accent-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* Desktop Right Actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          {!isReady ? (
            <div className="flex items-center gap-2">
              <div className="h-9 w-20 animate-pulse rounded-xl bg-muted" />
              <div className="h-9 w-24 animate-pulse rounded-xl bg-muted" />
            </div>
          ) : user ? (
            <div ref={dropdownRef} className="relative flex items-center gap-2">
              <NotificationsBell />
              <Link
                href={dashboardHref}
                className={cn(
                  buttonVariants({ variant: "outline", size: "default" }),
                  "hidden lg:inline-flex"
                )}
              >
                <LayoutDashboard className="size-4 text-primary" />
                Dashboard
              </Link>

              <button
                type="button"
                onClick={toggleDropdown}
                aria-expanded={dropdownOpen}
                aria-haspopup="menu"
                className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-card py-1 pr-2.5 pl-1.5 text-left transition-colors hover:border-primary/40 hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <Image
                  src={user.avatarUrl}
                  alt={user.name}
                  width={28}
                  height={28}
                  unoptimized
                  className="size-7 rounded-full border border-border object-cover"
                />
                <span className="hidden max-w-[130px] truncate text-sm font-semibold text-foreground sm:inline">
                  {user.name}
                </span>
                <ChevronDown
                  className={cn(
                    "size-4 text-muted-foreground transition-transform duration-150",
                    dropdownOpen && "rotate-180"
                  )}
                />
              </button>

              {dropdownOpen && (
                <div
                  role="menu"
                  aria-label="User menu"
                  className="absolute top-full right-0 mt-2 w-64 origin-top-right rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-lg"
                >
                  {logoutError && (
                    <p role="alert" className="px-2 py-1 text-xs text-destructive">
                      {logoutError}
                    </p>
                  )}
                  <div className="flex items-center gap-3 rounded-xl bg-muted/60 px-3 py-2.5">
                    <Image
                      src={user.avatarUrl}
                      alt={user.name}
                      width={40}
                      height={40}
                      unoptimized
                      className="size-10 shrink-0 rounded-full border border-border object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </p>
                      <span className="mt-1 inline-flex items-center rounded-md bg-accent px-1.5 py-0.5 text-[11px] font-semibold text-accent-foreground">
                        {ROLE_LABELS[user.role]}
                      </span>
                    </div>
                  </div>

                  <div className="my-1.5 h-px bg-border" />

                  <Link
                    href={dashboardHref}
                    role="menuitem"
                    onClick={closeMenus}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    <LayoutDashboard className="size-4 text-primary" />
                    Dashboard
                  </Link>

                  <Link
                    href={`${dashboardHref}#profile`}
                    role="menuitem"
                    onClick={closeMenus}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    <UserIcon className="size-4 text-muted-foreground" />
                    Profile &amp; Account
                  </Link>

                  <div className="my-1.5 h-px bg-border" />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
                  >
                    <LogOut className="size-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className={buttonVariants({ variant: "outline", size: "default" })}
              >
                Login
              </Link>
              <Link
                href="/register"
                className={buttonVariants({ variant: "default", size: "default" })}
              >
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Trigger */}
        <div className="flex items-center gap-2 md:hidden">
          {user && <NotificationsBell />}
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={toggleMobileMenu}
            aria-expanded={mobileMenuOpen}
            aria-label={
              mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
            }
          >
            {mobileMenuOpen ? (
              <X className="size-5" />
            ) : (
              <Menu className="size-5" />
            )}
          </Button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-border bg-background md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:px-6">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => {
                const active = isLinkActive(item.href)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeMenus}
                    className={cn(
                      "rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                      active
                        ? "bg-accent font-semibold text-accent-foreground"
                        : "text-foreground hover:bg-secondary"
                    )}
                  >
                    {item.label}
                  </Link>
                )
              })}
            </nav>

            <div className="h-px bg-border" />

            {user ? (
              <div className="flex flex-col gap-2.5">
                {logoutError && (
                  <p role="alert" className="text-xs text-destructive">
                    {logoutError}
                  </p>
                )}
                <div className="flex items-center gap-3 rounded-xl bg-muted/60 p-3">
                  <Image
                    src={user.avatarUrl}
                    alt={user.name}
                    width={40}
                    height={40}
                    unoptimized
                    className="size-10 rounded-full border border-border object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                  <span className="rounded-md bg-accent px-2 py-0.5 text-[11px] font-semibold text-accent-foreground">
                    {ROLE_LABELS[user.role]}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href={dashboardHref}
                    onClick={closeMenus}
                    className={cn(
                      buttonVariants({ variant: "default", size: "default" }),
                      "w-full"
                    )}
                  >
                    <LayoutDashboard className="size-4" />
                    Dashboard
                  </Link>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleLogout}
                    className="w-full text-destructive hover:border-destructive/30 hover:bg-destructive/10 hover:text-destructive"
                  >
                    <LogOut className="size-4" />
                    Logout
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <Link
                  href="/login"
                  onClick={closeMenus}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "default" }),
                    "w-full"
                  )}
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={closeMenus}
                  className={cn(
                    buttonVariants({ variant: "default", size: "default" }),
                    "w-full"
                  )}
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
