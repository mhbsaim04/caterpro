import Link from "next/link"
import { ArrowLeft, ShieldAlert } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"

export default function UnauthorizedPage() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <ShieldAlert className="size-7" />
      </span>
      <p className="mt-6 font-mono text-xs font-bold tracking-widest text-destructive uppercase">
        Error 403 &bull; Unauthorized
      </p>
      <h1 className="mt-2 font-heading text-3xl font-extrabold text-foreground sm:text-4xl">
        Access Denied
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
        You do not have permission to view this page with your current account
        role. Please sign in with an authorized account or return to the
        homepage.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className={buttonVariants({ variant: "default", size: "lg" })}
        >
          <ArrowLeft className="size-4" />
          Return to Homepage
        </Link>
        <Link
          href="/login"
          className={buttonVariants({ variant: "outline", size: "lg" })}
        >
          Sign In
        </Link>
      </div>
    </div>
  )
}
