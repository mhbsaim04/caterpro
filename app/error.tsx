"use client"

import * as React from "react"
import Link from "next/link"
import { AlertTriangle, ArrowLeft, RotateCcw } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  React.useEffect(() => {
    // Log unexpected runtime errors without crashing the shell
    console.warn("CaterPro route error boundary caught:", error.message)
  }, [error])

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <AlertTriangle className="size-7" />
      </span>
      <p className="mt-6 font-mono text-xs font-bold tracking-widest text-destructive uppercase">
        Unexpected Error
      </p>
      <h1 className="mt-2 font-heading text-3xl font-extrabold text-foreground sm:text-4xl">
        Something Went Wrong
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
        We encountered an unexpected issue while loading this page. You can try
        again or return to the CaterPro homepage.
      </p>
      {error.digest && (
        <p className="mt-2 font-mono text-xs text-muted-foreground">
          Reference: {error.digest}
        </p>
      )}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button type="button" size="lg" onClick={() => reset()}>
          <RotateCcw className="size-4" />
          Try Again
        </Button>
        <Link
          href="/"
          className={buttonVariants({ variant: "outline", size: "lg" })}
        >
          <ArrowLeft className="size-4" />
          Return to Homepage
        </Link>
      </div>
    </div>
  )
}
