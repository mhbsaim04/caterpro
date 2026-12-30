import Image from "next/image"
import Link from "next/link"
import { ArrowRight, MapPin, Star, Users } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { type CateringPackage, formatBDT } from "@/lib/caterpro-data"
import { cn } from "@/lib/utils"

interface PackageCardProps {
  pkg: CateringPackage
}

export function PackageCard({ pkg }: PackageCardProps) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-150 hover:border-primary/40 hover:shadow-md">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        <Image
          src={pkg.image}
          alt={pkg.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <span className="absolute top-3 left-3 rounded-lg bg-brand-navy/90 px-2.5 py-1 text-xs font-semibold text-white">
          {pkg.category}
        </span>
        <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-lg bg-white/95 px-2 py-1 text-xs font-bold text-brand-navy shadow-xs">
          <Star className="size-3.5 fill-amber-500 text-amber-500" />
          {pkg.rating.toFixed(1)}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="truncate font-semibold text-foreground">
              {pkg.catererName}
            </span>
            <span className="inline-flex shrink-0 items-center gap-1">
              <MapPin className="size-3 text-primary" />
              {pkg.catererCity}
            </span>
          </div>

          <h3 className="mt-2 line-clamp-1 font-heading text-lg font-bold text-foreground">
            {pkg.title}
          </h3>

          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {pkg.shortDescription}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-1 font-medium text-secondary-foreground">
              <Users className="size-3.5 text-primary" />
              {pkg.minGuests}–{pkg.maxGuests} Guests
            </span>
            <span className="rounded-md bg-secondary px-2 py-1 font-medium text-secondary-foreground">
              {pkg.reviewCount} Reviews
            </span>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
          <div>
            <span className="block text-[11px] font-medium text-muted-foreground uppercase">
              Fixed Price
            </span>
            <span className="font-mono text-base font-bold text-foreground">
              {formatBDT(pkg.pricePerGuest)}
              <span className="text-xs font-normal text-muted-foreground">
                {" "}
                / guest
              </span>
            </span>
          </div>

          <Link
            href={`/packages/${pkg.id}`}
            className={cn(buttonVariants({ variant: "default", size: "sm" }))}
          >
            View Details
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </article>
  )
}
