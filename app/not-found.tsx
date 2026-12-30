import Link from "next/link"
import { ArrowLeft, UtensilsCrossed } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-accent text-primary">
        <UtensilsCrossed className="size-7" />
      </span>
      <p className="mt-6 font-mono text-xs font-bold tracking-widest text-primary uppercase">
        Error 404
      </p>
      <h1 className="mt-2 font-heading text-3xl font-extrabold text-foreground sm:text-4xl">
        Page Not Found
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
        The catering package or page you requested isn&apos;t on the menu. Let&apos;s
        head back to the main showcase or explore available catering services.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className={buttonVariants({ variant: "default", size: "lg" })}
        >
          <ArrowLeft className="size-4" />
          Back to Home
        </Link>
        <Link
          href="/packages"
          className={buttonVariants({ variant: "outline", size: "lg" })}
        >
          Explore Catering Packages
        </Link>
      </div>
    </div>
  )
}
