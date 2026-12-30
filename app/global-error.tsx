"use client"

import Link from "next/link"
import { AlertTriangle, ArrowLeft, RotateCcw } from "lucide-react"

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html lang="en">
      <body className="flex min-h-svh items-center justify-center bg-[#f7f1e3] px-4 text-[#141e30]">
        <div className="max-w-lg rounded-2xl border border-[#e2d7c1] bg-[#fffdf8] p-8 text-center shadow-sm">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-red-100 text-red-600">
            <AlertTriangle className="size-7" />
          </span>
          <h1 className="mt-5 text-2xl font-extrabold">
            Server Error Encountered
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#58606e]">
            CaterPro ran into a critical problem. Please retry or head back to
            the homepage.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => reset()}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#ea580c] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#ea580c]/90"
            >
              <RotateCcw className="size-4" />
              Try Again
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl border border-[#e2d7c1] bg-white px-5 py-2.5 text-sm font-semibold text-[#141e30] hover:bg-[#ede4d1]"
            >
              <ArrowLeft className="size-4" />
              Return to Homepage
            </Link>
          </div>
        </div>
      </body>
    </html>
  )
}
