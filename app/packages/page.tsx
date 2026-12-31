"use client"

import * as React from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Package,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  UtensilsCrossed,
  X,
} from "lucide-react"

import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { useCaterProData } from "@/components/caterpro-data-provider"
import { MotionFade } from "@/components/motion-fade"
import { PackageCard } from "@/components/package-card"
import { Button, buttonVariants } from "@/components/ui/button"
import { apiFetch } from "@/lib/api-client"
import type { CateringPackage } from "@/lib/caterpro-data"
import { cn } from "@/lib/utils"

const PAGE_SIZE = 6

interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalAvailable: number
  totalPages: number
}

function PackagesCatalogContent() {
  const searchParams = useSearchParams()
  const { categories } = useCaterProData()

  const categoryOptions = React.useMemo<string[]>(
    () => [
      "All",
      ...categories.filter((category) => category.active).map((category) => category.name),
    ],
    [categories]
  )

  const initialCategory = searchParams.get("category") || "All"
  const [selectedCategory, setSelectedCategory] =
    React.useState<string>(initialCategory)
  const [searchQuery, setSearchQuery] = React.useState("")
  const [debouncedSearch, setDebouncedSearch] = React.useState("")
  const [guestFilter, setGuestFilter] = React.useState<string>("all")
  const [sortBy, setSortBy] = React.useState<string>("featured")
  const [minPrice, setMinPrice] = React.useState("")
  const [maxPrice, setMaxPrice] = React.useState("")
  const [currentPage, setCurrentPage] = React.useState(1)

  const [packages, setPackages] = React.useState<CateringPackage[]>([])
  const [pagination, setPagination] = React.useState<PaginationMeta>({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalAvailable: 0,
    totalPages: 1,
  })
  const [isLoading, setIsLoading] = React.useState(true)
  const [fetchError, setFetchError] = React.useState<string | null>(null)
  const [retryCount, setRetryCount] = React.useState(0)

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchQuery.trim())
    }, 300)
    return () => window.clearTimeout(timer)
  }, [searchQuery])

  const priceRangeInvalid =
    minPrice.trim() !== "" &&
    maxPrice.trim() !== "" &&
    Number(maxPrice) < Number(minPrice)

  React.useEffect(() => {
    if (priceRangeInvalid) return
    let active = true

    const load = async () => {
      setIsLoading(true)
      setFetchError(null)
      const params = new URLSearchParams()
      if (debouncedSearch) params.set("search", debouncedSearch)
      if (selectedCategory !== "All") params.set("category", selectedCategory)
      if (guestFilter !== "all") params.set("guestRange", guestFilter)
      if (minPrice.trim() !== "") params.set("minPrice", minPrice.trim())
      if (maxPrice.trim() !== "") params.set("maxPrice", maxPrice.trim())
      if (sortBy) params.set("sort", sortBy)
      params.set("page", String(currentPage))
      params.set("limit", String(PAGE_SIZE))

      const res = await apiFetch<{
        packages: CateringPackage[]
        pagination: PaginationMeta
      }>(`/api/packages?${params.toString()}`)

      if (!active) return
      if (!res.data) {
        setFetchError(res.error || "Unable to load catering packages.")
        setPackages([])
      } else {
        setPackages(res.data.packages)
        setPagination(res.data.pagination)
      }
      setIsLoading(false)
    }

    void load()
    return () => {
      active = false
    }
  }, [
    debouncedSearch,
    selectedCategory,
    guestFilter,
    sortBy,
    minPrice,
    maxPrice,
    currentPage,
    priceRangeInvalid,
    retryCount,
  ])

  const resetPage = () => setCurrentPage(1)

  // Compact sticky mini-bar: shown only after the full filter card scrolls away,
  // so package cards are never covered by a tall pinned panel.
  const filterCardRef = React.useRef<HTMLDivElement>(null)
  const [showMiniBar, setShowMiniBar] = React.useState(false)
  const prefersReducedMotion = useReducedMotion()

  React.useEffect(() => {
    const onScroll = () => {
      const card = filterCardRef.current
      if (!card) return
      setShowMiniBar(card.getBoundingClientRect().bottom < 96)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const hasActiveFilters =
    selectedCategory !== "All" ||
    searchQuery.trim() !== "" ||
    guestFilter !== "all" ||
    sortBy !== "featured" ||
    minPrice.trim() !== "" ||
    maxPrice.trim() !== ""

  const resetFilters = () => {
    setSelectedCategory("All")
    setSearchQuery("")
    setDebouncedSearch("")
    setGuestFilter("all")
    setSortBy("featured")
    setMinPrice("")
    setMaxPrice("")
    setCurrentPage(1)
  }

  const goToPage = (page: number) => {
    setCurrentPage(page)
    document
      .getElementById("packages-results")
      ?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  const guestFilterLabel: Record<string, string> = {
    small: "Under 40 guests",
    medium: "50–150 guests",
    large: "150+ guests",
  }

  const renderFilterChip = (label: string, onClear: () => void) => (
    <span
      key={label}
      className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 py-1 pr-2 pl-3 text-xs font-semibold text-primary"
    >
      {label}
      <button
        type="button"
        onClick={onClear}
        aria-label={`Remove filter ${label}`}
        className="cursor-pointer rounded-full p-0.5 transition-colors hover:bg-primary/20"
      >
        <X className="size-3" />
      </button>
    </span>
  )

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      {/* Header */}
      <div className="relative overflow-hidden rounded-[2rem] bg-brand-navy px-6 py-10 text-white shadow-xl sm:px-10">
        <span
          aria-hidden
          className="absolute -top-20 -right-16 size-64 rounded-full bg-orange-500/25 blur-3xl"
        />
        <span
          aria-hidden
          className="absolute -bottom-24 -left-10 size-56 rounded-full border-[16px] border-white/5"
        />
        <UtensilsCrossed
          aria-hidden
          className="absolute -right-4 -bottom-6 size-44 rotate-12 text-white/[0.05]"
        />

        <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2.5 text-[11px] font-bold tracking-[0.24em] text-amber-300 uppercase">
              <span className="h-px w-8 bg-amber-300" aria-hidden />
              All Catering Packages
            </p>
            <h1 className="mt-3 font-heading text-4xl leading-[1.05] font-extrabold tracking-tight sm:text-5xl">
              Discover &amp; Compare{" "}
              <span className="font-serif font-medium text-amber-300 italic">
                Catering Services
              </span>
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Every package includes transparent per-guest pricing in BDT, full
              menu breakdowns, and verified caterer availability — you only pay
              after your event is delivered.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-bold backdrop-blur">
                <Package className="size-3.5 text-amber-300" />
                {pagination.totalAvailable} live packages
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-bold backdrop-blur">
                <ShieldCheck className="size-3.5 text-amber-300" />
                {categories.filter((c) => c.active).length} categories
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-bold backdrop-blur">
                <CreditCard className="size-3.5 text-amber-300" />
                Pay after delivery
              </span>
            </div>
          </div>

          <Link
            href="/register?role=manager"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "shrink-0 bg-gradient-to-r from-orange-600 to-amber-500 shadow-lg shadow-orange-600/30 transition-transform duration-300 hover:scale-[1.02]"
            )}
          >
            List Your Catering Business
          </Link>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div
        ref={filterCardRef}
        className="mt-8 scroll-mt-28 space-y-4 rounded-3xl border border-border bg-card p-5 shadow-sm"
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute top-1/2 left-4 size-4.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value)
                resetPage()
              }}
              placeholder="Search by package name, caterer, or city..."
              aria-label="Search catering packages"
              className="h-12 w-full rounded-2xl border border-input bg-background pr-4 pl-11 text-base text-foreground shadow-inner focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={guestFilter}
              onChange={(event) => {
                setGuestFilter(event.target.value)
                resetPage()
              }}
              aria-label="Filter by guest count"
              className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm font-medium text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
            >
              <option value="all">Any Guest Count</option>
              <option value="small">Intimate (Under 40 Guests)</option>
              <option value="medium">Mid-Size (50 – 150 Guests)</option>
              <option value="large">Large Events (150+ Guests)</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={sortBy}
              onChange={(event) => {
                setSortBy(event.target.value)
                resetPage()
              }}
              aria-label="Sort catering packages"
              className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm font-medium text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <SlidersHorizontal className="size-3.5" />
              Category:
            </span>
            {categoryOptions.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => {
                  setSelectedCategory(category)
                  resetPage()
                }}
                className={cn(
                  "cursor-pointer rounded-full px-3.5 py-2 text-xs font-bold transition-all duration-300 hover:-translate-y-px",
                  selectedCategory === category
                    ? "bg-gradient-to-r from-orange-600 to-amber-500 text-white shadow-md shadow-orange-600/25"
                    : "border border-border bg-background text-secondary-foreground hover:border-primary/50 hover:text-primary"
                )}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-muted-foreground">
              Showing {pagination.total} of {pagination.totalAvailable} package
              {pagination.totalAvailable === 1 ? "" : "s"}
            </span>
            {hasActiveFilters && (
              <Button type="button" variant="outline" size="sm" onClick={resetFilters}>
                <RotateCcw className="size-3.5" />
                Clear All Filters
              </Button>
            )}
          </div>
        </div>

        {/* Price range filter */}
        <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
          <span className="text-xs font-semibold text-muted-foreground">
            Price per person (৳ BDT):
          </span>
          <span className="relative">
            <span aria-hidden className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs font-bold text-muted-foreground">
              ৳
            </span>
            <input
              type="number"
              min={0}
              value={minPrice}
              onChange={(event) => {
                setMinPrice(event.target.value)
                resetPage()
              }}
              placeholder="Min"
              aria-label="Minimum price per person"
              className="h-10 w-32 rounded-xl border border-input bg-background pr-3 pl-7 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
            />
          </span>
          <span className="text-xs text-muted-foreground">to</span>
          <span className="relative">
            <span aria-hidden className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs font-bold text-muted-foreground">
              ৳
            </span>
            <input
              type="number"
              min={0}
              value={maxPrice}
              onChange={(event) => {
                setMaxPrice(event.target.value)
                resetPage()
              }}
              placeholder="Max"
              aria-label="Maximum price per person"
              className="h-10 w-32 rounded-xl border border-input bg-background pr-3 pl-7 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
            />
          </span>
          {priceRangeInvalid && (
            <span className="text-xs font-medium text-destructive">
              Maximum price must be greater than or equal to minimum.
            </span>
          )}
        </div>

        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3.5">
            <span className="text-xs font-semibold text-muted-foreground">Active filters:</span>
            {searchQuery.trim() &&
              renderFilterChip(`“${searchQuery.trim()}”`, () => {
                setSearchQuery("")
                setDebouncedSearch("")
                resetPage()
              })}
            {selectedCategory !== "All" &&
              renderFilterChip(selectedCategory, () => {
                setSelectedCategory("All")
                resetPage()
              })}
            {guestFilter !== "all" &&
              renderFilterChip(guestFilterLabel[guestFilter] ?? guestFilter, () => {
                setGuestFilter("all")
                resetPage()
              })}
            {(minPrice.trim() !== "" || maxPrice.trim() !== "") &&
              renderFilterChip(
                `৳${minPrice.trim() || "0"} – ৳${maxPrice.trim() || "∞"} / guest`,
                () => {
                  setMinPrice("")
                  setMaxPrice("")
                  resetPage()
                }
              )}
            {sortBy !== "featured" &&
              renderFilterChip(
                sortBy === "price-asc"
                  ? "Price: Low to High"
                  : sortBy === "price-desc"
                    ? "Price: High to Low"
                    : "Highest Rated",
                () => {
                  setSortBy("featured")
                  resetPage()
                }
              )}
          </div>
        )}
      </div>

      {/* Compact sticky mini-bar (appears only after the full filter card scrolls away) */}
      <AnimatePresence>
        {showMiniBar && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed top-24 left-1/2 z-40 flex w-[min(80rem,calc(100%-2rem))] -translate-x-1/2 items-center gap-2 rounded-2xl border border-border bg-card/90 p-2.5 shadow-xl backdrop-blur-xl"
          >
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => {
                  setSearchQuery(event.target.value)
                  resetPage()
                }}
                placeholder="Search packages…"
                aria-label="Search catering packages"
                className="h-10 w-full rounded-xl border border-input bg-background pr-3 pl-10 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
              />
            </div>
            <select
              value={guestFilter}
              onChange={(event) => {
                setGuestFilter(event.target.value)
                resetPage()
              }}
              aria-label="Filter by guest count"
              className="hidden h-10 w-44 rounded-xl border border-input bg-background px-3 text-sm font-medium text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none sm:block"
            >
              <option value="all">Any Guest Count</option>
              <option value="small">Intimate (Under 40)</option>
              <option value="medium">Mid-Size (50 – 150)</option>
              <option value="large">Large Events (150+)</option>
            </select>
            <select
              value={sortBy}
              onChange={(event) => {
                setSortBy(event.target.value)
                resetPage()
              }}
              aria-label="Sort catering packages"
              className="h-10 w-36 rounded-xl border border-input bg-background px-3 text-sm font-medium text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none sm:w-44"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
            <span className="hidden shrink-0 text-xs font-medium whitespace-nowrap text-muted-foreground lg:block">
              {pagination.total} result{pagination.total === 1 ? "" : "s"}
            </span>
            <button
              type="button"
              onClick={() =>
                filterCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
              }
              className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-primary px-3.5 text-sm font-bold whitespace-nowrap text-primary-foreground transition-opacity hover:opacity-90"
            >
              <SlidersHorizontal className="size-4" />
              <span className="hidden sm:inline">Filters</span>
              {hasActiveFilters && (
                <span className="flex size-5 items-center justify-center rounded-full bg-white text-[10px] font-extrabold text-primary">
                  {[selectedCategory !== "All", guestFilter !== "all", minPrice.trim() !== "" || maxPrice.trim() !== "", searchQuery.trim() !== ""].filter(Boolean).length}
                </span>
              )}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Results Grid, Error State, Loading Skeleton, or Empty State */}
      <div id="packages-results" className="scroll-mt-44" />
      {isLoading ? (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
            >
              <div className="aspect-[4/3] w-full animate-pulse bg-muted" />
              <div className="space-y-3 p-5">
                <div className="h-3 w-1/3 animate-pulse rounded-md bg-muted" />
                <div className="h-5 w-3/4 animate-pulse rounded-md bg-muted" />
                <div className="h-3 w-full animate-pulse rounded-md bg-muted" />
                <div className="h-3 w-2/3 animate-pulse rounded-md bg-muted" />
                <div className="flex items-center justify-between border-t border-border pt-4">
                  <div className="h-6 w-20 animate-pulse rounded-md bg-muted" />
                  <div className="h-8 w-28 animate-pulse rounded-lg bg-muted" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : fetchError ? (
        <div className="mt-10 flex flex-col items-center rounded-2xl border border-destructive/30 bg-card px-6 py-14 text-center">
          <AlertTriangle className="size-7 text-destructive" />
          <h2 className="mt-3 font-heading text-lg font-bold text-foreground">
            Unable to Load Packages
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            {fetchError}
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => setRetryCount((n) => n + 1)}
            className="mt-5"
          >
            Try Again
          </Button>
        </div>
      ) : packages.length === 0 ? (
        <div className="mt-10 flex flex-col items-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-accent text-primary">
            <UtensilsCrossed className="size-5" />
          </span>
          <h2 className="mt-4 font-heading text-lg font-bold text-foreground">
            No Catering Packages Match Your Filters
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            Try clearing your search term or selecting a broader guest count and
            category.
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={resetFilters}
            className="mt-5"
          >
            <X className="size-4" />
            Reset All Filters
          </Button>
        </div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg, idx) => (
              <MotionFade key={pkg.id} delay={idx * 0.06} className="h-full">
                <PackageCard pkg={pkg} />
              </MotionFade>
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <nav
              aria-label="Packages pagination"
              className="mt-10 flex flex-col items-center justify-between gap-3 sm:flex-row"
            >
              <p className="text-xs font-medium text-muted-foreground">
                Page {pagination.page} of {pagination.totalPages} ·{" "}
                {(pagination.page - 1) * pagination.limit + 1}–
                {Math.min(pagination.page * pagination.limit, pagination.total)} of{" "}
                {pagination.total} packages
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={pagination.page <= 1}
                  onClick={() => goToPage(Math.max(1, pagination.page - 1))}
                >
                  <ChevronLeft className="size-4" />
                  Previous
                </Button>
                {Array.from(
                  { length: pagination.totalPages },
                  (_, index) => index + 1
                ).map((page) => (
                  <Button
                    key={page}
                    type="button"
                    variant={page === pagination.page ? "default" : "outline"}
                    size="sm"
                    aria-current={page === pagination.page ? "page" : undefined}
                    onClick={() => goToPage(page)}
                    className={cn(
                      "min-w-9",
                      page === pagination.page &&
                        "bg-gradient-to-r from-orange-600 to-amber-500 shadow-md shadow-orange-600/25"
                    )}
                  >
                    {page}
                  </Button>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() =>
                    goToPage(Math.min(pagination.totalPages, pagination.page + 1))
                  }
                >
                  Next
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </nav>
          )}
        </>
      )}
    </div>
  )
}

export default function AllPackagesPage() {
  return (
    <React.Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="h-96 animate-pulse rounded-2xl border border-border bg-card" />
        </div>
      }
    >
      <PackagesCatalogContent />
    </React.Suspense>
  )
}
