"use client"

import * as React from "react"
import { Heart, HeartOff } from "lucide-react"

import { useWishlist } from "@/lib/wishlist"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

interface WishlistButtonProps {
  packageId: string
  className?: string
  size?: "sm" | "default"
}

export function WishlistButton({
  packageId,
  className = "",
  size = "default",
}: WishlistButtonProps) {
  const { isReady, isWishlisted, toggle } = useWishlist()
  const active = isReady && isWishlisted(packageId)

  const handleClick = async () => {
    await toggle(packageId)
  }

  if (!isReady) {
    return (
      <button
        type="button"
        disabled
        aria-label="Save to wishlist"
        className={cn(
          buttonVariants({ variant: "ghost", size }),
          "h-9 w-9 shrink-0 opacity-50",
          className
        )}
      >
        <HeartOff className="size-4" />
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={active ? "Remove from wishlist" : "Save to wishlist"}
      aria-pressed={active}
      className={cn(
        buttonVariants({ variant: "ghost", size }),
        active && "text-amber-600",
        "h-9 w-9 shrink-0 transition-all",
        className
      )}
    >
      {active ? (
        <Heart className="size-4 fill-amber-500 text-amber-500" />
      ) : (
        <HeartOff className="size-4" />
      )}
    </button>
  )
}
