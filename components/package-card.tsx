import Image from "next/image"
import Link from "next/link"
import { ArrowRight, BadgeCheck, MapPin, Star, Users, UtensilsCrossed } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { type CateringPackage, formatBDT } from "@/lib/caterpro-data"
import { cn } from "@/lib/utils"

interface PackageCardProps {
  pkg: CateringPackage
}

export function PackageCard({ pkg }: PackageCardProps) {
  const initials = pkg.catererName
    .split(/\s+/)
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()

  const menuPeek = pkg.menuSections
    .flatMap((section) =>
      section.items.map((item) => (typeof item === "string" ? item : item.name))
    )
    .slice(0, 2)
    .join(" · ")

  const fullStars = Math.round(pkg.rating)

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-xl">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        <Image
          src={pkg.image}
          alt={pkg.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
        <span className="absolute top-3 left-3 rounded-full bg-brand-navy/85 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur">
          {pkg.category}
        </span>
        <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-1 text-xs font-bold text-brand-navy shadow-sm backdrop-blur">
          <Star className="size-3.5 fill-amber-500 text-amber-500" />
          {pkg.rating.toFixed(1)}
        </span>
        {pkg.featured && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-orange-600 to-amber-500 px-2.5 py-1 text-[11px] font-bold text-white shadow-md">
            <BadgeCheck className="size-3.5" />
            Featured
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex min-w-0 items-center gap-2">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-amber-400 text-[10px] font-bold text-white">
                {initials}
              </span>
              <span className="truncate text-xs font-bold text-foreground">
                {pkg.catererName}
              </span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="size-3 text-primary" />
              {pkg.catererCity}
            </span>
          </div>

          <h3 className="mt-2.5 line-clamp-1 font-heading text-lg leading-snug font-bold text-foreground transition-colors group-hover:text-primary">
            {pkg.title}
          </h3>

          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {pkg.shortDescription}
          </p>

          {menuPeek && (
            <p className="mt-2.5 flex items-start gap-1.5 text-xs text-muted-foreground">
              <UtensilsCrossed className="mt-0.5 size-3.5 shrink-0 text-primary" />
              <span className="line-clamp-1">{menuPeek}</span>
            </p>
          )}

          <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1 font-semibold text-secondary-foreground">
              <Users className="size-3.5 text-primary" />
              {pkg.minGuests}–{pkg.maxGuests} guests
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="flex items-center gap-0.5" aria-label={`${pkg.rating.toFixed(1)} out of 5 stars`}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={cn(
                      "size-3",
                      star <= fullStars
                        ? "fill-amber-500 text-amber-500"
                        : "text-muted-foreground/40"
                    )}
                  />
                ))}
              </span>
              <span className="font-medium">({pkg.reviewCount})</span>
            </span>
          </div>
        </div>

        <div className="mt-5 flex items-end justify-between gap-3 border-t border-border pt-4">
          <div>
            <span className="block text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              Fixed Price
            </span>
            <span className="font-mono text-lg leading-tight font-extrabold text-foreground">
              {formatBDT(pkg.pricePerGuest)}
              <span className="text-xs font-normal text-muted-foreground"> / guest</span>
            </span>
            <span className="block text-[11px] text-muted-foreground">
              from {formatBDT(pkg.pricePerGuest * pkg.minGuests)} for {pkg.minGuests} guests
            </span>
          </div>

          <Link
            href={`/packages/${pkg.id}`}
            className={cn(
              buttonVariants({ variant: "default", size: "sm" }),
              "shrink-0 shadow-md shadow-primary/20 transition-transform duration-300 hover:scale-[1.03]"
            )}
          >
            View Details
            <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  )
}
