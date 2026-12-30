"use client"

import * as React from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Search,
  SlidersHorizontal,
  UtensilsCrossed,
  X,
} from "lucide-react"

import { useCaterProData } from "@/components/caterpro-data-provider"
import { PackageCard } from "@/components/package-card"
import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const FALLBACK_CATEGORY_OPTIONS = [
  "All",
  "Weddings & Galas",
  "Corporate Events",
  "Family Gatherings",
  "Cocktail & Social",
] as const

const PAGE_SIZE = 6

function PackagesCatalogContent() {
  const searchParams = useSearchParams()
  const { packages, categories, isLoading } = useCaterProData()

  const categoryOptions = React.useMemo<string[]>(
    () =>
      categories.length > 0
        ? [
            "All",
            ...categories.filter((category) => category.active).map((category) => category.name),
          ]
        : [...FALLBACK_CATEGORY_OPTIONS],
    [categories]
  )

  const initialCategory = searchParams.get("category") || "All"
  const [selectedCategory, setSelectedCategory] = React.useState<string>(
    FALLBACK_CATEGORY_OPTIONS.includes(
      initialCategory as (typeof FALLBACK_CATEGORY_OPTIONS)[number]
    )
      ? initialCategory
      : "All"
  )
  const [searchQuery, setSearchQuery] = React.useState("")
  const [guestFilter, setGuestFilter] = React.useState<string>("all")
  const [sortBy, setSortBy] = React.useState<string>("featured")
  const [minPrice, setMinPrice] = React.useState("")
  const [maxPrice, setMaxPrice] = React.useState("")
  const [currentPage, setCurrentPage] = React.useState(1)

  const resetPage = () => setCurrentPage(1)

  const filteredPackages = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    const list = packages.filter((pkg) => {
      if (pkg.status !== "active") return false
      if (selectedCategory !== "All" && pkg.category !== selectedCategory) {
        return false
      }
      if (guestFilter === "small" && pkg.minGuests > 40) return false
      if (guestFilter === "medium" && (pkg.maxGuests < 50 || pkg.minGuests > 150)) {
        return false
      }
      if (guestFilter === "large" && pkg.maxGuests < 150) return false

      const min = Number(minPrice)
      const max = Number(maxPrice)
      if (minPrice.trim() !== "" && Number.isFinite(min) && pkg.pricePerGuest < min) {
        return false
      }
      if (maxPrice.trim() !== "" && Number.isFinite(max) && pkg.pricePerGuest > max) {
        return false
      }

      if (query) {
        const haystack =
          `${pkg.title} ${pkg.catererName} ${pkg.catererCity} ${pkg.category} ${pkg.shortDescription}`.toLowerCase()
        if (!haystack.includes(query)) return false
      }

      return true
    })

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.pricePerGuest - b.pricePerGuest)
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.pricePerGuest - a.pricePerGuest)
    }
    if (sortBy === "rating") {
      return [...list].sort((a, b) => b.rating - a.rating)
    }
    return list
  }, [packages, selectedCategory, searchQuery, guestFilter, sortBy, minPrice, maxPrice])

  const totalAvailable = React.useMemo(
    () => packages.filter((pkg) => pkg.status === "active").length,
    [packages]
  )

  const totalPages = Math.max(1, Math.ceil(filteredPackages.length / PAGE_SIZE))
  const safePage = Math.min(currentPage, totalPages)
  const paginatedPackages = filteredPackages.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  )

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
    setGuestFilter("all")
    setSortBy("featured")
    setMinPrice("")
    setMaxPrice("")
    setCurrentPage(1)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wider text-primary uppercase">
            All Catering Packages
          </p>
          <h1 className="mt-1.5 font-heading text-3xl font-extrabold text-foreground sm:text-4xl">
            Discover &amp; Compare Catering Services
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Every package includes transparent per-guest pricing, full menu
            breakdowns, and verified caterer availability before you pay.
          </p>
          <p className="mt-3 text-sm font-semibold text-foreground">
            Total available packages: {totalAvailable}
          </p>
        </div>

        <Link
          href="/register?role=manager"
          className={buttonVariants({ variant: "outline", size: "default" })}
        >
          List Your Catering Business
        </Link>
      </div>

      {/* Search & Filter Controls */}
      <div className="mt-8 space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => { setSearchQuery(event.target.value); resetPage() }}
              placeholder="Search by package name, caterer, or city..."
              aria-label="Search catering packages"
              className="h-10 w-full rounded-xl border border-input bg-background pr-3.5 pl-10 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={guestFilter}
              onChange={(event) => { setGuestFilter(event.target.value); resetPage() }}
              aria-label="Filter by guest count"
              className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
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
              onChange={(event) => { setSortBy(event.target.value); resetPage() }}
              aria-label="Sort catering packages"
              className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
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
                onClick={() => { setSelectedCategory(category); resetPage() }}
                className={cn(
                  "cursor-pointer rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors",
                  selectedCategory === category
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground hover:bg-accent hover:text-accent-foreground"
                )}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-muted-foreground">
              Showing {filteredPackages.length} of {totalAvailable} package
              {totalAvailable === 1 ? "" : "s"}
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
            Price per person ($):
          </span>
          <input
            type="number"
            min={0}
            value={minPrice}
            onChange={(event) => { setMinPrice(event.target.value); resetPage() }}
            placeholder="Min"
            aria-label="Minimum price per person"
            className="h-9 w-28 rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
          />
          <span className="text-xs text-muted-foreground">to</span>
          <input
            type="number"
            min={0}
            value={maxPrice}
            onChange={(event) => { setMaxPrice(event.target.value); resetPage() }}
            placeholder="Max"
            aria-label="Maximum price per person"
            className="h-9 w-28 rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none"
          />
          {minPrice.trim() !== "" && maxPrice.trim() !== "" && Number(maxPrice) < Number(minPrice) && (
            <span className="text-xs font-medium text-destructive">
              Maximum price must be greater than minimum.
            </span>
          )}
        </div>
      </div>

      {/* Results Grid or Empty State */}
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
      ) : filteredPackages.length === 0 ? (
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
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {paginatedPackages.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>

          {totalPages > 1 && (
            <nav
              aria-label="Packages pagination"
              className="mt-10 flex flex-col items-center justify-between gap-3 sm:flex-row"
            >
              <p className="text-xs font-medium text-muted-foreground">
                Page {safePage} of {totalPages} ·{" "}
                {(safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, filteredPackages.length)} of{" "}
                {filteredPackages.length} packages
              </p>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                >
                  <ChevronLeft className="size-4" />
                  Previous
                </Button>
                {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                  (page) => (
                    <Button
                      key={page}
                      type="button"
                      variant={page === safePage ? "default" : "outline"}
                      size="sm"
                      aria-current={page === safePage ? "page" : undefined}
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </Button>
                  )
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={safePage >= totalPages}
                  onClick={() =>
                    setCurrentPage((page) => Math.min(totalPages, page + 1))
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
