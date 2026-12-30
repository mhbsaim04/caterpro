import Image from "next/image"
import Link from "next/link"

import { cn } from "@/lib/utils"

interface BrandLogoProps {
  variant?: "default" | "footer"
  showText?: boolean
  className?: string
  href?: string
}

export function BrandLogo({
  variant = "default",
  showText = false,
  className,
  href = "/",
}: BrandLogoProps) {
  const isFooter = variant === "footer"

  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        className
      )}
      aria-label="CaterPro Home"
    >
      <span
        className={cn(
          "relative flex shrink-0 items-center justify-center overflow-hidden transition-transform duration-150 group-hover:scale-[1.03]",
          isFooter
            ? "size-11 rounded-xl bg-white p-1 shadow-xs ring-1 ring-white/20"
            : "h-[68px] w-[68px]"
        )}
      >
        <Image
          src="/assets/CaterPro_Logo.png"
          alt="CaterPro Logo"
          width={68}
          height={68}
          className={cn(
            "h-full w-full object-contain",
            !isFooter && "mix-blend-multiply"
          )}
          priority
        />
      </span>

      {(isFooter || showText) && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              "font-heading text-xl font-extrabold tracking-tight",
              isFooter ? "text-white" : "text-foreground"
            )}
          >
            Cater<span className="text-primary">Pro</span>
          </span>
          <span
            className={cn(
              "mt-0.5 text-[10px] font-semibold tracking-[0.14em] uppercase",
              isFooter ? "text-slate-300" : "text-muted-foreground"
            )}
          >
            Event Catering
          </span>
        </span>
      )}
    </Link>
  )
}
